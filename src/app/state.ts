import type { AgentState, SimulationState, TimelineEvent } from './types'
import { makeAgentProfile, makeGroupProfiles } from './persona'
import { clamp, hash01, id } from './util'

export type Action =
  | { type: 'toggle_run' }
  | { type: 'set_speed'; speed: number }
  | { type: 'set_tick'; tick: number }
  | { type: 'set_selected_agent'; agentId: number | null }
  | { type: 'push_log'; level: 'info' | 'ok' | 'error'; tick: number; agentId?: number; text: string }
  | { type: 'push_event'; event: TimelineEvent }
  | { type: 'push_feed'; tick: number; authorId: number; content: string; emotion: number }
  | { type: 'apply_intervention'; tick: number; command: string; targetAgentId?: number }
  | { type: 'set_config'; patch: Partial<SimulationState['config']> }
  | { type: 'mutate_agent_state'; agentId: number; patch: Partial<AgentState> }
  | { type: 'regenerate_personas' }
  | { type: 'create_snapshot' }
  | { type: 'load_snapshot'; snapshotId: string }
  | { type: 'delete_snapshot'; snapshotId: string }
  | { type: 'clear_snapshots' }

const MAX_LOGS = 450
const MAX_EVENTS = 350
const MAX_FEED = 220
const MAX_INTERVENTIONS = 120

function makeEvidence(agentId: number, tick: number) {
  const mem = Array.from({ length: 4 }).map((_, i) => {
    const score = clamp(0.55 + hash01(agentId * 31 + tick * 7 + i) * 0.42, 0, 1)
    return {
      id: id('mem'),
      score,
      text: `memory_hit_${i}: “在 tick ${Math.max(0, tick - 20 - i * 7)} 发生的事件片段…（mock）”`,
    }
  })
  const toolCalls = [
    { id: id('tool'), name: 'retrieve_memory', status: 'ok' as const, latencyMs: 45 + Math.floor(hash01(agentId * 7 + tick) * 80) },
    { id: id('tool'), name: 'rank_options', status: 'ok' as const, latencyMs: 30 + Math.floor(hash01(agentId * 9 + tick) * 60) },
    {
      id: id('tool'),
      name: 'call_world_api',
      status: hash01(agentId * 13 + tick) > 0.93 ? ('error' as const) : ('ok' as const),
      latencyMs: 60 + Math.floor(hash01(agentId * 11 + tick) * 220),
    },
  ]

  const reasoningSummary =
    `目标：提高自身资源与社交连结；约束：保持立场一致；` +
    `候选：发帖/私信/加入群体讨论；` +
    `选择：基于记忆命中与当前情绪的折中（mock）。`

  return { memoryHits: mem, toolCalls, reasoningSummary }
}

