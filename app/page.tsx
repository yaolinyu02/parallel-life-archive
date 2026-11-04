import Link from "next/link";
import { Sparkles, Play, GitBranch, Settings as SettingsIcon, BookOpen } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center px-6 py-12">
      <div className="w-full max-w-md flex flex-col items-center gap-10">
        
        {/* 档案印章与标题区 */}
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 rounded-full border-2 border-[#9A8873] flex items-center justify-center rotate-[-10deg] opacity-80 mb-2">
            <span className="text-[#9A8873] font-bold text-xs tracking-widest">绝密</span>
          </div>
          <div className="flex items-center gap-2 text-[#8B7D6B]">
            <Sparkles className="w-4 h-4" />
            <span className="text-[10px] tracking-[0.4em] uppercase font-mono">
              Parallel Life Archive
            </span>
          </div>
          <h1 className="text-4xl font-bold text-[#2D2A26] tracking-widest">
            平行人生档案馆
          </h1>
          <p className="text-sm text-[#5C554B] leading-loose max-w-xs border-t border-[#D4CEBF] pt-4 mt-2">
            设定一个角色，推演他的一生。
            <br />
            你只有 21 次机缘，代表爱己。
          </p>
        </div>

        {/* 菜单区 - 档案抽屉样式 */}
        <div className="w-full flex flex-col gap-3 font-sans">
          <Link
            href="/create"
            className="group flex items-center justify-between w-full px-5 py-4 rounded-sm bg-[#2D2A26] text-[#F4F1EA] hover:bg-[#1A1815] transition-all shadow-md"
          >
            <div className="flex items-center gap-3">
              <Play className="w-5 h-5" />
              <span className="font-medium tracking-wide">开始新人生</span>
            </div>
            <span className="text-[#8B7D6B] group-hover:text-[#F4F1EA] transition-colors">→</span>
          </Link>

          <Link
            href="/records"
            className="flex items-center justify-between w-full px-5 py-4 rounded-sm bg-white/60 border border-[#D4CEBF] text-[#2D2A26] hover:bg-white transition-all shadow-sm"
          >
            <div className="flex items-center gap-3">
              <BookOpen className="w-5 h-5 text-[#8B7D6B]" />
              <span className="font-medium tracking-wide">我的档案</span>
            </div>
            <span className="text-[#8B7D6B]">→</span>
          </Link>

          <Link
            href="/branch"
            className="flex items-center justify-between w-full px-5 py-4 rounded-sm bg-white/60 border border-[#D4CEBF] text-[#2D2A26] hover:bg-white transition-all shadow-sm"
          >
            <div className="flex items-center gap-3">
              <GitBranch className="w-5 h-5 text-[#8B7D6B]" />
              <span className="font-medium tracking-wide">分支对比</span>
            </div>
            <span className="text-[#8B7D6B]">→</span>
          </Link>

          <Link
            href="/settings"
            className="flex items-center justify-between w-full px-5 py-4 rounded-sm bg-white/60 border border-[#D4CEBF] text-[#2D2A26] hover:bg-white transition-all shadow-sm"
          >
            <div className="flex items-center gap-3">
              <SettingsIcon className="w-5 h-5 text-[#8B7D6B]" />
              <span className="font-medium tracking-wide">设置</span>
            </div>
            <span className="text-[#8B7D6B]">→</span>
          </Link>
        </div>

        <p className="text-[10px] text-[#8B7D6B] tracking-widest font-mono mt-4">
          AI 生成 · 仅供娱乐
        </p>
      </div>
    </main>
  );
}
