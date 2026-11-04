"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Shuffle, Sparkles } from "lucide-react";
import { Character, Gender, Timeline, LifeReview, ApiResponse } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { mockData } from "@/lib/mock-data";

const initialForm: Character = {
  id: "char_local",
  name: "",
  gender: "male",
  birthYear: 1990,
  family: "",
  education: "",
  initialWealth: "",
  initialHealth: "",
  personality: "",
  values: "家庭优先",
  abilities: "",
  flaws: "",
  initiative: "",
  attachment: "安全",
  riskPreference: "稳健",
  goals: {
    career: "",
    wealth: "",
    family: "",
    emotion: "",
    self: "",
  },
};

export default function CreatePage() {
  const router = useRouter();
  const setCharacter = useAppStore((s) => s.setCharacter);
  const setTimeline = useAppStore((s) => s.setTimeline);
  const setLifeReview = useAppStore((s) => s.setLifeReview);
  const saveCurrentAsRecord = useAppStore((s) => s.saveCurrentAsRecord);

  const [form, setForm] = useState<Character>(initialForm);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingStep, setLoadingStep] = useState(0);
  const [birthYearInput, setBirthYearInput] = useState<string>(
    String(initialForm.birthYear)
  );

  // 生成分两次 AI 调用（years + stages/人物/机缘），按时间推进文案，避免干等
  useEffect(() => {
    if (!loading) {
      setLoadingStep(0);
      return;
    }
    const timer = setInterval(() => {
      setLoadingStep((prev) => (prev < 2 ? prev + 1 : 2));
    }, 12000);
    return () => clearInterval(timer);
  }, [loading]);

  const update = <K extends keyof Character>(key: K, value: Character[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const updateGoal = (key: keyof Character["goals"], value: string) => {
    setForm((prev) => ({
      ...prev,
      goals: { ...prev.goals, [key]: value },
    }));
  };

  const handleRandom = () => {
    const randomChar: Character = {
      ...mockData.character,
      id: `char_${Date.now()}`,
    };
    setForm(randomChar);
    setBirthYearInput(String(randomChar.birthYear));
  };

  const handleGenerate = async () => {
    if (!form.name.trim()) {
      alert("请先给角色起个名字");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const characterForAI: Character = {
        ...form,
        id: form.id || `char_${Date.now()}`,
      };
      setCharacter(characterForAI);

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(characterForAI),
      });

      const json: ApiResponse<{ timeline: Timeline; lifeReview: LifeReview }> =
        await res.json();

      if (!res.ok || !json.success || !json.data) {
        throw new Error(json.error || `请求失败（${res.status}）`);
      }

      setTimeline(json.data.timeline);
      if (json.data.lifeReview) {
        setLifeReview(json.data.lifeReview);
      }
      // 等 state 更新后再存档
      setTimeout(() => saveCurrentAsRecord(), 0);
      router.push("/timeline");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "未知错误";
      setError(msg);
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F4F1EA] pb-28">
      <header className="sticky top-0 z-10 bg-[#F4F1EA]/90 backdrop-blur border-b border-[#D4CEBF]">
        <div className="max-w-md mx-auto flex items-center px-4 py-3">
          <Link
            href="/"
            className="p-2 -ml-2 text-[#8B7D6B] hover:text-[#2D2A26]"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="ml-2 text-base font-medium text-[#2D2A26]">
            角色创建
          </h1>
        </div>
      </header>

      <div className="max-w-md mx-auto px-4 pt-6 flex flex-col gap-6">
        <Section title="基础信息">
          <Field label="姓名">
            <input
              type="text"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="给他起个名字"
              className="w-full px-3 py-2 rounded-lg border border-[#D4CEBF] bg-transparent text-sm focus:border-[#8B7D6B] focus:outline-none"
            />
          </Field>

          <Field label="性别">
            <ChoiceGroup
              options={[
                { label: "男", value: "male" },
                { label: "女", value: "female" },
                { label: "随机", value: "random" },
              ]}
              value={form.gender}
              onChange={(v) => update("gender", v as Gender)}
            />
          </Field>

          <Field label="出生年份">
            <input
              type="text"
              inputMode="numeric"
              value={birthYearInput}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 4);
                setBirthYearInput(v);
                if (v !== "") {
                  update("birthYear", Number(v));
                }
              }}
              onBlur={() => {
                if (birthYearInput === "") {
                  setBirthYearInput(String(initialForm.birthYear));
                  update("birthYear", initialForm.birthYear);
                }
              }}
              className="w-full px-3 py-2 rounded-lg border border-[#D4CEBF] bg-transparent text-sm focus:border-[#8B7D6B] focus:outline-none"
            />
          </Field>

          <Field label="家庭背景">
            <input
              type="text"
              value={form.family}
              onChange={(e) => update("family", e.target.value)}
              placeholder="例如：小城市普通职工家庭"
              className="w-full px-3 py-2 rounded-lg border border-[#D4CEBF] bg-transparent text-sm focus:border-[#8B7D6B] focus:outline-none"
            />
          </Field>

          <Field label="学历">
            <input
              type="text"
              value={form.education}
              onChange={(e) => update("education", e.target.value)}
              placeholder="例如：本科中文系"
              className="w-full px-3 py-2 rounded-lg border border-[#D4CEBF] bg-transparent text-sm focus:border-[#8B7D6B] focus:outline-none"
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="初始财富">
              <input
                type="text"
                value={form.initialWealth}
                onChange={(e) => update("initialWealth", e.target.value)}
                placeholder="普通"
                className="w-full px-3 py-2 rounded-lg border border-[#D4CEBF] bg-transparent text-sm focus:border-[#8B7D6B] focus:outline-none"
              />
            </Field>
            <Field label="初始健康">
              <input
                type="text"
                value={form.initialHealth}
                onChange={(e) => update("initialHealth", e.target.value)}
                placeholder="一般"
                className="w-full px-3 py-2 rounded-lg border border-[#D4CEBF] bg-transparent text-sm focus:border-[#8B7D6B] focus:outline-none"
              />
            </Field>
          </div>
        </Section>

        <Section title="角色内核">
          <Field label="性格">
            <input
              type="text"
              value={form.personality}
              onChange={(e) => update("personality", e.target.value)}
              placeholder="例如：内向、谨慎、敏感、念旧"
              className="w-full px-3 py-2 rounded-lg border border-[#D4CEBF] bg-transparent text-sm focus:border-[#8B7D6B] focus:outline-none"
            />
          </Field>

          <Field label="价值观">
            <ChoiceGroup
              options={[
                { label: "家庭优先", value: "家庭优先" },
                { label: "事业优先", value: "事业优先" },
                { label: "自由优先", value: "自由优先" },
                { label: "金钱优先", value: "金钱优先" },
              ]}
              value={form.values}
              onChange={(v) => update("values", v)}
            />
          </Field>

          <Field label="能力">
            <input
              type="text"
              value={form.abilities}
              onChange={(e) => update("abilities", e.target.value)}
              placeholder="例如：写作强，社交弱"
              className="w-full px-3 py-2 rounded-lg border border-[#D4CEBF] bg-transparent text-sm focus:border-[#8B7D6B] focus:outline-none"
            />
          </Field>

          <Field label="缺陷">
            <input
              type="text"
              value={form.flaws}
              onChange={(e) => update("flaws", e.target.value)}
              placeholder="例如：拖延、回避冲突"
              className="w-full px-3 py-2 rounded-lg border border-[#D4CEBF] bg-transparent text-sm focus:border-[#8B7D6B] focus:outline-none"
            />
          </Field>

          <Field label="主观能动性">
            <input
              type="text"
              value={form.initiative}
              onChange={(e) => update("initiative", e.target.value)}
              placeholder="遇挫是躺平还是反弹"
              className="w-full px-3 py-2 rounded-lg border border-[#D4CEBF] bg-transparent text-sm focus:border-[#8B7D6B] focus:outline-none"
            />
          </Field>

          <Field label="依恋类型">
            <ChoiceGroup
              options={[
                { label: "安全", value: "安全" },
                { label: "焦虑", value: "焦虑" },
                { label: "回避", value: "回避" },
              ]}
              value={form.attachment}
              onChange={(v) => update("attachment", v)}
            />
          </Field>

          <Field label="风险偏好">
            <ChoiceGroup
              options={[
                { label: "保守", value: "保守" },
                { label: "稳健", value: "稳健" },
                { label: "激进", value: "激进" },
              ]}
              value={form.riskPreference}
              onChange={(v) => update("riskPreference", v)}
            />
          </Field>
        </Section>

        <Section title="目标设定">
          <Field label="职业目标">
            <input
              type="text"
              value={form.goals.career}
              onChange={(e) => updateGoal("career", e.target.value)}
              placeholder="例如：成为作家"
              className="w-full px-3 py-2 rounded-lg border border-[#D4CEBF] bg-transparent text-sm focus:border-[#8B7D6B] focus:outline-none"
            />
          </Field>
          <Field label="财富目标">
            <input
              type="text"
              value={form.goals.wealth}
              onChange={(e) => updateGoal("wealth", e.target.value)}
              placeholder="例如：温饱以上"
              className="w-full px-3 py-2 rounded-lg border border-[#D4CEBF] bg-transparent text-sm focus:border-[#8B7D6B] focus:outline-none"
            />
          </Field>
          <Field label="家庭目标">
            <input
              type="text"
              value={form.goals.family}
              onChange={(e) => updateGoal("family", e.target.value)}
              placeholder="例如：35 岁前结婚"
              className="w-full px-3 py-2 rounded-lg border border-[#D4CEBF] bg-transparent text-sm focus:border-[#8B7D6B] focus:outline-none"
            />
          </Field>
          <Field label="情感目标">
            <input
              type="text"
              value={form.goals.emotion}
              onChange={(e) => updateGoal("emotion", e.target.value)}
              placeholder="例如：找到理解自己的人"
              className="w-full px-3 py-2 rounded-lg border border-[#D4CEBF] bg-transparent text-sm focus:border-[#8B7D6B] focus:outline-none"
            />
          </Field>
          <Field label="自我实现">
            <input
              type="text"
              value={form.goals.self}
              onChange={(e) => updateGoal("self", e.target.value)}
              placeholder="例如：写出一本不后悔的书"
              className="w-full px-3 py-2 rounded-lg border border-[#D4CEBF] bg-transparent text-sm focus:border-[#8B7D6B] focus:outline-none"
            />
          </Field>
        </Section>

        <button
          type="button"
          onClick={handleRandom}
          className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-2xl bg-transparent border border-[#D4CEBF] text-[#2D2A26] hover:bg-[#EAE6DB] transition-all"
        >
          <Shuffle className="w-4 h-4" />
          <span className="text-sm font-medium">随机生成角色</span>
        </button>
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-[#F4F1EA]/90 backdrop-blur border-t border-[#D4CEBF]">
        <div className="max-w-md mx-auto px-4 py-3 flex flex-col gap-2">
          {error && (
            <div className="text-xs text-rose-600 bg-rose-50 border border-rose-100 rounded-lg px-3 py-2">
              {error}
            </div>
          )}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={loading}
            className={`flex items-center justify-center gap-2 w-full px-4 py-3 rounded-2xl text-white transition-all shadow-sm ${
              loading
                ? "bg-slate-400 cursor-wait"
                : "bg-[#2D2A26] hover:bg-[#181512]"
            }`}
          >
            <Sparkles className={`w-4 h-4 ${loading ? "animate-pulse" : ""}`} />
            <span className="text-sm font-medium">
              {loading ? "正在推演人生…" : "生成初始人生"}
            </span>
          </button>
        </div>
      </div>

      {/* 全屏生成特效 */}
      {loading && (
        <div className="fixed inset-0 z-50 bg-[#F4F1EA]/95 backdrop-blur-sm flex flex-col items-center justify-center">
          <div className="flex flex-col items-center gap-6 animate-paper">
            {/* 旋转的档案印章 */}
            <div className="w-20 h-20 rounded-full border-2 border-[#8B7D6B] flex items-center justify-center relative">
              <div className="absolute inset-0 rounded-full border-t-2 border-[#2D2A26] animate-spin" />
              <span className="text-[#8B7D6B] text-sm font-bold tracking-widest font-serif">绝密</span>
            </div>
            {/* 打字机文字 */}
            <div className="text-[#2D2A26] font-serif text-lg tracking-widest animate-typewriter h-8">
              {loadingStep === 0 && "正在推演命运轨迹..."}
              {loadingStep === 1 && "正在撰写阶段档案..."}
              {loadingStep === 2 && "正在修订人生终局..."}
            </div>
            <div className="text-[#8B7D6B] text-xs font-sans mt-2">
              这可能需要 20-60 秒，请不要关闭页面
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="bg-[#FDFCF9] rounded-2xl border border-[#D4CEBF] p-4 flex flex-col gap-4">
      <h2 className="text-sm font-semibold text-[#2D2A26]">{title}</h2>
      {children}
    </section>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-xs text-[#8B7D6B]">{label}</label>
      {children}
    </div>
  );
}

function ChoiceGroup({
  options,
  value,
  onChange,
}: {
  options: { label: string; value: string }[];
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`px-3 py-1.5 rounded-lg text-xs transition-all ${
            value === opt.value
              ? "bg-[#2D2A26] text-white"
              : "bg-[#EAE6DB] text-[#5C554B] hover:bg-[#E3DED1]"
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
