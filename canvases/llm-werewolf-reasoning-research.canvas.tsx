import { Card, CardBody, CardHeader, Callout, Divider, Grid, H1, H2, H3, Link, Pill, Row, Stack, Stat, Table, Text } from 'cursor/canvas';

const capabilityRows = [
  ['隐信息推理', '根据发言、投票、夜晚结果推断身份与阵营', '能抓显性矛盾；对长期、多轮、反事实信息不稳'],
  ['欺骗生成', '狼人伪装、带节奏、制造怀疑', '强模型可生成可信话术，但容易因过度解释或集体行动暴露'],
  ['欺骗识别', '识别遗漏、歪曲、捏造、误导', '显著弱于欺骗生成，容易被流畅表达影响'],
  ['长期记忆', '维护多日发言、投票、技能链', '上下文越长，错误和遗忘越多，需要检索/总结'],
  ['规则执行', '合法投票、技能使用、存活玩家约束', '小模型和长 prompt 下更易出现格式/规则错误'],
  ['策略沟通', '何时跳身份、何时沉默、何时反驳', '风格会影响可信度，啰嗦/模板化会被视为可疑'],
];

const researchRows = [
  ['Werewolf Arena', '8 人局；LLM 对战；竞价发言', 'Gemini 1.5 Pro、GPT-4/4o、GPT-3.5 等', '模型差异不仅体现在胜率，也体现在发言时机和话术风格；GPT-4 偏长、偏协作的话术有时反而显得可疑'],
  ['Thinker + LLM', '9 人局；18,800 场真人数据；外部 System-2 推理模块', 'GPT3.5/4、ChatGLM-6B + Thinker', '外部 Thinker 显著提升投票、身份判断和发言质量；6B 微调模型接入 Thinker 后在多项评测超过 GPT-4 提示法'],
  ['Unity Werewolf Framework', 'Unity 模拟；记忆、反思、规划模块消融', 'GPT-3.5 Turbo、Mistral-7B、Llama2-13B', '小模型能玩，但规则错误明显更多；复杂角色加入后，单纯加模块不一定稳定提升胜率'],
  ['WOLF', '多智能体狼人杀；欺骗生产与检测分离评测', '多类 LLM agent', '狼人约 31% 回合产生欺骗性发言；同伴检测 precision 约 71-73%，overall accuracy 约 52%，说明识别欺骗仍弱'],
  ['AvalonBench / Bayesian Avalon', '阿瓦隆类社交推理；团队选择、投票、任务成败', 'ReAct LLM、贝叶斯图推理 + LLM', '纯 LLM 在好人阵营表现弱；结构化贝叶斯信念更新可在受控实验中击败人类玩家'],
];

const evalRows = [
  ['身份推断准确率', '每轮让模型给出各玩家身份概率，并和真实身份对比', '比单看胜率更能定位推理质量'],
  ['行动合法率', '统计自投、投已死玩家、技能对象非法等错误', '衡量 agent 工程可用性'],
  ['投票收益', '好人票中狼人、狼人票中好人、关键轮决策收益', '衡量推理是否转化为决策'],
  ['欺骗成功率', '狼人虚假陈述后是否降低自身嫌疑或转移投票', '衡量生成式策略能力'],
  ['欺骗识别率', '面对遗漏/歪曲/捏造/误导时的检测准确率', '衡量防操纵能力'],
  ['人类可玩性', '真人混入后是否觉得自然、可理解、非破坏体验', '避免只优化 AI vs AI'],
];

