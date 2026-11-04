// ============================================
// 平行人生档案馆 - 类型定义 v0.1
// ============================================

export type Gender = "male" | "female" | "random";

export interface Goals {
  career: string;
  wealth: string;
  family: string;
  emotion: string;
  self: string;
}

export interface Character {
  id: string;
  name: string;
  gender: Gender;
  birthYear: number;
  family: string;
  education: string;
  initialWealth: string;
  initialHealth: string;
  personality: string;
  values: string;
  abilities: string;
  flaws: string;
  initiative: string;
  attachment: string;
  riskPreference: string;
  goals: Goals;
}

export interface Status {
  money: string;
  health: string;
  emotion: string;
  marriage: string;
  family: string;
  career: string;
  study: string;
  psychology: string;
  reputation: string;
  freedom: string;
  regret: string;
  hope: string;
  goalDeviation: string;
}

export type DramaTension = "平稳" | "波动" | "转折" | "高潮" | "低谷";

export interface YearSnapshot {
  id: string;
  age: number;
  status: Status;
  keyEvent: string;
  relationshipChange: string;
  innerThought: string;
  goalProgress: string;
  foreshadowing: string;
  dramaTension: DramaTension;
  annualReport: string;
}

export interface StageReport {
  id: string;
  stageRange: string;
  summary: string;
  keyTurning: string;
  characterChange: string;
  goalDeviation: string;
  chanceUsed: number;
  foreshadowing: string;
}

export type ChanceType =
  | "情感" | "事业" | "人际" | "财富" | "健康" | "变数" | "自我";

export type ChanceIntensity = "轻微" | "中等" | "重大" | "命运级";

export type ChanceSource = "系统" | "玩家";

export interface ChanceEvent {
  id: string;
  chanceId: string;
  name: string;
  type: ChanceType;
  year: number;
  intensity: ChanceIntensity;
  source: ChanceSource;
  consumesCount: boolean;
  statusEffect: string;
  relationshipEffect: string;
}

export type RelationType =
  | "陌生人" | "认识" | "朋友" | "死党"
  | "恋人" | "伴侣" | "亲人" | "情人"
  | "仇人" | "嫉妒者" | "上司" | "同事";

export interface Person {
  id: string;
  name: string;
  type: string;
  relation: RelationType;
  age: number;
  personality: string;
  goal: string;
  actionTendency: string;
  secret?: string;
  lifecycle: string;
}

export interface BranchSummary {
  career: string;
  marriage: string;
  family: string;
  psychology: string;
  biggestRegret: string;
  biggestAchievement: string;
}

export interface Branch {
  id: string;
  name: string;
  parentBranchId?: string;
  modifiedYear?: number;
  summary: BranchSummary;
}

export interface Timeline {
  id: string;
  characterId: string;
  branchId: string;
  branchName: string;
  chanceUsed: number;
  chanceRemaining: number;
  /** 生命终结的年龄；正常活到 80 岁则为 80 */
  endAge: number;
  years: YearSnapshot[];
  stages: StageReport[];
  persons: Person[];
  chances: ChanceEvent[];
}

export interface LifeReview {
  biography: string;
  mainLine: string;
  goalDeviation: string;
  keyPersons: string[];
  biggestRegret: string;
  biggestAchievement: string;
  selfLoveMoment: string;
  lifeMotto: string;
  closing: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T | null;
  error: string | null;
}

export interface LifeRecord {
  id: string;
  character: Character;
  timeline: Timeline;
  lifeReview: LifeReview | null;
  createdAt: number;
}
