import { NextRequest, NextResponse } from "next/server";
import { callDeepSeek } from "@/lib/ai-client";
import {
  SYSTEM_PROMPT_REGENERATE_YEARS,
  SYSTEM_PROMPT_REGENERATE_EXTRAS,
  buildUserPromptRegenerateYears,
  buildUserPromptRegenerateExtras,
} from "@/lib/prompts";
import {
  Character, Timeline, YearSnapshot, StageReport, Person, ChanceEvent,
  LifeReview, Status, DramaTension, RelationType,
} from "@/lib/types";
import { TOTAL_CHANCE } from "@/lib/constants";
import { detectEndAge, normalizeStageRange } from "@/lib/lifespan";

export const runtime = "nodejs";
// Vercel 函数执行上限：两段 AI 串行约 40 秒；Hobby 计划上限 60 秒（Pro 可调高）
export const maxDuration = 60;

interface ReqBody {
  character: Character;
  originalTimeline: Timeline;
  modifiedChances: ChanceEvent[];
  modifiedPersons?: Person[];
  earliestModifiedYear: number;
}

interface YearsOutput {
  years: Array<{
    age: number; status: Status; keyEvent: string; relationshipChange: string;
    innerThought: string; goalProgress: string; foreshadowing: string;
    dramaTension: DramaTension; annualReport: string;
  }>;
}

interface ExtrasOutput {
  stages: Array<{
    stageRange: string; summary: string; keyTurning: string;
    characterChange: string; goalDeviation: string; chanceUsed: number;
    foreshadowing: string;
  }>;
  persons: Array<{
    name: string; type: string; relation: RelationType; age: number;
    personality: string; goal: string; actionTendency: string;
    secret?: string; lifecycle: string;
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
  money: "温饱", health: "身体一般", emotion: "孤寡", marriage: "单身",
  family: "和睦", career: "稳定工作", study: "一般", psychology: "平静",
  reputation: "无名小卒", freedom: "一般", regret: "有些遗憾",
  hope: "有点希望", goalDeviation: "一般",
};

const DEFAULT_ANNUAL_REPORT = "这一年，日子平淡，没有值得特别记住的事。";

function buildFullYears(
  aiYears: YearsOutput["years"],
  earliest: number,
  originalYears: YearSnapshot[],
  endAge: number
): YearSnapshot[] {
  const map = new Map<number, YearsOutput["years"][number]>();
  for (const y of aiYears) {
    if (typeof y.age === "number" && y.age >= 0 && y.age <= endAge && !map.has(y.age)) {
      map.set(y.age, y);
    }
  }
  const originalMap = new Map<number, YearSnapshot>();
  for (const y of originalYears) {
    if (y.age < earliest && y.keyEvent !== "平淡的一年") {
      originalMap.set(y.age, y);
    }
  }
  const result: YearSnapshot[] = [];
  for (let age = 0; age <= endAge; age++) {
    const ai = map.get(age);
    const orig = originalMap.get(age);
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
    } else if (orig) {
      result.push({ ...orig });
    } else {
      result.push({
        id: `y_${String(age).padStart(3, "0")}`,
        age,
        status: { ...DEFAULT_STATUS },
        keyEvent: "平淡的一年",
        relationshipChange: "无",
        innerThought: "",
        goalProgress: "",
        foreshadowing: "",
        dramaTension: "平稳",
        annualReport: DEFAULT_ANNUAL_REPORT,
      });
    }
  }
  return result;
}

