/**
 * hha-knowledge learn — v0.3.2.4
 *
 * Reads user feedback (👎 ratings on generated dashboards) and asks
 * the LLM to rewrite the corresponding wiki note so the next
 * generation of the same kind of dashboard does better.
 *
 * MVP scope:
 *   - Reads all negative feedback (rating < 3) from
 *     ${HA_KNOWLEDGE_DIR}/.feedback/feedback.jsonl
 *   - Takes ONE --article <wiki/relative/path> argument
 *   - Asks the LLM to rewrite that single article in light of the
 *     aggregated negative feedback
 *   - Writes the rewrite to .pending/<topic>/<file>.md
 *   - Backs the original up to .pending/archive/<file>.bak-<ts>
 *   - Appends a line to wiki/log.md
 *   - Does NOT modify the original wiki/<topic>/<file>.md —
 *     a human runs `diff -u .pending/... wiki/...` and either
 *     `cp` to accept or `rm` to reject
 *
 * Future work (out of scope for v0.3.2.4):
 *   - Auto-detect which article(s) a feedback is about (RAG top-k)
 *   - Aggregate multi-article rewrites in one run
 *   - Linter-pass on the rewrite before writing to .pending/
 *
 * Run:
 *   export LLM_BASE_URL=https://api.minimaxi.com/v1
 *   export LLM_API_KEY=sk-cp-...
 *   export LLM_MODEL=MiniMax-Text-01
 *   export HA_KNOWLEDGE_DIR=/path/to/hha-knowledge
 *   pnpm scripts/learn --article wiki/cards/built-in-cards-overview.md
 */

import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadFeedbacks, filterNegative, FeedbackEntry } from './lib/feedback.js';
import { chat } from './lib/llm-client.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = resolve(__dirname, '..');

const REWRITE_SYSTEM_PROMPT = `You are the maintainer of hha-knowledge, a local wiki that grounds a
Home Assistant dashboard AI designer. The wiki notes are LLM-rewritten
artifacts (not raw upstream copy) — your job is to keep them accurate,
specific, and concrete so a downstream LLM can generate correct
Lovelace YAML on the first try.

A user has been getting poor dashboard generations. The negative
feedback (👎) is below. Your task: rewrite the original note so the
next LLM generating a similar dashboard will do better.

Hard rules for the rewrite:
- Keep the same H1 title and Sources / Raw block as the original.
- Keep the same "## See Also" section — those cross-references are
  load-bearing for retrieval. Add new ones only if you genuinely
  reference a new concept.
- Do NOT introduce new facts. If the user feedback is vague ("this
  card is wrong"), prefer tightening an existing section over
  adding a new one. The raw/ folder has the authoritative sources.
- Do NOT remove content the user might still need. The original is
  appended at the bottom for reference.
- Address the SPECIFIC complaint in the feedback. If the user said
  "LLM used tile when I have mushroom installed", add a "## When the
  user has HACS mushroom" callout with the right card types.
- Output ONLY the rewritten markdown. No prose before or after. No
  \`\`\`markdown fence. The first line MUST be "# <title>".
`;

interface CliArgs {
  article: string;
  sinceTs?: string;
  dryRun: boolean;
}

function parseArgs(argv: string[]): CliArgs {
  const out: CliArgs = { article: '', dryRun: false };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--article') {
      const v = argv[++i];
      if (!v) throw new Error('--article requires a value');
      out.article = v;
    } else if (a === '--since') {
      const v = argv[++i];
      if (!v) throw new Error('--since requires an ISO timestamp');
      out.sinceTs = v;
    } else if (a === '--dry-run') {
      out.dryRun = true;
    } else if (a === '--help' || a === '-h') {
      printHelp();
      process.exit(0);
    } else {
      throw new Error(`unknown arg: ${a}`);
    }
  }
  if (!out.article) {
    printHelp();
    throw new Error('--article is required');
  }
  return out;
}

