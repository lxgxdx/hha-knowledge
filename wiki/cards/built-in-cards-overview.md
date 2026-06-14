# HA 内置 Lovelace 卡片总览

> Sources: home-assistant/frontend src/panels/lovelace/cards (commit 2026-06); home-assistant.io docs
> Raw: [home-assistant-built-in-cards-2026-06.md](../../raw/cards/home-assistant-built-in-cards-2026-06.md)

## Overview

HA frontend 在 `src/panels/lovelace/cards/` 维护 **51 张内置卡片**（剔除 editor 子目录后）。卡片以 `hui-` 开头命名，运行时按 `type` 字符串注册。LLM 生成 dashboard YAML 时，`type` 字符串是核心契约 — 写错一个字符，HA 会渲染 error 卡。

## 分类：按"用得多不多"分

### 主力卡（覆盖 80% 场景）

- `tile` — 2024.3+ 推荐的单实体卡，自带 icon / state / 动作；可作"现代 button-card 替代品"
- `entities` — 多实体列表（最常见的"总览"卡）
- `button` — 通用按钮（轻量触发器）
- `markdown` — 自由布局、标题、注释
- `glance` — 横向图标网格（多设备一眼概览）
- `vertical-stack` / `horizontal-stack` — 容器（堆叠卡片）
- `grid` — 等宽网格容器
- `conditional` — 条件渲染容器
- `picture-glance` / `picture-entity` / `picture-elements` — 图 + 状态组合
- `light` — 灯控制（亮度 + 色温）
- `thermostat` / `humidifier` — 温湿度（圆环 + 滑块）
- `weather-forecast` — 天气预报
- `history-graph` / `statistics-graph` — 图表

### 专用卡

- `alarm-panel` — 报警面板
- `calendar` — 日历事件
- `map` — 地图
- `media-control` — 媒体播放器
- `plant-status` — 植物健康
- `shopping-list` — 购物清单
- `todo-list` — 待办
- `logbook` — 活动日志
- `updates` — 系统更新
- `repairs` — 修复问题
- `iframe` — 内嵌网页
- `sensor` / `gauge` / `statistic` — 数值卡

### sections 视图专用（2024.3+）

- `heading` — 纯标题卡片（仅 sections 视图）
- `home-summary` — home 策略的摘要（自动生成）

### 容器与基础（一般不直接用）

- `card` / `entity-card` / `stack-card` — 基类
- `error` / `empty-state` / `recovery-mode` — 占位
- `discovered-devices` / `starting` — 内部用

## 容器型卡片速记

| 容器 | 何时用 |
|---|---|
| `vertical-stack` | 卡片上下堆（最通用容器） |
| `horizontal-stack` | 卡片左右并排（高相等） |
| `grid` | 等宽 N 列网格 |
| `conditional` | 条件满足才显示内层 |
| `markdown` | 排版用，兼做注释 / 链接 |

## 选择卡片的决策树

```
单一实体要"控制 + 状态"？
├─ 灯 → mushroom-light-card 或 light
├─ 温控 → mushroom-climate-card 或 thermostat
├─ 媒体 → mushroom-media-player-card 或 media-control
├─ 卷帘 → mushroom-cover-card
├─ 加湿 → mushroom-humidifier-card
├─ 人员 → mushroom-person-card
├─ 数值 → tile
├─ 通用 → mushroom-entity-card 或 tile
└─ 极度自定义 → button-card

多实体一组？
├─ 同 domain 一组 → glance（横向）
├─ 不同 domain 列表 → entities
├─ 异类紧凑行 → mushroom-chips-card（HACS）
└─ 详细分组 → entities 嵌套 vertical-stack

图表？
├─ 实时数据折线 → history-graph
├─ 长期统计 → statistics-graph
├─ 仪表盘 → gauge
└─ 复杂图表 → apexcharts-card（HACS）

特殊场景？
├─ 地图 → map
├─ 日历 → calendar
├─ 框架嵌入 → iframe
└─ 自由排版 → markdown
```

## 2024.3+ 重要变化

- **tile 取代 button-card 部分场景** — 官方推荐新手用 tile
- **sections 视图取代 layout-card 部分场景** — 官方 grid_options 更直接
- **picture-elements 仍稳定** — 给静态图叠加 icon / state-badge / 按钮

## LLM 生成提示

当你（LLM）写 dashboard YAML 时，**只用你确定存在的 type**。`tile` / `entities` / `button` / `vertical-stack` / `grid` / `conditional` / `markdown` / `picture-entity` 是最稳的。内置专用卡（light, thermostat, weather-forecast, history-graph）也都稳。任何"听起来像"的 type（如 `card`、`card-list`）都是错的。

## See Also

- [HACS 自定义卡片综述](hacs-custom-cards.md)
- [视图布局与 YAML 结构](../dashboard-yaml/view-layouts.md)
- [Jinja2 模板函数](../jinja2/template-functions.md)
