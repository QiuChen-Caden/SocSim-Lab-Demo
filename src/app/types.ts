export type ViewportMode = 'micro' | 'macro'

export type LogLevel = 'info' | 'ok' | 'error'

export type ToolCall = {
  id: string
  name: string
  status: 'ok' | 'error'
  latencyMs: number
}

export type Evidence = {
  memoryHits: Array<{ id: string; text: string; score: number }>
  reasoningSummary: string
  toolCalls: ToolCall[]
}

export type AgentProfile = {
  id: number
  name: string
  group: string
}

export type AgentState = {
  mood: number
  stance: number
  resources: number
  lastAction: string
  evidence: Evidence
}

export type LogLine = {
  id: string
  tick: number
  agentId?: number
  level: LogLevel
  text: string
}

export type TimelineEvent = {
  id: string
  tick: number
  type: 'agent_action' | 'message' | 'intervention' | 'alert' | 'bookmark'
  agentId?: number
  title: string
  payload?: Record<string, unknown>
}

export type FeedPost = {
  id: string
  tick: number
  authorId: number
  authorName: string
  emotion: number
  content: string
  likes: number
}

export type SimulationConfig = {
  seed: number
  agentCount: number
  worldSize: number
  ticksPerSecond: number
  sampleAgents: number
  viewportMode: ViewportMode
  scenarioText: string
}

export type InterventionRecord = {
  id: string
  tick: number
  command: string
  targetAgentId?: number
}

export type SimulationState = {
  config: SimulationConfig
  tick: number
  isRunning: boolean
  speed: number
  selectedAgentId: number | null
  agents: Record<number, { profile: AgentProfile; state: AgentState }>
  logs: LogLine[]
  events: TimelineEvent[]
  feed: FeedPost[]
  interventions: InterventionRecord[]
}
