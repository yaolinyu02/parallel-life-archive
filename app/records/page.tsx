"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Trash2, BookOpen } from "lucide-react";
import { useAppStore } from "@/lib/store";

export default function RecordsPage() {
  const router = useRouter();
  const records = useAppStore((s) => s.records);
  const loadRecord = useAppStore((s) => s.loadRecord);
  const deleteRecord = useAppStore((s) => s.deleteRecord);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <main className="min-h-screen bg-[#F4F1EA] flex items-center justify-center">
        <p className="text-sm text-[#8B7D6B] tracking-widest font-serif">正在检索档案...</p>
      </main>
    );
  }

  const handleLoad = (id: string) => {
    loadRecord(id);
    router.push("/timeline");
  };

  const handleDelete = (e: React.MouseEvent, id: string, name: string) => {
    e.stopPropagation(); // 阻止触发进入档案
    if (confirm(`确定销毁「${name} 的一生」？此操作不可恢复。`)) {
      deleteRecord(id);
    }
  };

  const formatDate = (ts: number) => {
    const d = new Date(ts);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  return (
    <main className="min-h-screen bg-[#F4F1EA] pb-12 font-serif">
      <header className="sticky top-0 z-20 bg-[#F4F1EA]/90 backdrop-blur border-b border-[#D4CEBF]">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/" className="p-2 -ml-2 text-[#5C554B] hover:text-[#2D2A26]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="text-base font-bold text-[#2D2A26] tracking-wide">档案索引</h1>
          <span className="ml-auto text-xs text-[#8B7D6B] font-sans">{records.length} 卷</span>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 pt-6 flex flex-col gap-3">
        {records.length === 0 && (
          <div className="bg-[#FDFCF9] rounded-sm border border-[#D4CEBF] p-8 text-center flex flex-col gap-4 shadow-sm mt-10">
            <BookOpen className="w-8 h-8 text-[#8B7D6B] mx-auto" />
            <p className="text-sm text-[#5C554B]">档案馆空空如也</p>
            <Link href="/create" className="px-4 py-2.5 rounded-sm bg-[#2D2A26] text-[#F4F1EA] text-sm inline-block mx-auto mt-2 shadow-sm">
              建立新卷宗
            </Link>
          </div>
        )}

        {records.map((r) => (
          <div key={r.id} className="bg-[#FDFCF9] rounded-sm border border-[#D4CEBF] overflow-hidden shadow-sm hover:border-[#8B7D6B] transition-colors">
            <button
              type="button"
              onClick={() => handleLoad(r.id)}
              className="w-full text-left px-4 py-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="text-base font-bold text-[#2D2A26] truncate tracking-wide">
                    《{r.character.name}》卷宗
                  </div>
                  <div className="text-[11px] text-[#8B7D6B] mt-1 font-sans">
                    归档日期：{formatDate(r.createdAt)} · 机缘消耗 {r.timeline.chanceUsed}/21
                  </div>
                  {r.lifeReview?.mainLine && (
                    <div className="text-xs text-[#5C554B] mt-2 truncate">
                      主线：{r.lifeReview.mainLine}
                    </div>
                  )}
                </div>
              </div>
            </button>
            <div className="border-t border-[#EAE6DB] px-4 py-2 flex justify-end bg-[#F9F8F4]">
              <button
                type="button"
                onClick={(e) => handleDelete(e, r.id, r.character.name)}
                className="flex items-center gap-1 px-2 py-1 text-[10px] text-[#8B7D6B] hover:text-[#A33B3B] transition-colors font-sans"
              >
                <Trash2 className="w-3 h-3" />
                销毁此卷
              </button>
            </div>
          </div>
        ))}
      </div>
    </main>
  );
}
