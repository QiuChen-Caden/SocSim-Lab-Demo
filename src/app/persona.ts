import type { AgentCognitiveProfile, AgentCognitiveTraits, AgentProfile, AgentSocialProfile, GroupProfile, SocialStratum } from './types'
import { agentGroup, agentName, clamp, hash01 } from './util'

const STRATA: Array<{ key: SocialStratum; label: string; income: [number, number]; influence: [number, number] }> = [
  { key: 'elite', label: 'Elite 精英', income: [0.82, 1.0], influence: [0.65, 1.0] },
  { key: 'upper-middle', label: 'Upper-middle 上中产', income: [0.62, 0.88], influence: [0.45, 0.78] },
  { key: 'middle', label: 'Middle 中产', income: [0.42, 0.7], influence: [0.25, 0.55] },
  { key: 'working', label: 'Working 工薪', income: [0.22, 0.52], influence: [0.12, 0.35] },
  { key: 'precarious', label: 'Precarious 边缘', income: [0.08, 0.32], influence: [0.05, 0.22] },
]

function pick<T>(arr: readonly T[], t01: number) {
  return arr[Math.min(arr.length - 1, Math.max(0, Math.floor(t01 * arr.length)))]
}

function rand01(seed: number, salt: number) {
  return hash01(seed * 131 + salt * 17.3)
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function range01(min: number, max: number, t: number) {
  return clamp(lerp(min, max, t), 0, 1)
}

function stratumFor(seed: number, groupKey: string) {
  const t = rand01(seed, groupKey.length * 97 + groupKey.charCodeAt(0))
  // bias different groups slightly; still deterministic
  if (groupKey.endsWith('A')) return t < 0.1 ? 'elite' : t < 0.35 ? 'upper-middle' : t < 0.7 ? 'middle' : t < 0.92 ? 'working' : 'precarious'
  if (groupKey.endsWith('E')) return t < 0.04 ? 'elite' : t < 0.18 ? 'upper-middle' : t < 0.48 ? 'middle' : t < 0.82 ? 'working' : 'precarious'
  return t < 0.06 ? 'elite' : t < 0.26 ? 'upper-middle' : t < 0.6 ? 'middle' : t < 0.88 ? 'working' : 'precarious'
}

export function makeGroupProfiles(seed: number): Record<string, GroupProfile> {
  const keys = ['Group A', 'Group B', 'Group C', 'Group D', 'Group E']
  const labels = ['Civic Elite 公共精英', 'Urban Middle 城市中产', 'Local Communities 本地社群', 'Industrial Workers 产业工薪', 'Precarious Fringe 边缘群体']
  const out: Record<string, GroupProfile> = {}

  for (let i = 0; i < keys.length; i++) {
    const key = keys[i]
    const base = rand01(seed, i * 101 + 13)
    const cohesion = range01(0.25, 0.9, rand01(seed, i * 101 + 21))
    const polarization = range01(0.15, 0.85, rand01(seed, i * 101 + 31))
    const trustClimate = range01(0.2, 0.85, rand01(seed, i * 101 + 41))
    const dominantStratum = stratumFor(seed + i * 7, key)

    const norm = base > 0.66 ? '重视秩序与效率' : base > 0.33 ? '重视协作与稳定' : '重视生存与互助'
    out[key] = {
      key,
      label: labels[i],
      dominantStratum,
      cohesion,
      polarization,
      trustClimate,
      normSummary: `${norm}；群体凝聚=${cohesion.toFixed(2)}，极化=${polarization.toFixed(2)}（mock）`,
    }
  }

  return out
}

function makeCognitiveTraits(seed: number, agentId: number, group: GroupProfile): AgentCognitiveTraits {
  const a = rand01(seed + agentId * 3, 11)
  const b = rand01(seed + agentId * 5, 17)
  const c = rand01(seed + agentId * 7, 23)
  const d = rand01(seed + agentId * 11, 29)
  const e = rand01(seed + agentId * 13, 31)

  // tie to group climate a bit (demo-style)
  const socialTrust = clamp(0.25 + group.trustClimate * 0.55 + (e - 0.5) * 0.22, 0, 1)
  const conformity = clamp(0.15 + group.cohesion * 0.6 + (c - 0.5) * 0.28, 0, 1)

  return {
    analytical: clamp(0.2 + a * 0.8, 0, 1),
    openness: clamp(0.15 + b * 0.85, 0, 1),
    conformity,
    riskTolerance: clamp(0.1 + d * 0.9, 0, 1),
    socialTrust,
    empathy: clamp(0.15 + rand01(seed + agentId * 17, 37) * 0.85, 0, 1),
    attention: clamp(0.15 + rand01(seed + agentId * 19, 43) * 0.85, 0, 1),
    longTermPlanning: clamp(0.12 + rand01(seed + agentId * 23, 47) * 0.88, 0, 1),
    mediaLiteracy: clamp(0.12 + rand01(seed + agentId * 29, 53) * 0.88, 0, 1),
  }
}

function archetypeOf(t: AgentCognitiveTraits) {
  if (t.analytical > 0.75 && t.openness > 0.65 && t.conformity < 0.45) return 'Explorer 探索者'
  if (t.analytical > 0.7 && t.longTermPlanning > 0.7) return 'Planner 规划者'
  if (t.socialTrust > 0.7 && t.empathy > 0.7) return 'Connector 联结者'
  if (t.conformity > 0.75 && t.socialTrust > 0.55) return 'Conformist 从众者'
  if (t.riskTolerance > 0.75 && t.attention < 0.45) return 'Impulsive 冲动者'
  if (t.mediaLiteracy < 0.35 && t.conformity > 0.6) return 'Echo-prone 回声易感者'
  return 'Balanced 平衡型'
}

function biasesOf(t: AgentCognitiveTraits) {
  const out: string[] = []
  if (t.conformity > 0.7) out.push('authority/majority bias 权威/从众偏差')
  if (t.analytical < 0.35) out.push('availability heuristic 可得性启发')
  if (t.riskTolerance > 0.72) out.push('optimism bias 过度乐观')
  if (t.socialTrust < 0.35) out.push('hostile attribution 敌意归因')
  if (t.mediaLiteracy < 0.38) out.push('misinfo susceptibility 信息误导易感')
  if (t.attention < 0.38) out.push('short attention span 注意力短')
  return out.slice(0, 4)
}

function summaryOf(archetype: string, t: AgentCognitiveTraits, group: GroupProfile) {
  const key = archetype.split(' ')[0]
  const s1 =
    key === 'Explorer'
      ? '偏好新信息与多元观点，愿意尝试新策略'
      : key === 'Planner'
        ? '偏好长期收益与可预测性，行动更稳健'
        : key === 'Connector'
          ? '强社交动机，善于建立信任与协调'
          : key === 'Conformist'
            ? '倾向遵循群体规范，容易被主流叙事影响'
            : key === 'Impulsive'
              ? '更激进、更即时反馈导向，受情境影响大'
              : key === 'Echo-prone'
                ? '更容易进入信息回声室，需要更强的媒介素养干预'
                : '认知风格相对均衡'

  const s2 = `（群体环境：${group.label}，凝聚=${group.cohesion.toFixed(2)}，信任=${group.trustClimate.toFixed(2)}）`
  const s3 = ` traits: A=${t.analytical.toFixed(2)} O=${t.openness.toFixed(2)} C=${t.conformity.toFixed(2)}`
  return `${s1}${s2}\n${s3}`
}

function makeSocialProfile(seed: number, agentId: number, group: GroupProfile): AgentSocialProfile {
  const t = rand01(seed + agentId * 7, 71)
  const stratum = stratumFor(seed + agentId * 3, group.key)
  const s = STRATA.find((x) => x.key === stratum) ?? STRATA[2]

  const educationOptions = ['High school 高中', 'Associate 大专', 'Bachelor 本科', 'Master 硕士', 'PhD 博士']
  const locationOptions = ['City core 城市中心', 'Suburb 郊区', 'Small town 小城', 'Rural 乡村']
  const occupationByStratum: Record<SocialStratum, string[]> = {
    elite: ['Founder 创业者', 'Senior Official 高层官员', 'Investor 投资人', 'Professor 教授'],
    'upper-middle': ['Engineer 工程师', 'Doctor 医生', 'Manager 经理', 'Designer 设计师'],
    middle: ['Teacher 教师', 'Analyst 分析师', 'Clerk 文员', 'Nurse 护士'],
    working: ['Operator 操作工', 'Driver 司机', 'Retail 零售', 'Courier 快递员'],
    precarious: ['Gig worker 零工', 'Unemployed 失业', 'Temp 临时工', 'Student 学生'],
  }

  const interestsPool = ['sports 运动', 'finance 金融', 'games 游戏', 'news 时政', 'tech 科技', 'music 音乐', 'travel 旅行', 'health 健康', 'family 家庭', 'art 艺术']
  const interests = [
    pick(interestsPool, rand01(seed + agentId * 5, 81)),
    pick(interestsPool, rand01(seed + agentId * 5, 83)),
    pick(interestsPool, rand01(seed + agentId * 5, 89)),
  ].filter((v, i, a) => a.indexOf(v) === i)

  const incomeLevel = range01(s.income[0], s.income[1], rand01(seed + agentId * 9, 91))
  const influence = clamp(range01(s.influence[0], s.influence[1], rand01(seed + agentId * 11, 97)) * (0.75 + group.cohesion * 0.35), 0, 1)
  const networkSize = Math.floor(30 + incomeLevel * 260 + influence * 280 + t * 60)
  const age = Math.floor(18 + rand01(seed + agentId * 13, 101) * 45)

  return {
    stratum,
    age,
    occupation: pick(occupationByStratum[stratum], rand01(seed + agentId * 17, 107)),
    education: pick(educationOptions, rand01(seed + agentId * 19, 109)),
    incomeLevel,
    influence,
    networkSize,
    location: pick(locationOptions, rand01(seed + agentId * 23, 113)),
    interests,
  }
}

export function makeAgentProfile(seed: number, agentId: number, groups: Record<string, GroupProfile>): AgentProfile {
  const groupKey = agentGroup(agentId)
  const group = groups[groupKey] ?? { key: groupKey, label: groupKey, dominantStratum: 'middle', cohesion: 0.5, polarization: 0.5, trustClimate: 0.5, normSummary: 'n/a' }
  const social = makeSocialProfile(seed, agentId, group)

  const traits = makeCognitiveTraits(seed, agentId, group)
  const archetype = archetypeOf(traits)
  const cognitive: AgentCognitiveProfile = {
    archetype,
    traits,
    biases: biasesOf(traits),
    summary: summaryOf(archetype, traits, group),
  }

  return {
    id: agentId,
    name: agentName(agentId),
    group: groupKey,
    social,
    cognitive,
  }
}

