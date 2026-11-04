import { STAGE_RANGES } from "@/lib/constants";

/** AI 写"提前离世"时可能用到的字眼 */
export const DEATH_KEYWORDS = [
  "离世",
  "去世",
  "逝世",
  "身亡",
  "病逝",
  "安息",
  "终年",
];

export interface DeathYearLike {
  age: number;
  keyEvent?: string;
  annualReport?: string;
}

/**
 * 从 AI 输出的关键年份里推断终年。
 * 规则：取最大的 age；若它 < 80 且该年的 keyEvent / annualReport 含离世字眼，即视为终年；
 * 否则视为活到 80 岁。
 */
export function detectEndAge(years: DeathYearLike[], maxAge = 80): number {
  if (!Array.isArray(years) || years.length === 0) return maxAge;

  const last = years.reduce((acc, y) => (y.age > acc.age ? y : acc), years[0]);

  if (typeof last.age !== "number" || last.age >= maxAge) return maxAge;

  const text = `${last.keyEvent || ""} ${last.annualReport || ""}`;
  return DEATH_KEYWORDS.some((k) => text.includes(k)) ? last.age : maxAge;
}

/**
 * 把 AI 自造的阶段区间归一到 STAGE_RANGES。
 * 例：AI 输出 "65-68"（早逝），按起始年龄归入标准区间 "65-69"；
 * 无法解析或起始年龄不在任何区间内时原样返回。
 */
export function normalizeStageRange(stageRange: string): string {
  const start = parseInt((stageRange || "").split("-")[0], 10);
  if (Number.isNaN(start)) return stageRange;

  return (
    STAGE_RANGES.find((r) => {
      const [rs, re] = r.split("-").map(Number);
      return start >= rs && start <= re;
    }) || stageRange
  );
}
