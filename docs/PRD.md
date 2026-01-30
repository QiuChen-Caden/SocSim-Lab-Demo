# SocSim Lab (Interactive Demo) - 产品需求文档 (PRD)

> **文档版本**: v1.0
> **创建日期**: 2025-01-30
> **产品状态**: Interactive Demo / PoC
> **相关文档**: [UI Inventory](./ui-inventory.md)

---

## 1. 背景 & 目标 & 非目标

### 1.1 背景

SocSim Lab 是一个**社交模拟可视化平台**，旨在帮助研究人员、数据科学家和策略制定者通过多智能体模拟（Agent-Based Modeling）来研究社会动态、舆情传播和群体行为。

当前项目处于 **Interactive Demo 阶段**，使用前端 Mock 数据展示产品概念，尚未接入真实后端模拟引擎。

**项目现状**:
- 前端 UI 完整度: ~85%（4个核心页面已实现）
- 数据来源: 100% Mock 数据（`src/app/state.ts`）
- 后端集成: 未开始
- 生产就绪度: Demo / PoC 级别

### 1.2 目标

| 维度 | 目标描述 | 成功指标 |
|------|---------|---------|
| **概念验证** | 验证多智能体模拟可视化方案的可行性 | 用户能在 5 分钟内理解产品核心价值 |
| **研究支持** | 为学术研究提供直观的模拟结果展示工具 | 至少 3 个研究团队表示愿意试用 |
| **教学演示** | 作为教学工具展示社会动态演化过程 | 在课程中获得正面反馈 |
| **决策支持** | 帮助政策制定者理解干预措施的影响 | 能够模拟至少 3 种典型干预场景 |

### 1.3 非目标

| 非目标项 | 说明 |
|---------|------|
| **生产级模拟引擎** | 本项目专注于可视化，不包含高精度模拟计算后端 |
| **实时多人协作** | MVP 不支持多用户同时编辑同一模拟场景 |
| **移动端适配** | 当前仅支持桌面端浏览器 |
| **离线模式** | 需要网络连接加载数据（未来版本可考虑） |
| **自然语言交互** | 不支持对话式配置模拟场景 |

---

## 2. 用户画像 & 使用场景

### 2.1 核心用户画像

#### 🎓 User A: 学术研究者 (Academic Researcher)

| 属性 | 描述 |
|------|------|
| **角色** | 大学社会科学系教授 / 博士生 |
| **年龄** | 28-45 岁 |
| **技术能力** | 中等（会使用数据分析工具，但不精通编程） |
| **使用频率** | 每周 2-3 次 |
| **核心诉求** | 可视化展示模拟结果，用于论文发表和课堂演示 |

**典型场景**:
> "我正在研究社交媒体上的极化现象，需要展示不同认知特征的智能体在信息传播中的行为差异。希望能导出图表用于论文，并且能在课堂上实时演示模拟过程。"

**使用路径**: World View → Feed View → Replay View

---

#### 📊 User B: 数据分析师 (Data Analyst)

| 属性 | 描述 |
|------|------|
| **角色** | 智库 / 咨询公司分析师 |
| **年龄** | 25-35 岁 |
| **技术能力** | 较高（熟悉 Python/R，会写代码） |
| **使用频率** | 每天 |
| **核心诉求** | 快速配置模拟参数，对比不同场景的结果 |

**典型场景**:
> "客户需要评估一项政策宣传活动的效果。我需要快速搭建 3-5 个不同参数的模拟场景，对比它们的传播效果和参与度变化，并生成可视化报告。"

**使用路径**: Workbench View → World View → Replay View

---

#### 🎨 User C: 产品/教育演示者 (Educator/Demo Creator)

| 属性 | 描述 |
|------|------|
| **角色** | 科学传播者 / 博物馆策展人 |
| **年龄** | 30-50 岁 |
| **技术能力** | 初-中等 |
| **使用频率** | 按需（准备展览/演讲时） |
| **核心诉求** | 直观、美观的视觉效果，能够吸引非专业观众 |

**典型场景**:
> "我们在准备一个关于'信息茧房'的科普展览，需要一个能够让普通观众直观理解的互动展示。希望界面简洁美观，操作简单。"

**使用路径**: World View → Feed View

---

### 2.2 次要用户画像

