# AGENTS.md — hha-knowledge wiki 协议

**进入本仓工作的 agent / 工具必读。** 这份文档定义 wiki 笔记的形态、
约束、变更流程。任何 ingest / lint / learn 脚本都按这里来。

参考 Karpathy LLM-Wiki 风格：wiki 是一组**LLM 重写过的原子笔记**，
**不是**原始文档的搬运。每篇笔记都是为 LLM 后续消费优化的。

## 目录结构

```
hha-knowledge/
├── raw/                ← 原始来源（HA 官方文档、HACS README、sparse 仓库），**只读**
├── wiki/               ← 合成笔记 — agent 必读
│   ├── AGENTS.md       ← 本文件
│   ├── index.md        ← 全局索引（每篇文章一行）
│   ├── log.md          ← 操作日志（init / ingest / lint / learn / archive）
│   ├── cards/          ← 主题 1：HA 卡片
│   ├── api/            ← 主题 2：HA REST + WebSocket API
│   ├── dashboard-yaml/ ← 主题 3：Lovelace YAML
│   ├── entities/       ← 主题 4：实体 domain
│   └── jinja2/         ← 主题 5：Jinja2 模板
├── .linter/            ← Linter 规则（确定性，不调 LLM）
│   ├── rules.yaml      ← 规则定义
│   └── quality.md      ← 质量标准（LLM 重写时参考）
├── scripts/            ← Linter / Ingest / Learn 脚本
│   ├── lint.ts         ← 确定性 Linter
│   ├── ingest.ts       ← LLM 拆新文档（v0.3.2+）
│   └── learn.ts        ← 反馈驱动改写（v0.3.2+）
├── .pending/           ← LLM 改写候选，**人类确认前不进 wiki/**
├── .feedback/          ← 用户对生成结果的反馈（ha-ai-designer daemon 写入）
│   └── feedback.jsonl  ← 每行一条 { ts, brief, yaml, rating, comment }
├── .gitignore          ← 忽略 .pending/ .feedback/ scripts/node_modules/ 等
├── README.md           ← 顶层说明
└── AGENTS.md           ← （本文件，实际路径在 wiki/AGENTS.md）
```

## 笔记约束

| 约束 | 值 | 违规处理 |
|---|---|---|
| 单篇行数 | ≤ 800 行 | Linter FAIL（脚本必须拆） |
| 单行长度 | ≤ 200 字符 | Linter WARN |
| mtime 阈值 | 12 个月内活跃 | Linter WARN（不是 FAIL — 历史笔记可保留） |
| Sources 段 | 必填（首行 `> Sources:`） | Linter FAIL |
| Raw 相对路径 | 至少 1 个 `../../raw/` 引用 | Linter FAIL |
| See Also 段 | 至少 1 个 `../<topic>/<file>.md` 链接 | Linter FAIL |
| Index 条目 | 每篇必在 `wiki/index.md` 表格里 | Linter FAIL |
| 冲突标注 | 多源冲突时**保留两边说法 + 标注来源** | Linter FAIL（README line 24） |
| LLM 输出 | 重写过的，不是抄 raw 原文 | Linter WARN（人工 review） |

## 写作流程

### 新增一篇笔记（v0.3.2+ ingest 脚本）

1. 用户上传原始资料（`.md` / `.pdf` / 截图）到 `raw/<topic>/`
2. 跑 `pnpm scripts/ingest <raw-path>`：
   - LLM 拆为 1+ 个原子笔记（按 markdown `##` 段落切分）
   - 每条走 Linter 验证（行数 / Sources / Raw / See Also / Index）
   - 不通过 → LLM 改写 → 再验
   - 通过 → 写到 `.pending/<topic>/<file>.md` + 提示人类
3. 人类 `diff -u wiki/<topic>/.pending/<file>.md` 确认 → `cp` 到 `wiki/<topic>/`
4. Linter 重新跑确认 index.md 也加了

### 改写一篇笔记（v0.3.2+ learn 脚本）

1. 用户在 ha-ai-designer /chat 给生成结果点 👎 + 写原因
2. daemon 写一行到 `~/.hha-knowledge/.feedback/feedback.jsonl`（实际是 `${HA_KNOWLEDGE_DIR}/.feedback/`）
3. 跑 `pnpm scripts/learn`：
   - 读所有 rating < 3 的反馈
   - 聚合：同一笔记被多次差评的 → 触发改写
   - LLM 改写候选 → 写到 `.pending/<topic>/<file>.md` + 原文备份到 `.pending/archive/<file>.bak-<ts>`
   - 不直接覆盖原笔记
4. 人类 `cd .pending && git diff` → 决定 accept / reject
5. 接受 → 覆盖原文件 + 更新 index.md + 改 log.md

### 归档一篇笔记

- 笔记事实已过时（HA 版本升级 / 卡片 deprecated）
- 跑 `pnpm scripts/archive <path>`：
  - `mv wiki/<topic>/<file>.md .pending/archive/<file>.md-<ts>`
  - 从 `wiki/index.md` 移除
  - `wiki/log.md` 加一行

## Linter 规则文件

`scripts/lint.ts` 读 `.linter/rules.yaml`。规则 schema：

```yaml
max_lines_per_article: 800
max_line_length: 200
mtime_warn_threshold_days: 365      # 大于这个 warn
mtime_fail_threshold_days: 730      # 大于这个 fail
require_sources: true               # 首行 Sources:
require_raw_link: true              # 至少 1 个 ../../raw/ 引用
require_see_also: true              # 至少 1 个 See Also 链接
require_index_entry: true           # 必须在 wiki/index.md 表格
conflict_marker: "⚠"                # 多源冲突标注前缀
```

## 反馈文件 schema

`${HA_KNOWLEDGE_DIR}/.feedback/feedback.jsonl`（ha-ai-designer daemon 写）：

```jsonl
{"ts":"2026-06-14T10:30:00Z","brief":"做客厅灯组","yaml":"<trimmed>","rating":2,"comment":"用了 tile 不该用","entityRefs":["light.x","light.y"]}
```

- `rating`: 1-5（1=完全错，5=完美）
- `comment`: 用户可选填
- `entityRefs`: 涉及到的 entity_id（让 learn.ts 知道是哪条笔记被差评的）

## 写日志（wiki/log.md）

每条 ingest / lint / learn / archive 操作**必**追加一条：

```markdown
## [<YYYY-MM-DD>] <verb> | <summary>

- Action: <具体动作>
- Source(s): <来源>
- Article(s) affected: <路径>
- Linter result: PASS / FAIL
```

## 与 ha-ai-designer 的关系

- ha-ai-designer 的 daemon 在 `data/config.json` 的 `ha.token` + `llm.*` 配置
- hha-knowledge 的 LLM 凭据**不**复制到本仓；learn.ts / ingest.ts 走
  环境变量 `LLM_BASE_URL` / `LLM_API_KEY` / `LLM_MODEL`（用户 export
  或者用 `set -a; source ../ha-ai-designer/data/config.json.env; set +a`）
- ha-ai-designer 启动时 `initRagStore()` 读本仓的 `wiki/`，把每篇
  embed 到 sqlite-vec
- ha-ai-designer daemon 把 `POST /api/chat/feedback` 写到本仓的
  `.feedback/feedback.jsonl`
