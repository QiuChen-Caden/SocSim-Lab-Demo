import { useMemo, useState } from 'react'
import { useSim } from '../app/SimulationProvider'
import { clamp } from '../app/util'

type StepKey = 1 | 2 | 3 | 4
type DesignTabKey = 'config' | 'pipeline' | 'groups'

export function WorkbenchView() {
  const sim = useSim()
  const [step, setStep] = useState<StepKey>(2)
  const [designTab, setDesignTab] = useState<DesignTabKey>('pipeline')

  const stepTitle = useMemo(() => {
    if (step === 1) return 'Design 设计'
    if (step === 2) return 'Run 运行'
    if (step === 3) return 'Intervene 干预'
    return 'Analyze 分析'
  }, [step])

  return (
    <div className="grid workbench-grid">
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
            <div className="workbench-design">
              <div className="workbench-design__left">
                <div className="muted" style={{ marginBottom: 8 }}>
                  Scenario / constraints 场景/约束（示例文本，后续可替换为结构化编辑器）
                </div>
                <textarea
                  className="textarea"
                  value={sim.state.config.scenarioText}
                  onChange={(e) => sim.actions.setConfig({ scenarioText: e.target.value })}
                />
              </div>
              <div className="workbench-design__right">
                <div className="panel" style={{ boxShadow: 'none' }}>
                  <div className="panel__hd">
                    <div className="panel__title">Design Flow 设计流程</div>
                    <div className="subtabs">
                      <button
                        className={`subtab ${designTab === 'pipeline' ? 'subtab--active' : ''}`}
                        onClick={() => setDesignTab('pipeline')}
                      >
                        Pipeline 流程
                      </button>
                      <button
                        className={`subtab ${designTab === 'config' ? 'subtab--active' : ''}`}
                        onClick={() => setDesignTab('config')}
                      >
                        Config 配置
                      </button>
                      <button
                        className={`subtab ${designTab === 'groups' ? 'subtab--active' : ''}`}
                        onClick={() => setDesignTab('groups')}
                      >
                        Groups 群体画像
                      </button>
                    </div>
                  </div>
                  <div className="panel__bd">
                    {designTab === 'pipeline' && (
                      <>
                        <div className="muted" style={{ marginBottom: 10 }}>
                          建议在 Design 中按“导入 → 个人画像 → 分群 → 审阅/冻结版本”推进；当前为 demo 交互壳。
                        </div>

                        <div className="panel" style={{ boxShadow: 'none', marginBottom: 10 }}>
                          <div className="panel__hd">
                            <div className="panel__title">1) Import 导入</div>
                            <span className="pill">todo</span>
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
                            <span className="pill pill--ok">mock</span>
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
                                }}
                              >
                                Regenerate Personas
                              </button>
                              <span className="pill">cognitive 认知画像</span>
                            </div>
                          </div>
                        </div>

                        <div className="panel" style={{ boxShadow: 'none', marginBottom: 10 }}>
                          <div className="panel__hd">
                            <div className="panel__title">3) Group Builder 分群</div>
                            <span className="pill pill--ok">mock</span>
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
                            <span className="pill">todo</span>
                          </div>
                          <div className="panel__bd">
                            <div className="muted" style={{ fontSize: 12, lineHeight: 1.35 }}>
                              审阅代表性 agent 的画像证据，合并/拆分群体，最后冻结为 Scenario 版本快照供 Run/Replay 复用。
                            </div>
                            <div className="row" style={{ marginTop: 10 }}>
                              <button className="btn" disabled>
                                Freeze as Scenario Version (todo)
                              </button>
                              <span className="pill">versioning 版本化</span>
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
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="row" style={{ alignItems: 'stretch' }}>
              <div style={{ flex: 1 }}>
                <div className="muted" style={{ marginBottom: 8 }}>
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
              </div>

              <div style={{ width: 420 }}>
                <div className="panel" style={{ boxShadow: 'none' }}>
                  <div className="panel__hd">
                    <div className="panel__title">Recent Logs 最近日志</div>
                    <span className="pill">增量流式（mock）</span>
                  </div>
                  <div className="panel__bd scroller">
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
              </div>
            </div>
          )}

          {step === 3 && <IntervenePanel />}

          {step === 4 && (
            <div className="row" style={{ alignItems: 'stretch' }}>
              <div style={{ flex: 1 }}>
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
                        说明：这里仅示意“Analyze 页”应放什么（指标面板 + 对比 + 导出）。
                      </div>
                      <div className="bar">
                        <div style={{ width: `${Math.round(((Math.sin(sim.state.tick / 25) + 1) / 2) * 100)}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ width: 420 }}>
                <div className="panel" style={{ boxShadow: 'none' }}>
                  <div className="panel__hd">
                    <div className="panel__title">Recent Events 最近事件</div>
                    <span className="pill">可回放事件流（mock）</span>
                  </div>
                  <div className="panel__bd scroller">
                    {sim.state.events
                      .slice()
                      .reverse()
                      .slice(0, 30)
                      .map((e) => (
                        <div key={e.id} className="logline logline--info">
                          <div className="muted">
                            tick {e.tick} · {e.type} {e.agentId != null ? `· agent_${e.agentId}` : ''}
                          </div>
                          <div>{e.title}</div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <aside className="panel">
        <div className="panel__hd">
          <div className="panel__title">Why this design 设计理念</div>
        </div>
        <div className="panel__bd">
          <div className="muted" style={{ lineHeight: 1.5 }}>
            这个 Workbench 的目标不是"页面多"，而是把实验全生命周期的状态显式化：
            <br />- Design 设计：场景/约束/参数（可版本化）
            <br />- Run 运行：队列/进度/日志（可并发）
            <br />- Intervene 干预：命令行 + 注入器（可追踪/可回滚）
            <br />- Analyze 分析：指标/对比/导出
            <br />
            <br />
            你看到的日志、事件、Feed、回放时间轴，都是为"百万级 + 时序 + 人类干预 + 可解释性证据"服务的最小形态。
          </div>
        </div>
      </aside>
    </div>
  )
}

function IntervenePanel() {
  const sim = useSim()
  const [cmd, setCmd] = useState('inject event: rumor spreads in Group B')
  const [target, setTarget] = useState(sim.state.selectedAgentId?.toString() ?? '42')

  return (
    <div className="row" style={{ alignItems: 'stretch' }}>
      <div style={{ flex: 1 }}>
        <div className="panel" style={{ boxShadow: 'none' }}>
          <div className="panel__hd">
            <div className="panel__title">Intervention Console 干预控制台</div>
            <span className="pill">自然语言命令行（mock）</span>
          </div>
          <div className="panel__bd">
            <div className="row">
              <div style={{ flex: 1 }}>
                <label className="muted">command 命令</label>
                <input className="input" value={cmd} onChange={(e) => setCmd(e.target.value)} />
              </div>
              <div style={{ width: 160 }}>
                <label className="muted">target agent 目标智能体</label>
                <input className="input" value={target} onChange={(e) => setTarget(e.target.value)} />
              </div>
            </div>
            <div className="row" style={{ marginTop: 10 }}>
              <button
                className="btn btn--primary"
                onClick={() => {
                  const agentId = Number(target)
                  sim.actions.applyIntervention(cmd, Number.isFinite(agentId) ? agentId : undefined)
                  sim.actions.pushEvent({
                    tick: sim.state.tick,
                    type: 'intervention',
                    agentId: Number.isFinite(Number(target)) ? Number(target) : undefined,
                    title: `Intervention: ${cmd}`,
                  })
                  sim.actions.logOk(
                    `intervention applied: ${cmd}`,
                    Number.isFinite(Number(target)) ? Number(target) : undefined,
                  )
                }}
              >
                Apply 应用
              </button>
              <button className="btn" onClick={() => sim.actions.toggleRun()}>
                {sim.state.isRunning ? 'Pause for intervention 暂停以干预' : 'Resume simulation 恢复模拟'}
              </button>
            </div>
            <div style={{ marginTop: 10 }} className="muted">
              建议命令形态（你们后续可替换为结构化 JSON / DSL）：
              <br />- pause / resume
              <br />- set agent 42 mood=0.6 stance=-0.2
              <br />- inject event: &lt;free text&gt;
              <br />- survey: &lt;question&gt;
            </div>
          </div>
        </div>
      </div>

      <div style={{ width: 420 }}>
        <div className="panel" style={{ boxShadow: 'none' }}>
          <div className="panel__hd">
            <div className="panel__title">Interventions 干预记录</div>
            <span className="pill">可追踪</span>
          </div>
          <div className="panel__bd scroller">
            {sim.state.interventions
              .slice()
              .reverse()
              .slice(0, 40)
              .map((iv) => (
                <div key={iv.id} className="logline logline--ok">
                  <div className="muted">
                    tick {iv.tick} {iv.targetAgentId != null ? `· agent_${iv.targetAgentId}` : ''}
                  </div>
                  <div>{iv.command}</div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  )
}
