# SocSim Lab - 前端交互演示

> 百万量级前端交互样例：多级缩放 · 流式日志 · 干预 · 时间轴回放

## 项目简介

这是一个基于 React + TypeScript + Vite 构建的社交模拟系统前端交互演示平台。项目展示了如何在前端处理和可视化大规模智能体（Agent）模拟数据，支持实时交互、干预控制和时间回放等功能。

### 核心特性

- **大规模数据渲染**：支持百万级智能体状态管理，采样渲染 200-50000 个智能体
- **高性能 2D 可视化**：基于 PixiJS 实现的世界视图，支持平滑缩放、拖拽、惯性移动
- **微观/宏观双模式**：
  - 微观模式：显示单个智能体位置，通过颜色表示情绪状态
  - 宏观模式：网格热力图展示群体情绪分布
- **流式日志系统**：实时增量展示模拟运行日志
- **干预控制台**：支持自然语言命令对模拟进行实时干预
- **时间轴回放**：基于事件流的时间跳转和状态重建
- **社交信息流**：模拟社交平台的 Feed 流展示，支持多种排序方式

## 技术栈

| 技术 | 版本 | 用途 |
|------|------|------|
| React | ^19.2.0 | UI 框架 |
| TypeScript | ~5.9.3 | 类型系统 |
| Vite | ^7.2.4 | 构建工具 |
| PixiJS | ^8.15.0 | 2D 渲染引擎 |
| pixi-viewport | ^6.0.3 | 视口管理（缩放/拖拽） |
| ESLint | ^9.39.1 | 代码规范 |

## 项目结构

```
src/
├── app/                          # 应用核心逻辑
│   ├── SimulationProvider.tsx    # 模拟状态管理（Context + Reducer）
│   ├── state.ts                  # 初始状态定义
│   ├── types.ts                  # TypeScript 类型定义
│   ├── util.ts                   # 工具函数
│   └── useMockEngine.ts          # 模拟引擎 Hook（Mock 数据生成）
│
├── components/                   # 可复用组件
│   ├── ErrorBoundary.tsx         # 错误边界
│   └── PixiWorld.tsx             # PixiJS 世界视图组件
│
├── views/                        # 页面视图
│   ├── WorkbenchView.tsx         # 工作台（实验全生命周期管理）
│   ├── WorldView.tsx             # 世界视图（2D 可视化）
│   ├── FeedView.tsx              # 社交信息流
│   └── ReplayView.tsx            # 时间回放
│
├── App.tsx                       # 应用入口
├── main.tsx                      # React 挂载点
└── styles.css                    # 全局样式
```

## 快速开始

### 安装依赖

```bash
npm install
```

### 启动开发服务器

```bash
npm run dev
```

### 构建生产版本

```bash
npm run build
```

### 代码检查

```bash
npm run lint
```

### 预览生产构建

```bash
npm run preview
```

## 功能详解

### 1. Workbench 工作台

实验全生命周期管理，分为四个阶段：

#### 1.1 Design 设计
- 配置模拟场景和约束
- 设置智能体数量、世界大小、时间步速度
- 调整渲染采样数量

#### 1.2 Run 运行
- 启动/暂停模拟
- 添加书签标记关键时间点
- 查看实时控制台状态
- 流式日志展示

#### 1.3 Intervene 干预
- 自然语言命令行输入
- 支持的命令类型：
  - `pause / resume` - 暂停/恢复模拟
  - `set agent <id> mood=<value>` - 设置智能体情绪
  - `inject event: <text>` - 注入事件
  - `survey: <question>` - 发起调查
- 干预记录可追溯

#### 1.4 Analyze 分析
- 宏观指标展示（极性、平均情绪、消息速率）
- 最近事件流
- 支持数据导出

### 2. World 世界视图

基于 PixiJS 的 2D 可视化：

#### 交互操作
- **拖拽**：按住鼠标左键拖动画布
- **缩放**：鼠标滚轮或触控板双指缩放
- **选择**：点击任意位置选择最近的智能体

#### 视图模式
- **微观模式**：
  - 显示单个智能体点
  - 金色高亮选中智能体
  - 颜色表示情绪：红色(消极) → 蓝色(中性) → 绿色(积极)
