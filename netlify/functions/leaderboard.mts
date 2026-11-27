import type { Config } from "@netlify/functions";
import { getDatabase } from "@netlify/database";
import { getStore } from "@netlify/blobs";

const SQLI_XSS_PATTERN =
  /('|"|--|\/\*|\*\/|;\s*(drop|delete|insert|update|alter|create|exec|union|select)\b|\b(union\s+select|or\s+1\s*=\s*1|and\s+1\s*=\s*1|xp_cmdshell)\b|<script|<\/?[a-z][\s\S]*?>|[<>])/i;

const VALID_CATEGORIES = new Set(["quick-debates", "story-sparks", "thought-dump"]);
const VALID_COLORS = new Set(["amber", "emerald", "sky", "violet", "rose"]);

interface LeaderboardRecord {
  id: string;
  userId: string;
  username: string;
  avatarColor: string;
  trueThoughtWpm: number;
  rawWpm: number;
  netWpm: number;
  coherenceScore: number;
  promptRelevance: number;
  thoughtArchetype: string;
  vocabularyRating: string;
  category: string;
  promptText: string;
  timerOption: number;
  validWords: number;
  totalWords: number;
  gibberishWords: number;
  elapsedSeconds: number;
  textSnippet: string;
  createdAt: number;
  isCloud: boolean;
  isSeed?: boolean;
}

function sanitizeText(val: unknown, maxLen: number): string {
  if (typeof val !== "string") return "";
  return val
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, maxLen);
}

function clampInt(val: unknown, min: number, max: number, fallback = 0): number {
  const n = Math.round(Number(val));
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function clampFloat(val: unknown, min: number, max: number, fallback = 1): number {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Number(n.toFixed(1))));
}

const MAX_BODY_BYTES = 8192;

const SECURITY_HEADERS: Record<string, string> = {
  "cache-control": "no-store",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
  "referrer-policy": "strict-origin-when-cross-origin",
};

function jsonResponse(data: unknown, status = 200): Response {
  return Response.json(data, { status, headers: SECURITY_HEADERS });
}

function isSameOriginPost(req: Request): boolean {
  let expectedOrigin: string;
  try {
    expectedOrigin = new URL(req.url).origin;
  } catch {
    return false;
  }
  const origin = req.headers.get("origin");
  if (origin) {
    return origin === expectedOrigin;
  }
  const referer = req.headers.get("referer");
  if (referer) {
    try {
      return new URL(referer).origin === expectedOrigin;
    } catch {
      return false;
    }
  }
  return false;
}

