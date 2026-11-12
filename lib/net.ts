/**
 * 统一的 AI 请求封装。
 *
 * 移动端弱网下，原生 fetch 往往表现为：
 * - 长时间无响应 → 页面 loading 一直转
 * - 连接中途断开 → 抛 `TypeError: Failed to fetch`
 * - Vercel 60s 超时 → 返回 504 HTML，`res.json()` 解析失败
 *
 * 这里统一加超时（服务端 maxDuration=60s，客户端留 15s 缓冲），
 * 并把上述情况翻译成用户能看懂的中文提示。
 */

const DEFAULT_TIMEOUT_MS = 75_000;

export class RequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RequestError";
  }
}

export async function fetchJsonWithTimeout<T>(
  url: string,
  body: unknown,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    if (name === "AbortError") {
      throw new RequestError("网络连接超时，请检查网络后重试");
    }
    throw new RequestError("网络连接中断，请检查网络后重试");
  } finally {
    clearTimeout(timer);
  }

  let json: { success?: boolean; data?: T; error?: string } | null = null;
  try {
    json = (await res.json()) as { success?: boolean; data?: T; error?: string };
  } catch {
    throw new RequestError(
      res.status === 504
        ? "服务器响应超时，请稍后重试"
        : `服务器响应异常（${res.status}），请稍后重试`
    );
  }

  if (!res.ok || !json?.success || !json?.data) {
    throw new RequestError(json?.error || `请求失败（${res.status}）`);
  }

  return json.data;
}
