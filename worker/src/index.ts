import knowledgeBase from "../knowledge-base.json";
import { SYSTEM_PROMPT } from "./system-prompt";
import { languageInstruction, languageLabel } from "./lang";
import { logQuestion, getStats, classifyQuestion } from "./analytics";
import {
  embedQuery,
  formatContext,
  topK,
  type Chunk,
  type KnowledgeBase,
} from "./rag";

interface Env {
  OPENROUTER_API_KEY: string;
  VOYAGE_API_KEY: string;
  ALLOWED_ORIGINS: string;
  // Optional: override the model and the headers OpenRouter uses for analytics.
  OPENROUTER_MODEL?: string;
  // Optional paid model, tried only if every free model is rate-limited. Set it
  // to make the chat reliable when OpenRouter's free tier is saturated.
  OPENROUTER_FALLBACK_MODEL?: string;
  SITE_URL?: string;
  SITE_TITLE?: string;
  RATE_LIMIT: KVNamespace;
  // Visitor-question analytics + the token guarding the /admin/stats endpoint.
  DB?: D1Database;
  ADMIN_TOKEN?: string;
}

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatRequest {
  messages: ChatMessage[];
}

const KB = knowledgeBase as unknown as KnowledgeBase;

const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/chat/completions";
// Curated free-model fallback chain. OpenRouter tries these in order and skips
// rate-limited ones. Deliberately excludes moderation models (e.g.
// nvidia/*content-safety) that the random "openrouter/free" router would
// otherwise pick — those reply with "safe"/"unsafe" instead of chatting.
// OpenRouter caps the models[] array at 3.
const DEFAULT_MODELS = [
  "nvidia/nemotron-3.5-lightning:free",
  "google/gemma-4-31b-it:free",
  "baidu/ernie-5.5-flash-preview:free",
];

// A second, provider-diverse batch of capable free instruct models, tried when
// the primary batch is rate-limited. Different providers (Google / NVIDIA /
// Nous) mean separate upstream rate-limit pools, so this frequently succeeds
// when the primary 429s. (OpenRouter caps models[] at 3 per request.)
const SECONDARY_MODELS = [
  "google/gemma-4-26b-a4b-it:free",
  "nvidia/nemotron-3-ultra-550b-a55b:free",
  "recursive/flint-v1.0:free",
];

// Free model IDs churn: OpenRouter retires them without notice, and a stale ID
// just fails (twice now, ending in an all-429 "busy" reply). Check the public
// catalogue (cached in KV) and drop any configured model it no longer lists.
const MODELS_ENDPOINT = "https://openrouter.ai/api/v1/models";
const CATALOGUE_KEY = "openrouter:free-models";
const CATALOGUE_TTL_SECONDS = 6 * 60 * 60;
// Never auto-pick moderation models: they reply "safe"/"unsafe" instead of chatting.
const NOT_CHAT = /guard|safety|moderat/i;

async function listedFreeModels(env: Env): Promise<string[] | null> {
  try {
    const cached = await env.RATE_LIMIT.get(CATALOGUE_KEY);
    if (cached) return JSON.parse(cached) as string[];
    const res = await fetch(MODELS_ENDPOINT);
    if (!res.ok) return null;
    const { data } = (await res.json()) as { data: { id: string }[] };
    const ids = data.map((m) => m.id).filter((id) => id.endsWith(":free"));
    await env.RATE_LIMIT.put(CATALOGUE_KEY, JSON.stringify(ids), {
      expirationTtl: CATALOGUE_TTL_SECONDS,
    });
    return ids;
  } catch {
    return null; // catalogue unreachable: use the configured lists as-is
  }
}

// The free batches to try, minus models the catalogue no longer lists. If every
// configured model is gone, fall back to whatever free chat models are listed.
export function freeBatches(batches: string[][], listed: string[] | null): string[][] {
  if (!listed) return batches;
  const live = new Set(listed);
  const kept = batches.map((b) => b.filter((m) => live.has(m))).filter((b) => b.length);
  if (kept.length) return kept;
  const anyChat = listed.filter((id) => !NOT_CHAT.test(id)).slice(0, 3);
  return anyChat.length ? [anyChat] : batches;
}

