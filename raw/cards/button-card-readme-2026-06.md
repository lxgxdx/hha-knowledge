# button-card README

> Source: https://github.com/custom-cards/button-card (clone, 2026-06-06)
> Collected: 2026-06-06
> Published: 持续维护（最新 stable 见 GitHub releases）

## 是什么

Lovelace 自定义卡片 `custom:button-card`，几乎可以控制任何 entity，配置项极多。

## 核心能力

- 适用于任何 entity
- 6 种 tap/hold/double_click 动作：`none`、`toggle`、`more-info`、`navigate`、`url`、`assist`、`call-service`
- **icon tap action** — 点 icon 而非卡片本身触发不同动作
- **momentary actions** — `press_action` / `release_action`
- 3 个 button-card 自定义动作：`javascript`、`multi-actions`、`toast`
- 状态显示（可选）
- 自定义颜色 / 跟随 light RGB / 色温
- 自定义状态映射（state → color / icon / style）
- icon / 宽 / 高 / 宽高比都自定义
- **JavaScript 模板支持**
- 自定义 icon、CSS 样式
- 多种布局
- sensor 单位可重定义或隐藏
- 2 种 color_type：`icon`（只染 icon）、`card`（染整张卡，自动对比文字色）
- 闪烁动画、icon 旋转动画
- 敏感动作的确认弹窗
- 密码 / PIN 保护
- iOS 触觉反馈

## 基本用法

```yaml
- type: custom:button-card
  entity: light.living_room
  name: 客厅灯
  icon: mdi:lightbulb
  tap_action:
    action: toggle
```

## 状态映射示例

```yaml
- type: custom:button-card
  entity: vacuum.xiaomi
  state:
    - value: 'cleaning'
      color: green
      icon: mdi:broom
    - value: 'docked'
      color: grey
      icon: mdi:battery
    - value: 'error'
      color: red
      icon: mdi:alert
```

## 重要资源

- Stable 文档：https://custom-cards.github.io/button-card/
- 论坛：https://community.home-assistant.io/t/lovelace-button-card/65981
- 在 HA 社区地位：**通用控制卡之王**，几乎所有 HACS 用户必装