#### 🔧 User D: 开发者 (Developer)
- **诉求**: API 集成、自定义可视化、数据导出
- **使用路径**: Workbench View (配置) → Replay View (调试)

#### 📝 User E: 学生 (Student)
- **诉求**: 完成课程作业、理解社会模拟概念
- **使用路径**: World View → Feed View

---

## 3. 核心用户旅程

### 3.1 Journey A: 探索式研究 (Exploratory Research)

**用户**: 学术研究者 (User A)
**目标**: 理解智能体群体的动态演化过程

| 步骤 | 动作 | 页面/组件 | 对应 UI Inventory 章节 |
|------|------|----------|------------------------|
| 1 | 打开应用，默认进入世界视图 | `WorldView` | [2.2 WorldView 页面](./ui-inventory.md#22-worldview-页面---世界视图) |
| 2 | 点击播放按钮，开始模拟 | `World Controls` panel | [组件结构 - World Controls](./ui-inventory.md#L119-121) |
| 3 | 观察 Canvas 上的智能体移动和颜色变化 | `PixiWorld` 组件 | [PixiWorld 组件](./ui-inventory.md#L89-92) |
| 4 | 点击某个智能体，查看其详细画像 | `Agent Inspector` → `Agent Profile` | [组件结构 - Agent Profile](./ui-inventory.md#L123-128) |
| 5 | 切换到 Feed 页面，查看智能体发布的帖子 | 导航栏 → `FeedView` | [2.4 FeedView 页面](./ui-inventory.md#24-feedview-页面---信息流) |
| 6 | 查看情绪分布和极化指数 | `Metrics Dashboard` | [组件结构 - Metrics Dashboard](./ui-inventory.md#L256-280) |
| 7 | 返回世界视图，添加书签 | 导航栏 → `ReplayView` → 添加书签 | [2.5 ReplayView 页面](./ui-inventory.md#25-replayview-页面---回放) |
| 8 | 在时间轴上跳转到书签位置 | `Timeline` 控制 | [组件结构 - Timeline](./ui-inventory.md#L105-111) |

**验收标准**:
- 用户能在 3 分钟内完成上述流程
- 无需查看文档即可理解核心操作
- 页面切换无卡顿，状态保持正确

---

### 3.2 Journey B: 实验设计与对比 (Experiment Design & Comparison)

**用户**: 数据分析师 (User B)
**目标**: 配置并对比不同模拟场景

| 步骤 | 动作 | 页面/组件 | 对应 UI Inventory 章节 |
|------|------|----------|------------------------|
| 1 | 进入工作台页面 | 导航栏 → `WorkbenchView` | [2.3 WorkbenchView 页面](./ui-inventory.md#23-workbenchview-页面---工作台) |
| 2 | 在 Design 标签配置场景参数 | `Design Phase` → `Scenario` tab | [组件结构 - Design Phase](./ui-inventory.md#L154-167) |
| 3 | 设置基准测试指标 | `Benchmark Phase` panel | [组件结构 - Benchmark Phase](./ui-inventory.md#L169-174) |
| 4 | 启动模拟，观察实时结果 | `Live Feed` + `Agent Monitor` | [组件结构 - Live Feed](./ui-inventory.md#L186-190) |
| 5 | 在关键时刻创建实验快照 | `World Controls` → 保存快照 | [Actions - ADD_SNAPSHOT](./ui-inventory.md#L677) |
| 6 | 修改参数，重新运行模拟 | `Design Phase` → 重置 → 运行 | [组件结构 - Design Phase](./ui-inventory.md#L154-167) |
| 7 | 进入回放页面，对比两次实验结果 | `ReplayView` → 切换快照 | [组件结构 - Simulation Records](./ui-inventory.md#L325-336) |
| 8 | 查看指标图表，导出数据 | `Metrics Phase` → ECharts | [组件结构 - Metrics Phase](./ui-inventory.md#L176-182) |

**验收标准**:
- 场景配置能在 5 分钟内完成
- 快照保存和加载功能正常工作
- 指标对比清晰直观

---

### 3.3 Journey C: 演示展示 (Presentation)

**用户**: 教育演示者 (User C)
**目标**: 向观众展示模拟过程

| 步骤 | 动作 | 页面/组件 | 对应 UI Inventory 章节 |
|------|------|----------|------------------------|
| 1 | 预先准备好演示场景 | `WorkbenchView` | [2.3 WorkbenchView 页面](./ui-inventory.md#23-workbenchview-页面---工作台) |
| 2 | 保存多个书签标记关键时刻 | `ReplayView` → 书签 | [组件结构 - Bookmarks](./ui-inventory.md#L338-349) |
| 3 | 演示时进入世界视图 | `WorldView` | [2.2 WorldView 页面](./ui-inventory.md#22-worldview-页面---世界视图) |
| 4 | 切换到白天模式以提高可视性 | `ThemeToggleButton` | [App 根组件 - ThemeToggleButton](./ui-inventory.md#L62) |
| 5 | 全屏展示智能体世界 | 浏览器全屏 API | - |
| 6 | 边播放边讲解，使用书签跳转 | `Timeline` + 书签 | [组件结构 - Timeline](./ui-inventory.md#L105-111) |
| 7 | 展示信息流帖子 | `FeedView` | [2.4 FeedView 页面](./ui-inventory.md#24-feedview-页面---信息流) |
| 8 | 展示情绪变化趋势 | `Metrics Dashboard` | [组件结构 - Sentiment Distribution](./ui-inventory.md#L272-275) |

**验收标准**:
- 界面美观，视觉效果流畅
- 支持白天模式
- 操作简单，不会因为误操作中断演示

---

## 4. 需求列表

### 4.1 Must Have (MVP 核心需求)

| ID | 需求描述 | 验收标准 | 对应页面/组件 | UI Inventory 引用 |
|----|---------|---------|-------------|-------------------|
| **M-1** | **世界视图渲染** | 1. 支持 1000+ 智能体同时显示<br>2. 支持缩放、拖拽、选择交互<br>3. 智能体颜色根据 group/mood 渲染 | `WorldView` / `PixiWorld` | [PixiWorld 组件](./ui-inventory.md#L89-92) |
| **M-2** | **智能体检查器** | 1. 点击智能体显示完整画像<br>2. 支持按 ID 搜索<br>3. 支持上下导航相邻智能体 | `WorldView` / `Agent Inspector` | [Agent Inspector 组件](./ui-inventory.md#L113-140) |
| **M-3** | **时间轴控制** | 1. 播放/暂停功能正常<br>2. 时间滑块可拖动跳转<br>3. 显示当前 tick 和速度 | `WorldView` / `Timeline` | [Timeline 组件](./ui-inventory.md#L105-111) |
| **M-4** | **信息流展示** | 1. 按时间倒序显示帖子<br>2. 支持排序（最新/最热/争议）<br>3. 显示帖子元数据（作者/情绪/点赞） | `FeedView` | [FeedView 页面](./ui-inventory.md#224-281) |
| **M-5** | **回放功能** | 1. 支持时间轴跳转<br>2. 支持书签添加/跳转/删除<br>3. 支持播放速度调整 | `ReplayView` | [ReplayView 页面](./ui-inventory.md#290-350) |
| **M-6** | **错误边界处理** | 1. 渲染错误时显示友好提示<br>2. 提供重试机制<br>3. 不影响其他页面功能 | `ErrorBoundary` | [ErrorBoundary 组件](./ui-inventory.md#L410-441) |
| **M-7** | **主题切换** | 1. 支持深色/浅色主题切换<br>2. 切换后所有组件样式正确 | `Shell` / `ThemeToggleButton` | [App 根组件 - 主题切换](./ui-inventory.md#L62) |
| **M-8** | **导航功能** | 1. 4 个页面可正常切换<br>2. 切换后状态保持<br>3. 当前页面高亮显示 | `Shell` / Navigation | [路由配置](./ui-inventory.md#L14-17) |

---

### 4.2 Should Have (V1 重要功能)

| ID | 需求描述 | 验收标准 | 对应页面/组件 | UI Inventory 引用 |
|----|---------|---------|-------------|-------------------|
| **S-1** | **智能体关系图谱** | 1. 显示智能体之间的连接关系<br>2. 支持节点拖拽<br>3. 支持缩放和平移 | `WorldView` / `AgentGraphCanvas` | [AgentGraphCanvas 组件](./ui-inventory.md#L94-103) |
| **S-2** | **工作台场景配置** | 1. Scenario/Pipeline/Groups/Config 四个标签可切换<br>2. 表单输入可保存<br>3. 配置可应用于模拟 | `WorkbenchView` / `Design Phase` | [Design Phase 组件](./ui-inventory.md#L154-167) |
| **S-3** | **实时监控面板** | 1. Live Feed 实时更新帖子<br>2. Agent Monitor 显示智能体状态<br>3. Logs 显示操作日志 | `WorkbenchView` | [WorkbenchView 中间/右侧列](./ui-inventory.md#L184-218) |
| **S-4** | **指标仪表盘** | 1. 基础统计（帖子数/点赞数/平均情绪）<br>2. 参与度指标<br>3. 情绪分布可视化<br>4. 极化指数计算 | `FeedView` / `Metrics Dashboard` | [Metrics Dashboard 组件](./ui-inventory.md#L256-280) |
| **S-5** | **实验快照** | 1. 可创建命名快照<br>2. 快照列表显示 tick 和时间<br>3. 可加载/删除快照 | `ReplayView` / `Simulation Records` | [Simulation Records 组件](./ui-inventory.md#L325-336) |
| **S-6** | **数据加载状态** | 1. 页面加载时显示 Loading<br>2. 数据请求时显示进度<br>3. 超时显示错误提示 | 全局 / `LoadingProvider` | [Loading 状态处理](./ui-inventory.md#L357-370) |
| **S-7** | **操作反馈** | 1. 操作成功显示 Toast 提示<br>2. 操作失败显示错误信息<br>3. 提示 3 秒后自动消失 | 全局 / `Toast` 组件 | [Success 成功状态](./ui-inventory.md#L445-461) |
| **S-8** | **表单验证** | 1. 输入框验证格式<br>2. 必填项提示<br>3. 错误信息显示在对应字段下方 | `WorkbenchView` 表单 | [缺失的错误处理](./ui-inventory.md#L732-752) |

---

### 4.3 Could Have (未来版本)

| ID | 需求描述 | 验收标准 | 对应页面/组件 | 备注 |
|----|---------|---------|-------------|------|
| **C-1** | **干预功能** | 1. 可选择干预类型<br>2. 配置干预参数<br>3. 执行干预并观察效果 | `WorkbenchView` / `Interventions` | [不完整的交互 - Intervention](./ui-inventory.md#L760) |
| **C-2** | **数据导出** | 1. 导出模拟数据为 CSV<br>2. 导出图表为图片<br>3. 导出配置为 JSON | 全局 | 需后端支持 |
| **C-3** | **虚拟滚动** | 1. Feed 支持 10000+ 帖子流畅滚动<br>2. 只渲染可见区域 | `FeedView` | [性能优化建议](./ui-inventory.md#L872-878) |
| **C-4** | **键盘快捷键** | 1. Space: 播放/暂停<br>2. ←/→: 前进/后退<br>3. 数字键: 切换页面 | 全局 | [不完整的交互 - 键盘快捷键](./ui-inventory.md#L765) |
| **C-5** | **离线缓存** | 1. Service Worker 缓存资源<br>2. IndexedDB 存储数据 | 全局 | [未实现功能 - 离线缓存](./ui-inventory.md#L726) |
| **C-6** | **可访问性优化** | 1. 添加 ARIA 标签<br>2. 支持键盘导航<br>3. 屏幕阅读器友好 | 全局 | [可访问性问题](./ui-inventory.md#L843-867) |
| **C-7** | **Micro/Macro 视图切换** | 1. Micro: 显示个体智能体<br>2. Macro: 显示群体聚集<br>3. 切换动画流畅 | `WorldView` / `PixiWorld` | [WorldView - 视图切换](./ui-inventory.md#L86) |
| **C-8** | **多语言支持** | 1. 中文/英文切换<br>2. 所有文案国际化 | 全局 | i18n 集成 |

---

## 5. 数据与权限模型

### 5.1 数据实体关系图

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              SimulationState                                │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                             │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐        │
│  │  AgentProfile   │    │   AgentState    │    │    FeedPost     │        │
│  ├─────────────────┤    ├─────────────────┤    ├─────────────────┤        │
│  │ id: number      │───▶│ id: number      │    │ id: string      │        │
│  │ name: string    │    │ mood: number    │    │ tick: number    │        │
│  │ group: string   │    │ stance: number  │    │ authorId: number│───┐    │
│  │ social: {}      │    │ resources: num  │    │ content: string │   │    │
│  │ cognitive: {}   │    │ evidence: {}    │    │ emotion: number │   │    │
│  └─────────────────┘    └─────────────────┘    └─────────────────┘   │    │
│                                                          │              │    │
│                                                          └──────────────┘    │
│                                                                     ▲         │
│                                                                     │         │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┤         │
│  │    Snapshot     │    │    Bookmark     │    │    LogEntry     │         │
│  ├─────────────────┤    ├─────────────────┤    ├─────────────────┤         │
│  │ id: string      │    │ tick: number    │    │ tick: number    │         │
│  │ tick: number    │    │ note: string    │    │ level: enum     │         │
│  │ name: string    │    └─────────────────┘    │ message: string │         │
│  │ state: partial  │                           └─────────────────┘         │
│  └─────────────────┘                                                        │
│                                                                             │
│  全局状态: currentTick, isPlaying, speed, selectedAgentId                   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### 5.2 核心数据结构定义

**完整定义见**: [`src/app/types.ts`](./ui-inventory.md#41-核心数据结构)

#### 5.2.1 AgentProfile (智能体画像)

```typescript
// 来源: src/app/types.ts
interface AgentProfile {
  id: number                  // 智能体唯一标识
  name: string                // 显示名称
  group: string               // 所属群体 (GroupA/B/C/D)

  // 社交属性
  social: {
    stratum: SocialStratum    // 社会阶层
    age: number               // 年龄 (18-78)
    occupation: string        // 职业
    education: string         // 教育程度
    incomeLevel: number       // 收入水平 (0-1)
    influence: number         // 影响力 (0-1)
    networkSize: number       // 社交网络规模
    location: string          // 地理位置
    interests: string[]       // 兴趣标签
  }

  // 认知属性
  cognitive: {
    archetype: string         // 认知原型
    traits: {
      analytical: number      // 分析能力 (0-1)
      openness: number        // 开放性 (0-1)
      conformity: number      // 从众性 (0-1)
      riskTolerance: number   // 风险承受 (0-1)
      socialTrust: number     // 社会信任 (0-1)
      empathy: number         // 同理心 (0-1)
      attention: number       // 注意力 (0-1)
      longTermPlanning: number// 长期规划 (0-1)
      mediaLiteracy: number   // 媒介素养 (0-1)
    }
    biases: string[]          // 认知偏差列表
    summary: string           // 总结描述
  }
}
```

#### 5.2.2 AgentState (智能体状态)

```typescript
interface AgentState {
  mood: number               // 当前情绪 (-1: 极负面 ~ 1: 极正面)
  stance: number             // 立场 (-1: 反对 ~ 1: 支持)
  resources: number          // 资源量
  lastAction: string         // 最近执行的动作

  evidence: {
    memoryHits: Array<{      // 记忆召回记录
      id: string
      text: string
      score: number
    }>
    reasoningSummary: string // 推理总结
    toolCalls: Array<{       // 工具调用记录
      id: string
      name: string
      status: 'ok' | 'error'
      latencyMs: number
    }>
  }
}
```

#### 5.2.3 FeedPost (信息流帖子)

```typescript
interface FeedPost {
  id: string                 // 帖子唯一标识
  tick: number               // 发布时间 (模拟刻度)
  authorId: number           // 作者 ID (关联 AgentProfile.id)
  authorName: string         // 作者名称
  emotion: number            // 情绪值 (-1 ~ 1)
  content: string            // 帖子内容
  likes: number              // 点赞数
}
```

---

### 5.3 权限模型

**当前状态**: Demo 版本无权限控制，所有功能完全开放。

**OPEN QUESTIONS - 未来需考虑**:

| 问题 | 说明 | 优先级 |
|------|------|--------|
| **用户认证** | 是否需要登录系统？ | V2 |
| **角色权限** | 研究者/学生/管理员 是否有不同权限？ | V2 |
| **数据隔离** | 不同用户的模拟数据是否隔离？ | V2 |
| **API 密钥** | 如接入后端，如何管理 API 密钥？ | V1 |
| **导出限制** | 数据导出是否需要额度限制？ | V2 |

**建议权限设计** (V2):
```
┌─────────────────────────────────────────────────────────────┐
│                        Permission Model                     │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Guest (访客)                                               │
│    ├── 查看公开模拟                                         │
│    ├── 演示模式                                             │
│    └── 时间限制 (如 30 分钟)                                │
│                                                             │
│  Researcher (研究者)                                        │
│    ├── Guest 全部权限                                       │
│    ├── 创建/编辑模拟场景                                    │
│    ├── 保存快照和书签                                       │
│    ├── 导出数据                                             │
│    └── 存储配额 (如 10 个场景)                              │
│                                                             │
│  Admin (管理员)                                             │
│    ├── Researcher 全部权限                                  │
│    ├── 管理所有用户数据                                     │
│    ├── 系统配置                                             │
│    └── 查看使用统计                                         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

### 5.4 数据流图

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Data Flow Architecture                         │
└─────────────────────────────────────────────────────────────────────────────┘

    ┌──────────────┐         ┌──────────────┐         ┌──────────────┐
    │   Backend    │         │   Frontend   │         │    Local     │
    │ (Simulation) │         │  (React App) │         │  (Browser)   │
    └──────┬───────┘         └──────┬───────┘         └──────┬───────┘
           │                         │                         │
           │  API Gateway            │                         │
           │◄────────────────────────┤                         │
           │                         │                         │
           │                         │                         │
           │  1. GET /agents         │                         │
           ├────────────────────────►│                         │
           │                         │                         │
           │     AgentProfile[]      │                         │
           │◄────────────────────────┤                         │
           │                         │                         │
           │                         │  Store in Context      │
           │                         ├────────────────────────►│
           │                         │                         │
           │                         │                         │
           │  2. GET /feed           │                         │
           ├────────────────────────►│                         │
           │                         │                         │
           │     FeedPost[]          │                         │
           │◄────────────────────────┤                         │
           │                         │                         │
           │                         │  Update Feed State      │
           │                         ├────────────────────────►│
           │                         │                         │
           │                         │                         │
           │  3. POST /control       │                         │
           │     { action: 'play' }  │                         │
           │◄────────────────────────┤                         │
           │                         │                         │
           │  4. WebSocket /events   │                         │
           │     (real-time updates) │                         │
           │═════════════════════════│═════════════════════════│
           │  tick, agentState, post │                         │
           │═════════════════════════╪═════════════════════════╪════════════════
                                   │                         │
                                   │  Render Updates         │
                                   ├────────────────────────►│
                                   │                         │
                                   │                         │
                                   │  IndexedDB              │
                                   │  (bookmarks, snapshots) │
                                   │◄────────────────────────┤
```

**OPEN QUESTIONS - 后端集成**:

| 问题 | 说明 | 优先级 |
|------|------|--------|
| **API 规范** | REST vs GraphQL vs gRPC？ | V1 |
| **实时通信** | WebSocket vs Server-Sent Events？ | V1 |
| **状态同步** | 如何处理多客户端状态一致性？ | V2 |
| **数据分页** | 大数据量如何分页加载？ | V1 |
| **缓存策略** | 哪些数据需要本地缓存？ | V1 |

---

## 6. 埋点与指标

### 6.1 激活指标 (Activation)

| 事件名称 | 触发条件 | 参数 | 用途 |
|---------|---------|------|------|
| `page_view` | 用户访问任何页面 | `{ page: string, referrer?: string }` | 页面访问统计 |
| `session_start` | 应用启动 | `{ timestamp: number, userAgent: string }` | 会话统计 |
| `first_interaction` | 首次交互（点击/输入） | `{ type: string, target: string }` | 激活率分析 |

**对应组件**:
- 所有页面入口: [`src/App.tsx:renderView()`](./ui-inventory.md#L30-42)
- 导航按钮: [`src/components/Shell.tsx`](./ui-inventory.md#L59-61)

---

### 6.2 核心转化指标 (Core Conversion)

| 事件名称 | 触发条件 | 参数 | 用途 |
|---------|---------|------|------|
| `simulation_start` | 用户点击播放按钮 | `{ tick: number, agentCount: number }` | 模拟使用率 |
| `agent_selected` | 用户选择智能体 | `{ agentId: number, source: 'canvas' | 'search' | 'nav' }` | 检查器使用率 |
| `bookmark_added` | 用户添加书签 | `{ tick: number, note: string }` | 回放功能使用率 |
| `snapshot_created` | 用户创建快照 | `{ name: string, tick: number }` | 实验记录使用率 |
| `scenario_configured` | 用户配置场景 | `{ tab: string, params: object }` | 工作台配置率 |
| `feed_sorted` | 用户切换排序方式 | `{ mode: 'latest' | 'liked' | 'controversial' }` | 信息流交互率 |
| `export_triggered` | 用户导出数据 | `{ type: 'csv' | 'json' | 'image', itemCount: number }` | 数据导出率 |

**对应组件**:
- 播放按钮: [World Controls](./ui-inventory.md#L119-121)
- 智能体选择: [Agent Inspector](./ui-inventory.md#L113-118)
- 书签功能: [ReplayView - Bookmarks](./ui-inventory.md#L338-349)
- 快照功能: [ReplayView - Records](./ui-inventory.md#L325-336)
- 场景配置: [WorkbenchView - Design Phase](./ui-inventory.md#L154-167)
- 信息流排序: [FeedView - Sort Mode](./ui-inventory.md#L233-236)

---

### 6.3 留存与使用频次 (Retention & Engagement)

| 指标名称 | 计算方式 | 目标值 |
|---------|---------|--------|
| **日活跃用户 (DAU)** | 每日去重用户数 | - |
| **周活跃用户 (WAU)** | 每周去重用户数 | - |
| **留存率** | D7/D30 留存用户比例 | D7 > 30%, D30 > 15% |
| **会话时长** | session_start 到 session_end 的时长 | 平均 > 10 分钟 |
| **页面深度** | 单次会话访问的不同页面数 | 平均 > 2 |
| **功能使用率** | 使用特定功能的用户占比 | - |
|   - 模拟播放 | 触发 simulation_start 的用户占比 | > 80% |
|   - 智能体检查 | 触发 agent_selected 的用户占比 | > 60% |
|   - 信息流浏览 | 访问 Feed 页面的用户占比 | > 50% |
|   - 回放功能 | 访问 Replay 页面的用户占比 | > 30% |
|   - 工作台配置 | 触发 scenario_configured 的用户占比 | > 20% |

---

### 6.4 性能指标 (Performance)

| 指标名称 | 目标值 | 监控方式 |
|---------|--------|---------|
| **首屏加载时间 (FCP)** | < 1.5s | Web Vitals |
| **交互延迟 (FID)** | < 100ms | Web Vitals |
| **累积布局偏移 (CLS)** | < 0.1 | Web Vitals |
| **Canvas FPS** | > 30 FPS (正常), > 20 FPS (大量智能体) | PixiWorld 性能监控 |
| **API 响应时间** | P50 < 200ms, P95 < 500ms | 后端监控 |
| **错误率** | < 0.1% | ErrorBoundary + Sentry |

---

### 6.5 埋点实现建议

```typescript
// src/analytics/tracker.ts (建议新增)
interface AnalyticsEvent {
  name: string
  properties?: Record<string, unknown>
  timestamp?: number
}

class AnalyticsTracker {
  private queue: AnalyticsEvent[] = []

  track(event: AnalyticsEvent) {
    const enrichedEvent = {
      ...event,
      timestamp: event.timestamp ?? Date.now(),
      sessionId: this.getSessionId(),
      userId: this.getUserId(),
    }

    // 发送到分析平台
    this.send(enrichedEvent)
  }

  trackPageView(page: string) {
    this.track({ name: 'page_view', properties: { page } })
  }

  trackSimulationStart(params: { tick: number; agentCount: number }) {
    this.track({ name: 'simulation_start', properties: params })
  }

  // ... 其他追踪方法
}

export const analytics = new AnalyticsTracker()
```

---

## 7. 里程碑与范围切分

### 7.1 MVP (Minimum Viable Product)

**目标**: 验证核心价值，完成概念演示

**时间**: 8 周

**范围**:

| Sprint | 周期 | 交付内容 | 对应需求 |
|--------|------|---------|---------|
| **Sprint 1** | W1-2 | 基础框架搭建 + 世界视图基础渲染 | M-1, M-6, M-7 |
| **Sprint 2** | W3-4 | 智能体检查器 + 时间轴控制 | M-2, M-3 |
| **Sprint 3** | W5-6 | 信息流页面 + 基础指标 | M-4 |
| **Sprint 4** | W7-8 | 回放功能 + 导航完善 | M-5, M-8 |

**MVP 验收标准**:
- [ ] 所有 Must Have 需求完成
- [ ] 核心用户旅程 A (探索式研究) 可流畅执行
- [ ] 演示模式下可稳定运行 30 分钟无崩溃
- [ ] 至少 3 个测试用户完成端到端测试

**技术债 MVP 阶段可接受**:
- 使用 Mock 数据（无需后端）
- 状态管理使用 Context（无需引入额外库）
- 样式使用 CSS 变量（无需 CSS-in-JS）

---

### 7.2 V1 (Version 1.0)

**目标**: 完整产品功能，支持真实研究使用

**时间**: MVP + 12 周

**范围**:

| Sprint | 周期 | 交付内容 | 对应需求 |
|--------|------|---------|---------|
| **Sprint 5** | W9-10 | 智能体关系图谱 | S-1 |
| **Sprint 6** | W11-12 | 工作台场景配置 | S-2 |
| **Sprint 7** | W13-14 | 实时监控面板 | S-3 |
| **Sprint 8** | W15-16 | 完整指标仪表盘 | S-4 |
| **Sprint 9** | W17-18 | 实验快照功能 | S-5 |
| **Sprint 10** | W19-20 | 数据加载状态 + 操作反馈 | S-6, S-7 |
| **Sprint 11** | W21 | 表单验证完善 | S-8 |
| **Sprint 12** | W22-24 | 后端 API 集成 + 测试 | 全部需求 |

**V1 验收标准**:
- [ ] 所有 Must Have 和 Should Have 需求完成
- [ ] 三个核心用户旅程 (A/B/C) 全部可执行
- [ ] 接入真实后端模拟引擎
- [ ] 通过安全审计和性能测试
- [ ] 完成用户文档和 API 文档

---

### 7.3 V2 (未来版本)

**潜在功能**:
- 用户认证与权限管理
- 多人协作编辑
- 移动端适配
- 离线模式
- 插件系统（自定义可视化）
- AI 辅助配置（自然语言生成场景）

---

### 7.4 依赖关系图

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              Dependency Graph                               │
└─────────────────────────────────────────────────────────────────────────────┘

    ┌─────────────┐
    │    MVP      │
    │  (Must)     │
    └──────┬──────┘
           │
           ├─────────────┐
           │             │
    ┌──────▼──────┐ ┌────▼─────────┐
    │  WorldView  │ │  FeedView    │
    │  ReplayView │ │              │
    └──────┬──────┘ └────┬─────────┘
           │             │
           └──────┬──────┘
                  │
    ┌─────────────▼─────────────┐
    │          V1               │
    │  (Must + Should)          │
    └─────────────┬─────────────┘
                  │
           ┌──────┴──────┐
           │             │
    ┌──────▼──────┐ ┌────▼─────────┐
    │ Workbench   │ │  AgentGraph  │
    │ Metrics     │ │  Snapshots   │
    └──────┬──────┘ └────┬─────────┘
           │             │
           └──────┬──────┘
                  │
    ┌─────────────▼─────────────┐
    │          V2               │
    │  (Could + Future)         │
    └───────────────────────────┘
```

---

## 8. 附录

### 8.1 术语表

| 术语 | 英文 | 定义 |
|------|------|------|
| 智能体 | Agent | 模拟中的个体，具有独立行为和属性 |
| Tick | Tick | 模拟的最小时间单位 |
| 快照 | Snapshot | 某个时刻的模拟状态完整保存 |
| 书签 | Bookmark | 时间轴上的标记点，用于快速跳转 |
| 极化指数 | Polarization Index | 群体意见分化程度的量化指标 |
| 认知画像 | Cognitive Profile | 智能体的思维特征和偏好描述 |

### 8.2 相关文档链接

| 文档 | 描述 |
|------|------|
| [UI Inventory](./ui-inventory.md) | 完整的 UI 组件清单 |
| [Technical Architecture](./architecture.md) | 技术架构设计（待创建） |
| [API Specification](./api-spec.md) | 后端 API 规范（待创建） |
| [User Guide](./user-guide.md) | 用户使用手册（待创建） |

---

**文档版本**: v1.0
**最后更新**: 2025-01-30
**下次审查**: MVP 完成后
