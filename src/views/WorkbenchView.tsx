import { useMemo, useState } from 'react'
import { useSim } from '../app/SimulationProvider'
import { clamp } from '../app/util'

type StepTabKey = 'scenario' | 'pipeline' | 'groups' | 'config'

type BenchMetrics = {
  // Micro-level alignment
  accuracy: number
  macroF1: number
  cosineSimilarity: number
  // Macro-level alignment
  bias: number
  diversity: number
  dtw: number
  pearson: number
} | null

type PersonaStats = {
  totalAgents: number
  stratumDistribution: Record<string, number>
  groupDistribution: Record<string, number>
  archetypeDistribution: Record<string, number>
  avgMood: number
  avgStance: number
  avgResources: number
  topBiases: Array<{ bias: string; count: number }>
  ageRanges: Record<string, number>
} | null

export function WorkbenchView() {
  const sim = useSim()
  const [step, setStep] = useState<1 | 2 | 3 | 4>(2)
  const [designTab, setDesignTab] = useState<StepTabKey>('scenario')
  const [benchRunning, setBenchRunning] = useState(false)
  const [benchMetrics, setBenchMetrics] = useState<BenchMetrics>(null)
  const [personaStats, setPersonaStats] = useState<PersonaStats>(null)
  const [reviewAgentId, setReviewAgentId] = useState<number>(42)
  const [agentSearchInput, setAgentSearchInput] = useState('42')
  const [mergeSourceGroup, setMergeSourceGroup] = useState<string | null>(null)
  const [mergeTargetGroup, setMergeTargetGroup] = useState<string | null>(null)
  const [bookmarkTitle, setBookmarkTitle] = useState('')

  // Get bookmarks
  const bookmarks = useMemo(() => {
    return sim.state.events.filter(e => e.type === 'bookmark').sort((a, b) => b.tick - a.tick)
  }, [sim.state.events])

  const handleCreateBookmark = () => {
    const title = bookmarkTitle.trim() || `Bookmark @tick ${sim.state.tick}`
    sim.actions.pushEvent({
      tick: sim.state.tick,
      type: 'bookmark',
      title,
    })
    sim.actions.logOk(`bookmark created at tick ${sim.state.tick}`)
    setBookmarkTitle('')
  }

  const handleJumpToBookmark = (tick: number) => {
    sim.actions.setTick(tick)
  }

  const stepTitle = useMemo(() => {
    if (step === 1) return 'Design 设计'
    if (step === 2) return 'Run 运行'
    if (step === 3) return 'Intervene 干预'
    return 'Analyze 分析'
  }, [step])

  return (
    <div className="workbench-single">
      <section className="panel">
        <div className="panel__hd">
          <div className="panel__title">Workbench 工作台 · {stepTitle}</div>
          <div className="row">
            <button className="btn" onClick={() => setStep(1)}>
              1 Design 设计
            </button>
            <button className="btn" onClick={() => setStep(2)}>
              2 Run 运行
            </button>
            <button className="btn" onClick={() => setStep(3)}>
              3 Intervene 干预
            </button>
            <button className="btn" onClick={() => setStep(4)}>
              4 Analyze 分析
            </button>
          </div>
        </div>

        <div className="panel__bd">
          {step === 1 && (
            <div className="panel" style={{ boxShadow: 'none' }}>
              <div className="panel__hd">
                <div className="panel__title">Design Flow 设计流程</div>
                <div className="subtabs">
                  <button
                    className={`subtab ${designTab === 'scenario' ? 'subtab--active' : ''}`}
                    onClick={() => setDesignTab('scenario')}
                  >
                    Scenario 场景
                  </button>
                  <button
                    className={`subtab ${designTab === 'pipeline' ? 'subtab--active' : ''}`}
                    onClick={() => setDesignTab('pipeline')}
                  >
                    Pipeline 流程
                  </button>
                  <button
                    className={`subtab ${designTab === 'groups' ? 'subtab--active' : ''}`}
                    onClick={() => setDesignTab('groups')}
                  >
                    Groups 群体画像
                  </button>
                  <button
                    className={`subtab ${designTab === 'config' ? 'subtab--active' : ''}`}
                    onClick={() => setDesignTab('config')}
                  >
                    Config 配置
                  </button>
                </div>
              </div>
              <div className="panel__bd">
                    {designTab === 'scenario' && (
                      <>
                        <div className="muted" style={{ marginBottom: 10 }}>
                          定义场景描述和约束条件，作为智能体行为的基础。
                        </div>
                        <textarea
                          className="textarea"
                          style={{ minHeight: 300, fontSize: 13 }}
                          value={sim.state.config.scenarioText}
                          onChange={(e) => sim.actions.setConfig({ scenarioText: e.target.value })}
                          placeholder="在此描述场景背景、社会环境、约束规则等..."
                        />
                        <div className="row" style={{ marginTop: 10, justifyContent: 'space-between' }}>
                          <span className="muted" style={{ fontSize: 12 }}>
                            字符数: {sim.state.config.scenarioText.length}
                          </span>
                          <button
                            className="btn"
                            onClick={() => {
                              sim.actions.logInfo('(user) updated scenario text')
                              sim.actions.pushEvent({
                                tick: sim.state.tick,
                                type: 'intervention',
                                title: 'Scenario scenario updated',
                              })
                            }}
                          >
                            保存变更 Save Changes
                          </button>
                        </div>
                      </>
                    )}

                    {designTab === 'pipeline' && (
                      <>
                        <div className="muted" style={{ marginBottom: 10 }}>
                          工作流程：按"导入 → 个人画像 → 分群 → 审阅/冻结版本"推进
                        </div>

                        <div className="panel" style={{ boxShadow: 'none', marginBottom: 10 }}>
                          <div className="panel__hd">
                            <div className="panel__title">1) Import 导入</div>
                            <span className="pill pill--warn">pending 待开发</span>
                          </div>
                          <div className="panel__bd">
                            <div className="muted" style={{ fontSize: 12, lineHeight: 1.35 }}>
                              导入聊天记录/事件流/互动边（推荐含 agentId、时间戳、关系边），作为画像证据与分群特征。
                            </div>
                            <div className="row" style={{ marginTop: 10 }}>
                              <button className="btn" disabled>
                                Import Chat Logs (todo)
                              </button>
                              <span className="pill">evidence 可追溯</span>
                            </div>
                          </div>
                        </div>

                        <div className="panel" style={{ boxShadow: 'none', marginBottom: 10 }}>
                          <div className="panel__hd">
                            <div className="panel__title">2) Individual Personas 个人画像</div>
                            <span className="pill pill--ok">ready 就绪</span>
                          </div>
                          <div className="panel__bd">
                            <div className="muted" style={{ fontSize: 12, lineHeight: 1.35 }}>
                              LLM/规则抽取个人维度：社会层级、职业、兴趣 + 认知画像（性格/偏差/媒介素养等）。
                            </div>
                            <div className="row" style={{ marginTop: 10, justifyContent: 'space-between' }}>
                              <button
                                className="btn btn--primary"
                                onClick={() => {
                                  sim.actions.regeneratePersonas()
                                  sim.actions.pushEvent({ tick: sim.state.tick, type: 'intervention', title: 'Regenerate personas (mock)' })
                                  sim.actions.logInfo('(user) regenerate personas (mock)')

                                  // 计算并更新统计信息
                                  const agents = Object.values(sim.state.agents)
                                  const totalAgents = agents.length

                                  // 社会阶层分布
                                  const stratumDistribution: Record<string, number> = {}
                                  agents.forEach(a => {
                                    const s = a.profile.social.stratum
                                    stratumDistribution[s] = (stratumDistribution[s] || 0) + 1
                                  })

                                  // 群体分布
                                  const groupDistribution: Record<string, number> = {}
                                  agents.forEach(a => {
                                    const g = a.profile.group
                                    groupDistribution[g] = (groupDistribution[g] || 0) + 1
                                  })

                                  // 认知原型分布
                                  const archetypeDistribution: Record<string, number> = {}
                                  agents.forEach(a => {
                                    const arch = a.profile.cognitive.archetype
                                    archetypeDistribution[arch] = (archetypeDistribution[arch] || 0) + 1
                                  })

                                  // 平均值
                                  const avgMood = agents.reduce((sum, a) => sum + a.state.mood, 0) / totalAgents
                                  const avgStance = agents.reduce((sum, a) => sum + a.state.stance, 0) / totalAgents
                                  const avgResources = agents.reduce((sum, a) => sum + a.state.resources, 0) / totalAgents

                                  // 偏差统计
                                  const biasCounts: Record<string, number> = {}
                                  agents.forEach(a => {
                                    a.profile.cognitive.biases.forEach(b => {
                                      biasCounts[b] = (biasCounts[b] || 0) + 1
                                    })
                                  })
                                  const topBiases = Object.entries(biasCounts)
                                    .map(([bias, count]) => ({ bias, count }))
                                    .sort((a, b) => b.count - a.count)
                                    .slice(0, 5)

                                  // 年龄分布
                                  const ageRanges: Record<string, number> = { '18-30': 0, '31-45': 0, '46-60': 0, '60+': 0 }
                                  agents.forEach(a => {
                                    const age = a.profile.social.age
                                    if (age < 31) ageRanges['18-30']++
                                    else if (age < 46) ageRanges['31-45']++
                                    else if (age < 61) ageRanges['46-60']++
                                    else ageRanges['60+']++
                                  })

                                  setPersonaStats({
                                    totalAgents,
                                    stratumDistribution,
                                    groupDistribution,
                                    archetypeDistribution,
                                    avgMood,
                                    avgStance,
                                    avgResources,
                                    topBiases,
                                    ageRanges,
                                  })
                                }}
                              >
                                Regenerate Personas
                              </button>
                              <span className="pill">cognitive 认知画像</span>
                            </div>

                            {personaStats && (
                              <div style={{ marginTop: 12, padding: 12, border: '1px solid var(--border)', borderRadius: 10, background: 'rgba(0,0,0,0.2)' }}>
                                <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10, color: 'var(--accent)' }}>
                                  生成统计 Generation Stats
                                </div>
                                <div className="kv" style={{ fontSize: 13, gridTemplateColumns: '160px 1fr', lineHeight: 1.6 }}>
                                  <div className="kv__k">总智能体 Total Agents</div>
                                  <div>{personaStats.totalAgents}</div>

                                  <div className="kv__k">平均情绪 Avg Mood</div>
                                  <div>{personaStats.avgMood.toFixed(3)}</div>

                                  <div className="kv__k">平均立场 Avg Stance</div>
                                  <div>{personaStats.avgStance.toFixed(3)}</div>

                                  <div className="kv__k">平均资源 Avg Resources</div>
                                  <div>{personaStats.avgResources.toFixed(1)}</div>

                                  <div className="kv__k" style={{ marginTop: 6, fontWeight: 600 }}>社会阶层分布 Stratum</div>
                                  <div style={{ marginTop: 6 }}>
                                    {Object.entries(personaStats.stratumDistribution).map(([k, v]) => (
                                      <span key={k} className="pill" style={{ marginRight: 6, marginBottom: 6, fontSize: 12, padding: '6px 10px' }}>
                                        {k}: {v}
                                      </span>
                                    ))}
                                  </div>

                                  <div className="kv__k" style={{ fontWeight: 600 }}>群体分布 Groups</div>
                                  <div>
                                    {Object.entries(personaStats.groupDistribution).slice(0, 4).map(([k, v]) => (
                                      <span key={k} className="pill pill--ok" style={{ marginRight: 6, marginBottom: 6, fontSize: 12, padding: '6px 10px' }}>
                                        {k}: {v}
                                      </span>
                                    ))}
                                  </div>

                                  <div className="kv__k" style={{ fontWeight: 600 }}>认知原型 Archetypes</div>
                                  <div>
                                    {Object.entries(personaStats.archetypeDistribution).map(([k, v]) => (
                                      <span key={k} className="pill" style={{ marginRight: 6, marginBottom: 6, fontSize: 12, padding: '6px 10px' }}>
                                        {k}: {v}
                                      </span>
                                    ))}
                                  </div>

                                  <div className="kv__k" style={{ fontWeight: 600 }}>年龄分布 Age Ranges</div>
                                  <div>
                                    {Object.entries(personaStats.ageRanges).map(([k, v]) => (
                                      <span key={k} className="pill pill--warn" style={{ marginRight: 6, marginBottom: 6, fontSize: 12, padding: '6px 10px' }}>
                                        {k}: {v}
                                      </span>
                                    ))}
                                  </div>

                                  <div className="kv__k" style={{ fontWeight: 600 }}>常见偏差 Top Biases</div>
                                  <div>
                                    {personaStats.topBiases.map(({ bias, count }) => (
                                      <span key={bias} className="pill pill--danger" style={{ marginRight: 6, marginBottom: 6, fontSize: 12, padding: '6px 10px' }}>
                                        {bias}: {count}
                                      </span>
                                    ))}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="panel" style={{ boxShadow: 'none', marginBottom: 10 }}>
                          <div className="panel__hd">
                            <div className="panel__title">3) Group Builder 分群</div>
                            <span className="pill pill--ok">ready 就绪</span>
                          </div>
                          <div className="panel__bd">
                            <div className="muted" style={{ fontSize: 12, lineHeight: 1.35 }}>
                              先按硬约束（社会层级/组织/地理）切分，再结合画像/关系图特征做聚类，产出群体规范与叙事。
                            </div>
                            <div className="row" style={{ marginTop: 10 }}>
                              <button className="btn" onClick={() => setDesignTab('groups')}>
                                View Group Personas →
                              </button>
                              <span className="pill">{Object.keys(sim.state.groups).length} groups</span>
                            </div>
                          </div>
                        </div>

                        <div className="panel" style={{ boxShadow: 'none' }}>
                          <div className="panel__hd">
                            <div className="panel__title">4) Review & Freeze 审阅/冻结</div>
                            <span className="pill pill--ok">ready 就绪</span>
                          </div>
                          <div className="panel__bd">
                            <div className="muted" style={{ fontSize: 12, lineHeight: 1.35, marginBottom: 12 }}>
                              审阅代表性 agent 的画像证据，合并/拆分群体，最后冻结为 Scenario 版本快照供 Run/Replay 复用。
                            </div>

                            {/* 代表性Agent审阅 */}
                            <div className="panel" style={{ boxShadow: 'none', marginBottom: 10, background: 'rgba(0,0,0,0.15)', padding: 12, borderRadius: 8 }}>
                              <div style={{ fontSize: 13, fontWeight: 650, marginBottom: 10, color: 'var(--accent)' }}>
                                代表性 Agent 审阅 Representative Agents
                              </div>
                              <div className="row" style={{ gap: 8, marginBottom: 12 }}>
                                <input
                                  className="input"
                                  style={{ flex: 1 }}
                                  placeholder="输入 agent ID 搜索 (如: 42)"
                                  value={agentSearchInput}
                                  onChange={(e) => setAgentSearchInput(e.target.value)}
                                />
                                <button
                                  className="btn btn--primary"
                                  onClick={() => {
                                    const id = Number(agentSearchInput)
                                    if (Number.isFinite(id) && sim.state.agents[id]) {
                                      setReviewAgentId(id)
                                      sim.actions.selectAgent(id)
                                    }
                                  }}
                                  disabled={!agentSearchInput.trim()}
                                >
                                  搜索 Search
                                </button>
                              </div>

                              {/* Agent Full Profile */}
                              {sim.state.agents[reviewAgentId] ? (() => {
                                const agent = sim.state.agents[reviewAgentId]
                                const groupProfile = sim.state.groups[agent.profile.group] ?? null
                                return (
                                  <div className="panel" style={{ background: 'rgba(0,0,0,0.2)', padding: 12, borderRadius: 6 }}>
                                    <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent)' }}>
                                        {agent.profile.name} 的完整画像
                                      </div>
                                      <span className="pill pill--ok">ID: {reviewAgentId}</span>
                                    </div>

                                    <div className="kv" style={{ fontSize: 12, gridTemplateColumns: '140px 1fr', marginBottom: 10 }}>
                                      <div className="kv__k">name 姓名</div>
                                      <div>{agent.profile.name}</div>
                                      <div className="kv__k">group 群体</div>
                                      <div>{agent.profile.group}</div>
                                      <div className="kv__k">stratum 阶层</div>
                                      <div>{agent.profile.social.stratum}</div>
                                      <div className="kv__k">occupation 职业</div>
                                      <div>{agent.profile.social.occupation}</div>
                                      <div className="kv__k">education 教育</div>
                                      <div>{agent.profile.social.education}</div>
                                      <div className="kv__k">age 年龄</div>
                                      <div>{agent.profile.social.age}</div>
                                      <div className="kv__k">location 地点</div>
                                      <div>{agent.profile.social.location}</div>
                                      <div className="kv__k">network 社交圈</div>
                                      <div>{agent.profile.social.networkSize}</div>
                                      <div className="kv__k">influence 影响力</div>
                                      <div>{agent.profile.social.influence.toFixed(2)}</div>
                                      <div className="kv__k">mood 情绪</div>
                                      <div>{agent.state.mood.toFixed(2)}</div>
                                      <div className="kv__k">stance 立场</div>
                                      <div>{agent.state.stance.toFixed(2)}</div>
                                      <div className="kv__k">resources 资源</div>
                                      <div>{agent.state.resources}</div>
                                    </div>

                                    <div className="muted" style={{ fontSize: 11, margin: '10px 0 6px' }}>
                                      认知画像 Cognitive Profile
                                    </div>
                                    <div style={{ fontSize: 12, lineHeight: 1.4, marginBottom: 10 }}>
                                      {agent.profile.cognitive.summary}
                                    </div>

                                    <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
                                      <span className="pill">{agent.profile.cognitive.archetype}</span>
                                      {agent.profile.cognitive.biases.slice(0, 3).map(bias => (
                                        <span key={bias} className="pill pill--warn" style={{ fontSize: 11 }}>{bias}</span>
                                      ))}
                                    </div>

                                    {groupProfile && (
                                      <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                                        <div className="muted" style={{ fontSize: 11, marginBottom: 6 }}>所属群体 Group Profile</div>
                                        <div className="row" style={{ gap: 8 }}>
                                          <span className="pill pill--ok">{groupProfile.label}</span>
                                          <span className="muted" style={{ fontSize: 11 }}>凝聚力: {groupProfile.cohesion.toFixed(2)}</span>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                )
                              })() : (
                                <div className="muted" style={{ textAlign: 'center', padding: 16, fontSize: 12 }}>
                                  未找到 ID 为 {reviewAgentId} 的智能体
                                  <br />
                                  Agent with ID {reviewAgentId} not found
                                </div>
                              )}
                            </div>

                            {/* 群体合并/拆分 */}
                            <div className="panel" style={{ boxShadow: 'none', marginBottom: 10, background: 'rgba(0,0,0,0.15)', padding: 10 }}>
                              <div style={{ fontSize: 12, fontWeight: 650, marginBottom: 8, color: 'var(--accent)' }}>
                                群体操作 Group Operations
                              </div>
                              <div className="row" style={{ marginBottom: 8, alignItems: 'center', gap: 8 }}>
                                <span className="muted" style={{ fontSize: 11 }}>合并群体 Merge:</span>
                                <select
                                  className="select"
                                  style={{ width: 120, fontSize: 11 }}
                                  value={mergeSourceGroup ?? ''}
                                  onChange={(e) => setMergeSourceGroup(e.target.value || null)}
                                >
                                  <option value="">选择源群体</option>
                                  {Object.keys(sim.state.groups).map(g => (
                                    <option key={g} value={g}>{g}</option>
                                  ))}
                                </select>
                                <span className="muted">→</span>
                                <select
                                  className="select"
                                  style={{ width: 120, fontSize: 11 }}
                                  value={mergeTargetGroup ?? ''}
                                  onChange={(e) => setMergeTargetGroup(e.target.value || null)}
                                >
                                  <option value="">选择目标群体</option>
                                  {Object.keys(sim.state.groups).map(g => (
                                    <option key={g} value={g}>{g}</option>
                                  ))}
                                </select>
                                <button
                                  className="btn btn--primary"
                                  style={{ fontSize: 11, padding: '6px 10px' }}
                                  onClick={() => {
                                    if (mergeSourceGroup && mergeTargetGroup && mergeSourceGroup !== mergeTargetGroup) {
                                      sim.actions.logInfo(`(user) merged group ${mergeSourceGroup} into ${mergeTargetGroup} (mock)`)
                                      setMergeSourceGroup(null)
                                      setMergeTargetGroup(null)
                                    }
                                  }}
                                  disabled={!mergeSourceGroup || !mergeTargetGroup || mergeSourceGroup === mergeTargetGroup}
                                >
                                  执行合并 Execute
                                </button>
                              </div>
                              <div className="muted" style={{ fontSize: 11 }}>
                                当前共有 {Object.keys(sim.state.groups).length} 个群体
                              </div>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    {designTab === 'config' && (
                      <>
                        <div className="kv kv--wide">
                          <div className="kv__k">Seed 随机种子</div>
                          <div className="kv__v">{sim.state.config.seed}</div>

                          <div className="kv__k">Agent Count 智能体数量</div>
                          <div className="kv__v">{sim.state.config.agentCount.toLocaleString()}</div>

                          <div className="kv__k">World Size 世界大小</div>
                          <div className="kv__v">{sim.state.config.worldSize}px</div>

                          <div className="kv__k">Ticks/sec 时间步/秒</div>
                          <div className="kv__v">{sim.state.config.ticksPerSecond}</div>

                          <div className="kv__k">Viewport Mode 视口模式</div>
                          <div className="kv__v">{sim.state.config.viewportMode}</div>
                        </div>
                        <div style={{ marginTop: 10 }}>
                          <label className="muted">seed</label>
                          <input
                            className="input"
                            type="number"
                            value={sim.state.config.seed}
                            onChange={(e) => sim.actions.setConfig({ seed: clamp(Number(e.target.value || 0), 0, 9_999_999_999) })}
                          />
                        </div>
                        <div style={{ marginTop: 10 }}>
                          <label className="muted">ticks/sec</label>
                          <input
                            className="input"
                            type="number"
                            min={1}
                            max={60}
                            value={sim.state.config.ticksPerSecond}
                            onChange={(e) => sim.actions.setConfig({ ticksPerSecond: Number(e.target.value) })}
                          />
                        </div>
                        <div style={{ marginTop: 10 }}>
                          <label className="muted">world size</label>
                          <input
                            className="input"
                            type="number"
                            min={2000}
                            max={20000}
                            value={sim.state.config.worldSize}
                            onChange={(e) => sim.actions.setConfig({ worldSize: Number(e.target.value) })}
                          />
                        </div>
                        <div style={{ marginTop: 10 }}>
                          <label className="muted">sample agents (render)</label>
                          <input
                            className="input"
                            type="number"
                            min={200}
                            max={50000}
                            value={sim.state.config.sampleAgents}
                            onChange={(e) => sim.actions.setConfig({ sampleAgents: Number(e.target.value) })}
                          />
                        </div>
                        <div style={{ marginTop: 10 }}>
                          <label className="muted">experiment name 实验名称</label>
                          <input
                            className="input"
                            type="text"
                            placeholder="输入本次实验的名称..."
                            value={sim.state.config.experimentName}
                            onChange={(e) => sim.actions.setConfig({ experimentName: e.target.value })}
                          />
                        </div>
                        <div style={{ marginTop: 16, padding: 12, border: '1px solid var(--border)', borderRadius: 10, background: 'rgba(65, 211, 159, 0.08)' }}>
                          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                            <div>
                              <div style={{ fontWeight: 600, marginBottom: 4, color: 'var(--ok)' }}>
                                配置完成 Configuration Complete
                              </div>
                              <div className="muted" style={{ fontSize: 11 }}>
                                场景和参数已配置完成，可以开始运行模拟
                              </div>
                            </div>
                            <button
                              className="btn btn--primary"
                              onClick={() => {
                                sim.actions.logInfo('(user) started run from config')
                                setStep(2)
                              }}
                              style={{ padding: '8px 16px', fontWeight: 650 }}
                            >
                              开始 Run →
                            </button>
                          </div>
                        </div>
                      </>
                    )}

                    {designTab === 'groups' && (
                      <>
                        <div className="row" style={{ marginBottom: 10, justifyContent: 'space-between' }}>
                          <span className="pill">{Object.keys(sim.state.groups).length} groups</span>
                          <button className="btn btn--primary" onClick={() => setDesignTab('pipeline')}>
                            ← Back to Pipeline
                          </button>
                        </div>
                        {Object.values(sim.state.groups).map((g) => (
                          <div key={g.key} className="logline logline--info" style={{ marginBottom: 10 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                              <div style={{ fontWeight: 700 }}>{g.key}</div>
                              <div className="muted" style={{ fontSize: 12 }}>
                                {g.dominantStratum}
                              </div>
                            </div>
                            <div style={{ marginTop: 4, fontSize: 12 }}>{g.label}</div>
                            <div className="muted" style={{ marginTop: 4, fontSize: 12 }}>
                              {g.normSummary}
                            </div>
                          </div>
                        ))}
                      </>
                    )}
                  </div>
                </div>
            )}

          {step === 2 && (
            <div className="row" style={{ alignItems: 'stretch', maxHeight: 'calc(100vh - 200px)' }}>
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="muted" style={{ marginBottom: 0 }}>
                  Run Queue / Monitor 运行队列/监控（示例：你们未来可接"多实验并发队列"）
                </div>
                <div className="panel" style={{ boxShadow: 'none' }}>
                  <div className="panel__hd">
                    <div className="panel__title">Console 控制台 (mock)</div>
                    <div className="row">
                      <button className="btn btn--primary" onClick={() => sim.actions.toggleRun()}>
                        {sim.state.isRunning ? 'Pause 暂停' : 'Run 运行'}
                      </button>
                      <button
                        className="btn"
                        onClick={() =>
                          sim.actions.pushEvent({ tick: sim.state.tick, type: 'bookmark', title: 'Bookmark (manual)' })
                        }
                      >
                        Bookmark 书签
                      </button>
                      <button
                        className="btn btn--danger"
                        onClick={() => {
                          if (sim.state.isRunning) {
                            sim.actions.toggleRun()
                          }
                          sim.actions.logInfo(`Experiment 1 ended at tick ${sim.state.tick}`)
                        }}
                      >
                        结束实验 End Experiment
                      </button>
                    </div>
                  </div>
                  <div className="panel__bd">
                    <div className="kv">
                      <div className="kv__k">tick 时间步</div>
                      <div>{sim.state.tick}</div>
                      <div className="kv__k">speed 速度</div>
                      <div>x{sim.state.speed.toFixed(1)}</div>
                      <div className="kv__k">selected agent 已选智能体</div>
                      <div>{sim.state.selectedAgentId ?? '-'}</div>
                    </div>
                    <div style={{ marginTop: 10 }}>
                      <label className="muted">speed</label>
                      <input
                        className="input"
                        type="range"
                        min={0.2}
                        max={8}
                        step={0.2}
                        value={sim.state.speed}
                        onChange={(e) => sim.actions.setSpeed(Number(e.target.value))}
                      />
                    </div>
                  </div>
                </div>

                {/* Bookmarks 书签管理 */}
                <div className="panel" style={{ boxShadow: 'none', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                  <div className="panel__hd">
                    <div className="panel__title">Bookmarks 书签管理</div>
                    <span className="pill">{bookmarks.length} bookmarks</span>
                  </div>
                  <div className="panel__bd" style={{ display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                    <div style={{ marginBottom: 10 }}>
                      <label className="muted">Bookmark Title 书签标题 (可选)</label>
                      <div style={{ height: 4 }}></div>
                      <div className="row" style={{ gap: 8 }}>
                        <input
                          className="input"
                          style={{ flex: 1 }}
                          placeholder="输入书签标题... (留空使用默认)"
                          value={bookmarkTitle}
                          onChange={(e) => setBookmarkTitle(e.target.value)}
                        />
                        <button
                          className="btn btn--primary"
                          onClick={handleCreateBookmark}
                        >
                          添加 Add
                        </button>
                      </div>
                    </div>

                    {bookmarks.length === 0 ? (
                      <div className="muted" style={{ textAlign: 'center', padding: 16, fontSize: 12 }}>
                        暂无书签。点击"添加 Add"在当前时间步创建书签。
                        <br />
                        No bookmarks yet. Click "Add" to create one at current tick.
                      </div>
                    ) : (
                      <div className="scroller" style={{ flex: 1, overflow: 'auto' }}>
                        {bookmarks.map((bm, idx) => (
                          <div
                            key={bm.id}
                            className="logline logline--info"
                            style={{ marginBottom: 6, padding: '8px 10px', cursor: 'pointer' }}
                            onClick={() => handleJumpToBookmark(bm.tick)}
                          >
                            <div className="row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
                              <span className="muted" style={{ fontSize: 11 }}>
                                tick {bm.tick}
                              </span>
                              <span className="pill" style={{ fontSize: 10 }}>
                                {idx === 0 ? 'latest 最新' : `-${idx}`}
                              </span>
                            </div>
                            <div style={{ fontSize: 13, fontWeight: 500 }}>{bm.title}</div>
                            <div className="muted" style={{ fontSize: 10, marginTop: 4 }}>
                              点击跳转到该时间步 · Click to jump to this tick
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="panel" style={{ boxShadow: 'none', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                  <div className="panel__hd">
                    <div className="panel__title">Recent Logs 最近日志</div>
                    <span className="pill">增量流式（mock）</span>
                  </div>
                  <div className="panel__bd scroller" style={{ flex: 1, overflow: 'auto' }}>
                    {sim.state.logs
                      .slice(-30)
                      .reverse()
                      .map((l) => (
                        <div
                          key={l.id}
                          className={`logline ${l.level === 'error' ? 'logline--error' : l.level === 'ok' ? 'logline--ok' : 'logline--info'}`}
                        >
                          <div className="muted">
                            tick {l.tick} {l.agentId != null ? `· agent_${l.agentId}` : ''}
                          </div>
                          <div>{l.text}</div>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Evidence Panel 证据面板 */}
                {sim.state.selectedAgentId != null && sim.state.agents[sim.state.selectedAgentId] && (
                  <div className="panel" style={{ boxShadow: 'none' }}>
                    <div className="panel__hd">
                      <div className="panel__title">Evidence (why) 证据（原因）</div>
                      <span className="pill">memory 记忆 · summary 摘要 · tools 工具</span>
                    </div>
                    <div className="panel__bd">
                      {/* Action Buttons */}
                      <div className="row" style={{ marginBottom: 12, gap: 8 }}>
                        <button
                          className="btn btn--primary"
                          onClick={() => {
                            const agentId = sim.state.selectedAgentId
                            if (agentId == null) return
                            sim.actions.applyIntervention('ping agent', sim.state.selectedAgentId!)
                            sim.actions.pushEvent({ tick: sim.state.tick, type: 'intervention', agentId, title: `Ping agent_${agentId}` })
                            sim.actions.logInfo(`(user) ping agent_${agentId}`, agentId)
                          }}
                        >
                          Ping 联系智能体
                        </button>
                        <button
                          className="btn"
                          onClick={() => {
                            sim.actions.setTick(sim.state.tick)
                            sim.actions.logInfo('refresh evidence (mock)', sim.state.selectedAgentId!)
                          }}
                        >
                          Refresh 刷新证据
                        </button>
                      </div>

                      <div className="muted" style={{ marginBottom: 8 }}>
                        Reasoning summary 推理摘要
                      </div>
                      <div style={{ lineHeight: 1.45, fontSize: 13 }}>{sim.state.agents[sim.state.selectedAgentId].state.evidence.reasoningSummary}</div>

                      <div className="muted" style={{ margin: '10px 0 6px' }}>
                        Memory hits 记忆命中
                      </div>
                      {sim.state.agents[sim.state.selectedAgentId].state.evidence.memoryHits.map((m) => (
                        <div key={m.id} className="logline logline--info">
                          <div className="muted">score {m.score.toFixed(2)}</div>
                          <div>{m.text}</div>
                        </div>
                      ))}

                      <div className="muted" style={{ margin: '10px 0 6px' }}>
                        Tool calls 工具调用
                      </div>
                      {sim.state.agents[sim.state.selectedAgentId].state.evidence.toolCalls.map((t) => (
                        <div key={t.id} className={`logline ${t.status === 'error' ? 'logline--error' : 'logline--ok'}`}>
                          <div className="muted">
                            {t.name} · {t.status} · {t.latencyMs}ms
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {step === 3 && <IntervenePanel />}

          {step === 4 && (
            <div className="row" style={{ alignItems: 'stretch' }}>
              <div style={{ flex: 0.7 }}>
                <div className="panel" style={{ boxShadow: 'none' }}>
                  <div className="panel__hd">
                    <div className="panel__title">Metrics 指标 (mock)</div>
                    <span className="pill">宏观：指标/热力（示意）</span>
                  </div>
                  <div className="panel__bd">
                    <div className="kv">
                      <div className="kv__k">polarity 极性</div>
                      <div>{(Math.sin(sim.state.tick / 30) * 0.5 + 0.5).toFixed(2)}</div>
                      <div className="kv__k">avg mood 平均情绪</div>
                      <div>{(Math.cos(sim.state.tick / 27) * 0.5).toFixed(2)}</div>
                      <div className="kv__k">message rate 消息速率</div>
                      <div>{(10 + (Math.sin(sim.state.tick / 15) + 1) * 5).toFixed(1)} / tick</div>
                    </div>
                    <div style={{ marginTop: 10 }}>
                      <div className="muted" style={{ marginBottom: 6 }}>
                        说明：这里仅示意"Analyze 页"应放什么（指标面板 + 对比 + 导出）。
                      </div>
                      <div className="bar">
                        <div style={{ width: `${Math.round(((Math.sin(sim.state.tick / 25) + 1) / 2) * 100)}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ flex: 1.3 }}>
                <div className="panel" style={{ boxShadow: 'none' }}>
                  <div className="panel__hd">
                    <div className="panel__title">Bench Evaluation 评估指标</div>
                    <div className="row">
                      {benchMetrics ? (
                        <span className="pill pill--ok">evaluated 已评估</span>
                      ) : (
                        <span className="pill pill--warn">pending 待评估</span>
                      )}
                    </div>
                  </div>
                  <div className="panel__bd">
                    <button
                      className={`btn ${benchRunning ? 'btn--primary' : ''}`}
                      onClick={() => {
                        if (benchRunning) return
                        setBenchRunning(true)
                        // Simulate evaluation
                        setTimeout(() => {
                          setBenchMetrics({
                            // Micro-level alignment
                            accuracy: 0.82 + Math.random() * 0.1,
                            macroF1: 0.75 + Math.random() * 0.12,
                            cosineSimilarity: 0.78 + Math.random() * 0.15,
                            // Macro-level alignment
                            bias: Math.sin(sim.state.tick / 50) * 0.3,
                            diversity: 0.65 + Math.random() * 0.2,
                            dtw: 150 + Math.random() * 50,
                            pearson: 0.7 + Math.random() * 0.2,
                          })
                          setBenchRunning(false)
                        }, 2000)
                      }}
                      disabled={benchRunning}
                    >
                      {benchRunning ? 'Running 运行中...' : benchMetrics ? 'Re-run 重新评估' : 'Start Bench 启动评估'}
                    </button>

                    {benchMetrics && (
                      <div style={{ marginTop: 16 }}>
                        <div className="panel" style={{ boxShadow: 'none', marginBottom: 16 }}>
                          <div className="panel__hd">
                            <div className="panel__title" style={{ fontSize: 14 }}>Micro-level Alignment 微观对齐分析</div>
                          </div>
                          <div className="panel__bd" style={{ paddingTop: 8 }}>
                            <div className="kv" style={{ fontSize: 13, gridTemplateColumns: '200px 1fr', gap: '8px 12px' }}>
                              <div className="kv__k">Accuracy 准确率</div>
                              <div>
                                <span className="pill pill--ok">{(benchMetrics.accuracy * 100).toFixed(1)}%</span>
                                <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>5类中预测对的比例</span>
                              </div>
                              <div className="kv__k">Macro-F1 宏平均F1</div>
                              <div>
                                <span className="pill pill--ok">{benchMetrics.macroF1.toFixed(3)}</span>
                                <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>体现稀有类型预测能力</span>
                              </div>
                              <div className="kv__k">Cosine Similarity 余弦相似度</div>
                              <div>
                                <span className={`pill ${benchMetrics.cosineSimilarity > 0.8 ? 'pill--ok' : ''}`}>{benchMetrics.cosineSimilarity.toFixed(3)}</span>
                                <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>生成与真实文本语义接近度</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="panel" style={{ boxShadow: 'none', marginBottom: 16 }}>
                          <div className="panel__hd">
                            <div className="panel__title" style={{ fontSize: 14 }}>Macro-level Alignment 宏观对齐分析</div>
                          </div>
                          <div className="panel__bd" style={{ paddingTop: 8 }}>
                            <div className="kv" style={{ fontSize: 13, gridTemplateColumns: '200px 1fr', gap: '8px 12px' }}>
                              <div className="kv__k">Bias 偏差</div>
                              <div>
                                <span className={`pill ${Math.abs(benchMetrics.bias) < 0.1 ? 'pill--ok' : Math.abs(benchMetrics.bias) < 0.2 ? 'pill--warn' : 'pill--danger'}`}>
                                  {benchMetrics.bias > 0 ? '+' : ''}{benchMetrics.bias.toFixed(3)}
                                </span>
                                <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>平均姿态偏离中立程度</span>
                              </div>
                              <div className="kv__k">Diversity 多样性</div>
                              <div>
                                <span className="pill pill--ok">{benchMetrics.diversity.toFixed(3)}</span>
                                <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>人群意见分散程度(std)</span>
                              </div>
                              <div className="kv__k">DTW 动态时间规整</div>
                              <div>
                                <span className="pill">{benchMetrics.dtw.toFixed(1)}</span>
                                <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>时间序列对齐距离(越小越像)</span>
                              </div>
                              <div className="kv__k">Pearson 相关系数</div>
                              <div>
                                <span className={`pill ${benchMetrics.pearson > 0.8 ? 'pill--ok' : benchMetrics.pearson > 0.5 ? 'pill--warn' : 'pill--danger'}`}>
                                  {benchMetrics.pearson.toFixed(3)}
                                </span>
                                <span className="muted" style={{ marginLeft: 8, fontSize: 12 }}>线性同步程度</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {!benchMetrics && !benchRunning && (
                      <div className="muted" style={{ marginTop: 12, fontSize: 12 }}>
                        点击"启动评估"按钮运行 Bench 评估，计算模拟结果与真实数据的对齐度指标。
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}

function IntervenePanel() {
  const sim = useSim()
  const [cmd, setCmd] = useState('')
  const [target, setTarget] = useState(sim.state.selectedAgentId?.toString() ?? '')
  const [targetGroups, setTargetGroups] = useState<string[]>([])
  const [interventionMode, setInterventionMode] = useState<'agent' | 'group'>('agent')
  const [agentMultiSelectMode, setAgentMultiSelectMode] = useState(false)
  const [targetAgents, setTargetAgents] = useState<number[]>([])

  // Get available groups
  const groupList = useMemo(() => {
    return Object.values(sim.state.groups).map(g => g.key)
  }, [sim.state.groups])

  // Get available agents for multi-select
  const availableAgents = useMemo(() => {
    return Object.entries(sim.state.agents).map(([id, agent]) => ({
      id: Number(id),
      name: agent.profile.name,
      group: agent.profile.group,
      stratum: agent.profile.social.stratum,
    }))
  }, [sim.state.agents])

  const commandTemplates = [
    { label: 'Pause 暂停', cmd: 'pause' },
    { label: 'Resume 继续', cmd: 'resume' },
    { label: 'Set Mood 设置情绪', cmd: 'set agent {id} mood=0.6 stance=-0.2' },
    { label: 'Inject Event 注入事件', cmd: 'inject event: rumor spreads in Group B' },
    { label: 'Survey 调查', cmd: 'survey: What is your stance on current policy?' },
  ]

  const groupCommandTemplates = [
    { label: 'Group Broadcast 群体广播', cmd: 'broadcast to group {group}: Important announcement' },
    { label: 'Group Mood Shift 群体情绪调整', cmd: 'shift group {group} mood=+0.3' },
    { label: 'Group Event 群体事件', cmd: 'inject event to group {group}: Policy change affecting all members' },
    { label: 'Group Survey 群体调查', cmd: 'survey group {group}: How do you feel about recent changes?' },
  ]

  const handleApplyTemplate = (templateCmd: string) => {
    let finalCmd = templateCmd.replace('{group}', targetGroups[0] || 'Group A')
    if (agentMultiSelectMode && targetAgents.length > 0) {
      finalCmd = finalCmd.replace('{id}', targetAgents[0].toString())
    } else {
      finalCmd = finalCmd.replace('{id}', target || '42')
    }
    setCmd(finalCmd)
  }

  const toggleGroupSelection = (groupKey: string) => {
    setTargetGroups(prev => {
      if (prev.includes(groupKey)) {
        return prev.filter(g => g !== groupKey)
      } else {
        return [...prev, groupKey]
      }
    })
  }

  const toggleAgentSelection = (agentId: number) => {
    setTargetAgents(prev => {
      if (prev.includes(agentId)) {
        return prev.filter(id => id !== agentId)
      } else {
        return [...prev, agentId]
      }
    })
  }

  const handleApplyGroupIntervention = () => {
    if (targetGroups.length === 0 || !cmd.trim()) return

    // Find all agents in the target groups
    const groupAgents = Object.entries(sim.state.agents)
      .filter(([_, agent]) => targetGroups.includes(agent.profile.group))
      .map(([agentId, _]) => Number(agentId))

    // Apply intervention to all agents in the selected groups
    groupAgents.forEach(agentId => {
      sim.actions.applyIntervention(`[Group ${targetGroups.join(', ')}] ${cmd}`, agentId)
    })

    sim.actions.pushEvent({
      tick: sim.state.tick,
      type: 'intervention',
      title: `Group Intervention: ${targetGroups.join(', ')} - ${cmd.slice(0, 40)}...`,
    })

    sim.actions.logOk(`group intervention applied to ${targetGroups.join(', ')}: ${cmd} (${groupAgents.length} agents across ${targetGroups.length} group(s))`)

    setCmd('')
  }

  const handleApplyAgentIntervention = () => {
    if (!cmd.trim()) return

    if (agentMultiSelectMode && targetAgents.length > 0) {
      // Apply to multiple agents
      targetAgents.forEach(agentId => {
        sim.actions.applyIntervention(cmd, agentId)
      })
      sim.actions.pushEvent({
        tick: sim.state.tick,
        type: 'intervention',
        title: `Multi-Agent Intervention: ${cmd.slice(0, 40)}... (${targetAgents.length} agents)`,
      })
      sim.actions.logOk(`intervention applied to ${targetAgents.length} agents: ${cmd}`)
    } else {
      // Apply to single agent
      const agentId = Number(target)
      sim.actions.applyIntervention(cmd, Number.isFinite(agentId) ? agentId : undefined)
      sim.actions.pushEvent({
        tick: sim.state.tick,
        type: 'intervention',
        agentId: Number.isFinite(Number(target)) ? Number(target) : undefined,
        title: `Intervention: ${cmd.slice(0, 50)}${cmd.length > 50 ? '...' : ''}`,
      })
      sim.actions.logOk(
        `intervention applied: ${cmd}`,
        Number.isFinite(Number(target)) ? Number(target) : undefined,
      )
    }
    setCmd('')
  }

  return (
    <div className="row" style={{ alignItems: 'stretch' }}>
      <div style={{ flex: 1 }}>
        {/* Simulation Control */}
        <div className="panel" style={{ boxShadow: 'none', marginBottom: 12 }}>
          <div className="panel__hd">
            <div className="panel__title">Simulation Control 模拟控制</div>
            <span className="pill">快速操作</span>
          </div>
          <div className="panel__bd">
            <div className="row" style={{ gap: 10 }}>
              <button className="btn" style={{ flex: 1 }} onClick={() => sim.actions.toggleRun()}>
                {sim.state.isRunning ? '⏸ Pause 暂停' : '▶ Run 运行'}
              </button>
            </div>
            <div className="row" style={{ marginTop: 8, gap: 8 }}>
              <span className="muted" style={{ fontSize: 11 }}>
                tick: {sim.state.tick} · speed: x{sim.state.speed.toFixed(1)} · running: {sim.state.isRunning ? 'yes' : 'no'}
              </span>
            </div>
          </div>
        </div>

        {/* Command Console */}
        <div className="panel" style={{ boxShadow: 'none' }}>
          <div className="panel__hd">
            <div className="panel__title">Command Console 命令控制台</div>
            <div className="row">
              <span className="pill">natural language 自然语言</span>
              <div className="subtabs">
                <button
                  className={`subtab ${interventionMode === 'agent' ? 'subtab--active' : ''}`}
                  onClick={() => setInterventionMode('agent')}
                >
                  Agent 智能体
                </button>
                <button
                  className={`subtab ${interventionMode === 'group' ? 'subtab--active' : ''}`}
                  onClick={() => setInterventionMode('group')}
                >
                  Group 群体
                </button>
              </div>
            </div>
          </div>
          <div className="panel__bd">
            {/* Agent Mode */}
            {interventionMode === 'agent' && (
              <>
                {/* Mode Toggle */}
                <div style={{ marginBottom: 12 }}>
                  <label className="muted" style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>Target Agent 目标智能体 (可选)</label>
                  <div className="row" style={{ gap: 8 }}>
                    <button
                      className={`btn ${!agentMultiSelectMode ? 'btn--primary' : ''}`}
                      style={{ flex: 1, padding: '8px 12px', fontSize: 13 }}
                      onClick={() => setAgentMultiSelectMode(false)}
                    >
                      单选 Single
                    </button>
                    <button
                      className={`btn ${agentMultiSelectMode ? 'btn--primary' : ''}`}
                      style={{ flex: 1, padding: '8px 12px', fontSize: 13 }}
                      onClick={() => setAgentMultiSelectMode(true)}
                    >
                      多选 Multi
                    </button>
                  </div>
                </div>

                {!agentMultiSelectMode ? (
                  <>
                    {/* Single Selection Mode */}
                    <div className="row" style={{ gap: 8 }}>
                      <input
                        className="input"
                        style={{ flex: 1 }}
                        placeholder="输入 agent ID (如: 42)"
                        value={target}
                        onChange={(e) => setTarget(e.target.value)}
                      />
                      <button
                        className="btn"
                        onClick={() => {
                          const id = Number(target)
                          if (Number.isFinite(id) && sim.state.agents[id]) {
                            sim.actions.selectAgent(id)
                          }
                        }}
                      >
                        Select 选择
                      </button>
                    </div>
                    {sim.state.selectedAgentId && sim.state.agents[sim.state.selectedAgentId] && (
                      <div className="muted" style={{ marginTop: 8, fontSize: 12, padding: '8px 12px', background: 'rgba(0,0,0,0.15)', borderRadius: 6 }}>
                        当前选中: <strong>{sim.state.agents[sim.state.selectedAgentId].profile.name}</strong> · Group {sim.state.agents[sim.state.selectedAgentId].profile.group}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {/* Multi-Selection Mode */}
                    <div className="panel" style={{ background: 'rgba(0,0,0,0.15)', padding: 12, borderRadius: 8, marginBottom: 8 }}>
                      <div className="scroller" style={{ maxHeight: 320 }}>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8 }}>
                          {availableAgents.map(agent => {
                            const isSelected = targetAgents.includes(agent.id)
                            return (
                              <button
                                key={agent.id}
                                className={isSelected ? 'btn btn--primary' : 'btn'}
                                style={{
                                  padding: '10px 12px',
                                  fontSize: 12,
                                  textAlign: 'left',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'flex-start',
                                  gap: 6,
                                  borderRadius: 6,
                                  transition: 'all 0.15s ease'
                                }}
                                onClick={() => toggleAgentSelection(agent.id)}
                              >
                                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                  <span style={{ fontWeight: 500 }}>{agent.name}</span>
                                  <span className="pill" style={{ fontSize: 9, padding: '2px 6px', minWidth: 18, textAlign: 'center' }}>
                                    {isSelected ? '✓' : ''}
                                  </span>
                                </div>
                                <div className="muted" style={{ fontSize: 10 }}>
                                  #{agent.id} · {agent.group}
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      </div>
                      {targetAgents.length > 0 && (
                        <div className="row" style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.1)', justifyContent: 'space-between', alignItems: 'center' }}>
                          <div className="muted" style={{ fontSize: 12 }}>
                            已选择 <strong>{targetAgents.length}</strong> 个智能体
                          </div>
                          <button
                            className="btn"
                            style={{ fontSize: 11, padding: '6px 10px' }}
                            onClick={() => setTargetAgents([])}
                          >
                            清除 Clear
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </>
            )}

            {/* Group Mode */}
            {interventionMode === 'group' && (
              <>
                {/* Target Group Selection */}
                <div style={{ marginBottom: 12 }}>
                  <label className="muted" style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>Target Groups 目标群体 (可多选)</label>
                  <div className="panel" style={{ background: 'rgba(0,0,0,0.15)', padding: 12, borderRadius: 8 }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 8 }}>
                      {groupList.map(groupKey => {
                        const isSelected = targetGroups.includes(groupKey)
                        return (
                          <button
                            key={groupKey}
                            className={isSelected ? 'btn btn--primary' : 'btn'}
                            style={{
                              padding: '10px 12px',
                              fontSize: 12,
                              textAlign: 'left',
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              borderRadius: 6,
                              transition: 'all 0.15s ease'
                            }}
                            onClick={() => toggleGroupSelection(groupKey)}
                          >
                            <span style={{ fontWeight: 500 }}>{groupKey}</span>
                            <span className="pill" style={{ fontSize: 9, padding: '2px 6px', minWidth: 18, textAlign: 'center' }}>
                              {isSelected ? '✓' : ''}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                    {targetGroups.length > 0 && (
                      <div className="muted" style={{ marginTop: 10, paddingTop: 10, borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: 12 }}>
                        已选择 <strong>{targetGroups.length}</strong> 个群体: {targetGroups.join(', ')}
                      </div>
                    )}
                  </div>
                </div>

                {/* Group Info */}
                {targetGroups.length > 0 && (
                  <div className="logline logline--info" style={{ marginBottom: 10, fontSize: 12 }}>
                    <div className="muted">群体干预将影响选中群体的所有智能体 (Group intervention affects all agents in selected groups)</div>
                  </div>
                )}
              </>
            )}

            {/* Command Input */}
            <div style={{ marginBottom: 10 }}>
              <label className="muted">Command 命令</label>
              <div style={{ height: 4 }}></div>
              <textarea
                className="textarea"
                style={{ minHeight: 60, fontSize: 13 }}
                placeholder={interventionMode === 'group' ? '输入群体干预命令... Enter group intervention command...' : '输入干预命令... Enter intervention command...'}
                value={cmd}
                onChange={(e) => setCmd(e.target.value)}
              />
            </div>

            {/* Action Buttons */}
            <div className="row" style={{ gap: 8 }}>
              {interventionMode === 'agent' ? (
                <button
                  className="btn btn--primary"
                  style={{ flex: 2 }}
                  onClick={handleApplyAgentIntervention}
                  disabled={!cmd.trim() || (agentMultiSelectMode && targetAgents.length === 0)}
                >
                  {agentMultiSelectMode ? `Apply to ${targetAgents.length} Agents 应用` : 'Apply 应用'}
                </button>
              ) : (
                <button
                  className="btn btn--primary"
                  style={{ flex: 2 }}
                  onClick={handleApplyGroupIntervention}
                  disabled={!cmd.trim() || targetGroups.length === 0}
                >
                  Apply to Groups 应用到群体
                </button>
              )}
              <button
                className="btn"
                style={{ flex: 1 }}
                onClick={() => setCmd('')}
              >
                Clear 清空
              </button>
            </div>

            {/* Command Templates */}
            <div style={{ marginTop: 12 }}>
              <div className="muted" style={{ marginBottom: 8, fontSize: 12 }}>
                Quick Templates 快速模板 (点击填充) · {interventionMode === 'group' ? 'Group Mode 群体模式' : 'Agent Mode 智能体模式'}
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 8 }}>
                {(interventionMode === 'group' ? groupCommandTemplates : commandTemplates).map((tmpl) => (
                  <button
                    key={tmpl.label}
                    className="btn"
                    style={{ fontSize: 13, padding: '10px 12px', textAlign: 'left' }}
                    onClick={() => handleApplyTemplate(tmpl.cmd)}
                  >
                    {tmpl.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Column: Intervention History */}
      <div style={{ flex: 1 }}>
        {/* Intervention History */}
        <div className="panel" style={{ boxShadow: 'none' }}>
          <div className="panel__hd">
            <div className="panel__title">Intervention History 干预记录</div>
            <span className="pill pill--ok">{sim.state.interventions.length} records</span>
          </div>
          <div className="panel__bd scroller" style={{ maxHeight: 500 }}>
            {sim.state.interventions.length === 0 ? (
              <div className="muted" style={{ textAlign: 'center', padding: 20 }}>
                暂无干预记录
                <br />
                No interventions yet
              </div>
            ) : (
              sim.state.interventions
                .slice()
                .reverse()
                .slice(0, 50)
                .map((iv) => (
                  <div key={iv.id} className="logline logline--ok" style={{ marginBottom: 8 }}>
                    <div className="row" style={{ justifyContent: 'space-between', marginBottom: 4 }}>
                      <span className="muted" style={{ fontSize: 11 }}>
                        tick {iv.tick}
                      </span>
                      {iv.targetAgentId != null && (
                        <span className="pill" style={{ fontSize: 10, padding: '2px 6px' }}>
                          agent_{iv.targetAgentId}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: 13, lineHeight: 1.4 }}>{iv.command}</div>
                  </div>
                ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