export function initialState(): SimulationState {
  const seed = 20260121
  const agentCount = 1_000_000
  const groups = makeGroupProfiles(seed)
  const initialAgents: SimulationState['agents'] = {}

  for (const agentId of [1, 7, 42]) {
    initialAgents[agentId] = {
      profile: makeAgentProfile(seed, agentId, groups),
      state: {
        mood: clamp(hash01(seed + agentId * 3) * 2 - 1, -1, 1),
        stance: clamp(hash01(seed + agentId * 5) * 2 - 1, -1, 1),
        resources: 100 + Math.floor(hash01(seed + agentId * 9) * 900),
        lastAction: 'idle',
        evidence: makeEvidence(agentId, 0),
      },
    }
  }

  return {
    config: {
      seed,
      agentCount,
      worldSize: 6000,
      ticksPerSecond: 10,
      sampleAgents: 6000,
      viewportMode: 'micro',
      scenarioText:
        '场景（mock）：一个城市中的社交平台与线下空间并行运行。智能体会在空间中移动，并在 Feed 中发布/互动。你可以暂停并注入事件或修改智能体状态。',
      experimentName: '实验1 Experiment 1',
    },
    tick: 0,
    isRunning: true,
    speed: 1,
    selectedAgentId: 42,
    agents: initialAgents,
    groups,
    logs: [
      {
        id: id('log'),
        tick: 0,
        level: 'info',
        agentId: 42,
        text: 'agent_42: bootstrapping…（mock stream starts）',
      },
    ],
    events: [
      // Bookmarks 书签
      { id: id('evt'), tick: 0, type: 'bookmark', title: 'Simulation started 模拟开始', payload: { seed } },
      { id: id('evt'), tick: 120, type: 'bookmark', title: 'First wave adoption 首波采用', payload: { note: '首批智能体开始使用平台' } },
      { id: id('evt'), tick: 450, type: 'bookmark', title: 'Controversy begins 争议开始', payload: { note: '第一个热门争议话题出现' } },
      { id: id('evt'), tick: 890, type: 'bookmark', title: 'Peak activity 活动高峰', payload: { note: '平台活跃度达到峰值' } },

      // Agent Actions 智能体行为
      { id: id('evt'), tick: 5, type: 'agent_action', agentId: 1, title: 'Published post about local policy 发布关于本地政策的帖子', payload: { topic: 'policy', reach: 45 } },
      { id: id('evt'), tick: 8, type: 'agent_action', agentId: 7, title: 'Shared article to network 向网络分享文章', payload: { shares: 12 } },
      { id: id('evt'), tick: 12, type: 'agent_action', agentId: 42, title: 'Liked controversial post 点赞争议帖子', payload: { postId: 'post_283' } },
      { id: id('evt'), tick: 18, type: 'agent_action', agentId: 1, title: 'Joined group discussion 加入群体讨论', payload: { group: 'policy_debate' } },
      { id: id('evt'), tick: 25, type: 'agent_action', agentId: 7, title: 'Changed stance on topic 改变对议题的立场', payload: { topic: 'tax', delta: 0.3 } },
      { id: id('evt'), tick: 32, type: 'agent_action', agentId: 42, title: 'Sent private message 发送私信', payload: { to: 15, type: 'invitation' } },
      { id: id('evt'), tick: 45, type: 'agent_action', agentId: 1, title: 'Attended virtual event 参加虚拟活动', payload: { event: 'town_hall' } },
      { id: id('evt'), tick: 52, type: 'agent_action', agentId: 7, title: 'Updated profile preferences 更新个人偏好', payload: { field: 'privacy' } },
      { id: id('evt'), tick: 68, type: 'agent_action', agentId: 42, title: 'Flagged content as inappropriate 标记不当内容', payload: { contentId: 'post_445' } },
      { id: id('evt'), tick: 85, type: 'agent_action', agentId: 1, title: 'Influenced peer decision 影响同伴决定', payload: { peer: 23, decision: 'join' } },
      { id: id('evt'), tick: 110, type: 'agent_action', agentId: 7, title: 'Created new group 创建新群体', payload: { group: 'local_activists' } },
      { id: id('evt'), tick: 135, type: 'agent_action', agentId: 42, title: 'Mobilized network for action 动员网络采取行动', payload: { action: 'petition_sign' } },
      { id: id('evt'), tick: 180, type: 'agent_action', agentId: 1, title: 'Shared viral content 分享病毒式内容', payload: { viral: true, reach: 230 } },
      { id: id('evt'), tick: 220, type: 'agent_action', agentId: 7, title: 'Bridged two communities 连接两个社群', payload: { groups: ['tech', 'arts'] } },
      { id: id('evt'), tick: 280, type: 'agent_action', agentId: 42, title: 'Escalated conflict 升级冲突', payload: { type: 'verbal_attack' } },
      { id: id('evt'), tick: 350, type: 'agent_action', agentId: 1, title: 'Mediated dispute 调解争议', payload: { success: true } },
      { id: id('evt'), tick: 450, type: 'agent_action', agentId: 7, title: 'Amplified misinformation 放大虚假信息', payload: { spread: 85 } },
      { id: id('evt'), tick: 580, type: 'agent_action', agentId: 42, title: 'Fact-checked content 事实核查内容', payload: { accuracy: 0.65 } },
      { id: id('evt'), tick: 720, type: 'agent_action', agentId: 1, title: 'Consolidated opinion 巩固观点', payload: { confidence: 0.92 } },
      { id: id('evt'), tick: 890, type: 'agent_action', agentId: 7, title: 'Shifted network alignment 改变网络对齐', payload: { from: 'moderate', to: 'polarized' } },

      // Messages 消息
      { id: id('evt'), tick: 3, type: 'message', agentId: 1, title: '“Anyone following the city council meeting?” 有人关注市议会会议吗？', payload: { channel: 'public' } },
      { id: id('evt'), tick: 7, type: 'message', agentId: 7, title: '“The new tax proposal is concerning 新税收提案令人担忧”', payload: { sentiment: 'negative' } },
      { id: id('evt'), tick: 15, type: 'message', agentId: 42, title: '“Check out this analysis thread 看看这个分析帖子”', payload: { link: true } },
      { id: id('evt'), tick: 28, type: 'message', agentId: 1, title: '“We should organize a response 我们应该组织回应”', payload: { call: 'action' } },
      { id: id('evt'), tick: 40, type: 'message', agentId: 7, title: '“Has anyone verified these claims? 有人验证这些说法了吗？”', payload: { type: 'question' } },
      { id: id('evt'), tick: 55, type: 'message', agentId: 42, title: '“Great points in the article 文章观点很好”', payload: { sentiment: 'positive' } },
      { id: id('evt'), tick: 75, type: 'message', agentId: 1, title: '“This needs more context 这需要更多背景”', payload: { type: 'clarification' } },
      { id: id('evt'), tick: 95, type: 'message', agentId: 7, title: '“I\'m skeptical of these data 我对这些数据持怀疑态度”', payload: { sentiment: 'skeptical' } },
      { id: id('evt'), tick: 125, type: 'message', agentId: 42, title: '“Let\'s meet to discuss 我们见面讨论吧”', payload: { type: 'invitation' } },
      { id: id('evt'), tick: 165, type: 'message', agentId: 1, title: '“The community response has been amazing 社区反响很棒”', payload: { sentiment: 'excited' } },
      { id: id('evt'), tick: 210, type: 'message', agentId: 7, title: '“Warning: biased source ahead 警告：有偏见的来源”', payload: { type: 'warning' } },
      { id: id('evt'), tick: 300, type: 'message', agentId: 42, title: '“Everyone needs to see this 大家都需要看看这个”', payload: { urgency: 'high' } },
      { id: id('evt'), tick: 420, type: 'message', agentId: 1, title: '“Counter-argument here 反驳论点在这里”', payload: { type: 'debate' } },
      { id: id('evt'), tick: 560, type: 'message', agentId: 7, title: '“This changed my mind 这改变了我的想法”', payload: { type: 'perspective_shift' } },
      { id: id('evt'), tick: 750, type: 'message', agentId: 42, title: '“Final thoughts on the issue 对此问题的最终思考”', payload: { type: 'summary' } },

      // Interventions 干预
      { id: id('evt'), tick: 50, type: 'intervention', title: 'System injected topic boost 系统注入话题提升', payload: { topic: 'civic_engagement', boost: 0.3 } },
      { id: id('evt'), tick: 150, type: 'intervention', title: 'Moderator flagged controversial content 版主标记争议内容', payload: { contentId: 'post_112', action: 'review' } },
      { id: id('evt'), tick: 280, type: 'intervention', agentId: 42, title: 'Admin adjusted agent resources 管理员调整智能体资源', payload: { agentId: 42, delta: 50 } },
      { id: id('evt'), tick: 400, type: 'intervention', title: 'System promoted diverse viewpoints 系统推广多元观点', payload: { algorithm: 'diversity_boost' } },
      { id: id('evt'), tick: 620, type: 'intervention', title: 'Fact-check notification deployed 事实核查通知已部署', payload: { topic: 'policy_claims' } },
      { id: id('evt'), tick: 800, type: 'intervention', agentId: 1, title: 'External event injected: news breakout 外部事件注入：新闻爆发', payload: { event: 'breaking_news' } },

      // Alerts 警告
      { id: id('evt'), tick: 88, type: 'alert', title: 'Polarization spike detected 检测到极化激增', payload: { metric: 'polarization', value: 0.78, threshold: 0.7 } },
      { id: id('evt'), tick: 245, type: 'alert', title: 'Misinformation spread warning 虚假信息传播警告', payload: { reach: 450, velocity: 'high' } },
      { id: id('evt'), tick: 380, type: 'alert', title: 'Network fragmentation risk 网络碎片化风险', payload: { clusters: 8, isolation: 'medium' } },
      { id: id('evt'), tick: 520, type: 'alert', title: 'Cascade initiation detected 检测到级联启动', payload: { source: 'agent_7', depth: 3 } },
      { id: id('evt'), tick: 680, type: 'alert', title: 'Echo chamber intensification 回声室强化', payload: { group: 'political_A', homogeneity: 0.91 } },
      { id: id('evt'), tick: 850, type: 'alert', title: 'Resource exhaustion warning 资源耗尽警告', payload: { agentId: 1, resources: 15 } },
    ],
    feed: [],
    interventions: [],
    snapshots: [],
    currentSnapshotId: null,
  }
}

