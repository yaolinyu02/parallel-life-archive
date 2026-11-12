"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Plus, Trash2, X, Sparkles, Pencil } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { TOTAL_CHANCE, CHANCE_TYPES, CHANCE_INTENSITIES } from "@/lib/constants";
import { CHANCE_CARDS_BY_TYPE, ChanceCard } from "@/lib/chance-cards";
import { ChanceType, ChanceIntensity, Person, RelationType } from "@/lib/types";
import { fetchJsonWithTimeout } from "@/lib/net";

export default function EditPage() {
  const router = useRouter();
  const timeline = useAppStore((s) => s.timeline);
  const character = useAppStore((s) => s.character);
  const pendingChances = useAppStore((s) => s.pendingChances);
  const pendingPersons = useAppStore((s) => s.pendingPersons);
  const enterEditMode = useAppStore((s) => s.enterEditMode);
  const cancelEdit = useAppStore((s) => s.cancelEdit);
  const insertChance = useAppStore((s) => s.insertChance);
  const removeChance = useAppStore((s) => s.removeChance);
  const updatePendingPerson = useAppStore((s) => s.updatePendingPerson);
  const replaceTimelineAndSave = useAppStore((s) => s.replaceTimelineAndSave);

  const [showPicker, setShowPicker] = useState(false);
  const [editingPerson, setEditingPerson] = useState<Person | null>(null);
  const [regenerating, setRegenerating] = useState(false);
  const [regenError, setRegenError] = useState<string | null>(null);

  // 挂载时进入编辑模式，只执行一次（用 ref 避免卸载前重复触发）
  const initializedRef = useRef(false);
  useEffect(() => {
    if (timeline && !initializedRef.current) {
      initializedRef.current = true;
      enterEditMode();
    }
  }, [timeline, enterEditMode]);

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  if (!mounted) return <main className="min-h-dvh bg-[#F4F1EA] flex items-center justify-center"><p className="text-sm text-[#8B7D6B] tracking-widest font-serif">正在调阅档案...</p></main>;

  if (!timeline || !character) {
    return (
      <main className="min-h-dvh bg-[#F4F1EA] flex items-center justify-center px-6">
        <div className="max-w-md w-full bg-[#FDFCF9] rounded-sm border border-[#D4CEBF] p-6 text-center flex flex-col gap-4 shadow-sm font-serif">
          <h1 className="text-lg font-medium text-[#2D2A26]">暂无档案</h1>
          <Link href="/create" className="px-4 py-2 mt-2 rounded-sm bg-[#2D2A26] text-[#F4F1EA] text-sm inline-block">去创建角色</Link>
        </div>
      </main>
    );
  }

  if (!pendingChances || !pendingPersons) {
    return <main className="min-h-dvh bg-[#F4F1EA] flex items-center justify-center"><p className="text-sm text-[#8B7D6B] tracking-widest font-serif">加载中...</p></main>;
  }

  const used = pendingChances.length;
  const remaining = TOTAL_CHANCE - used;

  const handleCancel = () => {
    cancelEdit();
    router.push("/timeline");
  };

  const handleApply = async () => {
    if (!character || !timeline) return;

    const originalIds = new Set(timeline.chances.map((c) => c.id));
    const modifiedIds = new Set(pendingChances.map((c) => c.id));

    const modifiedYears: number[] = [];
    for (const c of pendingChances) {
      if (!originalIds.has(c.id)) modifiedYears.push(c.year);
    }
    for (const c of timeline.chances) {
      if (!modifiedIds.has(c.id)) modifiedYears.push(c.year);
    }

    const personsChanged = JSON.stringify(pendingPersons) !== JSON.stringify(timeline.persons);

    if (modifiedYears.length === 0 && !personsChanged) {
      cancelEdit();
      router.push("/timeline");
      return;
    }

    const earliestModifiedYear = modifiedYears.length > 0 ? Math.min(...modifiedYears) : 0;

    setRegenerating(true);
    setRegenError(null);

    try {
      const data = await fetchJsonWithTimeout<{
        timeline: Parameters<typeof replaceTimelineAndSave>[0];
        lifeReview: Parameters<typeof replaceTimelineAndSave>[1];
      }>("/api/regenerate", {
        character,
        originalTimeline: timeline,
        modifiedChances: pendingChances,
        modifiedPersons: pendingPersons,
        earliestModifiedYear,
      });

      replaceTimelineAndSave(data.timeline, data.lifeReview);
      router.push("/timeline");
    } catch (err) {
      setRegenError(
        err instanceof Error ? err.message : "重算失败，请检查网络后重试"
      );
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <main className="min-h-dvh bg-[#F4F1EA] pb-28 font-serif">
      <header className="sticky top-0 z-20 bg-[#F4F1EA]/90 backdrop-blur border-b border-[#D4CEBF]">
        <div className="max-w-md mx-auto px-4 py-3 flex items-center gap-3">
          <button type="button" onClick={handleCancel} aria-label="返回" className="flex items-center justify-center min-w-[44px] min-h-[44px] -ml-2 text-[#5C554B] hover:text-[#2D2A26]">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="flex-1">
            <h1 className="text-base font-bold text-[#2D2A26] tracking-wide">批注档案</h1>
            <p className="text-xs text-[#8B7D6B] font-sans mt-0.5">
              机缘 {used}/{TOTAL_CHANCE} · 剩余 {remaining}
            </p>
          </div>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 pt-4 flex flex-col gap-4 font-sans">
        <section className="bg-[#FDFCF9] rounded-sm border border-[#D4CEBF] shadow-sm overflow-hidden">
          <div className="px-4 py-3 border-b border-[#EAE6DB] bg-[#F9F8F4] flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#2D2A26] tracking-wide">命运机缘</h2>
            <span className="text-xs text-[#8B7D6B]">{pendingChances.length} 条</span>
          </div>
          <div className="divide-y divide-[#EAE6DB]">
            {pendingChances.length === 0 && <div className="px-4 py-6 text-center text-sm text-[#8B7D6B]">暂无机缘</div>}
            {pendingChances.slice().sort((a, b) => a.year - b.year).map((c) => (
              <div key={c.id} className="px-4 py-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-[#2D2A26] truncate">{c.year} 岁 · {c.type} · {c.name}</div>
                  <div className="text-xs text-[#8B7D6B] mt-0.5">来源：{c.source} · 强度：{c.intensity}</div>
                </div>
                <button type="button" onClick={() => removeChance(c.id)} aria-label={`删除机缘 ${c.name}`} className="flex items-center justify-center min-w-[44px] min-h-[44px] -my-2 text-[#8B7D6B] hover:text-[#A33B3B] transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>

        <button
          type="button"
          onClick={() => setShowPicker(true)}
          disabled={remaining <= 0}
          className={`flex items-center justify-center gap-2 w-full px-4 py-3 rounded-sm text-sm font-medium transition-all shadow-sm ${
            remaining > 0 ? "bg-[#FDFCF9] border border-[#D4CEBF] text-[#2D2A26] hover:bg-white" : "bg-[#EAE6DB] text-[#8B7D6B] cursor-not-allowed"
          }`}
        >
          <Plus className="w-4 h-4" />
          {remaining > 0 ? "插入新机缘" : "机缘已用尽"}
        </button>

        <section className="bg-[#FDFCF9] rounded-sm border border-[#D4CEBF] shadow-sm overflow-hidden mt-2">
          <div className="px-4 py-3 border-b border-[#EAE6DB] bg-[#F9F8F4] flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#2D2A26] tracking-wide">关键人物</h2>
            <span className="text-xs text-[#8B7D6B]">{pendingPersons.length} 人</span>
          </div>
          <div className="divide-y divide-[#EAE6DB]">
            {pendingPersons.length === 0 && <div className="px-4 py-6 text-center text-sm text-[#8B7D6B]">暂无人物</div>}
            {pendingPersons.map((p) => (
              <div key={p.id} className="px-4 py-3 flex items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-[#2D2A26] truncate">{p.name} · {p.relation}</div>
                  <div className="text-xs text-[#8B7D6B] mt-0.5 truncate">{p.personality}</div>
                </div>
                <button type="button" onClick={() => setEditingPerson(p)} aria-label={`修改人物 ${p.name}`} className="flex items-center justify-center min-w-[44px] min-h-[44px] -my-2 text-[#8B7D6B] hover:text-[#2D2A26] transition-colors">
                  <Pencil className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {regenError && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-40 bg-[#FDFCF9] border border-[#A33B3B] text-[#A33B3B] text-xs px-4 py-2 rounded-sm shadow-lg max-w-md">
          {regenError}
        </div>
      )}

      <div className="fixed bottom-0 left-0 right-0 bg-[#F4F1EA]/90 backdrop-blur border-t border-[#D4CEBF] z-20 pb-safe">
        <div className="max-w-md mx-auto px-4 py-3 flex gap-3 font-sans">
          <button type="button" onClick={handleCancel} className="flex-1 px-4 py-2.5 rounded-sm bg-[#FDFCF9] border border-[#D4CEBF] text-[#5C554B] text-sm hover:bg-white shadow-sm">取消</button>
          <button
            type="button"
            onClick={handleApply}
            disabled={regenerating}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-sm text-sm font-medium transition-all shadow-sm ${
              regenerating ? "bg-[#8B7D6B] text-[#F4F1EA] cursor-wait" : "bg-[#2D2A26] text-[#F4F1EA] hover:bg-[#1A1815]"
            }`}
          >
            <Sparkles className={`w-4 h-4 ${regenerating ? "animate-pulse" : ""}`} />
            {regenerating ? "重写命运..." : "生成新人生"}
          </button>
        </div>
      </div>

      {showPicker && <ChancePicker onClose={() => setShowPicker(false)} onConfirm={(card, year, intensity) => {
        insertChance({
          id: `ci_${Date.now()}`, chanceId: card.id, name: card.name, type: card.type,
          year, intensity, source: "玩家", consumesCount: true, statusEffect: "", relationshipEffect: ""
        });
        setShowPicker(false);
      }} />}

      {editingPerson && <PersonEditModal person={editingPerson} onClose={() => setEditingPerson(null)} onSave={(updated) => {
        updatePendingPerson(updated); setEditingPerson(null);
      }} />}
    </main>
  );
}

function ChancePicker({ onClose, onConfirm }: { onClose: () => void; onConfirm: (c: ChanceCard, y: number, i: ChanceIntensity) => void }) {
  const [type, setType] = useState<ChanceType>("事业");
  const [selectedCard, setSelectedCard] = useState<ChanceCard | null>(null);
  const [year, setYear] = useState(28);
  const [yearInput, setYearInput] = useState<string>("28");
  const [intensity, setIntensity] = useState<ChanceIntensity>("中等");
  const cards = CHANCE_CARDS_BY_TYPE[type] ?? [];

  const handleSelect = (card: ChanceCard) => {
    setSelectedCard(card); setIntensity(card.defaultIntensity);
    const [lo, hi] = card.ageRange; let nextYear = year;
    if (nextYear < lo) nextYear = lo; if (nextYear > hi) nextYear = hi;
    setYear(nextYear); setYearInput(String(nextYear));
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#2D2A26]/60 flex items-end justify-center font-sans">
      <div className="w-full max-w-md bg-[#F4F1EA] rounded-t-lg max-h-[85vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-4 py-4 border-b border-[#D4CEBF] bg-[#FDFCF9]">
          <h3 className="text-base font-bold text-[#2D2A26] font-serif tracking-wide">插入新机缘</h3>
          <button type="button" onClick={onClose} aria-label="关闭" className="flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 text-[#8B7D6B] hover:text-[#2D2A26]"><X className="w-5 h-5" /></button>
        </div>
        <div className="px-4 py-3 border-b border-[#D4CEBF] bg-[#F9F8F4]">
          <div className="flex flex-wrap gap-1.5">
            {CHANCE_TYPES.map((t) => (
              <button key={t} type="button" onClick={() => { setType(t); setSelectedCard(null); }}
                className={`px-3 py-1 rounded-sm text-xs transition-all border ${type === t ? "bg-[#2D2A26] border-[#2D2A26] text-[#F4F1EA]" : "bg-[#FDFCF9] border-[#D4CEBF] text-[#5C554B] hover:border-[#8B7D6B]"}`}
              >{t}</button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto px-4 py-3">
          <div className="flex flex-col gap-2">
            {cards.map((card) => (
              <button key={card.id} type="button" onClick={() => handleSelect(card)}
                className={`text-left px-4 py-3 rounded-sm border transition-all ${selectedCard?.id === card.id ? "border-[#2D2A26] bg-[#FDFCF9] shadow-inner" : "border-[#D4CEBF] bg-[#FDFCF9] hover:border-[#8B7D6B]"}`}
              >
                <div className="text-sm font-bold text-[#2D2A26] font-serif">{card.name}</div>
                <div className="text-xs text-[#5C554B] mt-1">{card.description}</div>
                <div className="text-[10px] text-[#8B7D6B] mt-1">年龄 {card.ageRange[0]}-{card.ageRange[1]} 岁</div>
              </button>
            ))}
          </div>
        </div>
        {selectedCard && (
          <div className="px-4 py-4 border-t border-[#D4CEBF] bg-[#F9F8F4] flex flex-col gap-4">
            <div className="flex items-center gap-4">
               <div className="flex-1">
                 <div className="text-xs text-[#8B7D6B] mb-1.5">发生年份</div>
                 <input type="text" inputMode="numeric" value={yearInput}
                   onChange={(e) => { const v = e.target.value.replace(/\D/g, "").slice(0, 2); setYearInput(v); if(v) setYear(Number(v)); }}
                   onBlur={() => { if (!yearInput) { const f = selectedCard.ageRange[0]; setYearInput(String(f)); setYear(f); } }}
                   className="w-full px-3 py-2 rounded-sm border border-[#D4CEBF] text-sm bg-transparent focus:border-[#8B7D6B] focus:outline-none"
                 />
               </div>
               <div className="flex-[2]">
                 <div className="text-xs text-[#8B7D6B] mb-1.5">影响强度</div>
                 <div className="flex gap-1.5">
                    {CHANCE_INTENSITIES.map((i) => (
                      <button key={i} type="button" onClick={() => setIntensity(i)}
                        className={`flex-1 px-2 py-1.5 rounded-sm text-xs border transition-all ${intensity === i ? "bg-[#2D2A26] border-[#2D2A26] text-[#F4F1EA]" : "bg-[#FDFCF9] border-[#D4CEBF] text-[#5C554B] hover:border-[#8B7D6B]"}`}
                      >{i}</button>
                    ))}
                 </div>
               </div>
            </div>
          </div>
        )}
        <div className="px-4 py-4 border-t border-[#D4CEBF] bg-[#FDFCF9]">
          <button type="button" onClick={() => selectedCard && onConfirm(selectedCard, year, intensity)} disabled={!selectedCard}
            className={`w-full px-4 py-3 rounded-sm text-sm font-medium transition-all shadow-sm ${selectedCard ? "bg-[#2D2A26] text-[#F4F1EA] hover:bg-[#1A1815]" : "bg-[#EAE6DB] text-[#8B7D6B] cursor-not-allowed"}`}
          >确认插入（消耗 1 次机缘）</button>
        </div>
      </div>
    </div>
  );
}

function PersonEditModal({ person, onClose, onSave }: { person: Person; onClose: () => void; onSave: (p: Person) => void }) {
  const [form, setForm] = useState<Person>(person);
  const update = <K extends keyof Person>(key: K, value: Person[K]) => setForm((prev) => ({ ...prev, [key]: value }));

  return (
    <div className="fixed inset-0 z-50 bg-[#2D2A26]/60 flex items-center justify-center px-6 font-sans">
      <div className="w-full max-w-sm bg-[#F4F1EA] rounded-sm shadow-2xl flex flex-col">
        <div className="px-5 py-4 border-b border-[#D4CEBF] bg-[#FDFCF9] flex items-center justify-between">
          <h3 className="text-base font-bold text-[#2D2A26] font-serif tracking-wide">修改人物</h3>
          <button onClick={onClose} aria-label="关闭" className="flex items-center justify-center min-w-[44px] min-h-[44px] -mr-2 text-[#8B7D6B] hover:text-[#2D2A26]"><X className="w-5 h-5" /></button>
        </div>
        <div className="p-5 flex flex-col gap-4">
          <div>
            <label className="text-xs text-[#8B7D6B] mb-1 block">姓名</label>
            <input type="text" value={form.name} onChange={(e) => update("name", e.target.value)} className="w-full px-3 py-2 rounded-sm border border-[#D4CEBF] text-sm bg-transparent focus:border-[#8B7D6B] focus:outline-none" />
          </div>
          <div>
            <label className="text-xs text-[#8B7D6B] mb-1 block">关系</label>
            <input type="text" value={form.relation} onChange={(e) => update("relation", e.target.value as RelationType)} className="w-full px-3 py-2 rounded-sm border border-[#D4CEBF] text-sm bg-transparent focus:border-[#8B7D6B] focus:outline-none" />
          </div>
          <div>
            <label className="text-xs text-[#8B7D6B] mb-1 block">性格</label>
            <input type="text" value={form.personality} onChange={(e) => update("personality", e.target.value)} className="w-full px-3 py-2 rounded-sm border border-[#D4CEBF] text-sm bg-transparent focus:border-[#8B7D6B] focus:outline-none" />
          </div>
          <div>
            <label className="text-xs text-[#8B7D6B] mb-1 block">目标 / 执念</label>
            <input type="text" value={form.goal} onChange={(e) => update("goal", e.target.value)} className="w-full px-3 py-2 rounded-sm border border-[#D4CEBF] text-sm bg-transparent focus:border-[#8B7D6B] focus:outline-none" />
          </div>
        </div>
        <div className="px-5 py-4 border-t border-[#D4CEBF] bg-[#FDFCF9] flex gap-3">
          <button onClick={onClose} className="flex-1 px-4 py-2.5 rounded-sm bg-[#F4F1EA] border border-[#D4CEBF] text-[#5C554B] text-sm hover:bg-white shadow-sm">取消</button>
          <button onClick={() => onSave(form)} className="flex-1 px-4 py-2.5 rounded-sm bg-[#2D2A26] text-[#F4F1EA] text-sm font-medium hover:bg-[#1A1815] shadow-sm">保存</button>
        </div>
      </div>
    </div>
  );
}
