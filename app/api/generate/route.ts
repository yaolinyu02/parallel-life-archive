// ============================================
// 平行人生档案馆 - 生成人生 API v0.4
// 关键改动：平淡年份做状态插值，不再千篇一律；maxTokens 调整
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { callDeepSeek } from "@/lib/ai-client";
import {
  SYSTEM_PROMPT_YEARS,
  SYSTEM_PROMPT_EXTRAS,
  buildUserPromptYears,
  buildUserPromptExtras,
} from "@/lib/prompts";
import {
  Character,
  Timeline,
  YearSnapshot,
  StageReport,
  Person,
  ChanceEvent,
  LifeReview,
  Status,
  DramaTension,
  ChanceType,
  ChanceIntensity,
  RelationType,
} from "@/lib/types";
import { TOTAL_CHANCE } from "@/lib/constants";
import { detectEndAge, normalizeStageRange } from "@/lib/lifespan";

export const runtime = "nodejs";
// Vercel 函数执行上限：两段 AI 串行约 40 秒；Hobby 计划上限 60 秒（Pro 可调高）
export const maxDuration = 60;

interface YearsOutput {
  years: Array<{
    age: number;
    status: Status;
    keyEvent: string;
    relationshipChange: string;
    innerThought: string;
    goalProgress: string;
    foreshadowing: string;
    dramaTension: DramaTension;
    annualReport: string;
  }>;
}

interface ExtrasOutput {
  stages: Array<{
    stageRange: string;
    summary: string;
    keyTurning: string;
    characterChange: string;
    goalDeviation: string;
    chanceUsed: number;
    foreshadowing: string;
  }>;
  persons: Array<{
    name: string;
    type: string;
    relation: RelationType;
    age: number;
    personality: string;
    goal: string;
    actionTendency: string;
    secret?: string;
    lifecycle: string;
  }>;
  chances: Array<{
    chanceId: string;
    name: string;
    type: ChanceType;
    year: number;
    intensity: ChanceIntensity;
    statusEffect: string;
    relationshipEffect: string;
  }>;
  lifeReview: LifeReview;
}

function cleanJSONContent(content: string): string {
  let s = content.trim();
  if (s.startsWith("```")) {
    s = s.replace(/^```(?:json)?\s*/i, "");
    s = s.replace(/```\s*$/, "");
  }
  const firstBrace = s.indexOf("{");
  const lastBrace = s.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    s = s.slice(firstBrace, lastBrace + 1);
  }
  return s.trim();
}

const DEFAULT_STATUS: Status = {
  money: "温饱",
  health: "身体一般",
  emotion: "孤寡",
  marriage: "单身",
  family: "和睦",
  career: "稳定工作",
  study: "一般",
  psychology: "平静",
  reputation: "无名小卒",
  freedom: "一般",
  regret: "有些遗憾",
  hope: "有点希望",
  goalDeviation: "一般",
};

const DEFAULT_ANNUAL_REPORT = "这一年，日子平淡，没有值得特别记住的事。";

// 状态词到 0-4 数字的映射
const STATUS_SCALE: Record<string, string[]> = {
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
};

function wordToScore(word: string, field: string): number {
  const scale = STATUS_SCALE[field];
  if (!scale || !word) return 2;
  const idx = scale.indexOf(word);
  return idx === -1 ? 2 : idx;
}

function scoreToWord(score: number, field: string): string {
  const scale = STATUS_SCALE[field];
  if (!scale) return "";
  const idx = Math.max(0, Math.min(4, Math.round(score)));
  return scale[idx];
}

function interpolateStatus(
  prev: Status | undefined,
  next: Status | undefined,
  prevAge: number | undefined,
  nextAge: number | undefined,
  age: number
): Status {
  if (!prev && !next) return { ...DEFAULT_STATUS };
  if (!prev && next) return { ...next };
  if (prev && !next) return { ...prev };
  const t = (age - (prevAge as number)) / ((nextAge as number) - (prevAge as number));
  const result = {} as Status;
  for (const key of Object.keys(DEFAULT_STATUS) as (keyof Status)[]) {
    const p = wordToScore(prev![key], key);
    const n = wordToScore(next![key], key);
    const v = p + (n - p) * t;
    result[key] = scoreToWord(v, key);
  }
  return result;
}

