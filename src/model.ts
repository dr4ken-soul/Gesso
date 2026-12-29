const MODEL_TIMEOUT_MS = 5000;
const DEFAULT_MODEL_URL = "http://127.0.0.1:11434/api/generate";
const DEFAULT_MODEL = "qwen2.5-coder:1.5b";

export interface ExplainInput {
  fault: string;
  evidence: string[];
  nextAction: string;
}

export async function explain(
  input: ExplainInput,
  options: {
    enabled: boolean;
    timeoutMs?: number;
    modelUrl?: string;
    model?: string;
    fetchImpl?: typeof fetch;
  },
): Promise<string | undefined> {
  if (!options.enabled) return undefined;
  const url = options.modelUrl ?? process.env.GESSO_MODEL_URL ?? DEFAULT_MODEL_URL;
  const model = options.model ?? DEFAULT_MODEL;
  const timeoutMs = options.timeoutMs ?? MODEL_TIMEOUT_MS;
  const fetchFn = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const prompt = [
      `Fault: ${input.fault}`,
      `Evidence: ${input.evidence.join("; ")}`,
      `Next action: ${input.nextAction}`,
      "Explain in one short paragraph why the host failed this check and what the next action does. Do not change the verdict.",
    ].join("\n");
    const res = await fetchFn(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ model, prompt, stream: false }),
      signal: controller.signal,
    });
    if (!res.ok) return undefined;
    const json = (await res.json()) as { response?: string };
    const text = typeof json.response === "string" ? json.response.trim() : "";
    if (text === "") return undefined;
    return text.slice(0, 1200);
  } catch {
    return undefined;
  } finally {
    clearTimeout(timer);
  }
}