// Resolve the model list from config (comma-separated OPENROUTER_MODEL) or the
// default chain. Capped at 3 (OpenRouter's models[] limit).
function resolveModels(env: Env): string[] {
  const configured = (env.OPENROUTER_MODEL ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return (configured.length ? configured : DEFAULT_MODELS).slice(0, 3);
}

// OpenRouter request field: a single model, or a fallback array.
export function modelBody(models: string[]): Record<string, unknown> {
  return models.length > 1 ? { models } : { model: models[0] };
}

// Free OpenRouter models routinely return a short-lived 429. Retry within the
// request only when the provider's retry hint is at most this many seconds;
// longer waits fail fast (and fall back to a paid model if configured).
const MAX_TRANSIENT_RETRY_SECONDS = 5;

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

// Best-effort extraction of OpenRouter's retry-after hint (seconds) from a 429
// error body (the number is nested under error.metadata).
function parseRetryAfterSeconds(body: string): number | undefined {
  try {
    const parsed = JSON.parse(body) as {
      error?: { metadata?: Record<string, unknown> };
    };
    const meta = parsed.error?.metadata ?? {};
    const value = meta.retry_after_seconds ?? meta.retry_after_seconds_raw;
    return typeof value === "number" ? value : undefined;
  } catch {
    return undefined;
  }
}

// Carries the upstream HTTP status so the handler can distinguish an
// all-free-models-rate-limited case (retryable) from a hard failure.
class UpstreamError extends Error {
  status: number;
  retryAfterSeconds?: number;
  rateLimited: boolean;
  constructor(
    message: string,
    opts: { status: number; retryAfterSeconds?: number; rateLimited?: boolean },
  ) {
    super(message);
    this.name = "UpstreamError";
    this.status = opts.status;
    this.retryAfterSeconds = opts.retryAfterSeconds;
    this.rateLimited = opts.rateLimited ?? false;
  }
}

const RATE_LIMIT_REQUESTS = 20;
const RATE_LIMIT_WINDOW_SECONDS = 5 * 60;

const LOCAL_ORIGINS = new Set([
  "http://localhost:5173",
  "http://127.0.0.1:5173",
]);

function resolveAllowedOrigin(env: Env, origin: string | null): string | null {
  if (!origin) return null;
  if (LOCAL_ORIGINS.has(origin)) return origin;
  const allowed = env.ALLOWED_ORIGINS.split(",").map((s) => s.trim());
  return allowed.includes(origin) ? origin : null;
}

function corsHeaders(allowOrigin: string | null): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (allowOrigin) headers["Access-Control-Allow-Origin"] = allowOrigin;
  return headers;
}

function jsonResponse(
  body: unknown,
  status: number,
  cors: Record<string, string>,
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...cors },
  });
}

async function checkRateLimit(env: Env, ip: string): Promise<boolean> {
  const key = `rl:${ip}`;
  const current = await env.RATE_LIMIT.get(key);
  const count = current ? parseInt(current, 10) : 0;
  if (count >= RATE_LIMIT_REQUESTS) return false;
  await env.RATE_LIMIT.put(key, String(count + 1), {
    expirationTtl: RATE_LIMIT_WINDOW_SECONDS,
  });
  return true;
}

function validateMessages(messages: unknown): messages is ChatMessage[] {
  if (!Array.isArray(messages) || messages.length === 0) return false;
  if (messages.length > 30) return false;
  return messages.every((m) => {
    if (typeof m !== "object" || m === null) return false;
    const msg = m as Record<string, unknown>;
    if (msg.role !== "user" && msg.role !== "assistant") return false;
    if (typeof msg.content !== "string") return false;
    if (msg.content.length === 0 || msg.content.length > 4000) return false;
    return true;
  });
}

// Ask OpenRouter for a single (streaming) completion with the given models.
function callOpenRouter(
  env: Env,
  openAiMessages: unknown[],
  models: string[],
): Promise<Response> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
  };
  // Optional headers OpenRouter uses for dashboard analytics / rankings.
  if (env.SITE_URL) headers["HTTP-Referer"] = env.SITE_URL;
  if (env.SITE_TITLE) headers["X-Title"] = env.SITE_TITLE;

  return fetch(OPENROUTER_ENDPOINT, {
    method: "POST",
    headers,
    body: JSON.stringify({
      ...modelBody(models),
      max_tokens: 800,
      messages: openAiMessages,
      stream: true,
    }),
  });
}

