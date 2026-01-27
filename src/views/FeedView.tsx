import { useEffect, useMemo, useState } from 'react'
import { useSim } from '../app/SimulationProvider'
import { clamp } from '../app/util'

type SortMode = 'time' | 'emotion' | 'likes'

// Example posts for demonstration
const EXAMPLE_POSTS = [
  {
    authorName: 'Wei Chen',
    authorId: 15,
    content: '最近的政策变化让我感到担忧，希望能够有更多的公开讨论。Recent policy changes concern me; hope for more open discussion.',
    emotion: -0.72,
    likes: 24,
  },
  {
    authorName: 'Li Zhang',
    authorId: 8,
    content: '今天看到了社区的互助行动，真的很温暖。感谢所有志愿者！Saw community mutual aid today, truly heartwarming. Thanks to all volunteers!',
    emotion: 0.85,
    likes: 156,
  },
  {
    authorName: 'Fang Liu',
    authorId: 23,
    content: '信息过载严重，需要更好的内容筛选机制。Information overload is severe; need better content filtering mechanisms.',
    emotion: -0.45,
    likes: 89,
  },
  {
    authorName: 'Ming Wang',
    authorId: 31,
    content: '参加了线上讨论，发现不同观点之间的交流很有价值。Joined online discussion; cross-viewpoint exchange is valuable.',
    emotion: 0.34,
    likes: 67,
  },
  {
    authorName: 'Yun Zhao',
    authorId: 47,
    content: '媒体报道的偏见问题需要引起重视，我们需要多元化的信息源。Media bias needs attention; we need diverse information sources.',
    emotion: -0.58,
    likes: 112,
  },
]

