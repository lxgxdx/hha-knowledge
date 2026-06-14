# Lovelace 视图布局与配置结构

> Source: home-assistant/frontend src/panels/lovelace/views (sparse-checkout, 2026-06-06)
> Collected: 2026-06-06
> Published: 2026-06-06

## 视图布局类型（4 种）

来自 `src/panels/lovelace/views/const.ts`：

```ts
export const MASONRY_VIEW_LAYOUT = "masonry";   // 默认（旧视图）
export const PANEL_VIEW_LAYOUT = "panel";
export const SIDEBAR_VIEW_LAYOUT = "sidebar";
export const SECTIONS_VIEW_LAYOUT = "sections";  // 2024.3+ 新版推荐
```

## 视图类型判定逻辑

来自 `src/panels/lovelace/views/get-view-type.ts`：

```ts
export const getViewType = (config?: LovelaceViewConfig): string => {
  if (config?.type) {
    return config.type;          // 显式声明优先
  }
  if (config?.panel) return PANEL_VIEW_LAYOUT;     // 旧 API，用 panel: true
  if (config?.sections) return SECTIONS_VIEW_LAYOUT; // 2024.3+
  if (config?.cards) return MASONRY_VIEW_LAYOUT;     // 最老 API
  return SECTIONS_VIEW_LAYOUT;                       // 全无 → 默认 sections
};
```

## 各种 layout 适用场景

| Layout | 数据结构 | 适用场景 |
|---|---|---|
| **masonry** | `cards: [...]` 顶层数组 | 旧项目、卡片高度不等希望错落布局；不支持 `grid_options` |
| **sections** | `sections: [{type: "grid", cards: [...]}, ...]` 网格容器 | 2024.3+ 推荐；明确控制每张卡的 `grid_options: {columns, rows}` 跨度 |
| **panel** | `panel: true` + 单张大卡 | 单页控制中心（如空调大屏） |
| **sidebar** | `sidebar: [...]` + 主区 | 边栏 + 主区两栏（旧 API，保留兼容） |

## sections 视图的最小结构

```yaml
- type: sections       # 可省略（默认）
  max_columns: 4       # 网格最多几列
  sections:
    - type: grid       # 区块也是 grid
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

## sections 视图的 grid_options

每张卡可设 `grid_options: {columns: N, rows: M}`：

```yaml
- type: weather-forecast
  grid_options:
    columns: 2          # 占 2 列
    rows: 1             # 1 行
```

默认未设置时，1×1 占用单格。`max_columns` 在视图级别决定最大列数（HA 按窗口宽度动态调整）。

## 视图级字段

```yaml
- title: 客厅             # 顶部 tab 标题
  path: living-room       # URL 路径（可选，默认从 title 自动 slugs）
  icon: mdi:sofa          # sidebar 图标
  theme: midnight         # 主题（如果配置了）
  background: ./bg.jpg    # 背景图
  visible:                # 全视图可见性
    - user: <user_id>
  cards: [...]            # masonry / sections 视图下
  panel: true             # panel 视图
  sidebar: [...]          # sidebar 视图
  sections: [...]         # sections 视图
```

## 视图 vs 仪表板

- 一个**仪表板 (dashboard)** 由 `views: [...]` 数组组成
- 一个仪表板可以是 **storage 模式**（HA 内部存为 `.storage/lovelace_*`）或 **yaml 模式**（用户写的 `ui-lovelace.yaml`）
- 多仪表板：HA 2024.2+ 实验开关 `lovelace_dashboards`

## Dashboard 根字段

```yaml
title: 我的家                  # dashboard 标题（tab 标题前）
views:                          # 视图列表（必填）
  - title: 客厅
    cards: [...]
  - title: 卧室
    cards: [...]
background: ./bg.jpg           # dashboard 背景
theme: midnight                 # 主题
```
