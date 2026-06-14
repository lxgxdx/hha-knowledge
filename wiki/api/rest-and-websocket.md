# HA REST 与 WebSocket API 综述

> Sources: HA 官方 REST/WS 文档（基于训练知识）+ 用户 HA 192.168.88.183:8123 实测
> Raw: [home-assistant-rest-endpoints-2026-06.md](../../raw/api/home-assistant-rest-endpoints-2026-06.md); [home-assistant-websocket-protocol-2026-06.md](../../raw/api/home-assistant-websocket-protocol-2026-06.md)

## Overview

HA 提供两套 API：**REST**（基于 HTTP / SSE）和 **WebSocket**（长连接）。2024+ 之后很多 dashboard 操作只走 WS，REST 端点经常 404 — 这是 v0.2 调试中遇到的关键陷阱。

## REST 鉴权

所有 REST 请求带 `Authorization: Bearer <long_lived_token>` header。

Token 在 HA 用户 Profile → "Long-Lived Access Tokens" 创建，默认 **admin 权限**。

## 核心 REST 端点

| 端点 | 方法 | 用途 | 状态 |
|---|---|---|---|
| `/api/` | GET | 自检 | ✅ 200 |
| `/api/config` | GET | 完整 HA 配置 | ✅ 200 — 用户实例 297 components, **无 lovelace 字段** |
| `/api/states` | GET | 1499 实体 | ✅ 200 |
| `/api/services` | GET | 297 domains × services | ✅ 200 |
| `/api/services/<domain>/<service>` | POST | **写** | ⚠️ 必须 confirm |
| `/api/lovelace/config` | GET | 当前 dashboard config | ⚠️ 用户实例 404 |
| `/api/lovelace/dashboards` | GET/POST | yaml 模式仪表板文件 | ⚠️ 用户实例 404 |
| `/api/dashboards/list` | GET | 多仪表板 | ⚠️ 用户实例 404（需实验开关） |
| `/api/calendars` | GET | 日历 | ✅ 200 |
| `/api/history/period/<iso>` | GET | 历史 state | ✅ 200 |
| `/api/logbook/<iso>` | GET | 日志 | ✅ 200 |
| `/api/stream` | GET (SSE) | 事件流 | ✅ 200 |
| `/api/websocket` | GET (upgrade) | WS 升级 | ✅ 200 |

## 写端点必须 confirm（安全护栏）

**所有** POST/PUT/DELETE 都是**写 HA 状态**：

- `POST /api/services/<domain>/<service>` — 调 service（开关灯、调温、触发自动化等）
- `POST /api/lovelace/config` — 推 dashboard config
- `POST /api/lovelace/dashboards/<url_path>` — 改 yaml 仪表板

LLM 调这些端点**必须**先 print 即将做什么 + 等用户在同一会话明确批准。

## WebSocket 协议

`/api/websocket` 升级 WS。消息是 JSON。

握手：
1. server → `{type: "auth_required"}`
2. client → `{type: "auth", access_token: "..."}`
3. server → `{type: "auth_ok"}`

之后 client 发的每条**命令**带 `id`（递增整数），server 回 `{id, type: "result", success, result}`。

**事件**是 server 单向推：`state_changed` / `themes_updated` / `lovelace_updated` / `core_config_updated`。

## 关键 WS 命令

| type | 用途 |
|---|---|
| `lovelace/config` | 读 dashboard config（**REST 404 时用这个**） |
| `lovelace/config/save` | 推 config（**写**） |
| `lovelace/dashboards/list` | 多仪表板列表 |
| `call_service` | 调 service（**写**） — REST 替代 |
| `subscribe_events` | 订阅事件（典型 `state_changed`） |

## 何时用 REST / 何时用 WS

| 操作 | 用什么 |
|---|---|
| 读 /api/states | REST |
| 读 /api/services | REST |
| 读 dashboard config | **WS** `lovelace/config`（**REST 已删除**） |
| 推 dashboard config | **WS** `lovelace/config/save`（仅 default dashboard） |
| 列仪表板 | **WS** `lovelace/dashboards/list`（**REST 已删除**） |
| 调 service 改实体状态 | REST `/api/services/...` 或 WS `call_service`（都行） |
| 订阅实体变化 | WS `subscribe_events` 或 REST SSE `/api/stream` |

## Node.js 用法（与 ha-ai-designer 相关）

浏览器：原生 `WebSocket` 类。
Node.js：`ws` npm 包。
daemon 端建议维护一个 WS 长连接池，前端只走 daemon REST。

## 用户实例的特殊诊断（v0.3 确认）

用户在 v0.2 调试时多次用 token curl HA `/api/lovelace/*` 端点，**全部 404**。最初怀疑反代/ACL/权限问题。

**v0.3 结论（已与用户确认）**：

- 用户和我（Claude）都在**同一内网**，不存在反代
- `/api/config` 缺 `lovelace` 字段、components 列表无 `lovelace` 组件 — HA 已把 dashboard 段从 REST config 移除
- `/api/states`、`/api/services`、`/api/config` 都 200 — **REST 没被破坏**
- 浏览器能正常打开 dashboard — 前端走 **WebSocket** 拿 config

**根因**：HA 2024+ 持续把 dashboard 操作迁移到 WebSocket；**2026.6.0（用户实例版本）已彻底删除 REST `/api/lovelace/*` 端点**。所有 dashboard 读写、列仪表板都**必须走 WebSocket**。

**结论调整**：v0.3 之前的代码里走 REST 的 dashboard 端点（`/api/ha/dashboards/*` GET/POST）需要**切到 WebSocket**；entities / services / config / calendars / history / stream 继续走 REST。

可观察的事实清单（用于以后类似诊断）：
- /api/ 200 → HA 在线
- /api/config 200 + components 列表无 lovelace → dashboard 段不在 REST
- /api/states 200 → entities 端点健康
- /api/lovelace/* 404 → REST 端点已删，必须走 WS
- /lovelace/<n>?edit=1 在浏览器能开 → 前端走 WS 工作正常

排查时如果所有 lovelace REST 端点都 404，**直接跳到 WS**，不要纠结反代 / 权限。

## LLM 生成提示

- LLM 调 HA API 时，**先在 LLM 记忆里确认这个端点存在**；不确定就用 WS
- dashboard 读写**只走 WS**（REST 在新版 HA 多 404）
- 任何 service 调用**必须 print + 等批**

## See Also

- [Jinja2 模板函数](../jinja2/template-functions.md) — 服务调用时常用 `now()` 等
