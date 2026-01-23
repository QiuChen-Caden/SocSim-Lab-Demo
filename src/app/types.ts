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
  social: AgentSocialProfile
  cognitive: AgentCognitiveProfile
}

export type AgentState = {
  mood: number
  stance: number
  resources: number
  lastAction: string
  evidence: Evidence
}

export type SocialStratum = 'elite' | 'upper-middle' | 'middle' | 'working' | 'precarious'

export type AgentSocialProfile = {
  stratum: SocialStratum
  age: number
  occupation: string
  education: string
  incomeLevel: number // 0..1
  influence: number // 0..1
  networkSize: number
  location: string
  interests: string[]
}

export type AgentCognitiveTraits = {
  analytical: number // 0..1
  openness: number // 0..1
  conformity: number // 0..1
  riskTolerance: number // 0..1
  socialTrust: number // 0..1
  empathy: number // 0..1
  attention: number // 0..1
  longTermPlanning: number // 0..1
  mediaLiteracy: number // 0..1
}

export type AgentCognitiveProfile = {
  archetype: string
  traits: AgentCognitiveTraits
  biases: string[]
  summary: string
}

export type GroupProfile = {
  key: string
  label: string
  dominantStratum: SocialStratum
  cohesion: number // 0..1
  polarization: number // 0..1
  trustClimate: number // 0..1
  normSummary: string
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
  experimentName: string
}

export type InterventionRecord = {
  id: string
  tick: number
  command: string
  targetAgentId?: number
}

export type SimulationSnapshot = {
  id: string
  experimentName: string
  createdAt: number
  runNumber: number
  finalTick: number
  data: {
    config: SimulationConfig
    agents: Record<number, { profile: AgentProfile; state: AgentState }>
    groups: Record<string, GroupProfile>
    logs: LogLine[]
    events: TimelineEvent[]
    feed: FeedPost[]
    interventions: InterventionRecord[]
  }
}

export type SimulationState = {
  config: SimulationConfig
  tick: number
  isRunning: boolean
  speed: number
  selectedAgentId: number | null
  agents: Record<number, { profile: AgentProfile; state: AgentState }>
  groups: Record<string, GroupProfile>
  logs: LogLine[]
  events: TimelineEvent[]
  feed: FeedPost[]
  interventions: InterventionRecord[]
  snapshots: SimulationSnapshot[]
  currentSnapshotId: string | null
}
