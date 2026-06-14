# layout-card README

> Source: https://github.com/thomasloven/lovelace-layout-card (clone, 2026-06-06)
> Collected: 2026-06-06
> Published: 持续维护

## 是什么

让你**精确控制 masonry / horizontal / vertical / grid** 四种视图布局的列宽、最大列数、卡片位置。是 sections 视图（HA 2024.3+）之前的"高阶布局"标准方案。

## 四种 layout

- `custom:masonry-layout` — 列宽固定（默认 300px），按列填充
- `custom:horizontal-layout` — 水平排卡片（高相等）
- `custom:vertical-layout` — 垂直排
- `custom:grid-layout` — 严格网格（每行等高）

## 视图级使用

```yaml
views:
  - title: Home
    type: custom:masonry-layout
    layout:
      width: 300
      max_cols: 10
    cards: ...
```

## 卡片级使用

```yaml
- type: custom:layout-card
  layout_type: custom:masonry-layout
  layout:
    width: 300
    max_cols: 10
  cards: ...
```

## 卡片内 view_layout 微调

```yaml
- type: entities
  entities:
    - light.bed_light
  view_layout:
    column: 2   # 强制放第 2 列
```

## layout-break 卡片

```yaml
- type: custom:layout-break
```

用来在 masonry 布局里强制换列（开始新列）。

## 局限

- `layout-card` 是**一张卡** — 不能比其父卡更宽
- 在 panel 视图（`panel: true`）里最有用
- 2024.3+ 后 HA 引入原生 `sections` 视图 + `grid_options`，很多场景下不再需要 layout-card