export function FeedView() {
  const sim = useSim()
  const [mode, setMode] = useState<SortMode>('time')
  const [text, setText] = useState('分享你对当前事件的看法... Share your thoughts on current events...')
  const [agentInput, setAgentInput] = useState('')
  const [localSelectedId, setLocalSelectedId] = useState<number>(sim.state.selectedAgentId ?? 42)

  // Sync with sim state
  const selected = localSelectedId
  const selectedAgent = sim.state.agents[selected] ?? null

  // Update local state when sim state changes (from other components)
  useEffect(() => {
    const next = sim.state.selectedAgentId
    if (next != null && next !== localSelectedId) setLocalSelectedId(next)
  }, [localSelectedId, sim.state.selectedAgentId])

  const handleSwitchAgent = (id: number) => {
    if (Number.isFinite(id) && sim.state.agents[id]) {
      sim.actions.selectAgent(id)
      setLocalSelectedId(id)
      setAgentInput('')
    }
  }

  const feed = useMemo(() => {
    const arr = [...sim.state.feed]
    if (mode === 'emotion') arr.sort((a, b) => Math.abs(b.emotion) - Math.abs(a.emotion))
    else if (mode === 'likes') arr.sort((a, b) => b.likes - a.likes)
    else arr.sort((a, b) => b.tick - a.tick)
    return arr
  }, [mode, sim.state.feed])

  // Calculate feed statistics
  const feedStats = useMemo(() => {
    if (feed.length === 0) return null
    const emotions = feed.map(p => p.emotion)
    const avgEmotion = emotions.reduce((a, b) => a + b, 0) / emotions.length
    const positiveCount = emotions.filter(e => e > 0.2).length
    const negativeCount = emotions.filter(e => e < -0.2).length
    const neutralCount = feed.length - positiveCount - negativeCount
    const totalLikes = feed.reduce((sum, p) => sum + p.likes, 0)
    const avgLikes = totalLikes / feed.length

    return {
      avgEmotion,
      positiveCount,
      negativeCount,
      neutralCount,
      totalLikes,
      avgLikes,
      mostEngaged: [...feed].sort((a, b) => b.likes - a.likes)[0],
    }
  }, [feed])

  return (
    <div className="grid">
      <section className="panel">
        <div className="panel__hd">
          <div className="panel__title">Feed 信息流</div>
          <div className="row">
            <span className="pill">排序可切换 Sortable</span>
            <select className="select" style={{ width: 180 }} value={mode} onChange={(e) => setMode(e.target.value as SortMode)}>
              <option value="time">time order 时间顺序</option>
              <option value="emotion">emotion intensity 情绪强度</option>
              <option value="likes">most liked 最多点赞</option>
            </select>
          </div>
        </div>

        <div className="panel__bd">
          <div className="panel" style={{ boxShadow: 'none', marginBottom: 12 }}>
            <div className="panel__hd">
              <div className="panel__title">Compose 撰写</div>
            </div>
            <div className="panel__bd">
              {/* Current Agent Info */}
              <div className="panel" style={{ background: 'rgba(0,0,0,0.15)', padding: 12, borderRadius: 8, marginBottom: 12 }}>
                <div className="muted" style={{ fontSize: 11, marginBottom: 6 }}>Current Agent 当前智能体</div>
                <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
                  <div className="row" style={{ gap: 8, alignItems: 'center' }}>
                    {selectedAgent ? (
                      <>
                        <span className="pill pill--ok" style={{ fontSize: 13 }}>{selectedAgent.profile.name}</span>
                        <span className="muted" style={{ fontSize: 12 }}>Group {selectedAgent.profile.group}</span>
                      </>
                    ) : (
                      <span className="pill pill--danger">agent_{selected} (not found)</span>
                    )}
                    <span className="muted" style={{ fontSize: 11 }}>ID: {selected}</span>
                  </div>
                </div>
              </div>

              {/* Switch Agent */}
              <div className="panel" style={{ background: 'rgba(0,0,0,0.1)', padding: 12, borderRadius: 8, marginBottom: 12 }}>
                <label className="muted" style={{ fontSize: 12, display: 'block', marginBottom: 8 }}>Switch Agent 切换智能体</label>
                <div className="row" style={{ gap: 8 }}>
                  <input
                    className="input"
                    style={{ flex: 1 }}
                    placeholder="输入 agent ID (如: 42)"
                    value={agentInput}
                    onChange={(e) => setAgentInput(e.target.value)}
                  />
                  <button
                    className="btn"
                    onClick={() => handleSwitchAgent(Number(agentInput))}
                    disabled={!agentInput.trim()}
                  >
                    切换 Switch
                  </button>
                </div>
              </div>

              {/* Compose Post */}
              <textarea
                className="textarea"
                style={{ minHeight: 100, marginBottom: 12 }}
                placeholder="分享你对当前事件的看法... Share your thoughts on current events..."
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <div className="row" style={{ gap: 8 }}>
                <button
                  className="btn btn--primary"
                  style={{ flex: 2 }}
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
                  发布 Post as {selectedAgent?.profile.name ?? `agent_${selected}`}
                </button>
                <button
                  className="btn"
                  style={{ flex: 1 }}
                  onClick={() => setText('')}
                >
                  重置 Reset
                </button>
              </div>
            </div>
          </div>

          {feed.length === 0 ? (
            <>
              <div className="muted" style={{ marginBottom: 16 }}>暂无帖子（等模拟跑一会儿，或点击 Compose 发布）。No posts yet - wait for simulation or click Compose to post.</div>
              <div className="muted" style={{ marginBottom: 12, fontWeight: 650 }}>示例帖子 Example Posts:</div>
              {EXAMPLE_POSTS.map((p, i) => (
                <div key={`example-${i}`} className="post" style={{ opacity: 0.75 }}>
                  <div className="post__meta">
                    <div>
                      <b>{p.authorName}</b> <span className="muted">· agent 智能体_{p.authorId}</span>
                    </div>
                    <div><span className="pill pill--ok">example 示例</span></div>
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
                  <div className="row" style={{ marginTop: 10, gap: 16 }}>
                    <span className="muted">❤️ {p.likes} likes</span>
                    <span className={`pill ${p.emotion > 0.2 ? 'pill--ok' : p.emotion < -0.2 ? 'pill--danger' : ''}`}>
                      {p.emotion > 0.2 ? 'positive 积极' : p.emotion < -0.2 ? 'negative 消极' : 'neutral 中性'}
                    </span>
                  </div>
                </div>
              ))}
            </>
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
                <div className="row" style={{ marginTop: 10, gap: 16 }}>
                  <span className="muted">❤️ {p.likes} likes</span>
                  <span className={`pill ${p.emotion > 0.2 ? 'pill--ok' : p.emotion < -0.2 ? 'pill--danger' : ''}`}>
                    {p.emotion > 0.2 ? 'positive 积极' : p.emotion < -0.2 ? 'negative 消极' : 'neutral 中性'}
                  </span>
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
          <div className="panel__title">Metrics Dashboard 指标仪表板</div>
        </div>
        <div className="panel__bd">
          <div className="panel" style={{ boxShadow: 'none', marginBottom: 12 }}>
            <div className="panel__hd">
              <div className="panel__title">Basic Stats 基础统计</div>
            </div>
            <div className="panel__bd" style={{ paddingTop: 0 }}>
              <div className="kv">
                <div className="kv__k">total posts 总帖子</div>
                <div>{feed.length}</div>
                <div className="kv__k">sort mode 排序</div>
                <div>{mode}</div>
                <div className="kv__k">current tick 时间步</div>
                <div>{sim.state.tick}</div>
                <div className="kv__k">selected agent 选中</div>
                <div>agent_{selected}</div>
              </div>
            </div>
          </div>

          {feedStats && (
            <>
              <div className="panel" style={{ boxShadow: 'none', marginBottom: 12 }}>
                <div className="panel__hd">
                  <div className="panel__title">Engagement 参与度</div>
                </div>
                <div className="panel__bd" style={{ paddingTop: 0 }}>
                  <div className="kv">
                    <div className="kv__k">total likes 总点赞</div>
                    <div>{feedStats.totalLikes.toLocaleString()}</div>
                    <div className="kv__k">avg likes 平均</div>
                    <div>{feedStats.avgLikes.toFixed(1)}</div>
                  </div>
                  {feedStats.mostEngaged && (
                    <div style={{ marginTop: 10 }}>
                      <div className="muted" style={{ marginBottom: 6, fontSize: 12 }}>Most Engaged 最受关注</div>
                      <div className="logline logline--info" style={{ fontSize: 11 }}>
                        <div className="muted">{feedStats.mostEngaged.authorName}</div>
                        <div>{feedStats.mostEngaged.content.slice(0, 50)}...</div>
                        <div className="muted">❤️ {feedStats.mostEngaged.likes} likes</div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="panel" style={{ boxShadow: 'none', marginBottom: 12 }}>
                <div className="panel__hd">
                  <div className="panel__title">Sentiment Distribution 情绪分布</div>
                </div>
                <div className="panel__bd" style={{ paddingTop: 0 }}>
                  <div className="kv">
                    <div className="kv__k">positive 积极</div>
                    <div>
                      <span className="pill pill--ok">{feedStats.positiveCount}</span>
                      <span className="muted" style={{ marginLeft: 8 }}>{((feedStats.positiveCount / feed.length) * 100).toFixed(1)}%</span>
                    </div>
                    <div className="kv__k">negative 消极</div>
                    <div>
                      <span className="pill pill--danger">{feedStats.negativeCount}</span>
                      <span className="muted" style={{ marginLeft: 8 }}>{((feedStats.negativeCount / feed.length) * 100).toFixed(1)}%</span>
                    </div>
                    <div className="kv__k">neutral 中性</div>
                    <div>
                      <span className="pill">{feedStats.neutralCount}</span>
                      <span className="muted" style={{ marginLeft: 8 }}>{((feedStats.neutralCount / feed.length) * 100).toFixed(1)}%</span>
                    </div>
                    <div className="kv__k">avg emotion 平均情绪</div>
                    <div>
                      <span className={`pill ${feedStats.avgEmotion > 0.2 ? 'pill--ok' : feedStats.avgEmotion < -0.2 ? 'pill--danger' : ''}`}>
                        {feedStats.avgEmotion.toFixed(3)}
                      </span>
                    </div>
                  </div>

                  <div style={{ marginTop: 10 }}>
                    <div className="muted" style={{ marginBottom: 6, fontSize: 12 }}>Sentiment Bar 情绪条</div>
                    <div style={{ display: 'flex', height: 20, borderRadius: '999px', overflow: 'hidden', border: '1px solid var(--border)' }}>
                      <div
                        style={{
                          width: `${(feedStats.positiveCount / feed.length) * 100}%`,
                          background: 'var(--ok)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 10,
                          color: '#000',
                        }}
                      >
                        {feedStats.positiveCount > 0 ? '+' : ''}
                      </div>
                      <div
                        style={{
                          width: `${(feedStats.neutralCount / feed.length) * 100}%`,
                          background: 'rgba(255,255,255,0.1)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 10,
                        }}
                      >
                        {feedStats.neutralCount > 0 ? '±' : ''}
                      </div>
                      <div
                        style={{
                          width: `${(feedStats.negativeCount / feed.length) * 100}%`,
                          background: 'var(--danger)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: 10,
                          color: '#000',
                        }}
                      >
                        {feedStats.negativeCount > 0 ? '-' : ''}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          <div className="panel" style={{ boxShadow: 'none' }}>
            <div className="panel__hd">
              <div className="panel__title">Polarization Index 极化指数</div>
            </div>
            <div className="panel__bd" style={{ paddingTop: 0 }}>
              <div className="kv">
                <div className="kv__k">current index 当前指数</div>
                <div>
                  <span className={`pill ${(0.5 + 0.5 * Math.sin(sim.state.tick / 18)) > 0.6 ? 'pill--danger' : ''}`}>
                    {(0.5 + 0.5 * Math.sin(sim.state.tick / 18)).toFixed(3)}
                  </span>
                </div>
              </div>
              <div style={{ marginTop: 10 }}>
                <div className="muted" style={{ marginBottom: 6, fontSize: 12 }}>polarization trend 极化趋势</div>
                <div className="bar">
                  <div style={{ width: `${((0.5 + 0.5 * Math.sin(sim.state.tick / 18)) * 100)}%` }} />
                </div>
              </div>
              <div className="muted" style={{ marginTop: 10, fontSize: 11 }}>
                极化指数反映群体观点分化程度，值越高表示对立越严重。
                <br />
                基于帖子情绪分布计算 (mock)。
              </div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  )
}
