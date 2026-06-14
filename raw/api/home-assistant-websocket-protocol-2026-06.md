# HA WebSocket 协议

> Source: Home Assistant 官方文档 developers.home-assistant.io/docs/api/websocket（基于训练知识）
> Collected: 2026-06-06
> Published: 持续维护

## 端点

`/api/websocket` — 与 REST 同源，HTTP upgrade 到 WebSocket。

## 鉴权

握手完成后 HA 发 `{type: "auth_required"}` 消息，客户端必须回 `{type: "auth", access_token: "<long_lived>"}` 或 `{type: "auth", api_password: "..."}`。

成功后 HA 发 `{type: "auth_ok"}`，可以开始发命令。

## 消息格式

所有消息都是 JSON 对象。**有两种**：

- **Command** (client → server)：带 `id` 字段（递增整数），期望 `type: "result"` 响应
- **Event** (server → client)：不带 `id`，单向推送

## 关键命令（写端点 — 必须 confirm）

| 命令 type | 用途 |
|---|---|
| `lovelace/config` | **读** 当前 dashboard config（GET 替代，REST 404 时用） |
| `lovelace/config/save` | **写** 推 config 到 storage-mode dashboard（POST 替代） |
| `lovelace/dashboards/list` | 列所有仪表板（2024.2+ 多仪表板） |
| `lovelace/dashboards/create` | 新建仪表板（**写**） |
| `lovelace/dashboards/update` | 改仪表板元数据（**写**） |
| `lovelace/dashboards/delete` | 删仪表板（**写**） |
| `call_service` | 调 service（**写**） — REST 替代 |

## 关键事件（server → client）

| 事件 type | 用途 |
|---|---|
| `state_changed` | 实体 state 变化（最常用） |
| `themes_updated` | 主题变化 |
| `lovelace_updated` | dashboard config 变化（多客户端同步） |
| `core_config_updated` | HA 配置变化 |
| `result` | 命令响应（含 `success: true/false`） |

## 读 lovelace config 示例

```js
// 连接 → auth → 读 config
ws.send(JSON.stringify({id: 1, type: "lovelace/config"}));
// → ws 收到 {id: 1, type: "result", success: true, result: <LovelaceConfig>}
```

## 写 dashboard config 示例

```js
ws.send(JSON.stringify({
  id: 2,
  type: "lovelace/config/save",
  config: { /* 完整 LovelaceConfig 对象 */ }
}));
// → ws 收到 {id: 2, type: "result", success: true}
// 注意：此命令要求 dashboard 模式为 storage，且是默认 dashboard
```

## 订阅实体变化示例

```js
ws.send(JSON.stringify({
  id: 3,
  type: "subscribe_events",
  event_type: "state_changed"
}));
// → ws 持续推 {id: 3, type: "event", event: {event_type: "state_changed", data: {entity_id, new_state, old_state}}}
```

## 鉴权伪代码

```js
const ws = new WebSocket('ws://192.168.88.183:8123/api/websocket');
ws.onmessage = (e) => {
  const msg = JSON.parse(e.data);
  if (msg.type === 'auth_required') {
    ws.send(JSON.stringify({type: 'auth', access_token: TOKEN}));
  } else if (msg.type === 'auth_ok') {
    ws.send(JSON.stringify({id: 1, type: 'lovelace/config'}));
  } else if (msg.type === 'result' && msg.id === 1) {
    console.log(msg.result);
  }
};
```

## Node.js 用法（与 ha-ai-designer 相关）

- 浏览器：原生 `WebSocket`
- Node.js v22：`ws` npm 包（`ws://192.168.88.183:8123/api/websocket`）
- Next.js：建议在 daemon 端用 `ws` 包维护一个长连接池，前端只走 daemon REST
