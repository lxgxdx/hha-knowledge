# Home Assistant 内置 Lovelace 卡片清单

> Source: home-assistant/frontend src/panels/lovelace/cards (sparse-checkout, commit on 2026-06-06)
> Collected: 2026-06-06
> Published: 2026-06-06 (HA version at clone time: 2026.6.x)

HA frontend 的 `src/panels/lovelace/cards/` 目录列出所有内置卡片，文件名以 `hui-` 开头，剔除 `editor` 子目录后的完整清单（51 张）：

| 文件名 | 推测 type 字符串 | 用途 |
|---|---|---|
| `hui-alarm-panel-card.ts` | `alarm-panel` | 报警面板 |
| `hui-area-card.ts` | `area` | 区域卡片（聚合该 area 下所有实体） |
| `hui-button-card.ts` | `button` | 通用按钮（可调 service，可显示状态） |
| `hui-calendar-card.ts` | `calendar` | 日历事件 |
| `hui-card.ts` | （基类） | 卡片基类，不直接注册 |
| `hui-clock-card.ts` | `clock` | 时钟 |
| `hui-conditional-card.ts` | `conditional` | 条件渲染（state 满足才显示内层 cards） |
| `hui-discovered-devices-card.ts` | （内部） | 设备发现页用，dashboard 不会用 |
| `hui-distribution-card.ts` | `distribution` | 分布（饼图风格） |
| `hui-empty-state-card.ts` | （占位） | 空状态占位 |
| `hui-entities-card.ts` | `entities` | 实体列表（最常用） |
| `hui-entity-button-card.ts` | （内部） | entities card 子组件 |
| `hui-entity-card.ts` | （基类） | 通用实体卡片基类 |
| `hui-entity-filter-card.ts` | `entity-filter` | 实体过滤（按条件筛选） |
| `hui-error-card.ts` | （错误） | 配置错误时显示 |
| `hui-gauge-card.ts` | `gauge` | 仪表盘式数值 |
| `hui-glance-card.ts` | `glance` | 横向图标网格 |
| `hui-grid-card.ts` | `grid` | 多列网格 |
| `hui-heading-card.ts` | （sections 专用） | 区块标题（无 type，靠 sections 容器） |
| `hui-history-graph-card.ts` | `history-graph` | 历史折线图 |
| `hui-home-summary-card.ts` | （sections 专用） | home 策略的摘要 |
| `hui-horizontal-stack-card.ts` | `horizontal-stack` | 水平并排 |
| `hui-humidifier-card.ts` | `humidifier` | 加湿器 |
| `hui-iframe-card.ts` | `iframe` | 内嵌网页 |
| `hui-light-card.ts` | `light` | 灯（亮度 + 色温） |
| `hui-logbook-card.ts` | `logbook` | 活动日志 |
| `hui-map-card.ts` | `map` | 地图（人员 / 设备位置） |
| `hui-markdown-card.ts` | `markdown` | Markdown 文本 |
| `hui-media-control-card.ts` | `media-control` | 媒体播放器 |
| `hui-picture-card.ts` | `picture` | 静态图 |
| `hui-picture-elements-card.ts` | `picture-elements` | 图上叠加 icon / state-badge |
| `hui-picture-entity-card.ts` | `picture-entity` | 图 + 状态 |
| `hui-picture-glance-card.ts` | `picture-glance` | 图 + 横向图标 |
| `hui-plant-status-card.ts` | `plant-status` | 植物健康 |
| `hui-recovery-mode-card.ts` | （内部） | 恢复模式占位 |
| `hui-repairs-card.ts` | `repairs` | 修复问题列表 |
| `hui-sensor-card.ts` | `sensor` | 传感器数值 |
| `hui-shopping-list-card.ts` | `shopping-list` | 购物清单 |
| `hui-shortcut-card.ts` | `shortcut` | 快捷方式（快捷场景触发） |
| `hui-shortcut-card-defaults.ts` | （工具） | shortcut 默认值 |
| `hui-stack-card.ts` | （基类） | stack 基类 |
| `hui-starting-card.ts` | `starting` | 入门引导 |
| `hui-statistic-card.ts` | `statistic` | 长期统计数值 |
| `hui-statistics-graph-card.ts` | `statistics-graph` | 长期统计图 |
| `hui-thermostat-card.ts` | `thermostat` | 恒温器（圆环 + 滑块） |
| `hui-tile-card.ts` | `tile` | **2024.3+ 新版主力卡片**（轻量、自带 icon/state/动作） |
| `hui-todo-list-card.ts` | `todo-list` | 待办清单 |
| `hui-toggle-group-card.ts` | （内部） | |
| `hui-updates-card.ts` | `updates` | 系统更新 |
| `hui-vertical-stack-card.ts` | `vertical-stack` | 垂直堆叠 |
| `hui-weather-forecast-card.ts` | `weather-forecast` | 天气预报 |

## 容器型 / 布局型卡片

- `vertical-stack` / `horizontal-stack` — 堆叠容器
- `grid` — 等宽网格（每行 N 列，列内 stack）
- `conditional` — 条件渲染
- `markdown` — 自由布局 / 标题 / 注释

## 2024.3+ 推荐的现代卡片

- `tile` — 单实体控制卡，替代旧 `button` + `entities` 的多数场景
- `heading` — sections 视图中的纯标题卡片
- `grid_options` — sections 视图中控制每张卡跨几列几行

## 内置元素的 picture-elements 子类型

`picture-elements` 卡片允许叠加这些元素（`src/panels/lovelace/elements/`）：

- `state-badge` — 圆形状态指示
- `state-icon` — 图标随状态变化
- `state-label` — 文本随状态变化
- `icon` — 静态图标
- `image` — 静态图
- `service-button` — 点击调 service
- `conditional` — 元素级条件渲染
