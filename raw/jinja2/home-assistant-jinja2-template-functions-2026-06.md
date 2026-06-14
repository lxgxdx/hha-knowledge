# HA Jinja2 模板函数速查

> Source: Home Assistant 官方文档 — 开发者工具 → 模板 + 官方 Template 集成（基于我训练时对 HA 2024–2026 的知识整理）
> Collected: 2026-06-06
> Published: 持续维护

## 状态查询（最常用）

```jinja
{{ states('light.living_room') }}                # 当前 state（字符串）
{{ state_attr('light.living_room', 'brightness') }}  # 当前 attribute
{{ is_state('light.living_room', 'on') }}          # 是否某 state（true/false）
{{ is_state_attr('light.living_room', 'color_mode', 'color_temp') }}  # state+attr 同时匹配
```

## 时间

```jinja
{{ now() }}            # 当前本地时间（timezone-aware datetime）
{{ utcnow() }}         # UTC
{{ now().isoformat() }}# ISO 字符串
{{ as_timestamp(now()) }}  # unix 时间戳
{{ as_timestamp('2026-06-06 10:00:00') }}  # 字符串转时间戳
{{ (now() - states.sensor.last_seen.last_changed).total_seconds() }}  # 距上次变化多少秒
{{ timedelta(hours=2) }}
```

## 数字 / 字符串

```jinja
{{ 1.234 | round(2) }}       # 四舍五入
{{ 'hello' | upper }}        # 转大写
{{ 'foo bar' | replace('foo', 'baz') }}
{{ ['a', 'b'] | join(', ') }} # 拼接
{{ 'low' if is_state(...) else 'high' }}  # 三元
{{ iif(is_state(...), 'on', 'off') }}     # HA 提供的 iif
```

## 列表 / 过滤

```jinja
{{ states.light | selectattr('state', 'eq', 'on') | list | count }}  # 多少盏灯开着
{{ states | selectattr('domain', 'eq', 'sensor') | list | length }}   # 多少 sensor
{{ expand('light.living_room', 'light.kitchen') | map(attribute='state') | list }}
```

## 实体属性访问

```jinja
{{ area_entities('Living Room') }}    # 该 area 下所有 entity_id
{{ state_attr('light.x', 'friendly_name') }}
{{ states('light.x') | float(default=0) | round(1) }}  # state 可能是字符串，float 转换
```

## HA 特有全局对象

| 名称 | 类型 | 用途 |
|---|---|---|
| `states` | dict-like | 所有实体的状态（`states.sensor.x.state`） |
| `is_state(entity_id, state)` | 函数 | 状态匹配 |
| `state_attr(entity_id, attr)` | 函数 | 读 attribute |
| `now()` / `utcnow()` | datetime | 时间 |
| `area_id(entity_id)` / `area_name(entity_id)` | 函数 | 反查 area |
| `device_id(entity_id)` | 函数 | 反查 device |
| `expand(entity_ids)` | 列表 | 把 entity 展开为 state 对象列表 |
| `config` | dict | 整个 HA config 的子集 |
| `user` | dict | 当前用户 |
| `this` | dict | 当前触发实体（在 automation 模板里） |
| `trigger` | dict | 触发器负载（automation 里） |
| `iif(cond, a, b)` | 函数 | 内联 if（比 `a if cond else b` 短） |

## 调试模板

HA 开发者工具 → 模板 → 在这里测模板，右边即时渲染。
