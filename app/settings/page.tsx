"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, Trash2, Info, Shield, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/lib/store";

export default function SettingsPage() {
  const router = useRouter();
  const reset = useAppStore((s) => s.reset);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleDelete = () => {
    reset();
    if (typeof window !== "undefined") {
      localStorage.removeItem("pla-storage");
    }
    setShowConfirm(false);
    router.push("/");
  };

  return (
    <main className="min-h-screen bg-[#F4F1EA] pb-12 font-serif">
      <header className="sticky top-0 z-20 bg-[#F4F1EA]/90 backdrop-blur border-b border-[#D4CEBF]">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/" className="p-2 -ml-2 text-[#5C554B] hover:text-[#2D2A26]"><ArrowLeft className="w-5 h-5" /></Link>
          <h1 className="text-base font-bold text-[#2D2A26] tracking-wide">系统设置</h1>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 pt-6 flex flex-col gap-4 font-sans">
        <section className="bg-[#FDFCF9] rounded-sm border border-[#D4CEBF] shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-[#EAE6DB] bg-[#F9F8F4] flex items-center gap-2">
            <Shield className="w-4 h-4 text-[#8B7D6B]" />
            <span className="text-sm font-bold text-[#2D2A26]">隐私声明</span>
          </div>
          <div className="px-4 py-4 text-xs text-[#5C554B] leading-loose flex flex-col gap-3">
            <p>本档案馆生成的所有内容均由 AI 推演，仅供娱乐，不构成任何现实建议。</p>
            <p>你的角色设定、人生卷宗、结语等数据，全部保存在本地浏览器的内存与 localStorage 中，绝不上传至服务器。</p>
            <p>如需销毁记录，请点击下方“销毁本机档案”。</p>
          </div>
        </section>

        <button type="button" onClick={() => setShowConfirm(true)} className="flex items-center gap-3 w-full px-4 py-4 rounded-sm bg-[#FDFCF9] border border-[#D4CEBF] text-left hover:border-[#A33B3B] shadow-sm transition-colors">
          <Trash2 className="w-5 h-5 text-[#A33B3B]" />
          <div className="flex-1">
            <div className="text-sm font-bold text-[#2D2A26]">销毁本机档案</div>
            <div className="text-xs text-[#8B7D6B] mt-1">清空所有卷宗记录，无法恢复</div>
          </div>
        </button>

        <section className="bg-[#FDFCF9] rounded-sm border border-[#D4CEBF] shadow-sm overflow-hidden mt-2">
          <div className="px-4 py-3 border-b border-[#EAE6DB] bg-[#F9F8F4] flex items-center gap-2">
            <Info className="w-4 h-4 text-[#8B7D6B]" />
            <span className="text-sm font-bold text-[#2D2A26]">关于档案馆</span>
          </div>
          <div className="px-4 py-4 text-xs text-[#5C554B] leading-loose flex flex-col gap-2">
            <p>平行人生档案馆 v0.15.0</p>
            <p>设定一个角色，AI 推演他 0-80 岁的一生。你只有 21 次机缘，代表爱己。</p>
          </div>
        </section>

        <p className="text-[10px] text-[#8B7D6B] tracking-widest text-center mt-6 uppercase">
          AI 生成 · 仅供娱乐
        </p>
      </div>

      {showConfirm && (
        <div className="fixed inset-0 z-50 bg-[#2D2A26]/60 flex items-center justify-center px-6 font-sans">
          <div className="w-full max-w-sm bg-[#F4F1EA] rounded-sm p-5 flex flex-col shadow-2xl">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-base font-bold text-[#2D2A26] font-serif">确认销毁档案？</h3>
              <button type="button" onClick={() => setShowConfirm(false)} className="p-1 -mr-1 text-[#8B7D6B] hover:text-[#2D2A26]"><X className="w-5 h-5" /></button>
            </div>
            <p className="text-xs text-[#5C554B] leading-loose mb-6">
              所有角色、时间线、一生回望将从此设备永久删除，无法恢复。
            </p>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowConfirm(false)} className="flex-1 px-4 py-2.5 rounded-sm bg-[#FDFCF9] border border-[#D4CEBF] text-[#5C554B] text-sm shadow-sm hover:bg-white">取消</button>
              <button type="button" onClick={handleDelete} className="flex-1 px-4 py-2.5 rounded-sm bg-[#A33B3B] text-[#F4F1EA] text-sm font-medium shadow-sm hover:bg-[#8B2B2B]">确认销毁</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
