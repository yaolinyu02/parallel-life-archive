// ============================================
// 平行人生档案馆 - 导出工具
// ============================================

import { Character, Timeline, LifeReview } from "./types";
import { getGenderLabel } from "./constants";

function formatYearLine(age: number, keyEvent: string): string {
  return `  ${String(age).padStart(2, "0")} 岁  ${keyEvent}`;
}

// 完整档案（保存为 .txt）
export function buildFullArchive(
  character: Character,
  timeline: Timeline,
  lifeReview: LifeReview | null
): string {
  const lines: string[] = [];

  lines.push("═══════════════════════════════════════");
  lines.push("  平行人生档案馆");
  lines.push(`  ${character.name} 的一生`);
  lines.push("═══════════════════════════════════════");
  lines.push("");

  lines.push("【角色设定】");
  lines.push(`  姓名：${character.name}`);
  lines.push(`  性别：${getGenderLabel(character.gender)}`);
  lines.push(`  出生年份：${character.birthYear}`);
  lines.push(`  家庭背景：${character.family}`);
  lines.push(`  学历：${character.education}`);
  lines.push(`  性格：${character.personality}`);
  lines.push(`  价值观：${character.values}`);
  lines.push(`  依恋类型：${character.attachment}`);
  lines.push(`  风险偏好：${character.riskPreference}`);
  lines.push("");

  lines.push("【人生目标】");
  lines.push(`  职业：${character.goals.career}`);
  lines.push(`  财富：${character.goals.wealth}`);
  lines.push(`  家庭：${character.goals.family}`);
  lines.push(`  情感：${character.goals.emotion}`);
  lines.push(`  自我实现：${character.goals.self}`);
  lines.push("");

  lines.push("【关键年份】");
  const keyYears = timeline.years.filter(
    (y) => y.keyEvent !== "平淡的一年" && y.keyEvent !== ""
  );
  for (const y of keyYears) {
    lines.push(formatYearLine(y.age, y.keyEvent));
    if (y.annualReport) {
      lines.push(`      ${y.annualReport}`);
    }
  }
  lines.push("");

  if (lifeReview) {
    lines.push("【一生回望】");
    if (lifeReview.biography) {
      lines.push(`  ${lifeReview.biography}`);
      lines.push("");
    }
    lines.push(`  人生主线：${lifeReview.mainLine}`);
    lines.push(`  目标偏差：${lifeReview.goalDeviation}`);
    lines.push(`  关键人物：${lifeReview.keyPersons.join("、")}`);
    lines.push(`  最大遗憾：${lifeReview.biggestRegret}`);
    lines.push(`  最大成就：${lifeReview.biggestAchievement}`);
    lines.push(`  爱己时刻：${lifeReview.selfLoveMoment}`);
    lines.push(`  人生题词：「${lifeReview.lifeMotto}」`);
    lines.push("");
    if (lifeReview.closing) {
      lines.push(`  ${lifeReview.closing}`);
    }
  }

  lines.push("");
  lines.push("───────────────────────────────────────");
  lines.push("  机缘 " + timeline.chanceUsed + "/21 · 分支：" + timeline.branchName);
  lines.push("  AI 生成，仅供娱乐");
  lines.push("───────────────────────────────────────");

  return lines.join("\n");
}

// 分享文案（复制到剪贴板）
export function buildShareText(
  character: Character,
  timeline: Timeline,
  lifeReview: LifeReview | null
): string {
  if (!lifeReview) {
    return `${character.name} 的一生\n\nAI 生成，仅供娱乐`;
  }

  const lines: string[] = [];
  lines.push(`《${character.name} 的一生》`);
  lines.push("");
  if (lifeReview.mainLine) {
    lines.push(`人生主线：${lifeReview.mainLine}`);
  }
  if (lifeReview.lifeMotto) {
    lines.push(`人生题词：「${lifeReview.lifeMotto}」`);
  }
  if (lifeReview.closing) {
    lines.push("");
    lines.push(lifeReview.closing);
  }
  lines.push("");
  lines.push("— 平行人生档案馆 · AI 生成，仅供娱乐");

  return lines.join("\n");
}

// 触发下载
export function downloadText(filename: string, content: string) {
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