export async function POST(req: NextRequest) {
  try {
    const body: ReqBody = await req.json();
    const { character, originalTimeline, modifiedChances, modifiedPersons, earliestModifiedYear } = body;

    if (!character || !originalTimeline || !modifiedChances || earliestModifiedYear == null) {
      return NextResponse.json(
        { success: false, data: null, error: "缺少必需参数" },
        { status: 400 }
      );
    }

    const originalIds = new Set(originalTimeline.chances.map((c) => c.id));
    const modifiedIds = new Set(modifiedChances.map((c) => c.id));
    const inserted = modifiedChances.filter((c) => !originalIds.has(c.id));
    const removed = originalTimeline.chances.filter((c) => !modifiedIds.has(c.id));

    const beforeYears = originalTimeline.years
      .filter((y) => y.age < earliestModifiedYear && y.keyEvent !== "平淡的一年")
      .map((y) => `- ${y.age} 岁：${y.keyEvent}`)
      .join("\n");

    const insertedStr = inserted.length === 0
      ? ""
      : inserted.map((c) => `- ${c.year} 岁：${c.type} · ${c.name}（强度：${c.intensity}）`).join("\n");

    const removedStr = removed.length === 0
      ? ""
      : removed.map((c) => `- ${c.year} 岁：${c.type} · ${c.name}`).join("\n");

    const yearsRaw = await callDeepSeek(
      SYSTEM_PROMPT_REGENERATE_YEARS,
      buildUserPromptRegenerateYears(character, beforeYears, insertedStr, removedStr, earliestModifiedYear),
      { timeout: 60000, maxTokens: 5000 }
    );

    const yearsContent = cleanJSONContent(yearsRaw);
    let yearsParsed: YearsOutput;
    try {
      yearsParsed = JSON.parse(yearsContent);
    } catch {
      console.error("[/api/regenerate] years JSON 解析失败，清洗后前 800 字：", yearsContent.slice(0, 800));
      console.error("[/api/regenerate] years 清洗后末 200 字：", yearsContent.slice(-200));
      return NextResponse.json(
        { success: false, data: null, error: "AI 返回的关键年份不是有效 JSON，请重试" },
        { status: 500 }
      );
    }

    if (!Array.isArray(yearsParsed.years) || yearsParsed.years.length < 5) {
      console.error("[/api/regenerate] years 数量过少：", yearsParsed.years?.length);
      return NextResponse.json(
        { success: false, data: null, error: "AI 返回的关键年份过少，请重试" },
        { status: 500 }
      );
    }

    // 终年：优先信任 AI 这次的离世写法；否则沿用原人生的终年（若早于修改点）
    let endAge = detectEndAge(yearsParsed.years);
    const originalEndAge = originalTimeline.endAge ?? 80;
    if (
      endAge === 80 &&
      originalEndAge < 80 &&
      earliestModifiedYear > originalEndAge
    ) {
      endAge = originalEndAge;
    }

    const years = buildFullYears(yearsParsed.years, earliestModifiedYear, originalTimeline.years, endAge);

    const yearsDigest = years
      .filter((y) => y.keyEvent !== "平淡的一年")
      .map((y) => `- ${y.age} 岁：${y.keyEvent}`)
      .join("\n");

    const finalChancesStr = modifiedChances
      .slice()
      .sort((a, b) => a.year - b.year)
      .map((c) => `- ${c.year} 岁：${c.type} · ${c.name} · ${c.intensity}`)
      .join("\n");

    const finalPersonsStr = (modifiedPersons || [])
      .map((p) =>
        `- ${p.name}（${p.relation}）：${p.personality}，目标：${p.goal}，行动倾向：${p.actionTendency}`
      )
      .join("\n");

    const extrasRaw = await callDeepSeek(
      SYSTEM_PROMPT_REGENERATE_EXTRAS,
      buildUserPromptRegenerateExtras(character, yearsDigest, finalChancesStr, finalPersonsStr),
      { timeout: 60000, maxTokens: 5000 }
    );

    const extrasContent = cleanJSONContent(extrasRaw);
    let extrasParsed: ExtrasOutput;
    try {
      extrasParsed = JSON.parse(extrasContent);
    } catch {
      console.error("[/api/regenerate] extras JSON 解析失败，清洗后前 800 字：", extrasContent.slice(0, 800));
      console.error("[/api/regenerate] extras 清洗后末 200 字：", extrasContent.slice(-200));
      return NextResponse.json(
        { success: false, data: null, error: "AI 返回的阶段/人物不是有效 JSON，请重试" },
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

    const persons: Person[] =
      modifiedPersons && modifiedPersons.length > 0
        ? modifiedPersons
        : uniquePersons.map((p, i) => ({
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

    const chances: ChanceEvent[] = modifiedChances;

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
      branchName: `重算@${earliestModifiedYear}岁`,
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
    console.error("[/api/regenerate] 错误:", msg);
    return NextResponse.json(
      { success: false, data: null, error: msg },
      { status: 500 }
    );
  }
}
