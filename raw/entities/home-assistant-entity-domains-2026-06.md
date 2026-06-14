# HA 实体 Domain 速查表

> Source: Home Assistant 官方文档 entities 章节（基于训练知识 + 用户 HA 实测数据补充）
> Collected: 2026-06-06
> Published: 持续维护
> Verified against: 用户 HA 实例（192.168.88.183:8123，~1500 实体）

## 用户 HA 实例的实际分布（1499 实体）

| Domain | 数量 | 占比 |
|---|---|---|
| sensor | 682 | 45.5% |
| switch | 183 | 12.2% |
| binary_sensor | 129 | 8.6% |
| update | 112 | 7.5% |
| number | 87 | 5.8% |
| select | 74 | 4.9% |
| button | 72 | 4.8% |
| light | 48 | 3.2% |
| text | 15 | 1.0% |
| cover | 11 | 0.7% |
| input_boolean | 10 | 0.7% |
| time | 9 | 0.6% |
| fan | 9 | 0.6% |
| climate | 6 | 0.4% |
| media_player | 5 | 0.3% |
| script | 5 | 0.3% |
| camera | 4 | 0.3% |
| person | 3 | 0.2% |
| remote | 3 | 0.2% |
| tts / wake_word / automation | 各 3 | — |
| conversation / zone / input_number / device_tracker / notify / stt / weather / vacuum | 各 2 | — |
| event / input_button / sun / input_text / calendar / image / assist_satellite | 各 1 | — |

## 完整 domain 清单（HA 2026.6）

### 控 / 测

| Domain | 用途 | 常用卡 |
|---|---|---|
| `light` | 灯 | mushroom-light, tile, light, button-card |
| `switch` | 开关 | tile, mushroom-entity, button-card |
| `climate` | 空调 / 温控 | mushroom-climate, thermostat, tile |
| `cover` | 卷帘 / 车库门 | mushroom-cover, tile |
| `fan` | 风扇 | mushroom-fan, tile |
| `media_player` | 媒体 | mushroom-media-player, media-control |
| `vacuum` | 扫地机器人 | mushroom-vacuum, tile |
| `humidifier` | 加湿器 | mushroom-humidifier |
| `lock` | 锁 | mushroom-lock, tile |
| `remote` | 红外 / 通用遥控 | tile, button-card |
| `water_heater` | 热水器 | tile |
| `valve` | 阀门 | tile |

### 测 / 状态

| Domain | 用途 | 常用卡 |
|---|---|---|
| `sensor` | 数值 / 文本传感器 | sensor, statistic, statistics-graph, mushroom-entity |
| `binary_sensor` | 二值（门窗 / 移动） | entity, mushroom-entity |
| `weather` | 天气 | weather-forecast |
| `person` | 人员位置 | map, mushroom-person |
| `device_tracker` | 设备位置 | map |
| `zone` | 区域定义 | （无卡） |
| `event` | 事件 | tile |
| `calendar` | 日历 | calendar |
| `image` | 图片 | tile |
| `update` | 系统 / 设备更新 | updates, mushroom-update |

### 自动化 / 用户输入

| Domain | 用途 | 常用卡 |
|---|---|---|
| `automation` | 自动化 | tile, button-card |
| `script` | 脚本 | tile, button-card |
| `scene` | 场景 | tile, button-card |
| `input_boolean` | 用户布尔开关 | tile, mushroom-entity |
| `input_number` | 用户数值 | tile, mushroom-number |
| `input_select` | 用户选项 | tile, mushroom-select |
| `input_text` | 用户文本 | tile, mushroom-entity |
| `input_button` | 用户按钮 | tile, mushroom-entity |
| `input_datetime` | 用户日期时间 | tile, mushroom-entity |
| `timer` | 计时器 | tile |
| `counter` | 计数器 | tile |
| `date` / `time` | 日期 / 时间 | tile |
| `number` | 通用数值（与 input_number 类似，但常用于辅助集成） | mushroom-number |
| `select` | 通用选项 | mushroom-select |
| `text` | 通用文本 | tile |
| `button` | 通用按钮 | tile, button |

### 通信 / 服务

| Domain | 用途 | 常用卡 |
|---|---|---|
| `notify` | 通知 | tile |
| `tts` | 文本转语音 | tile |
| `stt` | 语音转文本 | tile |
| `conversation` | 对话 | tile |
| `assist_satellite` | 助手卫星 | tile |
| `wake_word` | 唤醒词 | tile |

### 系统

| Domain | 用途 | 常用卡 |
|---|---|---|
| `sun` | 太阳（日出日落） | tile |
| `configurator` | 配置流程 | （少用） |
| `persistent_notification` | 持久通知 | （系统） |
| `tag` | 标签扫描 | （少用） |
| `mqtt` | MQTT 原始 | （少用） |

## 推断一个 domain 的卡片策略

```
大量 sensor    → 多数用 tile + tap_action: more-info
大量 light     → mushroom-light 为主
climate        → mushroom-climate 是首选
vacuum         → mushroom-vacuum 唯一专门卡
cover          → mushroom-cover
全场景控制     → button-card 自定义 state 映射
```

## 用户 HA 启示

用户的实例**重度自动化玩家型**：sensor 占了 45%（很多自动化触发源），switch+light 加起来 230 个实体（多房间多设备），update 112 个（多集成需更新），input_* / number / select / button 一共 233 个（多自动化依赖）。**面板设计要面对**：高密度 grid、状态快速概览（用 glance / chips 卡片）、按 area 分组。
