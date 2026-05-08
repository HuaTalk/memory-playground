# LLM 混合记忆机制调研方案

## 目标边界

本次调研面向“短期 + 长期 + 可检索知识”的混合记忆机制，产出技术设计与落地路线。

核心问题：

- 记什么：当前上下文、用户显式偏好、历史交互事实、可复用知识、任务反思。
- 怎么记：同步轻写入 + 异步抽取、摘要、去重、建索引。
- 怎么取：多路召回、权限过滤、重排、压缩后注入上下文。
- 怎么管：冲突、过期、删除、授权、隐私、审计、成本与延迟。

## 推荐总体架构

```mermaid
flowchart TD
    userTurn["User Turn"] --> workingMemory["Working Memory"]
    workingMemory --> memoryReader["Memory Reader"]
    memoryReader --> policyFilter["ACL Purpose Filter"]
    policyFilter --> hybridRecall["Hybrid Recall"]
    hybridRecall --> rerankCompress["Rerank And Compress"]
    rerankCompress --> promptContext["Prompt Context"]
    promptContext --> llmAnswer["LLM Answer"]
    llmAnswer --> memoryWriter["Memory Writer"]
    memoryWriter --> episodicStore["Episodic Store"]
    memoryWriter --> semanticStore["Semantic Store"]
    memoryWriter --> reflectionStore["Reflection Store"]
    episodicStore --> hybridRecall
    semanticStore --> hybridRecall
    reflectionStore --> hybridRecall
```

建议分为四类记忆：

- 短期记忆：当前会话、最近轮次、工具调用结果、临时 scratchpad，优先放上下文或缓存，带 TTL。
- 情节记忆：某次交互发生了什么，保留时间、来源、会话、原文引用，用于追溯和时间推理。
- 语义记忆：稳定事实、用户偏好、领域知识、摘要片段，用于跨会话召回。
- 反思记忆：从多条情节中归纳出的经验、策略、失败教训，必须保留依据来源，避免把反思当事实。

## 存储与检索设计

存储分工：

- 关系库：用户、租户、权限、同意状态、版本、状态、审计、结构化元数据。
- 向量库：语义近邻检索，存摘要片段、偏好、历史交互描述，并配合元数据过滤。
- 图谱或时序图：实体关系、事实有效期、冲突检测、多跳关系和 provenance。
- 缓存：会话工作集、近期召回结果、热点用户摘要和中间结果。

检索流程：

- Query 理解当前意图，区分需要事实、历史、偏好还是策略。
- 先按 owner、tenant、purpose、ACL、sensitivity 做硬过滤。
- 并行召回关键词、向量、近因、显式记忆，可选图遍历扩展。
- 用相关性、时间衰减、重要性、置信度、显式记忆加成做统一重排。
- 对 Top-K 做去重、多样性裁剪和 token 压缩后注入 prompt。

## 数据模型要点

统一的 memory record 建议至少包含：

- 标识：memory_id、owner_id、tenant_id、namespace、type。
- 内容：content_text、summary、embedding_ref、entities、source。
- 时间：created_at、updated_at、last_accessed_at、valid_from、valid_to。
- 治理：confidence、importance_score、sensitivity_tier、allowed_purpose、consent_scope_id、acl、status。
- 演进：version、supersedes_id、provenance_episode_ids。

## 写入治理

写入策略建议保守：

- 在线链路只做轻量 append 与必要结构化字段，避免阻塞回答。
- 抽取、去重、摘要、冲突检测、建向量和建图走异步队列。
- 用户显式“请记住”优先级高于模型推断，且进入独立命名空间。
- 高敏感字段默认不自动写入，或要求用户确认。
- 删除要覆盖关系库、向量库、缓存和图谱索引，至少先保证不可召回。

## 评估与灰度

关键指标：

- 召回质量：Recall@K、Precision@K、nDCG、误召回率。
- 回答质量：事实一致性、陈旧记忆使用率、错误归因率。
- 安全合规：跨用户/跨租户泄漏为红线，删除和关闭记忆必须可验证。
- 体验收益：任务完成率、澄清轮次、用户满意度、投诉率。
- 工程成本：p95 延迟、token 成本、检索与摘要调用成本。

灰度建议拆成三个开关：

- 只写不读，用于验证记忆抽取与治理。
- 只读显式记忆，用于验证低风险个性化收益。
- 读写混合记忆，用于小流量 A/B 和红队验证。

## 分阶段路线

MVP：

- 支持会话短期记忆和用户显式保存记忆。
- 用关系库或文档存储保存结构化字段，检索采用最近 N 条、关键词和简单标签。
- 建立删除、关闭、审计、基础指标和人工评测集。

增强版 v1：

- 加入向量检索、元数据过滤、异步摘要、版本和冲突处理。
- 引入统一重排公式，按类型设置时间衰减和显式记忆加成。
- 做读写拆分灰度和抽样质检。

增强版 v2：

- 引入情节记忆、语义记忆、反思记忆分层。
- 对高价值实体关系引入时序图谱。
- 与 RAG、工具调用、权限系统统一成内部 Memory Tool。

## 主要风险

- 单靠向量库会导致事实冲突、权限过滤和删除链路困难。
- 自动写入容易固化用户口误或一次性偏好。
- 召回过多会稀释上下文，让模型被噪声带偏。
- 反思记忆如果没有 provenance，容易变成不可验证的“经验幻觉”。
- 没有读写分离灰度时，很难定位问题来自写错、取错还是用错。
