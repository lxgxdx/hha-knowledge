# Wiki Log

## [2026-06-06] init

- Created raw/ and wiki/ scaffolding
- Created README with scope + citation rules
- Created empty index.md and log.md

## [2026-06-06] ingest | HA 内置 Lovelace 卡片总览

- Created: [HA 内置 Lovelace 卡片总览](cards/built-in-cards-overview.md)
- Source: home-assistant/frontend sparse-checkout `src/panels/lovelace/cards` (51 张内置卡)
- Cloned repos: button-card, lovelace-mushroom, mini-graph-card, lovelace-card-mod, lovelace-layout-card, home-assistant-frontend (sparse)

## [2026-06-06] ingest | HACS 主流自定义卡片综述

- Created: [HACS 主流自定义卡片综述](cards/hacs-custom-cards.md)
- Sources: button-card README, mushroom README, card-mod README, layout-card README

## [2026-06-06] ingest | 视图布局与 YAML 结构

- Created: [视图布局与 YAML 结构](dashboard-yaml/view-layouts.md)
- Source: home-assistant/frontend sparse-checkout `src/panels/lovelace/views`

## [2026-06-06] ingest | Jinja2 模板函数速查

- Created: [Jinja2 模板函数速查](jinja2/template-functions.md)
- Source: HA 官方 Template 文档（基于训练知识）

## [2026-06-06] ingest | 实体 domain 速查

- Created: [实体 domain 速查](entities/domain-cheatsheet.md)
- Source: HA 官方 + 用户 HA 实例 1499 实体实测分布

## [2026-06-06] ingest | REST 与 WebSocket API 综述

- Created: [REST 与 WebSocket API 综述](api/rest-and-websocket.md)
- Sources: HA 官方 REST/WS 文档 + 用户 HA 实测（含 v0.2 调试时 /api/lovelace 404 的现象与诊断）

## [2026-06-14] init | Linter 基础设施（v0.3.2）

- Created: `wiki/AGENTS.md` — Karpathy 风格协议（约束 / 写作流程 / 反馈 schema）
- Created: `.linter/rules.yaml` — 确定性 Linter 规则（max_lines / mtime / require_sources / require_see_also / require_index_entry）
- Created: `.linter/quality.md` — LLM 重写时的质量标准
- Created: `.gitignore` — 忽略 .pending/ .feedback/ scripts/node_modules/ 等
- Created: `scripts/lint.ts` — 确定性 Linter，**未运行**
- Pending: `scripts/ingest.ts` (v0.3.2+)、`scripts/learn.ts` (v0.3.2+)
- Pending: ha-ai-designer 端 `POST /api/chat/feedback` 端点 (v0.3.2.3)
- Wiki state: 6 篇笔记待 Linter 验证（推测全 PASS — 都满足 Sources / Raw / See Also 引用）
