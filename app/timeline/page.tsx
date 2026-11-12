"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Edit3, Sparkles } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { STAGE_RANGES, TOTAL_CHANCE } from "@/lib/constants";
import { YearSnapshot, DramaTension } from "@/lib/types";

export default function TimelinePage() {
  const timeline = useAppStore((s) => s.timeline);
  const character = useAppStore((s) => s.character);

  const [expandedStage, setExpandedStage] = useState<string | null>("25-29");
  const [expandedYear, setExpandedYear] = useState<number | null>(28);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <main className="min-h-dvh bg-[#F4F1EA] flex items-center justify-center">
        <p className="text-sm text-[#8B7D6B] tracking-widest">正在调阅档案...</p>
      </main>
    );
  }

  if (!timeline || !character) {
    return (
      <main className="min-h-dvh bg-[#F4F1EA] flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-[#FDFCF9] rounded-sm border border-[#D4CEBF] p-6 text-center flex flex-col gap-4 shadow-sm">
          <h1 className="text-lg font-medium text-[#2D2A26]">暂无人生记录</h1>
          <p className="text-sm text-[#5C554B]">先设定一个角色，开始他的一生。</p>
          <Link href="/create" className="px-4 py-2 rounded-sm bg-[#2D2A26] text-[#F4F1EA] text-sm inline-block mt-2">
            去创建角色
          </Link>
        </div>
      </main>
    );
  }

  const years = timeline.years;
  const endAge = timeline.endAge || 80;
  const stageReports = timeline.stages;

  return (
    <main className="min-h-dvh bg-[#F4F1EA] pb-32 font-serif">
      {/* 顶部信息栏 - 档案标签 */}
      <header className="sticky top-0 z-20 bg-[#F4F1EA]/90 backdrop-blur border-b border-[#D4CEBF]">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/" aria-label="返回首页" className="flex items-center justify-center min-w-[44px] min-h-[44px] -ml-2 text-[#5C554B] hover:text-[#2D2A26]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-bold text-[#2D2A26] truncate tracking-wide">
              {character.name} 的人生档案
            </h1>
            <p className="text-xs text-[#8B7D6B] font-sans mt-0.5">
              卷宗：{timeline.branchName} · 机缘消耗 {timeline.chanceUsed}/{TOTAL_CHANCE}
            </p>
          </div>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 pt-6 flex flex-col gap-4 relative">
        {/* 贯穿左侧的线 */}
        <div className="absolute left-[27px] top-10 bottom-10 w-px bg-[#D4CEBF] z-0" />

        {STAGE_RANGES.filter((range) => parseInt(range.split("-")[0], 10) <= endAge).map((range) => {
          const [start, end] = range.split("-").map(Number);
          const stageYears = years.filter((y) => y.age >= start && y.age <= end);
          const report = stageReports.find((s) => s.stageRange === range);
          const isOpen = expandedStage === range;

          return (
            <div key={range} className="relative z-10 flex flex-col gap-2">
              {/* 阶段节点 */}
              <button
                type="button"
                onClick={() => setExpandedStage(isOpen ? null : range)}
                className="flex items-center gap-3 w-full min-h-[44px] text-left group"
              >
                <div className="w-6 h-6 rounded-full bg-[#F4F1EA] border-2 border-[#8B7D6B] flex items-center justify-center shrink-0 group-hover:border-[#2D2A26] transition-colors">
                  <div className="w-1.5 h-1.5 bg-[#8B7D6B] rounded-full group-hover:bg-[#2D2A26]" />
                </div>
                <div className="flex-1 bg-[#FDFCF9] border border-[#D4CEBF] rounded-sm px-4 py-2.5 shadow-sm flex items-center justify-between group-hover:border-[#8B7D6B] transition-colors">
                  <span className="text-sm font-bold text-[#2D2A26]">{range} 岁</span>
                  <span className="text-xs text-[#8B7D6B] font-sans">{stageYears.length} 年记录</span>
                </div>
              </button>

              {/* 展开区域 */}
              {isOpen && (
                <div className="ml-9 bg-[#FDFCF9] border border-[#D4CEBF] rounded-sm shadow-sm flex flex-col">
                  {report && (
                    <div className="p-4 border-b border-[#EAE6DB] bg-[#F9F8F4] animate-paper">
                      <div className="text-[10px] text-[#8B7D6B] font-sans mb-1 tracking-widest uppercase">
                        阶段总结
                      </div>
                      <p className="text-sm text-[#2D2A26] leading-relaxed">
                        {report.summary}
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col divide-y divide-[#EAE6DB]">
                    {stageYears.map((y) => {
                      const yearOpen = expandedYear === y.age;
                      return (
                        <div key={y.id} className="flex flex-col">
                          <button
                            type="button"
                            onClick={() => setExpandedYear(yearOpen ? null : y.age)}
                            className="flex items-center gap-3 px-4 py-3 min-h-[44px] text-left hover:bg-[#F9F8F4] transition-colors"
                          >
                            <span className="text-xs font-bold text-[#8B7D6B] w-10 shrink-0 font-sans">
                              {y.age} 岁
                            </span>
                            <span className="flex-1 text-sm text-[#2D2A26] truncate">
                              {y.keyEvent}
                            </span>
                            <DramaTag tension={y.dramaTension} />
                          </button>

                          {yearOpen && (
                            <div className="animate-paper origin-top">
                              <YearDetail year={y} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {/* 底部回望入口 */}
        <div className="relative z-10 flex items-center gap-3 w-full mt-4">
          <div className="w-6 h-6 flex items-center justify-center shrink-0">
            <div className="w-2 h-2 rotate-45 border border-[#8B7D6B]" />
          </div>
          <Link
            href="/review"
            className="flex-1 bg-[#2D2A26] rounded-sm px-4 py-4 text-center hover:bg-[#1A1815] transition-colors shadow-md"
          >
            <div className="text-[10px] tracking-[0.3em] uppercase text-[#8B7D6B] mb-1 font-sans">
              Life Review
            </div>
            <div className="text-sm font-medium text-[#F4F1EA]">
              调阅一生回望
            </div>
          </Link>
        </div>
      </div>

      {/* 悬浮操作栏 */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#F4F1EA]/90 backdrop-blur border-t border-[#D4CEBF] z-20 pb-safe">
        <div className="max-w-md mx-auto px-4 py-3 flex gap-3 font-sans">
          <Link
            href="/edit"
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-[#FDFCF9] border border-[#D4CEBF] text-[#2D2A26] text-sm hover:bg-white transition-colors shadow-sm"
          >
            <Edit3 className="w-4 h-4" />
            编辑状态
          </Link>
          <button
            type="button"
            disabled
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm bg-[#EAE6DB] text-[#8B7D6B] text-sm cursor-not-allowed shadow-sm"
          >
            <Sparkles className="w-4 h-4" />
            生成新人生
          </button>
        </div>
      </div>
    </main>
  );
}

function YearDetail({ year }: { year: YearSnapshot }) {
  const s = year.status;
  const statusItems: [string, string][] = [
    ["金钱", s.money], ["健康", s.health], ["情感", s.emotion],
    ["婚姻", s.marriage], ["家庭", s.family], ["事业", s.career],
    ["学业", s.study], ["心理", s.psychology], ["声望", s.reputation],
    ["自由", s.freedom], ["遗憾", s.regret], ["希望", s.hope],
    ["目标偏差", s.goalDeviation],
  ];

  return (
    <div className="px-4 pb-4 pt-2 bg-[#F9F8F4] border-t border-[#EAE6DB] flex flex-col gap-4">
      
      {/* 年度报告 - 首字下沉 & 引号 */}
      <div>
        <div className="text-[10px] text-[#8B7D6B] font-sans mb-1.5 tracking-widest uppercase">年度档案</div>
        <p className="text-[15px] text-[#2D2A26] leading-loose text-justify">
          <span className="float-left text-4xl font-bold leading-[0.8] pr-2 pt-1 text-[#8B7D6B]">「</span>
          {year.annualReport.replace(/^「/, '')}
        </p>
      </div>

      {/* 状态面板 - 表格感 */}
      <div>
        <div className="text-[10px] text-[#8B7D6B] font-sans mb-1.5 tracking-widest uppercase">状态快照</div>
        <div className="grid grid-cols-3 border-t border-l border-[#D4CEBF]">
          {statusItems.map(([label, value]) => (
            <div key={label} className="flex flex-col border-b border-r border-[#D4CEBF] p-1.5 bg-[#FDFCF9]">
              <div className="text-[9px] text-[#8B7D6B] font-sans">{label}</div>
              <div className="text-xs text-[#2D2A26] mt-0.5">{value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 关系与独白 */}
      <div className="flex flex-col gap-2 font-sans">
        {year.relationshipChange && year.relationshipChange !== "无" && (
          <div className="flex items-start gap-2">
            <span className="text-[10px] text-[#8B7D6B] mt-0.5 shrink-0">关系变动</span>
            <span className="text-xs text-[#5C554B]">{year.relationshipChange}</span>
          </div>
        )}
        {year.innerThought && (
          <div className="flex items-start gap-2">
            <span className="text-[10px] text-[#8B7D6B] mt-0.5 shrink-0">手记</span>
            <span className="text-xs text-[#5C554B] italic">「{year.innerThought}」</span>
          </div>
        )}
      </div>
    </div>
  );
}

function DramaTag({ tension }: { tension: DramaTension }) {
  const colorMap: Record<DramaTension, string> = {
    平稳: "text-[#8B7D6B] border-[#D4CEBF]",
    波动: "text-[#4A6B8A] border-[#4A6B8A]",
    转折: "text-[#9C6A3F] border-[#9C6A3F]",
    高潮: "text-[#A33B3B] border-[#A33B3B]",
    低谷: "text-[#F4F1EA] bg-[#2D2A26] border-[#2D2A26]",
  };
  return (
    <span className={`text-[9px] font-sans px-1.5 py-0.5 border rounded-sm shrink-0 tracking-widest ${colorMap[tension]}`}>
      {tension}
    </span>
  );
}
