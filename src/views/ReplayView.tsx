import { useMemo, useState } from 'react'
import { useSim } from '../app/SimulationProvider'
import { clamp } from '../app/util'

export function ReplayView() {
  const sim = useSim()
  const [filter, setFilter] = useState<'all' | 'agent_action' | 'intervention' | 'alert' | 'bookmark' | 'message'>('all')
  const [tickFilter, setTickFilter] = useState<number | ''>('')
  const [keywordFilter, setKeywordFilter] = useState('')
  const [selectedSnapshotId, setSelectedSnapshotId] = useState<string | null>(null)

  // 根据选择的快照过滤事件
  const events = useMemo(() => {
    let arr = [...sim.state.events].sort((a, b) => b.tick - a.tick)
    if (filter !== 'all') arr = arr.filter((e) => e.type === filter)
    if (tickFilter !== '') arr = arr.filter((e) => e.tick === tickFilter)
    if (keywordFilter.trim() !== '') arr = arr.filter((e) => e.title.toLowerCase().includes(keywordFilter.trim().toLowerCase()))
    return arr
  }, [filter, tickFilter, keywordFilter, sim.state.events])

  const handleLoadSnapshot = (snapshotId: string) => {
    const snapshot = sim.state.snapshots.find(s => s.id === snapshotId)
    if (snapshot) {
      sim.actions.loadSnapshot(snapshotId)
      setSelectedSnapshotId(snapshotId)
      sim.actions.logOk(`Loaded simulation: ${snapshot.experimentName} (final tick: ${snapshot.finalTick})`)
    }
  }

  const handleDeleteSnapshot = (snapshotId: string) => {
    const snapshot = sim.state.snapshots.find(s => s.id === snapshotId)
    if (snapshot) {
      sim.actions.deleteSnapshot(snapshotId)
      if (selectedSnapshotId === snapshotId) {
        setSelectedSnapshotId(null)
      }
      sim.actions.logInfo(`Deleted simulation: ${snapshot.experimentName}`)
    }
  }

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp)
    return date.toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
  }

  // 获取当前加载的快照
  const currentSnapshot = sim.state.snapshots.find(s => s.id === sim.state.currentSnapshotId)

  return (
    <section className="panel">
      <div className="panel__hd">
        <div className="panel__title">Replay 回放</div>
        <div className="row">
          <span className="pill">时间轴 · 事件跳转</span>
          <input
            className="input"
            style={{ width: 180 }}
            type="text"
            placeholder="关键词搜索 Keyword"
            value={keywordFilter}
            onChange={(e) => setKeywordFilter(e.target.value)}
          />
          <select className="select" style={{ width: 140 }} value={filter} onChange={(e) => setFilter(e.target.value as any)}>
            <option value="all">all 全部</option>
            <option value="agent_action">agent_action 智能体行为</option>
            <option value="message">message 消息</option>
            <option value="intervention">intervention 干预</option>
            <option value="alert">alert 警告</option>
            <option value="bookmark">bookmark 书签</option>
          </select>
          <input
            className="input"
            style={{ width: 100 }}
            type="number"
            placeholder="tick"
            value={tickFilter}
            onChange={(e) => setTickFilter(e.target.value ? Number(e.target.value) : '')}
          />
        </div>
      </div>

      <div className="panel__bd">
        {/* Current Simulation Info */}
        <div className="row" style={{ marginBottom: 10, justifyContent: 'space-between', alignItems: 'center' }}>
          <div className="row">
            <button className="btn" onClick={() => sim.actions.toggleRun()}>
              {sim.state.isRunning ? 'Pause 暂停' : 'Run 运行'}
            </button>
            <span className="pill">tick 时间步 {sim.state.tick}</span>
            {currentSnapshot && (
              <span className="pill pill--ok" style={{ fontSize: 11 }}>
                {currentSnapshot.experimentName}
              </span>
            )}
          </div>
          <button
            className="btn btn--primary"
            onClick={() => {
              sim.actions.createSnapshot()
              sim.actions.logOk(`Simulation recorded: ${sim.state.config.experimentName} @ tick ${sim.state.tick}`)
            }}
          >
            记录本次模拟 Record Run
          </button>
        </div>

        <input
          className="input"
          type="range"
          min={0}
          max={2000}
          step={1}
          value={clamp(sim.state.tick, 0, 2000)}
          onChange={(e) => sim.actions.setTick(Number(e.target.value))}
        />

        {/* Simulation Records Panel */}
        <div className="panel" style={{ boxShadow: 'none', marginTop: 12 }}>
          <div className="panel__hd">
            <div className="panel__title">Simulation Records 模拟记录</div>
            <span className="pill">{sim.state.snapshots.length} records</span>
          </div>
          <div className="panel__bd">
            {sim.state.snapshots.length === 0 ? (
              <div className="muted" style={{ textAlign: 'center', padding: 20, fontSize: 12 }}>
                暂无模拟记录。运行模拟后点击"记录本次模拟"保存数据。
                <br />
                No simulation records yet. Run simulation and click "Record Run" to save data.
              </div>
            ) : (
              <div className="scroller" style={{ maxHeight: 280 }}>
                <table style={{ width: '100%', fontSize: 12, borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--border)', textAlign: 'left' }}>
                      <th style={{ padding: '8px 12px', fontWeight: 600 }}>#</th>
                      <th style={{ padding: '8px 12px', fontWeight: 600 }}>实验名称 Experiment</th>
                      <th style={{ padding: '8px 12px', fontWeight: 600 }}>最终 Tick Final Tick</th>
                      <th style={{ padding: '8px 12px', fontWeight: 600 }}>创建时间 Created</th>
                      <th style={{ padding: '8px 12px', fontWeight: 600 }}>数据量 Data</th>
                      <th style={{ padding: '8px 12px', fontWeight: 600 }}>操作 Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[...sim.state.snapshots].reverse().map((snapshot) => (
                      <tr
                        key={snapshot.id}
                        style={{
                          borderBottom: '1px solid var(--border)',
                          background: sim.state.currentSnapshotId === snapshot.id ? 'rgba(65, 211, 159, 0.1)' : 'transparent'
                        }}
                      >
                        <td style={{ padding: '10px 12px' }}>
                          {snapshot.runNumber}
                          {sim.state.currentSnapshotId === snapshot.id && (
                            <span className="pill pill--ok" style={{ marginLeft: 6, fontSize: 10, padding: '2px 6px' }}>
                              当前
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '10px 12px', fontWeight: 500 }}>
                          {snapshot.experimentName}
                        </td>
                        <td style={{ padding: '10px 12px' }}>
                          {snapshot.finalTick}
                        </td>
                        <td style={{ padding: '10px 12px', fontSize: 11 }}>
                          {formatDate(snapshot.createdAt)}
                        </td>
                        <td style={{ padding: '10px 12px', fontSize: 11 }}>
                          <span className="muted">Agents:</span> {Object.keys(snapshot.data.agents).length}
                          <span style={{ marginLeft: 8 }} className="muted">Events:</span> {snapshot.data.events.length}
                        </td>
                        <td style={{ padding: '10px 12px' }}>
                          <div className="row" style={{ gap: 6 }}>
                            <button
                              className="btn"
                              style={{ fontSize: 11, padding: '4px 10px' }}
                              onClick={() => handleLoadSnapshot(snapshot.id)}
                              disabled={sim.state.currentSnapshotId === snapshot.id}
                            >
                              加载 Load
                            </button>
                            <button
                              className="btn btn--danger"
                              style={{ fontSize: 11, padding: '4px 8px' }}
                              onClick={() => handleDeleteSnapshot(snapshot.id)}
                            >
                              删除
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="panel" style={{ boxShadow: 'none', marginTop: 12 }}>
          <div className="panel__hd">
            <div className="panel__title">Event Timeline 事件时间轴</div>
            <span className="pill">点击跳转</span>
          </div>
          <div className="panel__bd scroller">
            {events.slice(0, 80).map((e) => (
              <div
                key={e.id}
                className={`logline ${e.type === 'alert' ? 'logline--error' : e.type === 'intervention' ? 'logline--ok' : 'logline--info'}`}
              >
                <div className="muted">
                  tick {e.tick} · {e.type} {e.agentId != null ? `· agent_${e.agentId}` : ''}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                  <div style={{ flex: 1 }}>{e.title}</div>
                  <div className="row" style={{ justifyContent: 'end' }}>
                    <button
                      className="btn"
                      onClick={() => {
                        sim.actions.setTick(e.tick)
                        if (e.agentId != null) sim.actions.selectAgent(e.agentId)
                      }}
                    >
                      Jump 跳转
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
