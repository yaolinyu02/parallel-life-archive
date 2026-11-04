// ============================================
// 平行人生档案馆 - DeepSeek 客户端
// ============================================

const DEEPSEEK_API_URL = "https://api.deepseek.com/chat/completions";

export interface CallOptions {
  timeout?: number; // 毫秒
  maxTokens?: number;
}

export async function callDeepSeek(
  systemPrompt: string,
  userPrompt: string,
  options: CallOptions = {}
): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey || apiKey === "请替换为真实Key") {
    throw new Error("DEEPSEEK_API_KEY 未配置。请在项目根目录的 .env.local 里填入真实 Key。");
  }

  const timeout = options.timeout ?? 90000;
  const maxTokens = options.maxTokens ?? 8192;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);

  try {
    const res = await fetch(DEEPSEEK_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        response_format: { type: "json_object" },
        temperature: 1.0,
        max_tokens: maxTokens,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      const text = await res.text();
      throw new Error(`DeepSeek API 错误 ${res.status}: ${text.slice(0, 300)}`);
    }

    const data = await res.json();
    const content = data?.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("DeepSeek 返回内容为空");
    }
    return content;
  } catch (err) {
    if (err instanceof Error && err.name === "AbortError") {
      throw new Error(`DeepSeek 请求超时（${timeout / 1000} 秒）`);
    }
    throw err;
  } finally {
    clearTimeout(timeoutId);
  }
}
