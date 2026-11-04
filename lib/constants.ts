// ============================================
// 平行人生档案馆 - 常量 v0.1
// ============================================

export const TOTAL_CHANCE = 21;

export const MIN_AGE = 0;
export const MAX_AGE = 80;

export const STAGE_RANGES = [
  "0-4", "5-9", "10-14", "15-19",
  "20-24", "25-29", "30-34", "35-39",
  "40-44", "45-49", "50-54", "55-59",
  "60-64", "65-69", "70-74", "75-80",
];

export const STATUS_WORDS = {
  money: ["一贫如洗", "手头紧", "温饱", "小有积蓄", "财富自由"],
  health: ["弱鸡", "有点虚弱", "身体一般", "身体强壮", "铁人"],
  emotion: ["孤寡", "缺爱", "有暧昧", "感情稳定", "如胶似漆"],
  marriage: ["单身", "恋爱中", "新婚", "老夫老妻", "灵魂伴侣"],
  family: ["疏远", "一般", "和睦", "团结", "家族支柱"],
  career: ["无业", "打零工", "稳定工作", "事业上升", "行业大佬"],
  study: ["学渣", "一般", "中上", "学霸", "学神"],
  psychology: ["崩溃", "抑郁", "焦虑", "平静", "通透"],
  reputation: ["无名小卒", "小有名气", "受人尊敬", "名声在外", "臭名昭著"],
  freedom: ["被束缚", "身不由己", "一般", "自由自在", "完全自由"],
  regret: ["遗憾很多", "有些遗憾", "还好", "遗憾很少", "无憾"],
  hope: ["绝望", "迷茫", "有点希望", "充满希望", "希望之光"],
  goalDeviation: ["严重偏离", "偏离", "一般", "接近", "达成"],
} as const;

export const CHANCE_TYPES = [
  "情感", "事业", "人际", "财富", "健康", "变数", "自我",
] as const;

export const CHANCE_INTENSITIES = [
  "轻微", "中等", "重大", "命运级",
] as const;

export const DRAMA_TENSIONS = [
  "平稳", "波动", "转折", "高潮", "低谷",
] as const;

export const RELATION_TYPES = [
  "陌生人", "认识", "朋友", "死党",
  "恋人", "伴侣", "亲人", "情人",
  "仇人", "嫉妒者", "上司", "同事",
] as const;

export const GENDER_LABELS: Record<string, string> = {
  male: "男",
  female: "女",
  random: "不限",
};

export function getGenderLabel(gender: string): string {
  return GENDER_LABELS[gender] || gender;
}