function ensureAgent(state: SimulationState, agentId: number): SimulationState {
  if (state.agents[agentId]) return state
  const seed = state.config.seed
  return {
    ...state,
    agents: {
      ...state.agents,
      [agentId]: {
        profile: makeAgentProfile(state.config.seed, agentId, state.groups),
        state: {
          mood: clamp(hash01(seed + agentId * 3) * 2 - 1, -1, 1),
          stance: clamp(hash01(seed + agentId * 5) * 2 - 1, -1, 1),
          resources: 100 + Math.floor(hash01(seed + agentId * 9) * 900),
          lastAction: 'idle',
          evidence: makeEvidence(agentId, state.tick),
        },
      },
    },
  }
}

export function reducer(state: SimulationState, action: Action): SimulationState {
  switch (action.type) {
    case 'toggle_run':
      return { ...state, isRunning: !state.isRunning }
    case 'set_speed':
      return { ...state, speed: clamp(action.speed, 0.1, 20) }
    case 'set_tick': {
      const next = clamp(action.tick, 0, 200_000)
      const agentId = state.selectedAgentId

      // 根据新的 tick 过滤数据
      const filteredLogs = state.logs.filter(l => l.tick <= next)
      const filteredEvents = state.events.filter(e => e.tick <= next)
      const filteredFeed = state.feed.filter(f => f.tick <= next)
      const filteredInterventions = state.interventions.filter(i => i.tick <= next)

      // 更新 agents 的状态基于新的 tick
      const updatedAgents: SimulationState['agents'] = {}
      for (const [idStr, agent] of Object.entries(state.agents)) {
        const id = Number(idStr)
        const baseMood = clamp(hash01(state.config.seed + id * 3) * 2 - 1, -1, 1)
        const baseStance = clamp(hash01(state.config.seed + id * 5) * 2 - 1, -1, 1)
        const baseResources = 100 + Math.floor(hash01(state.config.seed + id * 9) * 900)

        // 基于 tick 动态计算状态
        const mood = clamp(baseMood + (Math.sin(next / 20 + id) * 0.3), -1, 1)
        const lastAction = mood > 0.4 ? 'celebrate' : mood < -0.4 ? 'complain' : 'observe'

        updatedAgents[id] = {
          ...agent,
          state: {
            ...agent.state,
            mood,
            stance: baseStance,
            resources: baseResources,
            lastAction,
            evidence: makeEvidence(id, next),
          },
        }
      }

      const s2 = { ...state, tick: next }
      if (agentId == null || !s2.agents[agentId]) {
        return {
          ...s2,
          logs: filteredLogs,
          events: filteredEvents,
          feed: filteredFeed,
          interventions: filteredInterventions,
          agents: updatedAgents,
        }
      }

      return {
        ...s2,
        logs: filteredLogs,
        events: filteredEvents,
        feed: filteredFeed,
        interventions: filteredInterventions,
        agents: {
          ...updatedAgents,
          [agentId]: {
            ...updatedAgents[agentId],
            state: { ...updatedAgents[agentId].state, evidence: makeEvidence(agentId, next) },
          },
        },
      }
    }
    case 'set_selected_agent': {
      if (action.agentId == null) return { ...state, selectedAgentId: null }
      const s2 = ensureAgent(state, action.agentId)
      return {
        ...s2,
        selectedAgentId: action.agentId,
        agents: {
          ...s2.agents,
          [action.agentId]: {
            ...s2.agents[action.agentId],
            state: { ...s2.agents[action.agentId].state, evidence: makeEvidence(action.agentId, s2.tick) },
          },
        },
      }
    }
    case 'push_log': {
      const next = [
        ...state.logs,
        { id: id('log'), tick: action.tick, agentId: action.agentId, level: action.level, text: action.text },
      ]
      return { ...state, logs: next.slice(Math.max(0, next.length - MAX_LOGS)) }
    }
    case 'push_event': {
      const next = [...state.events, action.event]
      return { ...state, events: next.slice(Math.max(0, next.length - MAX_EVENTS)) }
    }
    case 'push_feed': {
      const authorId = action.authorId
      const s2 = ensureAgent(state, authorId)
      const authorName = s2.agents[authorId].profile.name
      const next = [
        ...s2.feed,
        { id: id('post'), tick: action.tick, authorId, authorName, content: action.content, emotion: action.emotion, likes: 0 },
      ]
      return { ...s2, feed: next.slice(Math.max(0, next.length - MAX_FEED)) }
    }
    case 'apply_intervention': {
      const s2 = action.targetAgentId != null ? ensureAgent(state, action.targetAgentId) : state
      const nextInterventions = [
        ...s2.interventions,
        { id: id('iv'), tick: action.tick, command: action.command, targetAgentId: action.targetAgentId },
      ]
      return {
        ...s2,
        interventions: nextInterventions.slice(Math.max(0, nextInterventions.length - MAX_INTERVENTIONS)),
      }
    }
    case 'set_config': {
      const nextConfig = { ...state.config, ...action.patch }
      if (action.patch.seed != null && action.patch.seed !== state.config.seed) {
        const seed = nextConfig.seed
        const groups = makeGroupProfiles(seed)
        const nextAgents: SimulationState['agents'] = {}
        for (const k of Object.keys(state.agents)) {
          const agentId = Number(k)
          const curr = state.agents[agentId]
          nextAgents[agentId] = { ...curr, profile: makeAgentProfile(seed, agentId, groups) }
        }
        return { ...state, config: nextConfig, groups, agents: nextAgents }
      }
      return { ...state, config: nextConfig }
    }
    case 'mutate_agent_state': {
      const s2 = ensureAgent(state, action.agentId)
      const curr = s2.agents[action.agentId]
      return {
        ...s2,
        agents: {
          ...s2.agents,
          [action.agentId]: {
            ...curr,
            state: { ...curr.state, ...action.patch },
          },
        },
      }
    }
    case 'regenerate_personas': {
      const seed = state.config.seed
      const groups = makeGroupProfiles(seed)
      const nextAgents: SimulationState['agents'] = {}
      for (const k of Object.keys(state.agents)) {
        const agentId = Number(k)
        const curr = state.agents[agentId]
        nextAgents[agentId] = { ...curr, profile: makeAgentProfile(seed, agentId, groups) }
      }
      return { ...state, groups, agents: nextAgents }
    }
    case 'create_snapshot': {
      const runNumber = state.snapshots.length + 1
      const experimentName = state.config.experimentName || `Experiment ${runNumber}`
      const snapshot = {
        id: id('snap'),
        experimentName,
        createdAt: Date.now(),
        runNumber,
        finalTick: state.tick,
        data: {
          config: { ...state.config },
          agents: JSON.parse(JSON.stringify(state.agents)),
          groups: JSON.parse(JSON.stringify(state.groups)),
          logs: [...state.logs],
          events: [...state.events],
          feed: [...state.feed],
          interventions: [...state.interventions],
        },
      }
      return {
        ...state,
        snapshots: [...state.snapshots, snapshot],
        currentSnapshotId: snapshot.id,
      }
    }
    case 'load_snapshot': {
      const snapshot = state.snapshots.find(s => s.id === action.snapshotId)
      if (!snapshot) return state
      return {
        ...state,
        tick: 0,
        isRunning: false,
        config: { ...snapshot.data.config },
        agents: JSON.parse(JSON.stringify(snapshot.data.agents)),
        groups: JSON.parse(JSON.stringify(snapshot.data.groups)),
        logs: [...snapshot.data.logs],
        events: [...snapshot.data.events],
        feed: [...snapshot.data.feed],
        interventions: [...snapshot.data.interventions],
        currentSnapshotId: snapshot.id,
      }
    }
    case 'delete_snapshot': {
      return {
        ...state,
        snapshots: state.snapshots.filter(s => s.id !== action.snapshotId),
        currentSnapshotId: state.currentSnapshotId === action.snapshotId ? null : state.currentSnapshotId,
      }
    }
    case 'clear_snapshots': {
      return { ...state, snapshots: [], currentSnapshotId: null }
    }
    default:
      return state
  }
}