- **宏观模式**：
  - 网格热力图
  - 颜色深浅表示该区域智能体数量和平均情绪

#### 智能体情绪算法
```
mood = 基础情绪 × 0.3 + 周期变化1 + 周期变化2 + 随机波动 + 群体效应
```
通过多重因素组合，实现丰富多样的情绪分布。

### 3. Feed 信息流

模拟社交平台的信息展示：

#### 功能
- 撰写并发布帖子
- 按时间顺序或情绪强度排序
- 查看帖子的情绪强度条
- 跳转到作者或发布时间点
- 侧边栏显示宏观指标（极化度等）

### 4. Replay 回放

基于事件流的时间轴功能：

#### 事件类型
- `agent_action` - 智能体行为
- `message` - 消息发布
- `intervention` - 干预操作
- `alert` - 警告事件
- `bookmark` - 手动书签

#### 操作
- 时间轴拖动跳转
- 事件类型筛选
- 点击事件跳转到对应时间点

## 数据模型

### 核心类型

```typescript
// 智能体档案
interface AgentProfile {
  id: number
  name: string
  group: string
}

// 智能体状态
interface AgentState {
  mood: number          // 情绪值 -1 ~ 1
  stance: number        // 立场 -1 ~ 1
  resources: number     // 资源量
  lastAction: string    // 最近行为
  evidence: Evidence    // 证据（推理链）
}

// 日志行
interface LogLine {
  id: string
  tick: number
  agentId?: number
  level: 'info' | 'ok' | 'error'
  text: string
}

// 时间线事件
interface TimelineEvent {
  id: string
  tick: number
  type: 'agent_action' | 'message' | 'intervention' | 'alert' | 'bookmark'
  agentId?: number
  title: string
  payload?: Record<string, unknown>
}

// 模拟配置
interface SimulationConfig {
  seed: number           // 随机种子
  agentCount: number     // 智能体数量
  worldSize: number      // 世界尺寸（像素）
  ticksPerSecond: number // 每秒时间步数
  sampleAgents: number   // 采样渲染数量
  viewportMode: 'micro' | 'macro'
  scenarioText: string   // 场景描述
}
```

## 状态管理

项目使用 React Context + useReducer 模式管理全局模拟状态：

```typescript
// 状态结构
interface SimulationState {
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

// Action 类型
type SimulationAction =
  | { type: 'set_tick'; tick: number }
  | { type: 'toggle_run' }
  | { type: 'set_speed'; speed: number }
  | { type: 'set_selected_agent'; agentId: number | null }
  | { type: 'patch_agent'; agentId: number; patch: Partial<AgentState> }
  | { type: 'log_info'; text: string; agentId?: number }
  | { type: 'log_ok'; text: string; agentId?: number }
  | { type: 'log_error'; text: string; agentId?: number }
  | { type: 'push_event'; event: Omit<TimelineEvent, 'id'> }
  | { type: 'push_feed'; authorId: number; content: string; emotion: number }
  | { type: 'apply_intervention'; command: string; targetAgentId?: number }
  | { type: 'set_config'; config: Partial<SimulationConfig> }
```

## 性能优化

### PixiWorld 组件优化

1. **Sprite 复用**：预生成点纹理，所有智能体共享
2. **增量更新**：只在 tick 变化时更新位置
3. **ResizeObserver**：响应式调整画布大小
4. **StrictMode 兼容**：正确处理初始化竞态和销毁

### 渲染优化

- 采样渲染：百万级智能体中只渲染可配置数量（200-50000）
- 虚拟化：日志和事件列表限制显示数量
- 防抖：缩放事件使用 Pixi-viewport 内置优化

## 扩展建议

### 后端对接

当前使用 Mock 数据，实际部署时应对接：

1. **WebSocket**：实时推送模拟状态更新
2. **REST API**：获取历史数据和配置
3. **时序数据库**：存储指标和时间线数据
4. **快照存储**：支持任意时间点状态恢复

### 功能扩展

1. **更多可视化**：网络关系图、情绪趋势图
2. **批量干预**：支持群体操作
3. **对比分析**：多实验并行对比
4. **导出功能**：数据和图表导出

## License

MIT

## 作者

SocSim Lab Team