function printHelp(): void {
  console.log(`Usage: pnpm scripts/learn --article <wiki/relative/path> [--since <iso>] [--dry-run]

Reads negative feedback (rating < 3) from .feedback/feedback.jsonl
and asks the LLM to rewrite the given wiki note in light of it.
Writes the candidate to .pending/<topic>/<file>.md — does NOT modify
the original. A human must run diff and accept/reject.

Required env: LLM_BASE_URL, LLM_API_KEY, LLM_MODEL, HA_KNOWLEDGE_DIR`);
}

function findKnowledgeDir(argsArticle: string): { knowledgeDir: string; articleAbs: string } {
  // Allow --article to be either an absolute path, a path relative to
  // HA_KNOWLEDGE_DIR, or a path relative to the hha-knowledge root.
  const env = process.env.HA_KNOWLEDGE_DIR;
  if (!env) {
    throw new Error('HA_KNOWLEDGE_DIR is not set. Point it at the hha-knowledge checkout.');
  }
  const knowledgeDir = resolve(env);
  if (!existsSync(knowledgeDir)) {
    throw new Error(`HA_KNOWLEDGE_DIR does not exist: ${knowledgeDir}`);
  }
  // Try the path as-is (relative to cwd), then relative to knowledgeDir.
  let articleAbs = resolve(argsArticle);
  if (!existsSync(articleAbs)) {
    articleAbs = join(knowledgeDir, argsArticle);
  }
  if (!existsSync(articleAbs)) {
    throw new Error(`article not found: ${argsArticle} (tried ${resolve(argsArticle)} and ${join(knowledgeDir, argsArticle)})`);
  }
  return { knowledgeDir, articleAbs };
}

function buildPrompt(
  original: string,
  feedbacks: FeedbackEntry[],
  articleRelPath: string,
): string {
  const fbs = feedbacks
    .map(
      (f, i) => `--- feedback #${i + 1} (rating=${f.rating}, ${f.ts}) ---
brief: ${f.brief}
${f.comment ? `comment: ${f.comment}\n` : ''}${f.entityRefs && f.entityRefs.length > 0 ? `entityRefs: ${f.entityRefs.join(', ')}\n` : ''}generated YAML (truncated):
\`\`\`yaml
${f.yaml.length > 1500 ? f.yaml.slice(0, 1500) + '\n# …truncated' : f.yaml}
\`\`\`
`,
    )
    .join('\n');
  return `Target article (relative to wiki/): ${articleRelPath}

## Negative feedback that triggered this rewrite (${feedbacks.length} entries)

${fbs}

## Original article (for reference — DO NOT copy verbatim; REWRITE it)

${original}

## Output

Rewrite the article. Address the specific complaints in the feedback.
Keep the Sources / Raw / See Also block from the original (the
"## See Also" section's relative links are CRITICAL for retrieval —
do not drop them). Add new "## <topic> callout" sections only where
the feedback demonstrates a recurring LLM mistake.`;
}

function extractMarkdown(text: string): string {
  // Tolerate models that wrap in ```markdown ... ``` even when told not to.
  const fenced = text.match(/```(?:markdown|md)?\s*\n([\s\S]*?)```/i);
  if (fenced && fenced[1]) return fenced[1].trim();
  return text.trim();
}

function appendLog(
  knowledgeDir: string,
  articleRelPath: string,
  feedbackCount: number,
  pendingRelPath: string,
  archiveRelPath: string,
): void {
  const logPath = join(knowledgeDir, 'wiki', 'log.md');
  if (!existsSync(logPath)) {
    console.warn(`wiki/log.md not found at ${logPath} — skipping log update`);
    return;
  }
  const today = new Date().toISOString().slice(0, 10);
  const entry = `\n## [${today}] learn | ${articleRelPath}\n\n- Triggered by: ${feedbackCount} negative feedback entr${feedbackCount === 1 ? 'y' : 'ies'}\n- Pending rewrite: ${pendingRelPath}\n- Original backed up: ${archiveRelPath}\n- Status: AWAITING HUMAN REVIEW — run \`diff -u ${archiveRelPath} ${pendingRelPath}\` then either \`cp ${pendingRelPath} ${join('wiki', articleRelPath)}\` (accept) or \`rm ${pendingRelPath}\` (reject)\n- Linter: run \`pnpm scripts/lint\` after cp\n`;
  const current = readFileSync(logPath, 'utf8');
  writeFileSync(logPath, current + entry);
}

