import { useMemo, useState } from 'react'
import { useSim } from '../app/SimulationProvider'
import { clamp } from '../app/util'

type SortMode = 'time' | 'emotion'

export function FeedView() {
  const sim = useSim()
  const [mode, setMode] = useState<SortMode>('time')
  const [text, setText] = useState('A/B: switch ranking by time vs emotion (mock)')

  const selected = sim.state.selectedAgentId ?? 42

  const feed = useMemo(() => {
    const arr = [...sim.state.feed]
    if (mode === 'emotion') arr.sort((a, b) => Math.abs(b.emotion) - Math.abs(a.emotion))
    else arr.sort((a, b) => b.tick - a.tick)
    return arr
  }, [mode, sim.state.feed])

  return (
    <div className="grid">
      <section className="panel">
        <div className="panel__hd">
          <div className="panel__title">Feed 信息流</div>
          <div className="row">
            <span className="pill">排序可切换 Sortable (mock)</span>
            <select className="select" style={{ width: 180 }} value={mode} onChange={(e) => setMode(e.target.value as SortMode)}>
              <option value="time">time order 时间顺序</option>
              <option value="emotion">emotion intensity 情绪强度</option>
            </select>
          </div>
        </div>

        <div className="panel__bd">
          <div className="panel" style={{ boxShadow: 'none', marginBottom: 12 }}>
            <div className="panel__hd">
              <div className="panel__title">Compose 撰写</div>
              <span className="pill">agent 智能体_{selected}</span>
            </div>
            <div className="panel__bd">
              <textarea className="textarea" value={text} onChange={(e) => setText(e.target.value)} />
              <div className="row" style={{ marginTop: 10 }}>
                <button
                  className="btn btn--primary"
                  onClick={() => {
                    const emotion = clamp(Math.sin(sim.state.tick / 12) * 0.9, -1, 1)
                    sim.actions.pushFeed(selected, text, emotion)
                    sim.actions.pushEvent({
                      tick: sim.state.tick,
                      type: 'message',
                      agentId: selected,
                      title: `post by agent_${selected}`,
                      payload: { mode },
                    })
                    sim.actions.logInfo(`agent_${selected}: posted to feed`, selected)
                    setText('')
                  }}
                  disabled={text.trim().length === 0}
                >
                  Post 发布
                </button>
                <button className="btn" onClick={() => setText('A/B: switch ranking by time vs emotion (mock)')}>
                  Reset 重置
                </button>
              </div>
            </div>
          </div>

          {feed.length === 0 ? (
            <div className="muted">暂无帖子（等模拟跑一会儿，或点击 Compose 发布）。No posts yet (wait for simulation or click Compose to post).</div>
          ) : (
            feed.slice(0, 60).map((p) => (
              <div key={p.id} className="post">
                <div className="post__meta">
                  <div>
                    <b>{p.authorName}</b> <span className="muted">· agent 智能体_{p.authorId}</span>
                  </div>
                  <div>tick 时间步 {p.tick}</div>
                </div>
                <div className="post__content">{p.content}</div>
                <div style={{ marginTop: 10 }}>
                  <div className="muted" style={{ marginBottom: 6 }}>
                    emotion intensity 情绪强度
                  </div>
                  <div className="bar">
                    <div style={{ width: `${Math.round(((Math.abs(p.emotion) + 0.001) / 1.001) * 100)}%` }} />
                  </div>
                </div>
                <div className="row" style={{ marginTop: 10 }}>
                  <button className="btn" onClick={() => sim.actions.selectAgent(p.authorId)}>
                    Inspect author 检查作者
                  </button>
                  <button className="btn" onClick={() => sim.actions.setTick(p.tick)}>
                    Jump time 跳转时间
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      <aside className="panel">
        <div className="panel__hd">
          <div className="panel__title">Metrics Sidebar 指标侧边栏 (mock)</div>
        </div>
        <div className="panel__bd">
          <div className="kv">
            <div className="kv__k">rank mode 排序模式</div>
            <div>{mode}</div>
            <div className="kv__k">posts 帖子</div>
            <div>{sim.state.feed.length}</div>
            <div className="kv__k">tick 时间步</div>
            <div>{sim.state.tick}</div>
            <div className="kv__k">polarization 极化度</div>
            <div>{(0.5 + 0.5 * Math.sin(sim.state.tick / 18)).toFixed(2)}</div>
          </div>
          <div style={{ marginTop: 10 }} className="muted">
            这里模拟"社交Feed流"右栏指标区：极化/情绪/曝光分布等。
            <br />
            真实系统应来自时序库或实时聚合服务。
          </div>
        </div>
      </aside>
    </div>
  )
}

