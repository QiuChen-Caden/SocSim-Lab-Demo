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
    events: [{ id: id('evt'), tick: 0, type: 'bookmark', title: 'Simulation started', payload: { seed } }],
    feed: [],
    interventions: [],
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
      if (agentId == null) return { ...state, tick: next }
      const s2 = ensureAgent({ ...state, tick: next }, agentId)
      return {
        ...s2,
        agents: {
          ...s2.agents,
          [agentId]: {
            ...s2.agents[agentId],
            state: { ...s2.agents[agentId].state, evidence: makeEvidence(agentId, next) },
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
    default:
      return state
  }
}
