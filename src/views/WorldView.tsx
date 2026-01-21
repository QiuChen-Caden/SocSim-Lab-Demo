import { useMemo, useState } from 'react'
import { useSim } from '../app/SimulationProvider'
import { clamp } from '../app/util'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { PixiWorld } from '../components/PixiWorld'

export function WorldView() {
  const sim = useSim()
  const selected = sim.state.selectedAgentId
  const agent = selected != null ? sim.state.agents[selected] : null
  const [search, setSearch] = useState(selected?.toString() ?? '42')
  const [pixiKey, setPixiKey] = useState(0)
  const [zoomLevel, setZoomLevel] = useState(0.35)

  const alerts = useMemo(() => sim.state.events.filter((e) => e.type === 'alert').slice(-3).reverse(), [sim.state.events])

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
                  background: 'linear-gradient(90deg, #ff5b7a 0%, #7fb2ff 50%, #41d39f 100%)',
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
            <div className="row" style={{ marginTop: 10 }}>
              <div style={{ flex: 1 }}>
                <label className="muted">Jump to agent 跳转到智能体</label>
                <input className="input" value={search} onChange={(e) => setSearch(e.target.value)} />
              </div>
              <button
                className="btn btn--primary"
                style={{ alignSelf: 'end' }}
                onClick={() => {
                  const id = Number(search)
                  if (Number.isFinite(id)) sim.actions.selectAgent(id)
                }}
              >
                Select 选择
              </button>
            </div>
          </div>
        </div>
      </section>

      <aside className="panel">
        <div className="panel__hd">
          <div className="panel__title">Agent Inspector 智能体检查器</div>
          <div className="row">
            {alerts.length > 0 && <span className="pill pill--danger">alerts 警告: {alerts.length}</span>}
            {selected != null && <span className="pill">agent 智能体_{selected}</span>}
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
              <div className="kv" style={{ marginBottom: 10 }}>
                <div className="kv__k">name</div>
                <div>{agent.profile.name}</div>
                <div className="kv__k">group</div>
                <div>{agent.profile.group}</div>
                <div className="kv__k">mood</div>
                <div>{agent.state.mood.toFixed(2)}</div>
                <div className="kv__k">stance</div>
                <div>{agent.state.stance.toFixed(2)}</div>
                <div className="kv__k">resources</div>
                <div>{agent.state.resources}</div>
                <div className="kv__k">last action</div>
                <div>{agent.state.lastAction}</div>
              </div>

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