const PHASES: Record<string, { up: string; down: string }> = {
  money: { up: "手头稍宽裕了些。", down: "开销有些吃紧。" },
  health: { up: "身体状态不错。", down: "身体开始有些疲惫。" },
  emotion: { up: "感情上有了些暖意。", down: "心里有些空落。" },
  psychology: { up: "心情比前些日子好些。", down: "心里有些沉。" },
  career: { up: "工作上有了些起色。", down: "事业上有些停滞。" },
  family: { up: "家里比从前和睦。", down: "和家人的话少了些。" },
};

function buildPlainReport(current: Status, prev: Status | undefined): string {
  if (!prev) return "这一年，日子平淡。";
  const changes: string[] = [];
  for (const key of Object.keys(PHASES)) {
    const p = wordToScore(prev[key as keyof Status], key);
    const c = wordToScore(current[key as keyof Status], key);
    if (c > p) changes.push(PHASES[key].up);
    else if (c < p) changes.push(PHASES[key].down);
  }
  if (changes.length === 0) return "这一年，日子平淡，没有值得特别记住的事。";
  return "这一年，" + changes.slice(0, 2).join("");
}

function buildFullYears(
  aiYears: YearsOutput["years"],
  endAge: number
): YearSnapshot[] {
  const seen = new Set<number>();
  const unique: YearsOutput["years"] = [];
  for (const y of aiYears) {
    if (typeof y.age === "number" && y.age >= 0 && y.age <= endAge && !seen.has(y.age)) {
      seen.add(y.age);
      unique.push(y);
    }
  }
  unique.sort((a, b) => a.age - b.age);

  const result: YearSnapshot[] = [];
  for (let age = 0; age <= endAge; age++) {
    const ai = unique.find((y) => y.age === age);
    if (ai) {
      result.push({
        id: `y_${String(age).padStart(3, "0")}`,
        age,
        status: { ...DEFAULT_STATUS, ...(ai.status || {}) },
        keyEvent: ai.keyEvent || "平淡的一年",
        relationshipChange: ai.relationshipChange || "无",
        innerThought: ai.innerThought || "",
        goalProgress: ai.goalProgress || "",
        foreshadowing: ai.foreshadowing || "",
        dramaTension: ai.dramaTension || "平稳",
        annualReport: ai.annualReport || DEFAULT_ANNUAL_REPORT,
      });
    } else {
      const prev = [...unique].reverse().find((y) => y.age < age);
      const next = unique.find((y) => y.age > age);
      const status = interpolateStatus(prev?.status, next?.status, prev?.age, next?.age, age);
      const report = buildPlainReport(status, prev?.status);
      result.push({
        id: `y_${String(age).padStart(3, "0")}`,
        age,
        status,
        keyEvent: "平淡的一年",
        relationshipChange: "无",
        innerThought: "",
        goalProgress: "",
        foreshadowing: "",
        dramaTension: "平稳",
        annualReport: report,
      });
    }
  }
  return result;
}

