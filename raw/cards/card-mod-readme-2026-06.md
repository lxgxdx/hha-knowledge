# card-mod README

> Source: https://github.com/thomasloven/lovelace-card-mod (clone, 2026-06-06)
> Collected: 2026-06-06
> Published: 持续维护

## 是什么

Lovelace 卡片 **CSS 注入器**。给任何卡片加 `card_mod.style: <CSS>` 块，样式即时生效。是 HA 仪表板"皮肤"层的事实标准。

## 安装

HACS → 搜索 card-mod → 下载。**建议同时**加到 `configuration.yaml`：

```yaml
frontend:
  extra_module_url:
    - /hacsfiles/lovelace-card-mod/card-mod.js?v4.2.0
```

作为 **frontend module** 加载比作为 **lovelace resource** 加载性能更好，也能对非-lovelace 面板（如侧边栏）生效。

## 用法

```yaml
- type: tile
  entity: light.living_room
  card_mod:
    style: |
      ha-card {
        --ha-card-background: teal;
        color: var(--primary-color);
        border-radius: 16px;
      }
```

## 主题级别

`card-mod` 还支持 `card_mod.theme: <CSS>` 注入到所有卡片的 host 元素 — 适合做全局主题调整（圆角、间距、字体）。

## HA 主题 CSS 变量

card-mod 可以读写 HA 主题的 CSS 变量：

```yaml
card_mod:
  style: |
    ha-card {
      --ha-card-background: #1e293b;
      --primary-color: #60a5fa;
      --secondary-text-color: #cbd5e1;
    }
```

## 作用范围

- 标准 HA 卡（hui-*-card）—— 通过 hui-card 元素的 shadowRoot
- 自定义卡（含 ha-card 元素）—— 直接注入 ha-card
- 2026.x 4.2.0+ 检测重复 patch 并报警

## 常见用途

- 改圆角（默认 12px → 16/24）
- 改背景色（按状态变色）
- 改内边距
- 改字体
- 按状态隐藏/显示元素（`{% if is_state(...) %}`）