async function toUpstreamError(upstream: Response): Promise<UpstreamError> {
  const status = upstream.status;
  const body = await upstream.text();
  return new UpstreamError(`OpenRouter upstream ${status}: ${body}`, {
    status,
    retryAfterSeconds: parseRetryAfterSeconds(body),
    rateLimited: status === 429,
  });
}

// Translate OpenRouter's OpenAI-style SSE deltas into the simple
// `data: {"type":"text","text":"..."}` events the frontend consumes.
function buildSSE(upstream: Response): Response {
  const decoder = new TextDecoder();
  const encoder = new TextEncoder();
  const reader = upstream.body!.getReader();

  const stream = new ReadableStream({
    async start(controller) {
      let buffer = "";
      const emitDone = () =>
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "done" })}\n\n`),
        );
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const trimmed = line.trim();
            // OpenRouter sends `: ...` comment lines as keepalives.
            if (!trimmed || trimmed.startsWith(":")) continue;
            if (!trimmed.startsWith("data:")) continue;
            const payload = trimmed.slice(5).trim();
            if (!payload) continue;
            if (payload === "[DONE]") {
              emitDone();
              continue;
            }
            try {
              const evt = JSON.parse(payload);
              const delta = evt.choices?.[0]?.delta?.content;
              if (typeof delta === "string" && delta.length > 0) {
                controller.enqueue(
                  encoder.encode(
                    `data: ${JSON.stringify({ type: "text", text: delta })}\n\n`,
                  ),
                );
              }
            } catch {
              // ignore non-JSON keepalives
            }
          }
        }
      } catch (err) {
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "error", message: String(err) })}\n\n`,
          ),
        );
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}

async function streamLLMResponse(
  env: Env,
  messages: ChatMessage[],
  contextBlock: string,
  langInstruction: string,
  freeModelBatches: string[][],
): Promise<Response> {
  const systemWithContext = `${SYSTEM_PROMPT}\n\n---\n\nCONTEXT (excerpts retrieved for this turn):\n\n${contextBlock}\n\n---\n\nLANGUAGE FOR THIS REPLY: ${langInstruction}`;

  // OpenRouter is OpenAI-compatible: the system prompt is the first message.
  const openAiMessages = [
    { role: "system", content: systemWithContext },
    ...messages,
  ];

  // Free models frequently rate-limit (429) all at once. Try the primary free
  // batch, then a provider-diverse secondary free batch (separate rate-limit
  // pools, so it often succeeds when the primary 429s), then an optional paid
  // model as a last resort. One short retry is allowed on the primary batch.
  const fallback = env.OPENROUTER_FALLBACK_MODEL?.trim();
  const batches: string[][] = [...freeModelBatches];
  if (fallback) batches.push([fallback]);

  let err: UpstreamError | undefined;
  for (let i = 0; i < batches.length; i++) {
    let upstream = await callOpenRouter(env, openAiMessages, batches[i]);
    if (upstream.ok && upstream.body) return buildSSE(upstream);
    err = await toUpstreamError(upstream);

    // A short-lived 429 on the first batch is worth one quick retry before
    // moving on to the next (different-provider) batch.
    if (
      i === 0 &&
      (err.status === 429 || err.status >= 500) &&
      err.retryAfterSeconds !== undefined &&
      err.retryAfterSeconds <= MAX_TRANSIENT_RETRY_SECONDS
    ) {
      await sleep(Math.max(err.retryAfterSeconds, 1) * 1000);
      upstream = await callOpenRouter(env, openAiMessages, batches[i]);
      if (upstream.ok && upstream.body) return buildSSE(upstream);
      err = await toUpstreamError(upstream);
    }
  }

  throw err ?? new UpstreamError("OpenRouter unavailable", { status: 502 });
}

