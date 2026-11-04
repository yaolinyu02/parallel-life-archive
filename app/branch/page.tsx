"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, Check } from "lucide-react";
import { useAppStore } from "@/lib/store";

export default function BranchComparePage() {
  const records = useAppStore((s) => s.records);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <main className="min-h-screen bg-[#F4F1EA] flex items-center justify-center">
        <p className="text-sm text-[#8B7D6B] tracking-widest font-serif">正在提取交叉卷宗...</p>
      </main>
    );
  }

  const toggleSelect = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((x) => x !== id));
    } else {
      if (selectedIds.length >= 3) {
        alert("对比上限为 3 卷");
        return;
      }
      setSelectedIds([...selectedIds, id]);
    }
  };

  // 获取选中的记录，并按 createdAt 排序（老的在左）
  const selectedRecords = records
    .filter((r) => selectedIds.includes(r.id))
    .sort((a, b) => a.createdAt - b.createdAt);

  return (
    <main className="min-h-screen bg-[#F4F1EA] pb-12 font-serif">
      <header className="sticky top-0 z-20 bg-[#F4F1EA]/90 backdrop-blur border-b border-[#D4CEBF]">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/" className="p-2 -ml-2 text-[#5C554B] hover:text-[#2D2A26]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-base font-bold text-[#2D2A26] tracking-wide">交叉比对</h1>
          <span className="ml-auto text-xs text-[#8B7D6B] font-sans">
            已选 {selectedIds.length}/3
          </span>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-4 pt-6 flex flex-col gap-6">
        {/* 选择区 */}
        <section className="bg-[#FDFCF9] rounded-sm border border-[#D4CEBF] shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-[#EAE6DB] bg-[#F9F8F4]">
            <h2 className="text-sm font-bold text-[#2D2A26]">勾选档案进行比对</h2>
          </div>
          <div className="divide-y divide-[#EAE6DB] max-h-64 overflow-y-auto font-sans">
            {records.length === 0 && (
              <div className="px-4 py-6 text-center text-sm text-[#8B7D6B]">
                档案馆为空
              </div>
            )}
            {records.map((r) => {
              const checked = selectedIds.includes(r.id);
              return (
                <button
                  key={r.id}
                  onClick={() => toggleSelect(r.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors ${
                    checked ? "bg-[#F4F1EA]" : "hover:bg-[#F9F8F4]"
                  }`}
                >
                  <div
                    className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${
                      checked
                        ? "bg-[#2D2A26] border-[#2D2A26] text-[#F4F1EA]"
                        : "border-[#D4CEBF]"
                    }`}
                  >
                    {checked && <Check className="w-3 h-3" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold text-[#2D2A26] truncate font-serif">
                      {r.character.name} 的一生
                    </div>
                    <div className="text-[10px] text-[#8B7D6B] mt-0.5">
                      {r.timeline.branchName} · 机缘 {r.timeline.chanceUsed}/21
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 对比区 */}
        {selectedRecords.length >= 2 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedRecords.map((r) => {
              const lr = r.lifeReview;
              return (
                <div key={r.id} className="bg-[#FDFCF9] rounded-sm border border-[#D4CEBF] p-5 flex flex-col gap-5 shadow-sm">
                  <div className="border-b border-[#EAE6DB] pb-3">
                    <div className="text-base font-bold text-[#2D2A26] font-serif">
                      {r.character.name}
                    </div>
                    <div className="text-[10px] text-[#8B7D6B] mt-1 font-sans">
                      卷宗：{r.timeline.branchName}
                    </div>
                  </div>

                  {lr ? (
                    <>
                      <CompareItem label="人生主线" value={lr.mainLine} />
                      <CompareItem label="目标偏差" value={lr.goalDeviation} />
                      <CompareItem label="最大遗憾" value={lr.biggestRegret} highlight="rose" />
                      <CompareItem label="最大成就" value={lr.biggestAchievement} highlight="emerald" />
                      <div className="bg-[#F9F8F4] rounded-sm border border-[#D4CEBF] p-3 mt-auto">
                        <div className="text-[10px] text-[#8B7D6B] mb-1 font-sans">人生题词</div>
                        <div className="text-xs font-bold text-[#2D2A26] font-serif">
                          「{lr.lifeMotto}」
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-xs text-[#8B7D6B] py-4 text-center font-sans">
                      暂无结语
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-12 text-sm text-[#8B7D6B] font-sans">
            请至少勾选 2 份档案
          </div>
        )}
      </div>
    </main>
  );
}

function CompareItem({
  label,
  value,
  highlight
}: {
  label: string;
  value: string;
  highlight?: "rose" | "emerald"
}) {
  const bgColor = highlight === "rose" ? "bg-[#FDF7F7]" : highlight === "emerald" ? "bg-[#F2FCF5]" : "";
  return (
    <div className={`flex flex-col gap-1.5 ${bgColor} p-2.5 rounded-sm border border-transparent hover:border-[#EAE6DB] transition-colors`}>
      <div className="text-[10px] text-[#8B7D6B] font-sans tracking-widest">{label}</div>
      <div className="text-xs text-[#5C554B] leading-relaxed font-sans">{value || "无"}</div>
    </div>
  );
}