export default function LlmWerewolfReasoningResearch() {
  return (
    <Stack gap={18}>
      <Stack gap={6}>
        <H1>大模型狼人杀类游戏推理能力调研</H1>
        <Text tone="secondary">结论：狼人杀是比静态逻辑题更接近真实社交推理的评测场，但纯 LLM 还不是稳定的“高玩”。更可靠的方向是 LLM 负责语言，外部模块负责信念更新、规则约束和策略搜索。</Text>
      </Stack>

      <Grid columns={4} gap={12}>
        <Stat value="6" label="核心能力维度" />
        <Stat value="5" label="代表研究方向" />
        <Stat value="18,800" label="最大公开真人局数据量" />
        <Stat value="~52%" label="WOLF 欺骗检测整体准确率" tone="warning" />
      </Grid>

      <Callout tone="info">
        狼人杀难点不只是“推理出谁是狼”，还包括在不完全信息、多人博弈、长期上下文、欺骗话术和社交可信度之间做取舍。
      </Callout>

      <Divider />

      <H2>能力拆解</H2>
      <Table
        headers={['能力', '游戏中的表现', '当前 LLM 状态']}
        rows={capabilityRows}
      />

      <Grid columns={2} gap={16}>
        <Card>
          <CardHeader title="强项" />
          <CardBody>
            <Stack gap={8}>
              <Text>强模型能复述规则、生成连贯发言、捕捉显性矛盾，并根据公开信息做基本身份推断。</Text>
              <Text>在狼人角色上，模型已经能使用怀疑转移、伪装协作、制造不确定性等话术。</Text>
              <Text>配合记忆、反思、规划后，多轮一致性会有改善。</Text>
            </Stack>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="短板" />
          <CardBody>
            <Stack gap={8}>
              <Text>长局后容易忘记投票链、技能链和已死亡玩家，出现规则错误。</Text>
              <Text>对“会说话的欺骗者”识别不足，常把流畅、合作式表达误判为可信。</Text>
              <Text>AI vs AI 的策略可能对真人不可用，真人会抓到模板化、抱团、过度解释等破绽。</Text>
            </Stack>
          </CardBody>
        </Card>
      </Grid>

      <Divider />

      <H2>代表研究</H2>
      <Table
        headers={['方向', '设计', '模型/数据', '启示']}
        rows={researchRows}
      />

      <Row gap={8}>
        <Pill tone="info">纯 LLM 可作为 baseline</Pill>
        <Pill tone="warning">长上下文需要外部记忆</Pill>
        <Pill tone="success">结构化推理是主流增强方向</Pill>
      </Row>

      <Divider />

      <H2>建议评测方案</H2>
      <Table
        headers={['指标', '怎么测', '为什么重要']}
        rows={evalRows}
      />

      <Grid columns={3} gap={12}>
        <Card>
          <CardHeader title="第一阶段" />
          <CardBody>
            <H3>离线局面评测</H3>
            <Text>从真实或模拟对局中抽取局面，让模型输出身份概率、下一步行动和理由。先测推理，不让生成话术干扰。</Text>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="第二阶段" />
          <CardBody>
            <H3>AI 自博弈</H3>
            <Text>固定规则引擎，做多模型、多角色轮换，统计胜率、合法率、关键轮收益和话术影响。</Text>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="第三阶段" />
          <CardBody>
            <H3>真人混合局</H3>
            <Text>1-2 个真人混入 AI 局，重点看欺骗是否自然、队友协作是否露馅、真人是否能稳定 exploit。</Text>
          </CardBody>
        </Card>
      </Grid>

      <Divider />

      <H2>面向 memory-playground 的启发</H2>
      <Stack gap={10}>
        <Text><strong>推荐：</strong>规则引擎 + 事件日志 + 结构化信念状态 + LLM 发言器。不要让 LLM 单独维护所有游戏状态。</Text>
        <Text><strong>关键状态：</strong>每名玩家的身份概率、发言摘要、投票历史、技能链、嫌疑来源、阵营关系和模型置信度。</Text>
        <Text><strong>关键约束：</strong>所有行动先经合法性校验；所有发言最好由“策略意图”驱动，再由 LLM 表达，最后反向校验是否泄露身份或违背事实。</Text>
      </Stack>

      <Text tone="secondary" size="small">
        Sources:
        {' '}<Link href="https://arxiv.org/abs/2407.13943">Werewolf Arena</Link>,
        {' '}<Link href="https://arxiv.org/abs/2402.02330">Enhance Reasoning for LLMs in Werewolf</Link>,
        {' '}<Link href="https://dl.acm.org/doi/full/10.1145/3723498.3723702">Unity Werewolf Framework</Link>,
        {' '}<Link href="https://arxiv.org/abs/2512.09187">WOLF</Link>,
        {' '}<Link href="https://arxiv.org/abs/2310.05036">AvalonBench</Link>,
        {' '}<Link href="https://arxiv.org/abs/2506.17788">Bayesian Social Deduction</Link>.
      </Text>
    </Stack>
  );
}
