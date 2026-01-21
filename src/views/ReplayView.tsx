import { useMemo, useState } from 'react'
import { useSim } from '../app/SimulationProvider'
import { clamp } from '../app/util'

export function ReplayView() {
  const sim = useSim()
  const [filter, setFilter] = useState<'all' | 'agent_action' | 'intervention' | 'alert' | 'bookmark' | 'message'>('all')

  const events = useMemo(() => {
    const arr = [...sim.state.events].sort((a, b) => b.tick - a.tick)
    if (filter === 'all') return arr
    return arr.filter((e) => e.type === filter)
  }, [filter, sim.state.events])

  return (
    <div className="grid">
      <section className="panel">
        <div className="panel__hd">
          <div className="panel__title">Replay 回放</div>
          <div className="row">
            <span className="pill">时间轴 · 事件跳转 · 快照占位（mock）</span>
            <select className="select" style={{ width: 180 }} value={filter} onChange={(e) => setFilter(e.target.value as any)}>
              <option value="all">all 全部</option>
              <option value="agent_action">agent_action 智能体行为</option>
              <option value="message">message 消息</option>
              <option value="intervention">intervention 干预</option>
              <option value="alert">alert 警告</option>
              <option value="bookmark">bookmark 书签</option>
            </select>
          </div>
        </div>

        <div className="panel__bd">
          <div className="row" style={{ marginBottom: 10 }}>
            <button className="btn" onClick={() => sim.actions.toggleRun()}>
              {sim.state.isRunning ? 'Pause 暂停' : 'Run 运行'}
            </button>
            <span className="pill">tick 时间步 {sim.state.tick}</span>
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

      <aside className="panel">
        <div className="panel__hd">
          <div className="panel__title">Snapshot 快照 (placeholder 占位符)</div>
        </div>
        <div className="panel__bd">
          <div className="muted" style={{ lineHeight: 1.5 }}>
            真实系统里，Replay 必须绑定两类数据：
            <br />- 事件流（append-only）：用于时间轴定位与筛选
            <br />- 快照（snapshot）：用于任意 tick 跳转重建状态
            <br />
            <br />
            本 demo 只保留事件流 UI 形态，并用函数生成的位置来模拟“快照重建”。
          </div>
        </div>
      </aside>
    </div>
  )
}