export async function POST(req: NextRequest) {
  try {
    const character: Character = await req.json();

    if (!character || !character.name || !character.goals) {
      return NextResponse.json(
        { success: false, data: null, error: "角色数据不完整" },
        { status: 400 }
      );
    }

    // 第一段：years
    const yearsRaw = await callDeepSeek(
      SYSTEM_PROMPT_YEARS,
      buildUserPromptYears(character),
      { timeout: 60000, maxTokens: 5500 }
    );

    const yearsContent = cleanJSONContent(yearsRaw);
    let yearsParsed: YearsOutput;
    try {
      yearsParsed = JSON.parse(yearsContent);
    } catch {
      console.error("[/api/generate] years JSON 解析失败，清洗后前 800 字：", yearsContent.slice(0, 800));
      console.error("[/api/generate] years 清洗后末 200 字：", yearsContent.slice(-200));
      return NextResponse.json(
        { success: false, data: null, error: "AI 返回的关键年份不是有效 JSON，请重试" },
        { status: 500 }
      );
    }

    if (!Array.isArray(yearsParsed.years) || yearsParsed.years.length < 8) {
      console.error("[/api/generate] years 数量过少：", yearsParsed.years?.length);
      return NextResponse.json(
        { success: false, data: null, error: "AI 返回的关键年份过少，请重试" },
        { status: 500 }
      );
    }

    const endAge = detectEndAge(yearsParsed.years);
    const years = buildFullYears(yearsParsed.years, endAge);

    // 构建 years 摘要，供第二段使用
    const yearsDigest = yearsParsed.years
      .map((y) => {
        const rel = y.relationshipChange && y.relationshipChange !== "无"
          ? `（关系：${y.relationshipChange}）`
          : "";
        return `- ${y.age} 岁：${y.keyEvent}${rel}`;
      })
      .join("\n");

    // 第二段：stages + persons + chances + lifeReview
    const extrasRaw = await callDeepSeek(
      SYSTEM_PROMPT_EXTRAS,
      buildUserPromptExtras(character, yearsDigest),
      { timeout: 60000, maxTokens: 5000 }
    );

    const extrasContent = cleanJSONContent(extrasRaw);
    let extrasParsed: ExtrasOutput;
    try {
      extrasParsed = JSON.parse(extrasContent);
    } catch {
      console.error("[/api/generate] extras JSON 解析失败，清洗后前 800 字：", extrasContent.slice(0, 800));
      console.error("[/api/generate] extras 清洗后末 200 字：", extrasContent.slice(-200));
      return NextResponse.json(
        { success: false, data: null, error: "AI 返回的阶段/人物/机缘不是有效 JSON，请重试" },
        { status: 500 }
      );
    }

    // 丢弃起点年龄晚于终年的阶段，避免提前离世后阶段报告溢出
    const stages: StageReport[] = (extrasParsed.stages || [])
      .filter((s) => {
        const startAge = parseInt((s.stageRange || "").split("-")[0], 10);
        return !Number.isNaN(startAge) && startAge <= endAge;
      })
      .map((s, i) => ({
        id: `s_${i}`,
        stageRange: normalizeStageRange(s.stageRange),
        summary: s.summary,
        keyTurning: s.keyTurning,
        characterChange: s.characterChange,
        goalDeviation: s.goalDeviation,
        chanceUsed: s.chanceUsed ?? 0,
        foreshadowing: s.foreshadowing,
      }));

    // 人物去重：同姓名 + 同关系只保留一条（B-7 重名）
    const seen = new Set<string>();
    const uniquePersons = (extrasParsed.persons || []).filter((p) => {
      const key = `${p.name}|${p.relation}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const persons: Person[] = uniquePersons.map((p, i) => ({
      id: `p_${String(i + 1).padStart(3, "0")}`,
      name: p.name,
      type: p.type,
      relation: p.relation,
      age: p.age,
      personality: p.personality,
      goal: p.goal,
      actionTendency: p.actionTendency,
      secret: p.secret,
      lifecycle: p.lifecycle || "活跃",
    }));

    const chances: ChanceEvent[] = (extrasParsed.chances || []).map((c, i) => ({
      id: `ci_${String(i + 1).padStart(3, "0")}`,
      chanceId: c.chanceId || `AI-${String(i + 1).padStart(3, "0")}`,
      name: c.name || "未命名机缘",
      type: c.type,
      year: c.year,
      intensity: c.intensity,
      source: "系统",
      consumesCount: true,
      statusEffect: c.statusEffect || "",
      relationshipEffect: c.relationshipEffect || "",
    }));

    // 兜底：如果 AI 没给 biography，用 closing 顶上
    const lifeReview: LifeReview = {
      biography: extrasParsed.lifeReview?.biography || extrasParsed.lifeReview?.closing || "",
      mainLine: extrasParsed.lifeReview?.mainLine || "",
      goalDeviation: extrasParsed.lifeReview?.goalDeviation || "",
      keyPersons: extrasParsed.lifeReview?.keyPersons || [],
      biggestRegret: extrasParsed.lifeReview?.biggestRegret || "",
      biggestAchievement: extrasParsed.lifeReview?.biggestAchievement || "",
      selfLoveMoment: extrasParsed.lifeReview?.selfLoveMoment || "",
      lifeMotto: extrasParsed.lifeReview?.lifeMotto || "",
      closing: extrasParsed.lifeReview?.closing || "",
    };

    const now = Date.now();
    const timeline: Timeline = {
      id: `tl_${now}`,
      characterId: character.id,
      branchId: `br_${now}`,
      branchName: "原人生",
      chanceUsed: chances.length,
      chanceRemaining: Math.max(0, TOTAL_CHANCE - chances.length),
      endAge,
      years,
      stages,
      persons,
      chances,
    };

    return NextResponse.json({
      success: true,
      data: { timeline, lifeReview },
      error: null,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "未知错误";
    console.error("[/api/generate] 错误:", msg);
    return NextResponse.json(
      { success: false, data: null, error: msg },
      { status: 500 }
    );
  }
}