export default {
  async fetch(
    request: Request,
    env: Env,
    ctx: ExecutionContext,
  ): Promise<Response> {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin");
    const allowOrigin = resolveAllowedOrigin(env, origin);
    const cors = corsHeaders(allowOrigin);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors });
    }

    // Private analytics endpoint — token-guarded, read-only.
    if (url.pathname === "/admin/stats") {
      if (request.method !== "GET") {
        return jsonResponse({ error: "method_not_allowed" }, 405, cors);
      }
      const token = (request.headers.get("Authorization") ?? "").replace(
        /^Bearer\s+/i,
        "",
      );
      if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) {
        return jsonResponse({ error: "unauthorized" }, 401, cors);
      }
      if (!env.DB) {
        return jsonResponse({ error: "analytics_unavailable" }, 503, cors);
      }
      try {
        const stats = await getStats(env.DB);
        return jsonResponse(stats, 200, cors);
      } catch (err) {
        return jsonResponse(
          { error: "stats_failed", message: String(err) },
          500,
          cors,
        );
      }
    }

    if (url.pathname !== "/chat") {
      return jsonResponse({ error: "not_found" }, 404, cors);
    }

    if (request.method !== "POST") {
      return jsonResponse({ error: "method_not_allowed" }, 405, cors);
    }

    // Require a recognised Origin. Browsers always send one on the cross-origin
    // POST to /chat, so rejecting the null case closes the "no Origin header"
    // bypass that let non-browser clients (curl/scripts) reach the billable
    // LLM + embedding calls.
    if (!allowOrigin) {
      return jsonResponse({ error: "origin_not_allowed" }, 403, cors);
    }

    const ip =
      request.headers.get("CF-Connecting-IP") ??
      request.headers.get("X-Forwarded-For") ??
      "unknown";
    const allowed = await checkRateLimit(env, ip);
    if (!allowed) {
      return jsonResponse(
        { error: "rate_limited", retryAfterSeconds: RATE_LIMIT_WINDOW_SECONDS },
        429,
        cors,
      );
    }

    let body: ChatRequest;
    try {
      body = (await request.json()) as ChatRequest;
    } catch {
      return jsonResponse({ error: "invalid_json" }, 400, cors);
    }

    if (!validateMessages(body.messages)) {
      return jsonResponse({ error: "invalid_messages" }, 400, cors);
    }

    const lastUser = [...body.messages]
      .reverse()
      .find((m) => m.role === "user");
    if (!lastUser) {
      return jsonResponse({ error: "no_user_message" }, 400, cors);
    }

    try {
      // RAG retrieval is best-effort: if the embeddings provider (Voyage) is
      // rate-limited or down, still answer — just without retrieved context —
      // rather than failing the whole chat.
      let chunks: Chunk[] = [];
      try {
        const queryEmbedding = await embedQuery(
          lastUser.content,
          KB.model,
          env.VOYAGE_API_KEY,
        );
        chunks = topK(queryEmbedding, KB, 3);
      } catch (ragErr) {
        console.error(
          "RAG retrieval failed; answering without context:",
          ragErr,
        );
      }
      const contextBlock = formatContext(chunks);

      const batches = freeBatches(
        [resolveModels(env), SECONDARY_MODELS],
        await listedFreeModels(env),
      );
      const models = batches[0];

      // Log the question for analytics without blocking the stream (privacy:
      // question text only — no IP, no identity). Classify it via the same
      // OpenRouter entry point so the admin sees question *types* at a glance.
      ctx.waitUntil(
        (async () => {
          const category = await classifyQuestion(
            lastUser.content,
            env.OPENROUTER_API_KEY,
            models,
          );
          await logQuestion(env.DB, {
            question: lastUser.content,
            lang: languageLabel(lastUser.content),
            category,
            numSources: chunks.length,
            topSource: chunks[0]?.title ?? "",
            status: "ok",
          });
        })(),
      );

      const sseResponse = await streamLLMResponse(
        env,
        body.messages,
        contextBlock,
        languageInstruction(lastUser.content),
        batches,
      );
      const headers = new Headers(sseResponse.headers);
      for (const [k, v] of Object.entries(cors)) headers.set(k, v);
      return new Response(sseResponse.body, {
        status: sseResponse.status,
        headers,
      });
    } catch (err) {
      // Every free model was rate-limited — a distinct, retryable condition the
      // frontend surfaces as a friendly "try again shortly" message.
      if (err instanceof UpstreamError && err.rateLimited) {
        return jsonResponse(
          {
            error: "rate_limited_upstream",
            retryAfterSeconds: Math.ceil(err.retryAfterSeconds ?? 30),
          },
          503,
          cors,
        );
      }
      return jsonResponse(
        { error: "upstream_failure", message: String(err) },
        502,
        cors,
      );
    }
  },
};
