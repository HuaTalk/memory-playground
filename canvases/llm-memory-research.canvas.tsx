import {
  Callout,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Grid,
  H1,
  H2,
  H3,
  Pill,
  Stack,
  Stat,
  Table,
  Text,
  useHostTheme,
} from 'cursor/canvas';

const memoryLayers = [
  ['短期记忆', '当前会话、近几轮、工具结果、scratchpad', '保持当前任务连贯', '分钟到小时'],
  ['情节记忆', '交互事件、用户原话、决策过程、工具链结果', '追溯历史和时间推理', '天到月'],
  ['语义记忆', '稳定事实、偏好、领域知识、摘要片段', '跨会话复用', '周到长期'],
  ['反思记忆', '策略、教训、失败模式、playbook', '改善下一次任务策略', '版本化长期'],
];

const storageRows = [
  ['关系库', '身份、权限、授权、版本、状态、审计', '治理主账本和结构化索引'],
  ['向量库', '摘要片段、偏好、历史描述、知识 chunk', '语义近邻召回'],
  ['图谱/时序图', '实体关系、有效期、冲突、provenance', '关系和时间推理'],
  ['缓存', '会话工作集、近期召回、热点摘要', '低延迟和 TTL 工作集'],
];

const roadmapRows = [
  ['MVP', '会话短期记忆 + 用户显式记忆', '证明有用，并跑通删除、关闭、审计'],
  ['v1', '向量检索 + 异步摘要 + 版本冲突治理', '提升召回质量，进入小流量 A/B'],
  ['v2', '情节/语义/反思分层 + 时序图谱', '支持复杂长期代理和来源追溯'],
];

function FlowStep({ title, body }: { title: string; body: string }) {
  const theme = useHostTheme();
  return (
    <div
      style={{
        border: `1px solid ${theme.stroke.tertiary}`,
        borderRadius: 8,
        padding: 12,
        background: theme.fill.tertiary,
        minHeight: 78,
      }}
    >
      <Text weight="semibold">{title}</Text>
      <Text size="small" tone="secondary" style={{ marginTop: 4 }}>
        {body}
      </Text>
    </div>
  );
}

function Arrow() {
  const theme = useHostTheme();
  return (
    <Text tone="tertiary" style={{ color: theme.text.tertiary, paddingTop: 26 }}>
      →
    </Text>
  );
}

export default function LlmMemoryResearch() {
  const theme = useHostTheme();

  return (
    <Stack gap={22}>
      <Stack gap={8}>
        <H1>LLM 混合记忆机制调研</H1>
        <Text tone="secondary">
          推荐采用短期工作记忆、情节日志、语义记忆和反思记忆的分层架构，先做可控的显式记忆，再逐步引入向量召回和时序关系。
        </Text>
      </Stack>

      <Grid columns={4} gap={12}>
        <Stat value="4" label="记忆层次" tone="info" />
        <Stat value="3" label="落地阶段" tone="success" />
        <Stat value="0" label="隐私泄漏容忍" tone="danger" />
        <Stat value="读写分离" label="灰度核心" tone="warning" />
      </Grid>

      <Callout tone="info" title="核心结论">
        记忆系统的第一目标不是多记，而是可控地记、准确地取、随时能删。关系库负责治理，向量库负责语义召回，图谱只用于高价值关系和时间有效性。
      </Callout>

      <H2>读写链路</H2>
      <Grid columns="1fr auto 1fr auto 1fr auto 1fr" gap={10} align="stretch">
        <FlowStep title="识别需求" body="判断本轮是否需要历史、偏好、事实或策略记忆。" />
        <Arrow />
        <FlowStep title="权限过滤" body="按 owner、tenant、purpose、ACL、敏感度先做硬过滤。" />
        <Arrow />
        <FlowStep title="混合召回" body="并行召回关键词、向量、近因、显式记忆和可选图关系。" />
        <Arrow />
        <FlowStep title="重排注入" body="用相关性、时间、重要性、置信度压缩进 prompt。" />
      </Grid>

      <Grid columns="1fr 1fr" gap={16}>
        <Card>
          <CardHeader trailing={<Pill size="sm" tone="info">online</Pill>}>
            在线链路
          </CardHeader>
          <CardBody>
            <Stack gap={8}>
              <Text>在线链路只做轻量 append、显式记忆识别、必要元数据和审计记录。</Text>
              <Text tone="secondary" size="small">
                不在主回答链路里做重型抽取、建图和大摘要，避免影响 p95 延迟。
              </Text>
            </Stack>
          </CardBody>
        </Card>

        <Card>
          <CardHeader trailing={<Pill size="sm" tone="success">async</Pill>}>
            异步治理
          </CardHeader>
          <CardBody>
            <Stack gap={8}>
              <Text>异步执行摘要、去重、冲突检测、向量化、图关系更新和冷数据归档。</Text>
              <Text tone="secondary" size="small">
                用户显式声明优先于模型推断，敏感字段默认不自动长期保存。
              </Text>
            </Stack>
          </CardBody>
        </Card>
      </Grid>

      <Divider />

      <H2>四类记忆</H2>
      <Table
        headers={['类型', '内容', '用途', '生命周期']}
        rows={memoryLayers}
        rowTone={['info', undefined, 'success', 'warning']}
      />

      <H2>存储分工</H2>
      <Table
        headers={['存储', '适合保存', '定位']}
        rows={storageRows}
        rowTone={[undefined, 'info', 'warning', undefined]}
      />

      <Grid columns="1.1fr 0.9fr" gap={16}>
        <Stack gap={10}>
          <H2>治理红线</H2>
          <Text>跨用户、跨租户泄漏必须为 0；删除后不可召回；关闭记忆后不再读写。</Text>
          <Text>推断类记忆不能伪装成用户声明，回答“你曾说过”必须有 provenance。</Text>
          <Text>用户改口后，应通过 valid_to 和 supersedes 形成当前生效视图。</Text>
        </Stack>

        <Card size="lg">
          <CardHeader>重排公式骨架</CardHeader>
          <CardBody>
            <Stack gap={8}>
              <Text weight="semibold">score = rel * type * time * importance * confidence * explicitBoost</Text>
              <Text tone="secondary" size="small">
                权限、用途、同意状态和敏感度是硬过滤，不参与加权妥协。
              </Text>
            </Stack>
          </CardBody>
        </Card>
      </Grid>

      <H2>路线图</H2>
      <Table
        headers={['阶段', '范围', '目标']}
        rows={roadmapRows}
        rowTone={['info', 'success', 'warning']}
      />

      <H2>评估指标</H2>
      <Grid columns={3} gap={12}>
        <Card variant="borderless" style={{ background: theme.fill.tertiary }}>
          <CardBody>
            <H3>召回质量</H3>
            <Text size="small" tone="secondary">Recall@K、Precision@K、nDCG、误召回率。</Text>
          </CardBody>
        </Card>
        <Card variant="borderless" style={{ background: theme.fill.tertiary }}>
          <CardBody>
            <H3>回答质量</H3>
            <Text size="small" tone="secondary">事实一致性、陈旧记忆使用率、错误归因率。</Text>
          </CardBody>
        </Card>
        <Card variant="borderless" style={{ background: theme.fill.tertiary }}>
          <CardBody>
            <H3>工程成本</H3>
            <Text size="small" tone="secondary">p95 延迟、token 成本、检索和摘要调用成本。</Text>
          </CardBody>
        </Card>
      </Grid>
    </Stack>
  );
}
