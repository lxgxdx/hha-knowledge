# Lovelace 视图布局与 YAML 结构

> Sources: home-assistant/frontend src/panels/lovelace/views (2026-06)
> Raw: [home-assistant-view-layouts-2026-06.md](../../raw/dashboard-yaml/home-assistant-view-layouts-2026-06.md)

## Overview

Lovelace 仪表板 = dashboard（顶层）+ views（数组）+ view（单视图）。一个 view 是一种**布局（layout）**。HA 2024.3+ 引入 `sections` 布局是分水岭 —— 之前是 masonry / panel / sidebar，之后推荐 sections。

## 4 种 layout 速记

| layout | 数据结构 | 何时用 |
|---|---|---|
| **masonry** | `cards: [...]` 数组 | 旧项目；卡片高度不等希望错落 |
| **sections** | `sections: [{type: grid, cards: [...]}]` | 2024.3+ 推荐；显式 grid_options |
| **panel** | `panel: true` + 单张大卡 | 单页大屏（如客厅控制中心） |
| **sidebar** | `sidebar: [...]` + 主区 | 边栏 + 主区（旧 API，保留兼容） |

## 视图类型自动判定

HA 按以下规则自动判定（`getViewType` 逻辑）：

1. 显式 `type` 字段 → 用它
2. `panel: true` → panel
3. `sections: [...]` → sections
4. `cards: [...]` → masonry
5. 全无 → sections（**默认**）

## sections 视图（2024.3+ 推荐）

最小结构：

```yaml
views:
  - title: 客厅
    type: sections       # 可省略（默认就是 sections）
    max_columns: 4       # 最多 4 列
    sections:
      - type: grid       # 区块本身也是 grid
        cards:
          - type: tile
            entity: light.living_room
          - type: tile
            entity: switch.kitchen
          - type: heading
            heading: 场景
          - type: tile
            entity: script.movie_mode
```

每张卡可设 `grid_options` 控制跨几列几行：

```yaml
- type: weather-forecast
  grid_options:
    columns: 2   # 占 2 列
    rows: 1
```

`max_columns` 在视图级；HA 按窗口宽度动态调整。

## masonry 视图（旧 / 兼容）

```yaml
views:
  - title: 客厅
    cards:
      - type: entities
        entities: [light.living_room, light.kitchen]
      - type: map
```

## panel 视图

```yaml
views:
  - title: 控制中心
    panel: true
    cards:
      - type: vertical-stack
        cards:
          - type: tile
            entity: climate.living_room
          - type: tile
            entity: light.all
```

## 视图级通用字段

| 字段 | 说明 |
|---|---|
| `title` | tab 标题 |
| `path` | URL 路径（默认从 title slug） |
| `icon` | sidebar 图标（mdi:xxx） |
| `theme` | 主题（与 HA theme 系统配合） |
| `background` | 背景图 URL |
| `visible` | 用户 ID 列表（仅这些用户能看） |

## 卡片级通用字段

| 字段 | 说明 |
|---|---|
| `type` | 卡片类型（必填） |
| `card_mod` | card-mod 注入 CSS |
| `view_layout` | layout-card 用，控制位置 |
| `grid_options` | sections 视图用，控制行列跨度 |

## LLM 生成提示

- **新项目**默认 sections 视图 + grid_options
- 老 masonry 视图：用户没明确要 sections 时保持
- 每张卡必须有 `type` 字段
- LLM 容易犯的错：把 `cards` 和 `sections` 混在一个 view 下（**不行**），或忘了 `type` 字段

## See Also

- [HA 内置卡片总览](../cards/built-in-cards-overview.md)
- [HACS 自定义卡片综述](../cards/hacs-custom-cards.md)
- [实体 domain 速查表](../entities/domain-cheatsheet.md)
