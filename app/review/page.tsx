"use client";

import Link from "next/link";
import { ArrowLeft, Bookmark, Share2, RotateCcw } from "lucide-react";
import { useState, useEffect } from "react";
import { toPng } from "html-to-image";
import { useAppStore } from "@/lib/store";
import { mockData } from "@/lib/mock-data";
import { buildFullArchive, downloadText } from "@/lib/export";

export default function ReviewPage() {
  const character = useAppStore((s) => s.character);
  const timeline = useAppStore((s) => s.timeline);
  const lifeReview = useAppStore((s) => s.lifeReview);

  const [toast, setToast] = useState<string | null>(null);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) {
    return (
      <main className="min-h-dvh bg-[#F4F1EA] flex items-center justify-center">
        <p className="text-sm text-[#8B7D6B] tracking-widest font-serif">正在提取核心档案...</p>
      </main>
    );
  }

  if (!character || !timeline) {
    return (
      <main className="min-h-dvh bg-[#F4F1EA] flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-[#FDFCF9] rounded-sm border border-[#D4CEBF] p-6 text-center flex flex-col gap-4 shadow-sm font-serif">
          <h1 className="text-lg font-medium text-[#2D2A26]">暂无档案</h1>
          <p className="text-sm text-[#5C554B]">先走完一生，再来回望来路。</p>
          <Link href="/create" className="px-4 py-2 mt-2 rounded-sm bg-[#2D2A26] text-[#F4F1EA] text-sm inline-block">
            去创建角色
          </Link>
        </div>
      </main>
    );
  }

  const review = lifeReview ?? mockData.lifeReviewA;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2000);
  };

  const handleSave = () => {
    const content = buildFullArchive(character, timeline, lifeReview);
    const filename = `${character.name}_的一生_${Date.now()}.txt`;
    downloadText(filename, content);
    showToast("档案已保存到本地");
  };

  const handleShare = async () => {
    const node = document.getElementById("share-poster");
    if (!node) return;
    try {
      showToast("正在生成海报...");
      const dataUrl = await toPng(node, {
        pixelRatio: 2,
        backgroundColor: "#F4F1EA",
      });

      // 移动端（含微信内置浏览器）的 <a download> 常被拦截，
      // 改为弹窗展示图片，让用户长按保存。
      const ua = navigator.userAgent;
      const isMobile = /Android|iPhone|iPad|iPod|Mobile|MicroMessenger/i.test(ua);

      if (isMobile) {
        setPosterUrl(dataUrl);
      } else {
        const link = document.createElement("a");
        link.href = dataUrl;
        link.download = `${character.name}_的一生_海报.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast("海报已保存到本地");
      }
    } catch {
      showToast("海报生成失败，请重试");
    }
  };

  return (
    <main className="min-h-dvh bg-[#F4F1EA] pb-28 font-serif">
      {/* 隐藏的海报模板（截图用，移出屏幕） */}
      <div className="absolute top-0 left-[-9999px]" aria-hidden="true">
        <div
          id="share-poster"
          className="w-[375px] bg-[#F4F1EA] p-8 flex flex-col gap-6"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='100' height='100' viewBox='0 0 100 100' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100' height='100' filter='url(%23noise)' opacity='0.05'/%3E%3C/svg%3E")`,
          }}
        >
          <div className="text-center border-b border-[#D4CEBF] pb-4">
            <div className="text-[10px] tracking-[0.4em] text-[#8B7D6B] uppercase mb-2 font-sans">
              平行人生档案馆
            </div>
            <h2 className="text-2xl font-bold text-[#2D2A26] font-serif">
              {character.name} 的一生
            </h2>
            <div className="text-xs text-[#5C554B] mt-1 font-sans">
              终年 {timeline.endAge || 80} 岁
            </div>
          </div>

          <div className="text-sm text-[#2D2A26] leading-relaxed font-serif text-justify">
            {review.biography.slice(0, 100)}...
          </div>

          <div className="bg-[#2D2A26] p-5 text-center mt-2">
            <div className="text-[10px] text-[#8B7D6B] mb-2 font-sans">人生题词</div>
            <div className="text-lg text-[#F4F1EA] font-light tracking-widest">
              「{review.lifeMotto}」
            </div>
          </div>

          <div className="text-center mt-2">
            <div className="text-[10px] text-[#8B7D6B] font-sans mb-1">
              最大遗憾 / 最大成就
            </div>
            <div className="text-xs text-[#5C554B] font-sans">
              {review.biggestRegret} / {review.biggestAchievement}
            </div>
          </div>

          <div className="flex items-center gap-2 justify-center mt-4">
            <div className="w-8 h-px bg-[#D4CEBF]"></div>
            <div className="text-[10px] text-[#8B7D6B] font-mono">
              扫码开启你的平行人生
            </div>
            <div className="w-8 h-px bg-[#D4CEBF]"></div>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-20 bg-[#F4F1EA]/90 backdrop-blur border-b border-[#D4CEBF]">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center gap-3">
          <Link href="/timeline" aria-label="返回时间线" className="flex items-center justify-center min-w-[44px] min-h-[44px] -ml-2 text-[#5C554B] hover:text-[#2D2A26]">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-bold text-[#2D2A26] tracking-wide">人生定局</h1>
            <p className="text-xs text-[#8B7D6B] font-sans mt-0.5">
              终年 {timeline.endAge || 80} 岁
            </p>
          </div>
        </div>
      </header>

      <div className="max-w-md mx-auto px-6 pt-10 pb-8 flex flex-col gap-10">
        {/* 档案头 */}
        <div className="text-center flex flex-col gap-3 relative">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 border border-[#EAE6DB] rounded-full opacity-50 pointer-events-none" />
          <div className="text-[10px] tracking-[0.5em] uppercase text-[#8B7D6B] font-sans">
            Life Review
          </div>
          <h1 className="text-3xl font-bold text-[#2D2A26] tracking-widest relative z-10">
            {character.name} 的一生
          </h1>
        </div>

        {/* 核心传记 - 首字下沉 */}
        {review.biography && (
          <div className="text-[15px] text-[#2D2A26] leading-[2.2] text-justify relative animate-paper" style={{ animationDelay: "0.2s", animationFillMode: "both" }}>
            <span className="float-left text-6xl font-bold leading-[0.8] pr-3 pt-1 text-[#8B7D6B]">
              {review.biography.charAt(0)}
            </span>
            {review.biography.slice(1)}
          </div>
        )}

        {/* 分隔线 */}
        <div className="flex items-center gap-3 justify-center opacity-60">
          <div className="w-12 h-px bg-[#8B7D6B]" />
          <div className="w-1.5 h-1.5 rotate-45 border border-[#8B7D6B]" />
          <div className="w-12 h-px bg-[#8B7D6B]" />
        </div>

        {/* 结语 */}
        <div className="text-center px-2 animate-paper" style={{ animationDelay: "0.4s", animationFillMode: "both" }}>
          <p className="text-sm text-[#5C554B] leading-loose italic">
            {review.closing}
          </p>
        </div>

        {/* 档案信息表 */}
        <div className="border-t border-[#D4CEBF] animate-paper" style={{ animationDelay: "0.6s", animationFillMode: "both" }}>
          <InfoRow label="人生主线" value={review.mainLine} />
          <InfoRow label="目标偏差" value={review.goalDeviation} />
          <InfoRow label="关键人物" value={review.keyPersons.join("、")} />
          <InfoRow label="最大遗憾" value={review.biggestRegret} isHighlight />
          <InfoRow label="最大成就" value={review.biggestAchievement} isHighlight />
          <InfoRow label="爱己时刻" value={review.selfLoveMoment} />
        </div>

        {/* 人生题词 - 专属卡片 */}
        <div className="bg-[#2D2A26] rounded-sm px-6 py-10 text-center shadow-lg relative overflow-hidden mt-2 animate-ink" style={{ animationDelay: "0.8s", animationFillMode: "both" }}>
          <div className="absolute top-0 left-0 w-full h-1 bg-[#8B7D6B]" />
          <div className="text-[10px] tracking-[0.4em] uppercase text-[#8B7D6B] mb-4 font-sans">
            人生题词
          </div>
          <p className="text-lg text-[#F4F1EA] leading-loose font-light tracking-widest">
            「{review.lifeMotto}」
          </p>
        </div>
      </div>

      {/* 悬浮操作栏 */}
      <div className="fixed bottom-0 left-0 right-0 bg-[#F4F1EA]/90 backdrop-blur border-t border-[#D4CEBF] z-20 pb-safe">
        <div className="max-w-md mx-auto px-4 py-3 flex gap-2 font-sans">
          <button
            type="button"
            onClick={handleSave}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-sm bg-[#FDFCF9] border border-[#D4CEBF] text-[#2D2A26] text-xs hover:bg-white transition-colors shadow-sm"
          >
            <Bookmark className="w-3.5 h-3.5" />
            保存档案
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-sm bg-[#FDFCF9] border border-[#D4CEBF] text-[#2D2A26] text-xs hover:bg-white transition-colors shadow-sm"
          >
            <Share2 className="w-3.5 h-3.5" />
            保存海报
          </button>
          <Link
            href="/"
            className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-sm bg-[#2D2A26] text-[#F4F1EA] text-xs font-medium hover:bg-[#1A1815] transition-colors shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            重新开始
          </Link>
        </div>
      </div>

      {/* 移动端海报预览：长按保存到相册 */}
      {posterUrl && (
        <div
          className="fixed inset-0 z-[60] bg-[#2D2A26]/85 backdrop-blur-sm flex items-center justify-center px-6 py-8 font-sans"
          onClick={() => setPosterUrl(null)}
        >
          <div
            className="w-full max-w-sm flex flex-col items-center gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={posterUrl}
              alt={`${character.name} 的一生 海报`}
              className="w-full max-h-[62vh] object-contain rounded-sm shadow-2xl bg-[#F4F1EA]"
            />
            <p className="text-sm text-[#F4F1EA] tracking-wide">
              长按图片保存到相册
            </p>
            <p className="text-xs text-[#D4CEBF] -mt-2">
              若长按无反应，可直接截图保存
            </p>
            <button
              type="button"
              onClick={() => setPosterUrl(null)}
              className="px-8 py-3 min-h-[44px] rounded-sm bg-[#F4F1EA] text-[#2D2A26] text-sm font-medium"
            >
              关闭
            </button>
          </div>
        </div>
      )}

      {/* Toast 提示 */}
      {toast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 bg-[#2D2A26] text-[#F4F1EA] text-xs px-4 py-2 rounded-sm shadow-lg font-sans">
          {toast}
        </div>
      )}
    </main>
  );
}

function InfoRow({ 
  label, 
  value, 
  isHighlight = false 
}: { 
  label: string; 
  value: string; 
  isHighlight?: boolean 
}) {
  return (
    <div className="flex border-b border-[#D4CEBF] py-4 items-baseline">
      <div className="w-24 shrink-0 text-[10px] text-[#8B7D6B] font-sans tracking-widest">
        {label}
      </div>
      <div className={`flex-1 text-sm leading-relaxed ${isHighlight ? 'font-bold text-[#2D2A26]' : 'text-[#5C554B]'}`}>
        {value || "无"}
      </div>
    </div>
  );
}
