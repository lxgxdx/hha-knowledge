# HA REST API 端点速查

> Source: Home Assistant 官方文档 developers.home-assistant.io/docs/api/rest（基于训练知识 + 用户 HA 192.168.88.183:8123 实测）
> Collected: 2026-06-06
> Published: 持续维护
> Verified: 用户实例 /api/states 返回 1499 实体；/api/services 返回 297 domains × services；/api/ 200 OK

## 鉴权

所有 REST 请求必须带 `Authorization: Bearer <long_lived_token>` header。

Token 在 HA 用户 Profile 页 → "Long-Lived Access Tokens" 创建，**默认是 admin 权限**。

## 根 / 自检

| 端点 | 方法 | 用途 | 用户实例验证 |
|---|---|---|---|
| `/api/` | GET | 自检 + 报版本 | 200 → `{"message":"API running."}` |
| `/api/config` | GET | 完整 HA 配置 | 200 — components 297，**无 lovelace 字段**（v0.2 调试线索） |
| `/api/discovery_info` | GET | 集成发现信息 | — |
| `/api/error_log` | GET | 错误日志 | — |
| `/api/core/state` | GET | HA 状态 | — |

## 实体

| 端点 | 方法 | 用途 |
|---|---|---|
| `/api/states` | GET | 所有实体（1499 实体实测） |
| `/api/states/<entity_id>` | GET | 单个实体 |
| **禁止** | POST/PUT/DELETE | 改 state **只能走 services**（不是 states 端点） |

## 服务（**写端点** — 必须 confirm）

| 端点 | 方法 | 用途 |
|---|---|---|
| `/api/services` | GET | 所有 (domain, service) 元数据 |
| `/api/services/<domain>/<service>` | POST | 调一个 service（**写 HA 状态**） |

POST body 是 service data 字典。例如 `light.turn_on`：

```json
{ "entity_id": "light.living_room", "brightness": 200 }
```

## 仪表板 / Lovelace

⚠️ **用户实例的实测陷阱**：HA 2024+ 把大部分 lovelace 操作移到了 **WebSocket**，REST 端点经常 404。

| 端点 | 方法 | 状态 |
|---|---|---|
| `/api/lovelace/config` | GET | **用户实例 404**（需要先 Take Control 才会有） |
| `/api/lovelace/config` | POST | 推 config（**写**） |
| `/api/lovelace/info` | GET | 元信息 |
| `/api/lovelace/dashboards` | GET | 列出所有仪表板（yaml mode 下） |
| `/api/lovelace/dashboards/<url_path>` | GET/POST | yaml 模式仪表板文件（GET 读，POST 写） |
| `/api/dashboards/list` | GET | 2024.2+ 多仪表板，**需实验开关** — 用户实例 404 |
| `/api/dashboards` | GET | 同上别名 |

## 通用

| 端点 | 方法 | 用途 |
|---|---|---|
| `/api/calendars` | GET | 日历列表 |
| `/api/calendars/<entity_id>` | GET | 某日历事件 |
| `/api/history/period/<iso8601>` | GET | 历史 state |
| `/api/logbook/<iso8601>` | GET | 日志簿 |
| `/api/recorder/...` | GET | 数据库相关（管理员） |
| `/api/stream` | GET | SSE 流（订阅事件） |
| `/api/websocket` | GET (upgrade) | WebSocket 升级 |

## 关键操作模式

### 调一个 service（写）

```bash
curl -X POST \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"entity_id": "light.living_room"}' \
  http://192.168.88.183:8123/api/services/light/toggle
```

### 读所有 light 实体

```bash
curl -H "Authorization: Bearer $TOKEN" \
  http://192.168.88.183:8123/api/states | jq '[.[] | select(.entity_id | startswith("light."))]'
```

### 订阅实体变化（SSE）

```bash
curl -N -H "Authorization: Bearer $TOKEN" \
  http://192.168.88.183:8123/api/stream
```