async function main(): Promise<number> {
  const args = parseArgs(process.argv);
  const { knowledgeDir, articleAbs } = findKnowledgeDir(args.article);
  const articleRelPath = relative(knowledgeDir, articleAbs).split('\\').join('/');

  // Load + filter feedbacks
  const all = loadFeedbacks(knowledgeDir);
  const negative = filterNegative(all);
  const since = args.sinceTs ? new Date(args.sinceTs).getTime() : 0;
  const recent = negative.filter((e) => new Date(e.ts).getTime() >= since);

  if (recent.length === 0) {
    console.error(
      `No negative feedback (rating<3) found${args.sinceTs ? ` since ${args.sinceTs}` : ''}. Nothing to do.`,
    );
    return 1;
  }
  console.log(
    `Loaded ${all.length} total feedback entries; ${negative.length} negative; ${recent.length} since ${args.sinceTs ?? 'the beginning'}.`,
  );

  // Read original
  const original = readFileSync(articleAbs, 'utf8');

  // Build prompt + call LLM
  const prompt = buildPrompt(original, recent, articleRelPath);
  console.log(`Calling LLM to rewrite ${articleRelPath}...`);
  const response = await chat({
    messages: [
      { role: 'system', content: REWRITE_SYSTEM_PROMPT },
      { role: 'user', content: prompt },
    ],
    temperature: 0.3,
    max_tokens: 6000,
  });
  const content = response.choices?.[0]?.message?.content ?? '';
  if (!content) {
    console.error('LLM returned empty content');
    return 2;
  }
  const rewritten = extractMarkdown(content);
  if (!rewritten.startsWith('# ')) {
    console.error(
      `LLM output did not start with a markdown H1 (got: ${rewritten.slice(0, 60)}...)`,
    );
    return 2;
  }

  // Compute output paths under .pending/
  const pendingRelDir = dirname(relative(knowledgeDir, articleAbs));
  // .pending/<topic>/  (preserve topic dir structure)
  const pendingDir = join(knowledgeDir, '.pending', pendingRelDir);
  const fileBase = relative(knowledgeDir, articleAbs).split(/[\\/]/).pop()!;
  const pendingPath = join(pendingDir, fileBase);
  const archiveDir = join(knowledgeDir, '.pending', 'archive');
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const archivePath = join(archiveDir, `${fileBase}.bak-${ts}`);

  if (args.dryRun) {
    console.log('--- DRY RUN: would write ---');
    console.log(`pending:  ${pendingPath}`);
    console.log(`archive: ${archivePath}`);
    console.log('--- rewrite preview (first 400 chars) ---');
    console.log(rewritten.slice(0, 400));
    return 0;
  }

  // Create dirs, write files
  mkdirSync(pendingDir, { recursive: true });
  mkdirSync(archiveDir, { recursive: true });
  copyFileSync(articleAbs, archivePath);
  writeFileSync(pendingPath, rewritten + '\n');

  appendLog(knowledgeDir, articleRelPath, recent.length, relative(knowledgeDir, pendingPath), relative(knowledgeDir, archivePath));

  console.log('');
  console.log('✓ Wrote candidate rewrite:');
  console.log(`    ${pendingPath}`);
  console.log('✓ Backed up original:');
  console.log(`    ${archivePath}`);
  console.log('');
  console.log('Next steps (human review):');
  console.log(`    diff -u "${archivePath}" "${pendingPath}"`);
  console.log(`    # accept: cp "${pendingPath}" "${articleAbs}"`);
  console.log(`    # reject: rm "${pendingPath}"`);
  console.log(`    pnpm scripts/lint   # verify after cp`);
  return 0;
}

process.exit(await main());
