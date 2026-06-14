# HA Jinja2 模板函数速查

> Sources: HA 官方 Template 文档 + 开发者工具 → 模板
> Raw: [home-assistant-jinja2-template-functions-2026-06.md](../../raw/jinja2/home-assistant-jinja2-template-functions-2026-06.md)

## Overview

HA 模板 = 标准 Jinja2 + 一组 HA 提供的全局对象和函数。最常在以下场景出现：
- `entity: light.x` 配 `state: [...]` 的 state 映射（button-card / mushroom-template-card）
- `card_mod.style` 里 `{% if %}` 块
- HA 自动化 trigger / condition
- Mushroom `custom:mushroom-template-card` 的主战场

## 状态查询（最高频）

```jinja
{{ states('light.living_room') }}                       # 当前 state（字符串）
{{ state_attr('light.living_room', 'brightness') }}     # 读 attribute
{{ is_state('light.living_room', 'on') }}               # 状态匹配（true/false）
{{ is_state_attr('light.living_room', 'color_mode', 'color_temp') }}
```

## 时间

```jinja
{{ now() }}                                              # 本地时间 datetime
{{ utcnow() }}                                           # UTC
{{ as_timestamp(now()) }}                                # unix 时间戳
{{ (now() - states.sensor.x.last_changed).total_seconds() }}  # 距上次变化多少秒
{{ timedelta(hours=2) }}
```

## 数字 / 字符串

```jinja
{{ 1.234 | round(2) }}
{{ 'hello' | upper }}
{{ ['a', 'b'] | join(', ') }}
{{ iif(is_state(...), 'on', 'off') }}    # HA 提供的 iif
```

## 列表 / 过滤

```jinja
{{ states.light | selectattr('state', 'eq', 'on') | list | count }}
{{ states | selectattr('domain', 'eq', 'sensor') | list | length }}
{{ expand('light.living_room', 'light.kitchen') | map(attribute='state') | list }}
```

## HA 全局对象

| 名称 | 类型 | 用途 |
|---|---|---|
| `states` | dict-like | 所有实体（`states.sensor.x.state`） |
| `is_state(id, st)` | 函数 | 状态匹配 |
| `state_attr(id, attr)` | 函数 | 读 attribute |
| `now()` / `utcnow()` | datetime | 时间 |
| `area_id(id)` / `area_name(id)` | 函数 | 反查 area |
| `device_id(id)` | 函数 | 反查 device |
| `expand(ids)` | 列表 | entity → state 对象 |
| `config` | dict | HA config 子集 |
| `iif(cond, a, b)` | 函数 | 内联 if |
| `as_timestamp(...)` | 函数 | → unix 时间戳 |

## 调试

**HA 开发者工具 → 模板** 是测试模板的沙箱，左写右即出结果。

## 典型用例

### mushroom-template-card 算一个指标的"开灯数 / 总数"

```yaml
- type: custom:mushroom-template-card
  primary: "{{ states.light | selectattr('state', 'eq', 'on') | list | count }} 盏灯亮着"
  secondary: "共 {{ states.light | list | length }} 盏"
  icon: mdi:lightbulb-group
  entity: light.living_room
```

### button-card 状态映射

```yaml
- type: custom:button-card
  entity: sensor.outdoor_temp
  show_state: true
  state:
    - operator: template
      value: |
        {{ states('sensor.outdoor_temp') | float(0) < 0 }}
      styles:
        card:
          - background: blue
```

### card-mod 按状态改色

```yaml
- type: tile
  entity: binary_sensor.front_door
  card_mod:
    style: |
      ha-card {
        {% if is_state('binary_sensor.front_door', 'on') %}
          --ha-card-background: red;
        {% else %}
          --ha-card-background: green;
        {% endif %}
      }
```

## LLM 生成提示

- **状态查询用 `states()` / `is_state()` / `state_attr()`**（不要写 `{{ states.sensor.x.state }}`，虽然等价但前者更清晰）
- 时间计算用 `timedelta` 和 `as_timestamp`
- 列表操作多用 `selectattr` + `list | count/length`
- 三元用 `iif()`，比 `a if cond else b` 短

## See Also

- [实体 domain 速查表](../entities/domain-cheatsheet.md) — 知道 entity_id 怎么写
- [HA 内置卡片总览](../cards/built-in-cards-overview.md) — 哪些卡支持模板
