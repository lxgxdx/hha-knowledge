# HA 实体 Domain 速查

> Sources: HA 官方文档 + 用户 HA 实例实测（1499 实体）
> Raw: [home-assistant-entity-domains-2026-06.md](../../raw/entities/home-assistant-entity-domains-2026-06.md)

## Overview

HA 实体由 `entity_id` 唯一标识，格式 `<domain>.<object_id>`，domain 决定其能力（state 取值、service 集、属性 schema）。**选错 domain 就调错 service**（如把 `light.x` 当成 `switch.x` 调 `switch.toggle` 会失败）。

## 用户 HA 实测分布（1499 实体）

| Domain | 数量 | 占比 | 含义 |
|---|---|---|---|
| **sensor** | 682 | 45.5% | 大量传感器（温度 / 湿度 / 电量 / 上报数据） |
| **switch** | 183 | 12.2% | 开关（智能插座 / 继电器） |
| **binary_sensor** | 129 | 8.6% | 门窗 / 移动 / 烟感 |
| **update** | 112 | 7.5% | 系统 / 设备更新 |
| **number** | 87 | 5.8% | 通用数值（辅助集成） |
| **select** | 74 | 4.9% | 通用选项（辅助集成） |
| **button** | 72 | 4.8% | 通用按钮（辅助集成） |
| **light** | 48 | 3.2% | **主控目标** |
| 其它 | ~150 | 10% | 见 raw 笔记 |

**启示**：用户实例是**自动化玩家型** — 大量 sensor、update、辅助 input 实体。仪表板需要高密度 grid + 状态一眼可读。

## 完整 domain 速查

### 控 / 测（用户最关注）

| Domain | 用途 | 推荐卡 |
|---|---|---|
| `light` | 灯 | mushroom-light / tile / light |
| `switch` | 开关 | tile / mushroom-entity |
| `climate` | 空调 | mushroom-climate / thermostat |
| `cover` | 卷帘 / 车库门 | mushroom-cover / tile |
| `fan` | 风扇 | mushroom-fan / tile |
| `media_player` | 媒体 | mushroom-media-player / media-control |
| `vacuum` | 扫地机器人 | mushroom-vacuum / tile |
| `humidifier` | 加湿器 | mushroom-humidifier |
| `lock` | 锁 | mushroom-lock / tile |
| `remote` | 红外 / 通用遥控 | tile / button-card |

### 状态 / 数据

| Domain | 用途 | 推荐卡 |
|---|---|---|
| `sensor` | 数值 / 文本 | sensor / statistic / mushroom-entity |
| `binary_sensor` | 二值 | entity / mushroom-entity |
| `weather` | 天气 | weather-forecast |
| `person` | 人员位置 | mushroom-person / map |
| `device_tracker` | 设备位置 | map |
| `calendar` | 日历 | calendar |
| `update` | 更新 | updates / mushroom-update |

### 自动化 / 用户输入

| Domain | 用途 | 推荐卡 |
|---|---|---|
| `automation` | 自动化 | tile / button-card |
| `script` | 脚本 | tile / button-card |
| `scene` | 场景 | tile / button-card |
| `input_boolean` | 用户布尔 | tile / mushroom-entity |
| `input_number` | 用户数值 | mushroom-number |
| `input_select` | 用户选项 | mushroom-select |
| `input_text` | 用户文本 | tile |
| `input_button` | 用户按钮 | tile |
| `input_datetime` | 用户日期时间 | tile |
| `timer` | 计时器 | tile |
| `counter` | 计数器 | tile |
| `number` / `select` / `text` / `button` | 通用（辅助集成） | mushroom-number/select 等 |

## entity_id 命名规则

- 全小写 + 下划线
- 拼音 / 英文 / 自定义都行（HA 集成自己生成）
- 用户的命名大量用拼音：`light.fu_mu_fang_tong_deng_zhu_deng_left` = 父母房筒灯主灯左
- LLM 生成 YAML 时**不要瞎改 entity_id** — 只能选已存在的

## 推断一个 domain 的卡片策略

```
用户说"灯"   → 找所有 light.* → mushroom-light / tile
用户说"开关"  → 找所有 switch.* → tile / mushroom-entity
用户说"温控"  → 找所有 climate.* → mushroom-climate
用户说"扫地机器人" → 找 vacuum.* → mushroom-vacuum
用户说"传感器" → 找 sensor.* → tile / sensor
```

**先用 `state` / `domain` 过滤**找到实体，再选卡。

## LLM 生成提示

- LLM 写 dashboard 时，**先 `GET /api/states`** 拉真实实体列表，按 friendly_name 找
- 不要在 entity_id 上做拼写创造（不存在就 404）
- state 取值是字符串（如 `'on'` / `'off'` / `'23.5'`），调用 service 时按 service 的 data schema 传

## See Also

- [Jinja2 模板函数](../jinja2/template-functions.md) — 状态查询语法
- [HA 内置卡片总览](../cards/built-in-cards-overview.md) — 卡片选择
