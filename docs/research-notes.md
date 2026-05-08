# 记忆机制补充调研笔记

## 1. 图谱/时序图为什么有价值

图谱/时序图补的不是“相似文本检索”能力，而是长期记忆需要的可验证、可治理能力：

- 当前态：判断某个事实现在是否仍然成立。
- 关系：表达实体之间的多跳关系。
- 冲突：发现同一主体、同一关系、同一作用域下的互斥事实。
- 来源：记录记忆从哪条消息、哪个事件、哪个工具结果产生。
- 影响范围：删除或纠错时找到派生摘要、向量、图边和后续结论。
- 可审计：回答“为什么系统知道这个”“为什么用了这条记忆”。

一句话：向量库让记忆“找得到”，图谱/时序图让记忆“说得清、管得住、改得动、删得净”。

### 1.1 长期偏好变化

用户偏好不是永远有效的。

```text
User --prefers_doc_language--> English
valid_from = 2026-04-01
valid_to = 2026-05-08

User --prefers_doc_language--> Chinese
valid_from = 2026-05-08
valid_to = null
```

这样旧偏好不会消失，但系统知道当前有效的是中文。

### 1.2 状态变化

任务、故障、项目推进都不是静态事实，而是状态流转。

```text
TaskA --status--> Designed
valid_from = T1
valid_to = T2

TaskA --status--> InGrayRelease
valid_from = T2
valid_to = null
```

时序图可以避免把旧状态当成当前状态。

### 1.3 多实体关系

长期记忆经常涉及多个实体：

```text
UserA -> ProjectP -> ServiceS -> ConfigC -> FeatureF
```

图谱适合回答：

- 这个配置会影响哪些功能？
- 这个用户负责的项目依赖哪些服务？
- 某个服务变更会波及哪些记忆？
- 某个根因通常关联哪些指标和修复动作？

### 1.4 冲突检测

图谱里可以把冲突变成结构化规则：

```text
同一 owner + 同一 relation + 同一 scope + 有重叠 valid_time
```

处理优先级建议：

```text
用户显式声明 > 人工确认 > 系统同步 > 模型推断
新声明 > 旧声明
更具体场景 > 宽泛场景
```

### 1.5 Provenance

`provenance` 是“这条记忆从哪里来的”。

```text
Memory:m123
source = user_declared
from_message = msg_456
from_conversation = conv_789
derived_summary = summary_001
derived_vector = vec_002
```

它支撑解释、删除、审计和错误定位。

## 2. 剧本杀多结局与记忆设计

类似“剧本杀多结局”的系统，本质上是状态、事件、因果和分支的管理问题。

```text
玩家行为 -> 事件发生 -> 世界状态变化 -> 线索解锁 -> 分支推进 -> 结局判定
```

### 2.1 图谱负责关系

```text
玩家A --扮演--> 角色X
角色X --认识--> 角色Y
角色X --拥有--> 线索C
角色Y --隐瞒--> 事件E
线索C --指向--> 凶器K
事件E --导致--> 结局Z
```

### 2.2 时序图负责顺序

```text
T1: 玩家A发现线索C
T2: 玩家A选择隐瞒
T3: 玩家B质问角色Y
T4: 角色Y说谎
T5: 进入结局分支 Ending_2
```

同一关系可能只在某个阶段有效：

```text
角色X --信任--> 角色Y
valid_from = 第一幕
valid_to = 第二幕结束

角色X --怀疑--> 角色Y
valid_from = 第三幕
```

### 2.3 多结局需要分支状态

多结局不能只有一条时间线，需要 `branch_id` 或 `timeline_id`。

```text
Branch_A:
玩家公开线索 -> 众人怀疑角色Y -> 进入真相结局

Branch_B:
玩家隐瞒线索 -> 角色Y逃脱 -> 进入坏结局

Branch_C:
玩家误导他人 -> 替罪羊成立 -> 进入隐藏结局
```

事件模型可包含：

```text
event_id
branch_id
scene_id
timestamp
actor
action
affected_entities
state_delta
provenance
```

### 2.4 最佳组合

```text
向量库：找相似剧情、自然语言线索、历史对话片段
图谱：查人物、线索、事件、因果关系
时序图：判断当前剧情阶段、分支状态、结局条件
规则引擎：判定是否触发某个结局
LLM：生成自然语言叙事、NPC 反应、提示与误导
```

## 3. 图谱/时序图开源实现

### 3.1 LLM 记忆相关

- Graphiti / Zep：面向 AI Agent 的 temporal knowledge graph，内置时间有效性、事实更新、provenance 和混合检索。适合 LLM 记忆、用户画像、长期上下文、Agent 历史状态。
- FalkorDB：高性能图数据库，支持 Cypher，常作为 Graphiti 的图谱底座。

### 3.2 通用 Property Graph 数据库

