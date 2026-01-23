import { useMemo, useState } from 'react'
import { useSim } from '../app/SimulationProvider'
import { buildEgoAgentGraph, buildSampleAgentGraph } from '../app/agentGraph'
import { clamp } from '../app/util'
import { AgentGraphCanvas } from '../components/AgentGraph'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { PixiWorld } from '../components/PixiWorld'

export function WorldView() {
  const sim = useSim()
  const selected = sim.state.selectedAgentId
  const agent = selected != null ? sim.state.agents[selected] : null
  const [search, setSearch] = useState(selected?.toString() ?? '42')
  const [pixiKey, setPixiKey] = useState(0)
  const [zoomLevel, setZoomLevel] = useState(0.35)
  const [graphOpen, setGraphOpen] = useState(false)
  const [graphMode, setGraphMode] = useState<'ego' | 'sample'>('ego')

  const alerts = useMemo(() => sim.state.events.filter((e) => e.type === 'alert').slice(-3).reverse(), [sim.state.events])

  const groupProfile = useMemo(() => {
    if (!agent) return null
    return sim.state.groups[agent.profile.group] ?? null
  }, [agent, sim.state.groups])

  const agentGraph = useMemo(() => {
    const maxNodes = 150
    const sampleAgents = sim.state.config.sampleAgents
    const seed = sim.state.config.seed
    const focusId = selected ?? 42

    return graphMode === 'ego'
      ? buildEgoAgentGraph({ seed, focusId, sampleAgents, maxNodes })
      : buildSampleAgentGraph({ seed, sampleAgents, maxNodes, ensureId: focusId })
  }, [graphMode, selected, sim.state.config.sampleAgents, sim.state.config.seed])

  return (
    <div className="split">
      <section className="world">
        <div className="panel world__canvas">
          <div className="panel__hd">
            <div className="panel__title">World View 世界视图</div>
            <div className="row" style={{ alignItems: 'center' }}>
              <span className="pill">Legend 图例</span>
              <div
                aria-label="mood legend"
                style={{
                  width: 220,
                  height: 8,
                  background: 'linear-gradient(90deg, #ff4444 0%, #ffcc00 50%, #44ff44 100%)',
                  borderRadius: '999px',
                  border: '1px solid rgba(255,255,255,0.1)',
                }}
              />
              <span className="muted" style={{ fontSize: 11 }}>
                mood: −1 消极 → +1 积极
              </span>
            </div>
          </div>
          <div className="world__canvasBody">
            <ErrorBoundary title="World Canvas" onReset={() => setPixiKey((k) => k + 1)}>
              <PixiWorld key={pixiKey} zoomLevel={zoomLevel} onZoomChange={setZoomLevel} />
            </ErrorBoundary>
          </div>
        </div>

        {graphOpen && (
          <div className="panel">
            <div className="panel__hd">
              <div className="panel__title">Agent Graph 图谱（demo）</div>
              <span className="pill">mode: {graphMode}</span>
            </div>
            <div className="panel__bd" style={{ padding: 10 }}>
              <AgentGraphCanvas
                graph={agentGraph}
                focusId={selected ?? 42}
                onSelectAgent={(id) => sim.actions.selectAgent(id)}
              />
              <div className="muted" style={{ marginTop: 8, fontSize: 12 }}>
                click node to select · 说明：图谱为演示用，从采样中抽取最多 140 个节点，并生成确定性的 mock 连接。
              </div>
            </div>
          </div>
        )}

        <div className="panel">
          <div className="panel__hd">
            <div className="panel__title">Timeline 时间轴</div>
            <div className="row">
              <button className="btn" onClick={() => sim.actions.toggleRun()}>
                {sim.state.isRunning ? 'Pause 暂停' : 'Run 运行'}
              </button>
              <button
                className="btn"
                onClick={() =>
                  sim.actions.pushEvent({ tick: sim.state.tick, type: 'bookmark', title: `Bookmark @tick ${sim.state.tick}` })
                }
              >
                Bookmark 书签
              </button>
              <select
                className="select"
                style={{ width: 120 }}
                value={sim.state.speed}
                onChange={(e) => sim.actions.setSpeed(Number(e.target.value))}
              >
                <option value={0.5}>x0.5</option>
                <option value={1}>x1</option>
                <option value={2}>x2</option>
                <option value={4}>x4</option>
                <option value={8}>x8</option>
              </select>
              <span className="pill">tick 时间步 {sim.state.tick}</span>
            </div>
          </div>
          <div className="panel__bd">
            <input
              className="input"
              type="range"
              min={0}
              max={2000}
              step={1}
              value={clamp(sim.state.tick, 0, 2000)}
              onChange={(e) => sim.actions.setTick(Number(e.target.value))}
            />
          </div>
        </div>
      </section>

      <aside className="panel">
        <div className="panel__hd">
          <div className="panel__title">Agent Inspector 智能体检查器</div>
          <div className="row">
            {alerts.length > 0 && <span className="pill pill--danger">alerts 警告: {alerts.length}</span>}
            {selected != null && <span className="pill">agent 智能体_{selected}</span>}
            <button className={`btn ${graphOpen ? 'btn--primary' : ''}`} onClick={() => setGraphOpen((v) => !v)}>
              {graphOpen ? 'Close 关闭' : 'Graph 图谱'}
            </button>
            {graphOpen && (
              <select
                className="select"
                style={{ width: 160 }}
                value={graphMode}
                onChange={(e) => setGraphMode(e.target.value === 'sample' ? 'sample' : 'ego')}
              >
                <option value="ego">ego network</option>
                <option value="sample">sample graph</option>
              </select>
            )}
          </div>
        </div>

        <div className="panel__bd">
          <div className="panel" style={{ boxShadow: 'none', marginBottom: 12 }}>
            <div className="panel__hd">
              <div className="panel__title">World Controls</div>
              <span className="pill">把控件挪到右侧</span>
            </div>
            <div className="panel__bd">
              <div className="row">
                <div style={{ width: 210 }}>
                  <label className="muted">mode</label>
                  <select
                    className="select"
                    value={sim.state.config.viewportMode}
                    onChange={(e) => sim.actions.setConfig({ viewportMode: e.target.value as any })}
                  >
                    <option value="micro">micro 微观 (sprites)</option>
                    <option value="macro">macro 宏观 (bins)</option>
                  </select>
                </div>
                <div style={{ width: 210 }}>
                  <label className="muted">sample</label>
                  <select
                    className="select"
                    value={sim.state.config.sampleAgents}
                    onChange={(e) => sim.actions.setConfig({ sampleAgents: Number(e.target.value) })}
                  >
                    <option value={1000}>1,000</option>
                    <option value={6000}>6,000</option>
                    <option value={20000}>20,000</option>
                  </select>
                </div>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <div className="row" style={{ justifyContent: 'space-between' }}>
                    <label className="muted">zoom</label>
                    <span className="pill">x{zoomLevel.toFixed(2)}</span>
                  </div>
                  <input
                    className="input"
                    type="range"
                    min={0.05}
                    max={5}
                    step={0.01}
                    value={zoomLevel}
                    onChange={(e) => setZoomLevel(Number(e.target.value))}
                  />
                </div>
              </div>
              <div className="row" style={{ marginTop: 10 }}>
                <button className="btn" onClick={() => setPixiKey((k) => k + 1)}>
                  Reset canvas
                </button>
                <button className="btn" onClick={() => setZoomLevel(0.35)}>
                  Reset zoom
                </button>
              </div>
            </div>
          </div>

          {selected == null || !agent ? (
            <div className="muted">点击世界中的实体，或在下方输入 agentId 进行选择。Click an entity in the world or enter agentId below to select.</div>
          ) : (
            <>
              <div className="panel" style={{ boxShadow: 'none', marginBottom: 12 }}>
                <div className="panel__hd">
                  <div className="panel__title">Agent Profile 智能体画像</div>
                  <div className="row">
                    <span className="pill">#{selected}</span>
                    <input
                      className="input"
                      style={{ width: 120, fontSize: 12 }}
                      placeholder="Jump to ID"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <button
                      className="btn"
                      style={{ fontSize: 11, padding: '4px 10px' }}
                      onClick={() => {
                        const id = Number(search)
                        if (Number.isFinite(id)) sim.actions.selectAgent(id)
                      }}
                    >
                      跳转 Jump
                    </button>
                  </div>
                </div>
                <div className="panel__bd" style={{ paddingTop: 0 }}>
                  <div className="kv" style={{ marginBottom: 0 }}>
                <div className="kv__k">name</div>
                <div>{agent.profile.name}</div>
                <div className="kv__k">group</div>
                <div>{agent.profile.group}</div>
                <div className="kv__k">stratum</div>
                <div>{agent.profile.social.stratum}</div>
                <div className="kv__k">occupation</div>
                <div>{agent.profile.social.occupation}</div>
                <div className="kv__k">education</div>
                <div>{agent.profile.social.education}</div>
                <div className="kv__k">age</div>
                <div>{agent.profile.social.age}</div>
                <div className="kv__k">location</div>
                <div>{agent.profile.social.location}</div>
                <div className="kv__k">network</div>
                <div>{agent.profile.social.networkSize}</div>
                <div className="kv__k">influence</div>
                <div>{agent.profile.social.influence.toFixed(2)}</div>
                <div className="kv__k">mood</div>
                <div>{agent.state.mood.toFixed(2)}</div>
                <div className="kv__k">stance</div>
                <div>{agent.state.stance.toFixed(2)}</div>
                <div className="kv__k">resources</div>
                <div>{agent.state.resources}</div>
                <div className="kv__k">last action</div>
                <div>{agent.state.lastAction}</div>
              </div>
                </div>
              </div>

              <div className="panel" style={{ boxShadow: 'none', marginBottom: 12 }}>
                <div className="panel__hd">
                  <div className="panel__title">Cognitive Profile 认知画像</div>
                  <span className="pill">{agent.profile.cognitive.archetype}</span>
                </div>
                <div className="panel__bd">
                  <div className="muted" style={{ marginBottom: 8 }}>
                    Summary 摘要
                  </div>
                  <div style={{ whiteSpace: 'pre-wrap', fontSize: 12, lineHeight: 1.35 }}>{agent.profile.cognitive.summary}</div>

                  {agent.profile.cognitive.biases.length > 0 && (
                    <>
                      <div className="muted" style={{ margin: '10px 0 6px' }}>
                        Biases 偏差（mock）
                      </div>
                      {agent.profile.cognitive.biases.map((b) => (
                        <div key={b} className="logline logline--info" style={{ marginBottom: 6 }}>
                          {b}
                        </div>
                      ))}
                    </>
                  )}

                  <div className="muted" style={{ margin: '10px 0 6px' }}>
                    Traits 维度（0..1）
                  </div>
                  {(
                    [
                      ['analytical 分析性', agent.profile.cognitive.traits.analytical],
                      ['openness 开放性', agent.profile.cognitive.traits.openness],
                      ['conformity 从众性', agent.profile.cognitive.traits.conformity],
                      ['risk 风险容忍', agent.profile.cognitive.traits.riskTolerance],
                      ['trust 社会信任', agent.profile.cognitive.traits.socialTrust],
                      ['empathy 同理心', agent.profile.cognitive.traits.empathy],
                      ['attention 注意力', agent.profile.cognitive.traits.attention],
                      ['planning 长期规划', agent.profile.cognitive.traits.longTermPlanning],
                      ['media literacy 媒介素养', agent.profile.cognitive.traits.mediaLiteracy],
                    ] as const
                  ).map(([k, v]) => (
                    <div key={k} style={{ display: 'grid', gridTemplateColumns: '140px 1fr 38px', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                      <div className="muted" style={{ fontSize: 12 }}>
                        {k}
                      </div>
                      <div className="bar">
                        <div style={{ width: `${Math.round(clamp(v, 0, 1) * 100)}%` }} />
                      </div>
                      <div className="muted" style={{ fontSize: 12, textAlign: 'right' }}>
                        {v.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {groupProfile && (
                <div className="panel" style={{ boxShadow: 'none', marginBottom: 12 }}>
                  <div className="panel__hd">
                    <div className="panel__title">Group Profile 群体画像</div>
                    <span className="pill">{groupProfile.label}</span>
                  </div>
                  <div className="panel__bd">
                    <div className="kv" style={{ marginBottom: 8, gridTemplateColumns: '170px 1fr' }}>
                      <div className="kv__k">dominant stratum 主导阶层</div>
                      <div>{groupProfile.dominantStratum}</div>
                      <div className="kv__k">cohesion 凝聚力</div>
                      <div>{groupProfile.cohesion.toFixed(2)}</div>
                      <div className="kv__k">polarization 极化度</div>
                      <div>{groupProfile.polarization.toFixed(2)}</div>
                      <div className="kv__k">trust climate 信任氛围</div>
                      <div>{groupProfile.trustClimate.toFixed(2)}</div>
                    </div>
                    <div className="muted" style={{ fontSize: 12 }}>
                      {groupProfile.normSummary}
                    </div>
                  </div>
                </div>
              )}

              <div className="row" style={{ marginBottom: 10 }}>
                <button
                  className="btn btn--primary"
                  onClick={() => {
                    sim.actions.applyIntervention('ping agent', selected)
                    sim.actions.pushEvent({ tick: sim.state.tick, type: 'intervention', agentId: selected, title: `Ping agent_${selected}` })
                    sim.actions.logInfo(`(user) ping agent_${selected}`, selected)
                  }}
                >
                  Ping
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    sim.actions.setTick(sim.state.tick)
                    sim.actions.logInfo('refresh evidence (mock)', selected)
                  }}
                >
                  Refresh evidence
                </button>
              </div>

              <div className="panel" style={{ boxShadow: 'none' }}>
                <div className="panel__hd">
                  <div className="panel__title">Evidence (why) 证据（原因）</div>
                  <span className="pill">memory 记忆 · summary 摘要 · tools 工具</span>
                </div>
                <div className="panel__bd">
                  <div className="muted" style={{ marginBottom: 8 }}>
                    Reasoning summary 推理摘要
                  </div>
                  <div style={{ lineHeight: 1.45, fontSize: 13 }}>{agent.state.evidence.reasoningSummary}</div>

                  <div className="muted" style={{ margin: '10px 0 6px' }}>
                    Memory hits 记忆命中
                  </div>
                  {agent.state.evidence.memoryHits.map((m) => (
                    <div key={m.id} className="logline logline--info">
                      <div className="muted">score {m.score.toFixed(2)}</div>
                      <div>{m.text}</div>
                    </div>
                  ))}

                  <div className="muted" style={{ margin: '10px 0 6px' }}>
                    Tool calls 工具调用
                  </div>
                  {agent.state.evidence.toolCalls.map((t) => (
                    <div key={t.id} className={`logline ${t.status === 'error' ? 'logline--error' : 'logline--ok'}`}>
                      <div className="muted">
                        {t.name} · {t.status} · {t.latencyMs}ms
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="panel" style={{ boxShadow: 'none', marginTop: 12 }}>
                <div className="panel__hd">
                  <div className="panel__title">Logs (stream) 日志（流式）</div>
                  <span className="pill">LLM 延迟友好</span>
                </div>
                <div className="panel__bd scroller">
                  {sim.state.logs
                    .filter((l) => l.agentId === selected)
                    .slice(-60)
                    .reverse()
                    .map((l) => (
                      <div
                        key={l.id}
                        className={`logline ${l.level === 'error' ? 'logline--error' : l.level === 'ok' ? 'logline--ok' : 'logline--info'}`}
                      >
                        <div className="muted">tick {l.tick}</div>
                        <div>{l.text}</div>
                      </div>
                    ))}
                </div>
              </div>
            </>
          )}
        </div>
      </aside>
    </div>
  )
}
