# memory-playground

memory-playground 是一个重新开始的 LLM 混合记忆机制项目。当前仓库先沉淀调研、设计和方案材料，后续可在此基础上继续做原型实现。

## 当前材料

- `docs/llm-memory-plan.md`：最初的实施计划，覆盖目标边界、总体架构、存储检索、治理评估和路线图。
- `docs/llm-hybrid-memory-design.md`：详细设计稿，包含记忆分层、读写链路、数据模型、检索重排、治理、灰度和风险。
- `docs/research-notes.md`：补充调研和讨论记录，包括图谱/时序图价值、开源实现、Cypher、剧本杀多结局和问题排查记忆设计。
- `docs/llm-werewolf-reasoning-research.md`：大模型狼人杀类社交推理能力调研，包含代表研究、评测指标和面向 memory-playground 的启发。
- `canvases/llm-memory-research.canvas.tsx`：Cursor Canvas 可视化摘要源码。
- `canvases/llm-werewolf-reasoning-research.canvas.tsx`：狼人杀推理能力调研的 Canvas 可视化摘要源码。

## 核心方向

推荐采用“短期工作记忆 + 情节日志 + 语义记忆 + 反思记忆”的分层架构。

第一阶段先做会话记忆和用户显式记忆，把权限、删除、关闭、审计和基础评测做扎实；第二阶段引入向量检索和异步治理；第三阶段针对高价值实体关系引入图谱/时序图和反思层。

## 后续初始化建议

1. 明确第一个 MVP 场景：用户偏好记忆、问题排查历史，或剧情/多结局状态记忆。
2. 先定义 `MemoryRecord`、`Episode`、`TroubleshootingCase` 等核心模型。
3. 选择最小技术栈：普通关系库/文档存储 + 关键词检索，之后再引入向量库和图谱。
4. 建立评估集：显式记忆召回、历史问题匹配、冲突处理、删除后不可召回。