function validateAndNormalizePayload(body: Record<string, unknown>): LeaderboardRecord {
  const rawUsername = typeof body.username === "string" ? body.username.trim() : "";
  if (SQLI_XSS_PATTERN.test(rawUsername)) {
    throw new Error("Username contains disallowed characters.");
  }
  if (rawUsername.length < 2 || rawUsername.length > 20 || !/^[a-zA-Z0-9_.-]+$/.test(rawUsername)) {
    throw new Error("Username must be 2–20 chars using letters, numbers, underscores, dots, or hyphens.");
  }

  const rawUserId = typeof body.userId === "string" ? body.userId.trim() : "";
  const safeUserId =
    rawUserId && /^[a-zA-Z0-9_.-]{3,64}$/.test(rawUserId) && !SQLI_XSS_PATTERN.test(rawUserId)
      ? rawUserId
      : `quick_${rawUsername.toLowerCase()}`;

  const rawId = typeof body.id === "string" ? body.id.trim() : "";
  const id =
    rawId && /^[a-zA-Z0-9_.-]{6,64}$/.test(rawId)
      ? rawId
      : `rec_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

  const avatarColor = VALID_COLORS.has(String(body.avatarColor))
    ? String(body.avatarColor)
    : "amber";

  const category = VALID_CATEGORIES.has(String(body.category))
    ? String(body.category)
    : "quick-debates";

  const timerRaw = Number(body.timerOption);
  const timerOption = [0, 30, 60].includes(timerRaw) ? timerRaw : 30;

  const validWords = clampInt(body.validWords, 0, 5000, 0);
  const totalWords = clampInt(body.totalWords, 0, 5000, 0);
  const gibberishWords = clampInt(body.gibberishWords, 0, 5000, 0);
  const elapsedSeconds = clampFloat(body.elapsedSeconds, 0.5, 36000, 30);
  const textSnippet = sanitizeText(body.textSnippet, 160);

  if (totalWords < 2 || validWords < 2 || validWords > totalWords) {
    throw new Error("Run must contain at least 2 valid words.");
  }
  if (elapsedSeconds < 2) {
    throw new Error("Run duration is too short to submit.");
  }
  if (textSnippet.length < 4) {
    throw new Error("Text snippet is required.");
  }

  const coherenceScore = clampInt(body.coherenceScore, 0, 100, 0);
  const promptRelevance = clampInt(body.promptRelevance, 0, 100, 0);

  // Cross-validate WPM math server-side to block forged score submissions
  const wordsPerMinCeiling = Math.min(
    240,
    Math.max(45, Math.ceil((totalWords / (elapsedSeconds / 60)) * 2.5))
  );
  const rawWpm = clampInt(body.rawWpm, 0, 400, 0);
  if (rawWpm > wordsPerMinCeiling) {
    throw new Error("Submitted WPM exceeds plausible speed for the word count and duration.");
  }

  const maxAllowedNetWpm = Math.round(rawWpm * (validWords / totalWords)) + 2;
  const netWpm = clampInt(body.netWpm, 0, 350, 0);
  if (netWpm > maxAllowedNetWpm) {
    throw new Error("Net WPM is inconsistent with Raw WPM and valid word ratio.");
  }

  const maxAllowedTrueWpm = Math.round(netWpm * (coherenceScore / 100)) + 2;
  const trueThoughtWpm = clampInt(body.trueThoughtWpm, 0, 300, 0);
  if (trueThoughtWpm > maxAllowedTrueWpm) {
    throw new Error("True Thought WPM is inconsistent with Net WPM and coherence score.");
  }

  return {
    id,
    userId: safeUserId,
    username: rawUsername,
    avatarColor,
    trueThoughtWpm,
    rawWpm,
    netWpm,
    coherenceScore,
    promptRelevance,
    thoughtArchetype: sanitizeText(body.thoughtArchetype, 60) || "Rapid Thinker",
    vocabularyRating: sanitizeText(body.vocabularyRating, 30) || "Articulate",
    category,
    promptText: sanitizeText(body.promptText, 240) || "Custom Prompt",
    timerOption,
    validWords,
    totalWords,
    gibberishWords,
    elapsedSeconds,
    textSnippet,
    createdAt: Date.now(),
    isCloud: true,
    isSeed: false,
  };
}

function mapDbRow(row: Record<string, unknown>): LeaderboardRecord {
  return {
    id: String(row.id),
    userId: String(row.user_id),
    username: String(row.username),
    avatarColor: String(row.avatar_color || "amber"),
    trueThoughtWpm: Number(row.true_thought_wpm || 0),
    rawWpm: Number(row.raw_wpm || 0),
    netWpm: Number(row.net_wpm || 0),
    coherenceScore: Number(row.coherence_score || 0),
    promptRelevance: Number(row.prompt_relevance || 0),
    thoughtArchetype: String(row.thought_archetype || "Rapid Thinker"),
    vocabularyRating: String(row.vocabulary_rating || "Articulate"),
    category: String(row.category || "quick-debates"),
    promptText: String(row.prompt_text || ""),
    timerOption: Number(row.timer_option ?? 30),
    validWords: Number(row.valid_words || 0),
    totalWords: Number(row.total_words || 0),
    gibberishWords: Number(row.gibberish_words || 0),
    elapsedSeconds: Number(row.elapsed_seconds || 30),
    textSnippet: String(row.text_snippet || ""),
    createdAt: Number(row.created_at || Date.now()),
    isCloud: true,
    isSeed: false,
  };
}

function sortRecords(list: LeaderboardRecord[]): LeaderboardRecord[] {
  return [...list].sort((a, b) => {
    if (b.trueThoughtWpm !== a.trueThoughtWpm) return b.trueThoughtWpm - a.trueThoughtWpm;
    if (b.coherenceScore !== a.coherenceScore) return b.coherenceScore - a.coherenceScore;
    if (b.netWpm !== a.netWpm) return b.netWpm - a.netWpm;
    return b.createdAt - a.createdAt;
  });
}

async function ensureDbTable(db: ReturnType<typeof getDatabase>) {
  await db.sql`
    CREATE TABLE IF NOT EXISTS leaderboard_scores (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      username TEXT NOT NULL,
      avatar_color TEXT NOT NULL DEFAULT 'amber',
      true_thought_wpm INTEGER NOT NULL,
      raw_wpm INTEGER NOT NULL,
      net_wpm INTEGER NOT NULL,
      coherence_score INTEGER NOT NULL,
      prompt_relevance INTEGER NOT NULL,
      thought_archetype TEXT NOT NULL,
      vocabulary_rating TEXT NOT NULL,
      category TEXT NOT NULL,
      prompt_text TEXT NOT NULL,
      timer_option INTEGER NOT NULL DEFAULT 30,
      valid_words INTEGER NOT NULL DEFAULT 0,
      total_words INTEGER NOT NULL DEFAULT 0,
      gibberish_words INTEGER NOT NULL DEFAULT 0,
      elapsed_seconds REAL NOT NULL DEFAULT 30,
      text_snippet TEXT NOT NULL DEFAULT '',
      created_at BIGINT NOT NULL
    )
  `;
}

async function readFromDatabase(): Promise<LeaderboardRecord[]> {
  const db = getDatabase();
  await ensureDbTable(db);
  const rows = await db.sql<Record<string, unknown>>`
    SELECT * FROM leaderboard_scores
    ORDER BY true_thought_wpm DESC, coherence_score DESC, net_wpm DESC, created_at DESC
    LIMIT 150
  `;
  return rows.map(mapDbRow);
}

async function writeToDatabase(rec: LeaderboardRecord): Promise<void> {
  const db = getDatabase();
  await ensureDbTable(db);
  await db.sql`
    INSERT INTO leaderboard_scores (
      id, user_id, username, avatar_color, true_thought_wpm, raw_wpm, net_wpm,
      coherence_score, prompt_relevance, thought_archetype, vocabulary_rating,
      category, prompt_text, timer_option, valid_words, total_words,
      gibberish_words, elapsed_seconds, text_snippet, created_at
    ) VALUES (
      ${rec.id}, ${rec.userId}, ${rec.username}, ${rec.avatarColor},
      ${rec.trueThoughtWpm}, ${rec.rawWpm}, ${rec.netWpm},
      ${rec.coherenceScore}, ${rec.promptRelevance}, ${rec.thoughtArchetype},
      ${rec.vocabularyRating}, ${rec.category}, ${rec.promptText},
      ${rec.timerOption}, ${rec.validWords}, ${rec.totalWords},
      ${rec.gibberishWords}, ${rec.elapsedSeconds}, ${rec.textSnippet}, ${rec.createdAt}
    )
    ON CONFLICT (id) DO NOTHING
  `;
}

async function readFromBlobs(): Promise<LeaderboardRecord[]> {
  const store = getStore({ name: "mindtype-leaderboard", consistency: "strong" });
  const { blobs } = await store.list({ prefix: "scores/" });
  const latestKeys = blobs.slice(-150).map((b) => b.key);
  const entries = await Promise.all(
    latestKeys.map(async (key) => {
      try {
        const val = await store.get(key, { type: "json" });
        return val ? ({ ...val, isCloud: true, isSeed: false } as LeaderboardRecord) : null;
      } catch {
        return null;
      }
    })
  );
  return sortRecords(entries.filter((e): e is LeaderboardRecord => Boolean(e)));
}

async function writeToBlobs(rec: LeaderboardRecord): Promise<void> {
  const store = getStore({ name: "mindtype-leaderboard", consistency: "strong" });
  const key = `scores/${String(rec.createdAt).padStart(15, "0")}_${rec.id}`;
  await store.setJSON(key, rec);
}

export default async (req: Request) => {
  if (req.method === "GET") {
    try {
      const records = await readFromDatabase();
      return jsonResponse({ ok: true, storageEngine: "netlify-database", records }, 200);
    } catch {
      try {
        const records = await readFromBlobs();
        return jsonResponse({ ok: true, storageEngine: "netlify-blobs", records }, 200);
      } catch {
        return jsonResponse({ ok: false, error: "Leaderboard temporarily unavailable." }, 500);
      }
    }
  }

  if (req.method === "POST") {
    if (!isSameOriginPost(req)) {
      return jsonResponse({ ok: false, error: "Cross-origin submissions are not allowed." }, 403);
    }

    const contentLength = Number(req.headers.get("content-length") || 0);
    if (contentLength > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, error: "Payload too large." }, 413);
    }

    let rawBody: string;
    try {
      rawBody = await req.text();
    } catch {
      return jsonResponse({ ok: false, error: "Could not read request body." }, 400);
    }

    if (rawBody.length > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, error: "Payload too large." }, 413);
    }

    let payload: Record<string, unknown>;
    try {
      payload = JSON.parse(rawBody) as Record<string, unknown>;
    } catch {
      return jsonResponse({ ok: false, error: "Invalid JSON body." }, 400);
    }

    let record: LeaderboardRecord;
    try {
      record = validateAndNormalizePayload(payload);
    } catch (err) {
      return jsonResponse(
        { ok: false, error: err instanceof Error ? err.message : "Invalid score payload." },
        400
      );
    }

    try {
      await writeToDatabase(record);
      return jsonResponse({ ok: true, storageEngine: "netlify-database", record }, 201);
    } catch {
      try {
        await writeToBlobs(record);
        return jsonResponse({ ok: true, storageEngine: "netlify-blobs", record }, 201);
      } catch {
        return jsonResponse({ ok: false, error: "Could not persist score." }, 500);
      }
    }
  }

  return jsonResponse({ ok: false, error: "Method not allowed" }, 405);
};

export const config: Config = {
  path: "/api/leaderboard",
  method: ["GET", "POST"],
  rateLimit: {
    action: "rate_limit",
    aggregateBy: ["ip", "domain"],
    windowSize: 60,
    windowLimit: 30,
  },
};
