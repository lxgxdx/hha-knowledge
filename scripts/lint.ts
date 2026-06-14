/**
 * hha-knowledge Linter — v0.3.2.2
 *
 * Deterministic. No LLM calls. Reads `.linter/rules.yaml` and walks
 * `wiki/<topic>/*.md` articles, emitting PASS / WARN / FAIL per article
 * + per rule. Exits non-zero if any FAIL.
 *
 * Run:  `pnpm scripts/lint`  (or `tsx lint.ts` directly)
 * From the hha-knowledge root, with scripts/node_modules installed.
 *
 * Resolves paths relative to the hha-knowledge root (parent of `scripts/`).
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import * as YAML from 'yaml';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = resolve(__dirname, '..');

interface Rules {
  max_lines_per_article: number;
  max_line_length: number;
  mtime_warn_threshold_days: number;
  mtime_fail_threshold_days: number;
  require_sources_header: boolean;
  require_raw_link: boolean;
  require_see_also: boolean;
  require_index_entry: boolean;
  warn_on_unreferenced_raw: boolean;
  warn_on_short_article: number;
  enforce_conflict_marker: boolean;
  conflict_marker_glyph: string;
  strict_index_consistency: boolean;
  exempt_paths: string[];
}

type Level = 'PASS' | 'WARN' | 'FAIL';

interface Issue {
  level: Level;
  file: string;
  rule: string;
  msg: string;
}

function loadRules(): Rules {
  const p = join(REPO_ROOT, '.linter', 'rules.yaml');
  if (!existsSync(p)) {
    console.error(`rules.yaml not found at ${p}`);
    process.exit(2);
  }
  const text = readFileSync(p, 'utf8');
  // parse — rules.yaml uses true/false/numbers, all standard YAML
  const rules = YAML.parse(text) as Partial<Rules>;
  // Defensive defaults so a missing key never silently NPE
  return {
    max_lines_per_article: rules.max_lines_per_article ?? 800,
    max_line_length: rules.max_line_length ?? 200,
    mtime_warn_threshold_days: rules.mtime_warn_threshold_days ?? 365,
    mtime_fail_threshold_days: rules.mtime_fail_threshold_days ?? 730,
    require_sources_header: rules.require_sources_header ?? true,
    require_raw_link: rules.require_raw_link ?? true,
    require_see_also: rules.require_see_also ?? true,
    require_index_entry: rules.require_index_entry ?? true,
    warn_on_unreferenced_raw: rules.warn_on_unreferenced_raw ?? true,
    warn_on_short_article: rules.warn_on_short_article ?? 20,
    enforce_conflict_marker: rules.enforce_conflict_marker ?? true,
    conflict_marker_glyph: rules.conflict_marker_glyph ?? '⚠',
    strict_index_consistency: rules.strict_index_consistency ?? true,
    exempt_paths: rules.exempt_paths ?? [],
  };
}

function toPosix(p: string): string {
  return p.replace(/\\/g, '/');
}

function isExempt(rel: string, rules: Rules): boolean {
  const r = toPosix(rel);
  return rules.exempt_paths.some((p) => {
    const pp = toPosix(p);
    if (pp.endsWith('/')) return r.startsWith(pp);
    return r === pp;
  });
}

function ageDays(mtimeMs: number, now: number): number {
  return (now - mtimeMs) / (1000 * 60 * 60 * 24);
}

interface ArticleContext {
  relPath: string;        // e.g. "wiki/cards/built-in-cards-overview.md"
  absPath: string;
  content: string;
  lines: string[];
  mtime: number;
  // Detected cross-references
  rawLinks: string[];     // raw/<topic>/<file> mentions
  wikiLinks: string[];    // ../<topic>/<file>.md mentions
  hasSourcesHeader: boolean;
  hasSeeAlso: boolean;
  hasConflictMarker: boolean;
  hasConflictLanguage: boolean; // language like "HA 2025 docs say X but ..."
}

function detectArticle(p: string): ArticleContext {
  const content = readFileSync(p, 'utf8');
  const lines = content.split('\n');
  const mtime = statSync(p).mtimeMs;
  // raw links: ../../raw/...
  const rawLinks = Array.from(
    new Set(
      [...content.matchAll(/\.\.\/\.\.\/raw\/([^\s)\]]+)/g)].map((m) => m[1]!),
    ),
  );
  // wiki links: ](../<topic>/<file>.md) or ](./<file>.md)
  const wikiLinks = Array.from(
    new Set(
      [...content.matchAll(/\((\.\.?\/[^)]+\.md)\)/g)].map((m) => m[1]!),
    ),
  );
  // Sources header: ANY line that starts with "> Sources:" (not just
  // the first line). Articles in this wiki all start with "# <title>"
  // then have a "> Sources: ..." line second. The previous "first
  // non-blank line" check was wrong — it produced false positives for
  // every article.
  const hasSourcesHeader = /^\s*>\s*Sources:/m.test(content);
  const hasSeeAlso = /^\s*##\s+See Also\s*$/m.test(content);
  const hasConflictMarker = content.includes('⚠');
  // Heuristic: "but" or "however" near source citations
  const hasConflictLanguage = /but\s+(the|a)\s+[a-zA-Z\-_]+(\.md|README|docs)\s+(say|states|claim)/i.test(
    content,
  );
  return {
    relPath: toPosix(relative(REPO_ROOT, p)),
    absPath: p,
    content,
    lines,
    mtime,
    rawLinks: rawLinks.map(toPosix),
    wikiLinks: wikiLinks.map(toPosix),
    hasSourcesHeader,
    hasSeeAlso,
    hasConflictMarker,
    hasConflictLanguage,
  };
}

function listArticles(): string[] {
  const wikiDir = join(REPO_ROOT, 'wiki');
  if (!existsSync(wikiDir)) return [];
  const out: string[] = [];
  for (const topic of readdirSync(wikiDir, { withFileTypes: true })) {
    if (!topic.isDirectory()) continue;
    const tdir = join(wikiDir, topic.name);
    for (const f of readdirSync(tdir)) {
      if (f.endsWith('.md')) out.push(join(tdir, f));
    }
  }
  return out;
}

function readIndex(): Set<string> {
  const p = join(REPO_ROOT, 'wiki', 'index.md');
  if (!existsSync(p)) return new Set();
  const text = readFileSync(p, 'utf8');
  // Each row looks like: | [<title>](<path>) | ... |
  // The <path> is RELATIVE TO wiki/ (e.g. "api/rest-and-websocket.md"),
  // not repo-root-relative. We normalize to "wiki/<path>" so the set
  // can be compared with article relPath directly.
  return new Set(
    [...text.matchAll(/\]\(([^)]+\.md)\)/g)]
      .map((m) => m[1]!.replace(/^\.\//, ''))
      .filter((p) => !p.startsWith('wiki/'))   // not already prefixed
      .map((p) => 'wiki/' + p),
  );
}

function listRawFiles(): string[] {
  const rawDir = join(REPO_ROOT, 'raw');
  if (!existsSync(rawDir)) return [];
  const out: string[] = [];
  for (const topic of readdirSync(rawDir, { withFileTypes: true })) {
    if (!topic.isDirectory()) continue;
    const tdir = join(rawDir, topic.name);
    for (const f of readdirSync(tdir)) {
      if (f.endsWith('.md')) out.push(toPosix(join(topic.name, f)));
    }
  }
  return out;
}

function checkArticle(a: ArticleContext, rules: Rules, indexEntries: Set<string>): Issue[] {
  const issues: Issue[] = [];
  const now = Date.now();

  // max lines
  const lineCount = a.lines.length;
  if (lineCount > rules.max_lines_per_article) {
    issues.push({
      level: 'FAIL',
      file: a.relPath,
      rule: 'max_lines_per_article',
      msg: `article is ${lineCount} lines, max ${rules.max_lines_per_article}`,
    });
  }

  // max line length (WARN)
  const longLines = a.lines
    .map((l, i) => ({ i, l }))
    .filter(({ l }) => l.length > rules.max_line_length);
  if (longLines.length > 0) {
    issues.push({
      level: 'WARN',
      file: a.relPath,
      rule: 'max_line_length',
      msg: `${longLines.length} line(s) exceed ${rules.max_line_length} chars (first at line ${longLines[0]!.i + 1})`,
    });
  }

  // mtime
  const age = ageDays(a.mtime, now);
  if (age > rules.mtime_fail_threshold_days) {
    issues.push({
      level: 'FAIL',
      file: a.relPath,
      rule: 'mtime_fail_threshold_days',
      msg: `article is ${Math.round(age)} days old, fail threshold ${rules.mtime_fail_threshold_days}`,
    });
  } else if (age > rules.mtime_warn_threshold_days) {
    issues.push({
      level: 'WARN',
      file: a.relPath,
      rule: 'mtime_warn_threshold_days',
      msg: `article is ${Math.round(age)} days old, warn threshold ${rules.mtime_warn_threshold_days}`,
    });
  }

  // Sources header
  if (rules.require_sources_header && !a.hasSourcesHeader) {
    issues.push({
      level: 'FAIL',
      file: a.relPath,
      rule: 'require_sources_header',
      msg: 'first non-blank line is not "> Sources: ..."',
    });
  }

  // Raw link
  if (rules.require_raw_link && a.rawLinks.length === 0) {
    issues.push({
      level: 'FAIL',
      file: a.relPath,
      rule: 'require_raw_link',
      msg: 'no ../../raw/<topic>/<file> link found',
    });
  }

  // See Also
  if (rules.require_see_also && !a.hasSeeAlso) {
    issues.push({
      level: 'FAIL',
      file: a.relPath,
      rule: 'require_see_also',
      msg: 'no "## See Also" section found',
    });
  }

  // Index entry
  if (rules.require_index_entry && rules.strict_index_consistency) {
    if (!indexEntries.has(a.relPath)) {
      issues.push({
        level: 'FAIL',
        file: a.relPath,
        rule: 'require_index_entry',
        msg: 'article not listed in wiki/index.md',
      });
    }
  }

  // Short article (WARN)
  const nonBlank = a.lines.filter((l) => l.trim() !== '').length;
  if (rules.warn_on_short_article > 0 && nonBlank < rules.warn_on_short_article) {
    issues.push({
      level: 'WARN',
      file: a.relPath,
      rule: 'warn_on_short_article',
      msg: `article has only ${nonBlank} non-blank lines (threshold ${rules.warn_on_short_article}) — possible stub`,
    });
  }

  // Conflict marker
  if (rules.enforce_conflict_marker && a.hasConflictLanguage && !a.hasConflictMarker) {
    issues.push({
      level: 'FAIL',
      file: a.relPath,
      rule: 'enforce_conflict_marker',
      msg: `article has conflict language ("but ... docs say") without "${rules.conflict_marker_glyph}" annotation`,
    });
  }

  return issues;
}

function main(): number {
  const rules = loadRules();
  const indexEntries = readIndex();
  const allArticles = listArticles();

  // Filter exempt
  const articles = allArticles.filter((p) => !isExempt(relative(REPO_ROOT, p), rules));
  const skipped = allArticles.length - articles.length;

  const allIssues: Issue[] = [];
  for (const p of articles) {
    const a = detectArticle(p);
    allIssues.push(...checkArticle(a, rules, indexEntries));
  }

  // Cross-checks
  if (rules.strict_index_consistency) {
    // Index points to non-existent files?
    for (const entry of indexEntries) {
      const abs = join(REPO_ROOT, toPosix(entry));
      if (!existsSync(abs)) {
        allIssues.push({
          level: 'FAIL',
          file: 'wiki/index.md',
          rule: 'strict_index_consistency',
          msg: `index entry points to non-existent file: ${entry}`,
        });
      }
    }
  }

  // Unreferenced raw files
  if (rules.warn_on_unreferenced_raw) {
    const rawFiles = listRawFiles();
    const allRawRefs = new Set<string>();
    for (const p of articles) {
      const a = detectArticle(p);
      for (const r of a.rawLinks) allRawRefs.add(r);
    }
    for (const r of rawFiles) {
      if (!allRawRefs.has(r)) {
        allIssues.push({
          level: 'WARN',
          file: 'raw/' + r,
          rule: 'warn_on_unreferenced_raw',
          msg: 'raw file is not referenced by any wiki article',
        });
      }
    }
  }

  // Print report
  const fails = allIssues.filter((i) => i.level === 'FAIL');
  const warns = allIssues.filter((i) => i.level === 'WARN');
  const passes = allIssues.filter((i) => i.level === 'PASS');

  // Color codes (terminal)
  const c = {
    reset: '\x1b[0m',
    red: '\x1b[31m',
    yellow: '\x1b[33m',
    green: '\x1b[32m',
    dim: '\x1b[2m',
    bold: '\x1b[1m',
  };
  const useColor = process.stdout.isTTY;

  const colorize = (level: Level, s: string) => {
    if (!useColor) return s;
    if (level === 'FAIL') return `${c.red}${s}${c.reset}`;
    if (level === 'WARN') return `${c.yellow}${s}${c.reset}`;
    return `${c.green}${s}${c.reset}`;
  };

  console.log('');
  console.log(`${c.bold}hha-knowledge Linter${c.reset}  ${c.dim}v0.3.2.2${c.reset}`);
  console.log(`${c.dim}articles scanned: ${articles.length} (${skipped} exempt, ${allArticles.length} total)${c.reset}`);
  console.log(`${c.dim}index entries:    ${indexEntries.size}${c.reset}`);
  console.log('');
  if (allIssues.length === 0) {
    console.log(colorize('PASS', '  ✓ all rules passed'));
  } else {
    for (const issue of allIssues) {
      console.log(
        `  ${colorize(issue.level, issue.level.padEnd(4))}  ${c.dim}${issue.file}${c.reset}  ${c.bold}${issue.rule}${c.reset}  ${issue.msg}`,
      );
    }
  }
  console.log('');
  console.log(
    `${colorize('FAIL', `${fails.length} fail`)}  ${colorize('WARN', `${warns.length} warn`)}  ${colorize('PASS', `${passes.length} pass`)}`,
  );
  console.log('');

  return fails.length > 0 ? 1 : 0;
}

process.exit(main());
