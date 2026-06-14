# Mushroom Cards 家族 README

> Source: https://github.com/piitaya/lovelace-mushroom (clone, 2026-06-06)
> Collected: 2026-06-06
> Published: 持续维护

## 是什么

Mushroom 是一组 Lovelace 卡片集合，作者 piitaya。**核心定位** = "易于使用的组件来构建你的 HA 仪表板"。它**不追求深度定制**（那是 button-card 和 UI Lovelace Minimalist 的事）。

## 关键特性

- **每张卡都有 UI 编辑器**（不用手写 YAML）
- 内置 icon / color picker
- 0 依赖（mushroom.js 一个 bundle）
- 基于 Material UI 颜色
- Light + dark 主题
- i18n 完整

## 完整卡片列表

| type 字符串 | 用途 |
|---|---|
| `custom:mushroom-alarm-control-panel-card` | 报警面板 |
| `custom:mushroom-chips-card` | **横向 chip 行**（可放多个 entity 的紧凑状态条，2024+ 新增） |
| `custom:mushroom-climate-card` | 恒温器（温度 + 模式） |
| `custom:mushroom-cover-card` | 卷帘 / 窗帘 / 车库门 |
| `custom:mushroom-entity-card` | 通用实体（最常用） |
| `custom:mushroom-empty-card` | 占位 |
| `custom:mushroom-fan-card` | 风扇 |
| `custom:mushroom-humidifier-card` | 加湿器 |
| `custom:mushroom-light-card` | 灯（带亮度 / 色温） |
| `custom:mushroom-lock-card` | 锁 |
| `custom:mushroom-media-player-card` | 媒体播放器 |
| `custom:mushroom-number-card` | 数值（input_number / number） |
| `custom:mushroom-person-card` | 人员 |
| `custom:mushroom-select-card` | 选项（input_select / select） |
| `custom:mushroom-template-card` | **模板卡**（自定义 Jinja2 渲染） |
| `custom:mushroom-title-card` | 标题 / 分组（替代 markdown 写 title） |
| `custom:mushroom-update-card` | 系统更新 |
| `custom:mushroom-vacuum-card` | 扫地机器人 |

## Badges

- `custom:mushroom-template-badge` — 模板徽章（HA 2024.8+）

## 安装

- **HACS**：HACS → 搜索 Mushroom → 下载
- **手动**：下载 `mushroom.js` 放到 `config/www`，在 Resources 里加 `/local/mushroom.js` (type: module)

## 推荐搭配

- **Mushroom** 做"形"（统一风格的卡）
- **button-card** 做"深度定制"（极个别卡需要的状态映射 / JS 模板）
- **card-mod** 做"微调"（CSS 调边距、阴影、字体）
- **Mushroom Themes**（独立 repo）做主题色

## 与内置 tile 卡片的关系

`tile`（HA 2024.3+ 内置）的设计灵感来自 Mushroom。Mushroom 的优势：UI 编辑器更友好、卡片家族更全、模板卡更灵活。Tile 的优势：原生、零依赖、HA 团队维护。
