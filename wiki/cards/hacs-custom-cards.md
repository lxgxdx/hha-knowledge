# HACS 主流自定义卡片综述

> Sources: custom-cards/button-card, piitaya/lovelace-mushroom, thomasloven/lovelace-card-mod, thomasloven/lovelace-layout-card
> Raw: [button-card-readme-2026-06.md](../../raw/cards/button-card-readme-2026-06.md); [mushroom-cards-readme-2026-06.md](../../raw/cards/mushroom-cards-readme-2026-06.md); [card-mod-readme-2026-06.md](../../raw/cards/card-mod-readme-2026-06.md); [layout-card-readme-2026-06.md](../../raw/cards/layout-card-readme-2026-06.md)

## Overview

HA 内置卡片在"统一易用"上做得好，但在"风格定制 / 状态映射 / CSS 微调"上需要 HACS。这四张卡覆盖了 HACS 生态的 95% 用法。

## 四张卡片的定位

| 卡片 | 装它做什么 | 不装会怎样 |
|---|---|---|
| **mushroom** | 统一风格的 entity / climate / light / cover 等家族卡 | 用内置 tile + 各种 state 调样式（费时） |
| **button-card** | 状态映射、JS 模板、PIN 保护、复杂颜色逻辑 | 用 tile 拼，配置重复 |
| **card-mod** | 任意卡注入 CSS，改圆角、阴影、字体、动画 | 改不到 card 的内部样式 |
| **layout-card** | masonry / horizontal / vertical / grid 视图细调 | 用 sections 视图 + grid_options 替代（2024.3+） |

## Mushroom：单卡覆盖最广

`piitaya/lovelace-mushroom` 维护 19 张专属卡（见 [Mushroom README](../../raw/cards/mushroom-cards-readme-2026-06.md)）。安装后**所有 dashboard 卡保持视觉一致**，主题色由 Mushroom 决定。

最常用：
- `custom:mushroom-entity-card` — 通用实体
- `custom:mushroom-light-card` — 灯（带亮度条）
- `custom:mushroom-climate-card` — 温控
- `custom:mushroom-template-card` — Jinja2 模板渲染
- `custom:mushroom-chips-card` — 横向 chip 行（紧凑概览）
- `custom:mushroom-title-card` — 标题（替代 markdown 写 title）

依赖：装好 Mushroom 后建议装 **Mushroom Themes**（独立 repo）配合。

## button-card：状态映射之王

`custom:button-card` 适合**一张卡上需要展示复杂 state 映射**的场景。例：扫地机器人 `cleaning` / `docked` / `error` / `returning` 各有不同颜色和图标。

核心能力：
- `state: [{value, color, icon, style}, ...]` 数组
- `tap_action: {action: 'toggle' | 'call-service' | 'navigate' | 'more-info' | 'url' | 'assist' | 'javascript' | 'multi-actions' | 'toast'}`
- `hold_action` / `double_tap_action` — 多种手势
- `press_action` / `release_action` — 按住 / 松开（灯调光）
- `icon_tap_action` — 点 icon 而非卡片本体
- JS 模板支持（`javascript: '...'`）
- `color_type: card` 时**自动对比文字色**

何时不用 button-card：单 entity 简单 toggle — 用 `tile` 就够了，配置短 5 倍。

## card-mod：CSS 注入层

给**任何**卡片加：

```yaml
- type: tile
  entity: light.living_room
  card_mod:
    style: |
      ha-card { border-radius: 16px; --ha-card-background: #1e293b; }
```

**强烈建议**装为 frontend module（`configuration.yaml` 的 `frontend.extra_module_url`）而非 lovelace resource — 性能更好，且能改侧边栏等非-lovelace 面板。

主题级 card-mod：在 theme YAML 里加 `card-mod-theme: <CSS>` 即可全局生效。

## layout-card：精细布局（已被 sections 部分替代）

在 2024.3+ 之前是**唯一**能调列宽 / 列数 / 卡片位置的工具。2024.3+ 后 HA 原生 `sections` 视图 + `grid_options` 已覆盖 80% 场景，layout-card 用得少。

何时仍用 layout-card：
- 老项目迁不过来
- `custom:horizontal-layout` / `custom:vertical-layout` / `custom:grid-layout` 视图级
- `view_layout: {column: 2}` 强制卡片位置

## 四张卡的关系

```
dashboard 视图级布局
├─ 2024.3+：sections + grid_options（HA 原生）
└─ 2024.3 之前：layout-card（HACS）

单卡风格
├─ 简单单 entity：tile（HA 内置）
├─ 统一风格家族：mushroom（HACS）
├─ 状态映射复杂：button-card（HACS）
└─ 改色 / 圆角 / 阴影：card-mod（HACS）— 给上述任何卡加 CSS
```

## LLM 生成提示

- 默认**先考虑 mushroom 家族**（视觉一致 + 维护好）
- **按需补 button-card**（每张卡需要 state 映射时）
- **必加 card-mod**（统一圆角、间距、字体）
- 不主动用 layout-card（除非用户在 sections 视图中无法达成）
- 用户没装 HACS 时**降级到内置 tile / entities**

## See Also

- [HA 内置卡片总览](built-in-cards-overview.md)
- [视图布局与 YAML 结构](../dashboard-yaml/view-layouts.md)
