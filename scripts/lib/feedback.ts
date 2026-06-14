/**
 * Feedback reader — parses .feedback/feedback.jsonl into structured
 * records. Same schema as ha-ai-designer daemon writes. Used by
 * scripts/learn.ts to find which wiki notes need rewriting.
 */

import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

export interface FeedbackEntry {
  ts: string;
  brief: string;
  yaml: string;
  rating: number;
  comment?: string;
  entityRefs?: string[];
}

export function loadFeedbacks(knowledgeDir: string): FeedbackEntry[] {
  const p = join(knowledgeDir, '.feedback', 'feedback.jsonl');
  if (!existsSync(p)) return [];
  const text = readFileSync(p, 'utf8');
  const out: FeedbackEntry[] = [];
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      const obj = JSON.parse(trimmed) as FeedbackEntry;
      if (typeof obj.rating === 'number' && typeof obj.brief === 'string' && typeof obj.yaml === 'string') {
        out.push(obj);
      }
    } catch {
      // Skip malformed lines — never let one bad entry kill the whole run.
    }
  }
  return out;
}

export function filterNegative(entries: FeedbackEntry[]): FeedbackEntry[] {
  return entries.filter((e) => e.rating < 3);
}

export function aggregateByArticle(
  entries: FeedbackEntry[],
  articlePath: string,
): FeedbackEntry[] {
  // MVP: filter by exact article path. Future: infer article from
  // entityRefs / brief keywords / RAG top-k.
  return entries.filter((e) => {
    // The articlePath is "wiki/<topic>/<file>.md" form.
    // The feedback entry doesn't carry articlePath yet — for now the
    // learn.ts CLI is invoked with --article and we just pass ALL
    // negative feedback to the LLM. The LLM picks the relevant ones.
    return true;
  }).filter((e) => e.brief.includes(articlePath) || (e.entityRefs && e.entityRefs.length > 0));
}