- Neo4j Community：生态成熟，Cypher 好用，资料多，适合原型、知识图谱和关系查询。
- JanusGraph：Apache 2.0，适合大规模分布式图，工程复杂度较高。
- NebulaGraph：分布式图数据库，适合大规模实体关系、风控、推荐、社交关系。
- ArangoDB：多模型数据库，文档 + 图 + KV 一起做，适合记忆文档和实体关系放在一个系统里。
- Memgraph：Cypher 兼容，偏实时/流式图，适合事件流和状态变化快的场景。
- Apache AGE：PostgreSQL 扩展，让 Postgres 支持图查询，适合已有 Postgres 的 MVP。

### 3.3 RDF / 语义知识图谱

- Apache Jena / Fuseki：Java 生态，RDF、SPARQL、推理能力成熟。
- Eclipse RDF4J：Java 生态，RDF 存储、查询、推理框架。
- Virtuoso Open Source：RDF triple store，SPARQL 能力强。

RDF 类更偏标准知识工程、ontology 和 SPARQL；剧本杀/Agent 状态流这种事件驱动场景通常更适合 property graph 或事件表 + 图关系。

## 4. Cypher 是什么

Cypher 是一种图数据库查询语言，可以理解成图数据库里的 SQL。

SQL 主要查表：

```sql
SELECT * FROM users WHERE id = 1;
```

Cypher 主要查点和边：

```cypher
MATCH (u:User)-[:LIKES]->(m:Movie)
WHERE u.name = 'Alice'
RETURN m.title
```

剧本杀示例：

```cypher
MATCH (p:Player)-[:PLAYS]->(r:Role)-[:KNOWS]->(other:Role)
WHERE p.name = '张三'
RETURN r.name, other.name
```

线索链路示例：

```cypher
MATCH path = (c:Clue)-[:POINTS_TO*1..3]->(e:Event)
WHERE c.name = '染血手帕'
RETURN path
```

`*1..3` 表示查 1 到 3 跳关系。

## 5. 面向问题排查历史的记忆设计

这是记忆系统非常适合落地的场景。目标不是让 AI 记住所有日志，而是把每次排查沉淀成可复用的故障模式、诊断路径、根因证据、修复动作和验证方法。

```text
当前问题
  -> 提取症状
  -> 召回相似历史
  -> 复用诊断路径
  -> 生成排查计划
  -> 执行/人工反馈
  -> 沉淀新的排查记忆
```

### 5.1 记忆类型

| 记忆类型 | 内容 | 作用 |
| --- | --- | --- |
| 问题记忆 | 报错信息、现象、影响范围、发生时间、环境、版本 | 下次快速匹配相似问题 |
| 诊断记忆 | 当时查了哪些日志、指标、配置、代码路径 | 复用排查路径 |
| 根因记忆 | 最终根因、触发条件、关联组件 | 提高判断准确率 |
| 修复记忆 | 修了什么、改了哪个配置/代码/数据 | 复用解决方案 |
| 验证记忆 | 如何确认恢复、哪些指标回落 | 防止只修现象 |
| 反思记忆 | 哪些假设是错的、哪些信号最关键 | 减少下次绕路 |

### 5.2 TroubleshootingCase

每次排查结束后建议生成标准化 case：

```text
case_id
title
service
environment
symptoms
error_signatures
affected_metrics
timeline
suspected_causes
confirmed_root_cause
diagnosis_steps
fix_actions
verification_steps
related_configs
related_commits
related_services
confidence
status
created_at
resolved_at
provenance
```

其中 `provenance` 记录结论来自哪里：

```text
provenance:
- log query
- metric dashboard
- config diff
- git commit
- human confirmation
```

### 5.3 下次排查使用方式

```text
1. 提取症状：错误码、堆栈、接口名、服务名、时间、环境、指标异常
2. 相似问题召回：用向量找相似 case，用关键词匹配错误码/接口/配置
3. 图谱扩展：查相关服务、依赖、配置、历史根因、影响链路
4. 时序分析：对比问题发生时间附近的发布、配置、流量、依赖异常
5. 生成排查计划：按历史成功率和当前证据排序
6. 执行后反馈：记录哪些假设被证实、哪些被排除、最终根因是什么
```

### 5.4 让 AI 越排越快的反馈闭环

需要记录每个诊断步骤是否有效：

```text
diagnosis_step:
  action: 检查缓存命中率
  result: 命中根因
  cost_minutes: 3
  success: true
```

下次排序时优先推荐：

```text
高成功率 + 低成本 + 高相似度
```

而不是单纯推荐最相似的历史。

### 5.5 MVP 建议

第一阶段：

1. 每次排查结束后生成标准化 case。
2. 用向量库召回相似 case。
3. 用结构化字段过滤：服务、环境、错误码、时间、版本。
4. 让 AI 输出“相似历史 + 推荐排查顺序 + 证据来源”。
5. 人工确认最终根因和有效步骤。

第二阶段再加：

- 服务依赖图。
- 配置/发布/指标时间线。
- 根因图谱。
- 排查步骤成功率统计。
- 自动反思总结。
