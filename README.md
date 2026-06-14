# HA Knowledge — 本地 Home Assistant 知识库

为 **ha-ai-designer** 项目服务的本地 LLM 知识库。组织方式参考 Karpathy LLM Wiki：

- `raw/`：原始来源（官方文档、HACS 卡片 README、Jinja2 参考等），**只读**
- `wiki/`：合成笔记，按主题分子目录（`wiki/api/`, `wiki/cards/`, `wiki/jinja2/`, `wiki/entities/`, `wiki/dashboard-yaml/`）
- `wiki/index.md`：全局索引（每篇文章一行）
- `wiki/log.md`：追加操作日志（init / ingest / lint / query / archive）

## 收录范围

| 主题 | 范围 |
|---|---|
| **HA API** | REST 端点（auth、states、services、config、calendars、history）；WebSocket 鉴权与消息格式；lovelace/config 与 lovelace/config/save 命令 |
| **Lovelace 内置卡片** | entity、entities、glance、button、light、thermostat、weather、map、picture、picture-entity、picture-glance、history-graph、media-control、conditional、vertical-stack、horizontal-stack、grid、markdown、iframe、empty 卡片；sections 布局（2024.3+） |
| **HACS 自定义卡片** | button-card、mushroom-cards、bubble-card、mini-graph-card、card-mod、layout-card、auto-entities、apexcharts-card、masonry-card、scheduler-card、maxim-dash |
| **Jinja2 模板** | HA 专用：states() / is_state() / is_state_attr() / state_attr() / now() / utcnow() / timedelta() / as_timestamp() / iif() / expand() / slugs |
| **实体 domain** | light、switch、climate、sensor、binary_sensor、cover、fan、media_player、vacuum、person、zone、input_boolean / input_number / input_select / input_text / input_button、device_tracker、calendar、event、weather、automation、script、scene、notify、conversation、tts、stt、wake_word、update、button、number、select、text、image、tag、counter、timer、date |
| **Dashboard YAML 结构** | root config、views、cards、grid_options、layout、panel、sidebar、background、theme、badges、header、footer |

## 引用规则

- 文章中事实**优先引用 wiki 笔记**，其次 raw 原文。引用原始 URL 时，链接指向 `raw/<topic>/<file>.md`（**在 wiki 内部**用 `../../raw/...` 相对路径；对话输出中用项目根相对路径）。
- 不同来源出现冲突时，**保留两边说法 + 标注来源**（不擅自决定谁对）。Lint 阶段专门检查这种冲突标注。
- 收录来源时**保留原文**（包括发布日期、原文措辞）；合成笔记时**重新组织、不照抄**。

## 写入约束

- 这个目录**不进 git**（与 ha-ai-designer 的 data/ 同等待遇）。ha-ai-designer/.gitignore 应当忽略它。
- raw/ 文件**只读**，**严禁** LLM 修改。如果发现需要更正，**在 wiki/ 里写"批注"**，不要改 raw/。
- 单个 wiki 文章不超过 800 行（超过就拆）。

## 首批摄入计划（v0.3a）

1. HA REST API 概览
2. HA WebSocket API 概览 + 鉴权
3. Lovelace 内置卡片枚举
4. Lovelace sections 布局（2024.3+）
5. button-card README
6. mushroom-cards README
7. Jinja2 在 HA 中的核心函数
8. 实体 domain 速查表

跑完这一批后，会做一次 lint + 给用户清单。

## Linter 与反馈学习（v0.3.2）

- `wiki/AGENTS.md` 必读：协议、单篇 ≤800 行、引用规则、冲突标注
- `.linter/rules.yaml` 确定性规则（`scripts/lint.ts` 读，不调 LLM）
- `.linter/quality.md` LLM 重写时参考的质量标准
- `scripts/lint.ts` 跑 `pnpm scripts/lint` 出报告（PASS / WARN / FAIL）
- `.pending/` LLM 改写候选，**人类确认前不进 wiki/**
- `.feedback/feedback.jsonl` ha-ai-designer daemon 写入的用户评分

完整流程见 `wiki/AGENTS.md`。
