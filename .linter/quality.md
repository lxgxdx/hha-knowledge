# Quality bar for hha-knowledge wiki notes

This is the standard `scripts/ingest.ts` and `scripts/learn.ts` prompt
the LLM uses when **rewriting** an article. Read this before running
ingest on a new source. Run `pnpm scripts/lint` after the LLM pass to
catch mechanical violations.

## Anatomy of a good article

```
# <Title — direct, no marketing>

> Sources: <comma-separated list of upstream URLs or raw file refs>
> Raw: [<filename>](../../raw/<topic>/<file>.md)

## Overview
<2-4 sentences. The "elevator pitch" of this article. No marketing
language. State the scope and what this article does NOT cover.>

## <Body sections, ordered by typical reader interest>
<Each section is 1-3 paragraphs. Prefer concrete code/config examples
to prose. When contradicting other wiki articles, link to them.>

## See Also
- [related article 1](../<topic>/<file>.md)
- [related article 2](../<topic>/<file>.md)
```

## Hard rules

- **No fabrication.** If raw says "X", write "X" with a source link. If
  raw is silent on a question, mark the gap explicitly ("Not specified
  in HA 2026.6 docs as of 2026-06").
- **No copy-paste.** Restructure raw content for LLM-friendliness:
  group related items, drop scaffolding, normalize terminology. If
  the article reads like a diff against raw, you've failed.
- **Conflict marker required** when sources disagree. Example:
  > Sources: HA 2025 docs say X. ⚠ HACS mushroom README says Y — different
  > semantics. Both preserved; see `See Also` for the resolution link.
- **No first-person or meta-voice.** "I think", "we believe", "as the
  author" all forbidden. Write in the imperative or declarative.
- **"LLM 生成提示" section is OPTIONAL** (some articles have it, some
  don't). When present, it goes between "See Also" and the end, and is
  the only place where second-person / directive voice is allowed.
- **Date-aware language.** Use "as of YYYY-MM" for time-sensitive
  facts. Never use "currently" / "now" / "today" without a date.

## What to cut

- Marketing language ("revolutionary", "powerful", "easy to use").
- Tutorial-style walkthroughs (HA already has those — link to them).
- Implementation details that change every release (file paths, internal
  function names). Reference the source instead.
- Speculation about future direction. If raw mentions it, link; don't
  editorialize.

## What to add

- Cross-references to other wiki articles. This is the main value-add
  of having a wiki instead of a raw repo.
- A "## See Also" section at the end, even if the article is short.
- Concrete YAML / Jinja2 examples from the user's actual HA instance
  (when relevant) — these are worth more than upstream's hand-picked
  demos.
