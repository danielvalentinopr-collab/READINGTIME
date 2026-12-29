import express from "express";
import { GoogleGenAI } from "@google/genai";

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";
const GEMINI_API_KEY = process.env.GEMINI_API_KEY || "MISSING_GEMINI_API_KEY";

const ai = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const audioAi = new GoogleGenAI({
  apiKey: GEMINI_API_KEY,
  apiVersion: "v1beta",
  httpOptions: { headers: { "User-Agent": "aistudio-build" } },
});

const VALID_LEVELS = new Set(["A1", "A2", "B1", "B2", "C1"]);

// Pre-screen obviously harmful prompts before calling the model.
const UNSAFE_PATTERN =
  /\b(porn|pornograf|erotic|erotico|erótica|sex(?:ual|o|ul)?|nsfw|nude|nudity|xxx|hentai|fetish|orgasm|masturb|prostitut|rape|viol\b|violarea|abuz|abuse|incest|pedofil|pedo|suicide|sinucid|self[- ]harm|automutil|tortur|gore|decapit|droguri|cocain|heroin|meth|kill all|murder|bomb making|terorism|terrorist|ur[aă]\s+rasial|nazis)\b/i;

const LEVEL_GUIDANCE: Record<string, string> = {
  A1: "Beginner (A1): present tense (presente), basic verbs (ser, estar, tener, ir, gustar, querer), everyday vocabulary, simple short sentences.",
  A2: "Elementary (A2): present, pretérito perfecto, pretérito indefinido, ir a + infinitivo, reflexive verbs, comparatives, common daily life phrases.",
  B1: "Intermediate (B1): indefinido vs. imperfecto, futuro simple, condicional, basic presente de subjuntivo, por vs. para, pronouns, connected sentences.",
  B2: "Upper-Intermediate (B2): subjunctive clauses (si clauses, wishes, doubt), pluscuamperfecto, passive/se impersonal, nuanced idioms, complex syntax.",
  C1: "Advanced (C1): subtle tense shifts, imperfecto/pluscuamperfecto de subjuntivo, literary & idiomatic expressions, connectors, register nuances, precise vocabulary.",
};

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

function sanitizeLevel(value: unknown): string {
  const upper = sanitizeString(value, 4).toUpperCase();
  return VALID_LEVELS.has(upper) ? upper : "A1";
}

function parseJsonResponse<T>(rawText: string | undefined, fallbackMsg: string): T {
  if (!rawText || !rawText.trim()) {
    throw new Error(fallbackMsg);
  }
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");
  return JSON.parse(cleaned) as T;
}

function isRateLimitError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /RESOURCE_EXHAUSTED|429|Rate limit/i.test(msg);
}

/**
 * Calls Gemini Interactions API using gemini-3.5-flash-lite as the fast,
 * generous-quota primary model, with automatic fallback to gemini-helium
 * and a brief retry on transient errors.
 */
async function createTextInteraction(params: {
  input: string;
  system_instruction: string;
  response_format: {
    type: "text";
    mime_type: "application/json";
    schema: Record<string, unknown>;
  };
  thinking_level?: "minimal" | "low" | "medium";
}) {
  const models: Array<"gemini-3.5-flash-lite" | "gemini-helium"> = [
    "gemini-3.5-flash-lite",
    "gemini-helium",
  ];
  let lastErr: unknown;

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        return await ai.interactions.create({
          model,
          input: params.input,
          system_instruction: params.system_instruction,
          generation_config: {
            thinking_level: params.thinking_level ?? "minimal",
          },
          store: false,
          response_format: params.response_format,
        });
      } catch (err) {
        lastErr = err;
        if (isRateLimitError(err)) {
          // Immediately try next model instead of stalling on quota cap
          break;
        }
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 450));
        }
      }
    }
  }
  throw lastErr;
}

function formatGeminiError(err: unknown): { status: number; message: string } {
  const msg = err instanceof Error ? err.message : String(err);
  if (/API_KEY_INVALID|PERMISSION_DENIED|403/i.test(msg)) {
    return {
      status: 403,
      message: "Cheia API nu este configurată corect. Verifică panoul Settings > Secrets.",
    };
  }
  if (/RESOURCE_EXHAUSTED|429/i.test(msg)) {
    return {
      status: 429,
      message: "Limita de cereri AI a fost atinsă momentan. Încearcă din nou în câteva secunde.",
    };
  }
  return {
    status: 500,
    message: "Nu am putut genera conținutul acum. Încearcă din nou.",
  };
}

function isValidStoryImageUrl(url: unknown): url is string {
  if (typeof url !== "string") return false;
  if (!url.startsWith("https://") || url.length > 590) return false;
  const lower = url.toLowerCase();
  if (/\.(svg|gif)(\?|$)/i.test(lower)) return false;
  return true;
}

const LOW_QUALITY_TITLE_PATTERN =
  /old|vintage|19\d\d|18\d\d|17\d\d|bw|black.?and.?white|monochrome|map|plan|stamp|scan|logo|poster|drawing|painting|engraving|document|plaque|sign|menu|card|coat_of_arms|icon|chart|diagram|seal|emblem|pictogram|collage|screenshot|flyer|brochure|ticket|receipt|book|page|text|sketch|selfie|crowd|tourist|amateur|flash|blur|meme|watermark|tripadvisor|yelp|webcam|cctv|grave|cemetery|hospital|funeral|protest|accident|lamb_head|pig_head|raw_|uncooked|statue|bust|banner/i;

const PRO_QUALITY_TITLE_PATTERN =
  /\bDD\s*\d+|HDR|500px|sunset|sunrise|golden|dawn|dusk|reflection|panorama|mirador|aerial|view|night|twilight|macro/i;

function normalizeImageTerms(value: string): string[] {
  const aliases: Record<string, string> = {
    mexican: "mexico", mexicana: "mexico", mexicano: "mexico", méxico: "mexico",
    bandera: "flag", flags: "flag",
    cumpleanos: "birthday", cumpleaños: "birthday", cumple: "birthday",
    fiestas: "party", celebracion: "celebration", celebración: "celebration",
  };
  const stop = new Set(["the", "and", "for", "with", "from", "at", "in", "on", "una", "uno", "un", "una", "de", "del", "la", "el", "los", "las", "por", "para", "con", "sobre", "que", "this", "that", "scene", "photo", "photograph", "story"]);
  return [...new Set(value.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ").split(/\s+/)
    .filter((w) => w.length >= 3 && !stop.has(w))
    .map((w) => aliases[w] || w))];
}

function imageTitleIsRelevant(title: string, query: string): boolean {
  const q = normalizeImageTerms(query);
  const t = new Set(normalizeImageTerms(title));
  if (q.length === 0 || t.size === 0) return false;

  // Important named subjects must both appear: a Mexico flag is not a city photo.
  if (q.includes("mexico") && q.includes("flag")) {
    return t.has("mexico") && t.has("flag");
  }
  if (q.includes("birthday") && !t.has("birthday")) return false;

  const matches = q.filter((word) => t.has(word)).length;
  const required = q.length >= 3 ? 2 : 1;
  return matches >= required;
}

function pickDiverseUrl(candidates: string[], excludeSet: Set<string>): string {
  const unique = [...new Set(candidates)].filter((u) => !excludeSet.has(u));
  if (unique.length === 0) return "";
  // Pick randomly among the top 6 most relevant, high-resolution professional photos
  const pool = unique.slice(0, Math.min(6, unique.length));
  return pool[Math.floor(Math.random() * pool.length)];
}

async function searchCommonsPhotos(queryText: string): Promise<string[]> {
  const cleanQuery = queryText
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 70);
  if (!cleanQuery) return [];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const endpoint = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      cleanQuery
    )}&gsrnamespace=6&gsrlimit=20&prop=imageinfo&iiprop=url%7Csize%7Cmime&iiurlwidth=1200&format=json`;
    const response = await fetch(endpoint, {
      signal: controller.signal,
      headers: {
        "User-Agent": "ReadingTimeSpanishApp/1.0 (contact@readingtime.example)",
        Accept: "application/json",
      },
    });
    if (!response.ok) return [];

    const data = (await response.json()) as {
      error?: { code?: string; info?: string };
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            index?: number;
            imageinfo?: Array<{
              url?: string;
              thumburl?: string;
              width?: number;
              height?: number;
              mime?: string;
            }>;
          }
        >;
      };
    };

    if (data.error) {
      return [];
    }

    const queryKeywords = cleanQuery
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .split(/\s+/)
      .filter((w) => w.length >= 3);

    const pages = Object.values(data.query?.pages || {});
    const scored = pages
      .map((p) => {
        const title = p.title || "";
        const normTitle = title
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        const titleMatches = queryKeywords.reduce(
          (acc, kw) => acc + (normTitle.includes(kw) ? 1 : 0),
          0
        );
        return {
          title,
          relevant: imageTitleIsRelevant(title, cleanQuery),
          index: p.index ?? 99,
          info: p.imageinfo?.[0],
          titleMatches,
          firstKeywordMatch:
            queryKeywords.length > 0 && normTitle.includes(queryKeywords[0]) ? 1 : 0,
          proScore: PRO_QUALITY_TITLE_PATTERN.test(title) ? 1 : 0,
        };
      })
      .filter((x) => {
        const info = x.info;
        if (!x.relevant) return false;
        if (!info || !["image/jpeg", "image/png", "image/webp"].includes(info.mime || "")) return false;
        const w = info.width || 0;
        const h = info.height || 0;
        if (w < 900 || h < 550) return false;
        const ratio = w / h;
        if (ratio < 1.0 || ratio > 2.0) return false;
        if (LOW_QUALITY_TITLE_PATTERN.test(x.title)) return false;
        const rawUrl = (info.thumburl || info.url || "").split("?")[0];
        if (!isValidStoryImageUrl(rawUrl)) return false;
        if (LOW_QUALITY_TITLE_PATTERN.test(rawUrl)) return false;
        return true;
      })
      .sort((a, b) => {
        if (b.firstKeywordMatch !== a.firstKeywordMatch) {
          return b.firstKeywordMatch - a.firstKeywordMatch;
        }
        if (b.titleMatches !== a.titleMatches) {
          return b.titleMatches - a.titleMatches;
        }
        if (b.proScore !== a.proScore) {
          return b.proScore - a.proScore;
        }
        const resA = Math.min(24_000_000, (a.info?.width || 0) * (a.info?.height || 0));
        const resB = Math.min(24_000_000, (b.info?.width || 0) * (b.info?.height || 0));
        return resB - resA || a.index - b.index;
      });

    return scored.map((x) => ((x.info?.thumburl || x.info?.url || "").split("?")[0]));
  } catch (err) {
    console.warn("Commons photo search failed for:", cleanQuery, err);
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

async function searchWikipediaArticlePhotos(
  queryText: string,
  lang: "en" | "es" = "en"
): Promise<string[]> {
  const cleanQuery = queryText
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 70);
  if (!cleanQuery) return [];

  const ua = "ReadingTimeSpanishApp/1.0 (https://readingtime.app; hello@readingtime.app)";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const searchUrl = `https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      cleanQuery
    )}&gsrnamespace=0&gsrlimit=3&prop=images&imlimit=20&format=json`;
    const r = await fetch(searchUrl, {
      signal: controller.signal,
      headers: { "User-Agent": ua, Accept: "application/json" },
    });
    if (!r.ok) return [];
    const data = (await r.json()) as {
      query?: {
        pages?: Record<string, { images?: Array<{ title?: string }> }>;
      };
    };
    const fileTitles: string[] = [];
    for (const p of Object.values(data.query?.pages || {})) {
      for (const im of p.images || []) {
        const t = im.title || "";
        if (/\.jpe?g$/i.test(t) && !LOW_QUALITY_TITLE_PATTERN.test(t)) {
          fileTitles.push(t);
        }
      }
    }
    const uniqueTitles = [...new Set(fileTitles)].slice(0, 20);
    if (uniqueTitles.length === 0) return [];

    // Direct title lookup on Commons avoids CirrusSearch throttling entirely
    const infoUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(
      uniqueTitles.join("|")
    )}&prop=imageinfo&iiprop=url%7Csize%7Cmime&iiurlwidth=1280&format=json`;
    const ir = await fetch(infoUrl, {
      signal: controller.signal,
      headers: { "User-Agent": ua, Accept: "application/json" },
    });
    if (!ir.ok) return [];
    const infoData = (await ir.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{
              url?: string;
              thumburl?: string;
              width?: number;
              height?: number;
              mime?: string;
            }>;
          }
        >;
      };
    };

    const queryKeywords = cleanQuery
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .split(/\s+/)
      .filter((w) => w.length >= 3);

    return Object.values(infoData.query?.pages || {})
      .map((p) => {
        const title = p.title || "";
        const normTitle = title
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "");
        return {
          title,
          info: p.imageinfo?.[0],
          relevant: imageTitleIsRelevant(title, cleanQuery),
          titleMatches: queryKeywords.reduce((acc, kw) => acc + (normTitle.includes(kw) ? 1 : 0), 0),
          proScore: PRO_QUALITY_TITLE_PATTERN.test(title) ? 1 : 0,
        };
      })
      .filter((x) => {
        const info = x.info;
        // Never accept a Wikipedia gallery image unless its own file title
        // matches the requested scene. Article relevance alone is insufficient.
        if (!x.relevant) return false;
        if (!info || !["image/jpeg", "image/png", "image/webp"].includes(info.mime || "")) return false;
        const w = info.width || 0;
        const h = info.height || 0;
        if (w < 900 || h < 550) return false;
        const ratio = w / h;
        if (ratio < 1.0 || ratio > 2.0) return false;
        if (LOW_QUALITY_TITLE_PATTERN.test(x.title)) return false;
        const rawUrl = (info.thumburl || info.url || "").split("?")[0];
        return isValidStoryImageUrl(rawUrl) && !LOW_QUALITY_TITLE_PATTERN.test(rawUrl);
      })
      .sort((a, b) => {
        if (b.titleMatches !== a.titleMatches) return b.titleMatches - a.titleMatches;
        if (b.proScore !== a.proScore) return b.proScore - a.proScore;
        const resA = Math.min(24_000_000, (a.info?.width || 0) * (a.info?.height || 0));
        const resB = Math.min(24_000_000, (b.info?.width || 0) * (b.info?.height || 0));
        return resB - resA;
      })
      .map((x) => (x.info?.thumburl || x.info?.url || "").split("?")[0]);
  } catch (err) {
    console.warn(`Wikipedia article photo gallery failed (${lang}) for:`, cleanQuery, err);
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

async function searchWikipediaImage(
  queryText: string,
  lang: "en" | "es" = "en"
): Promise<string[]> {
  const cleanQuery = queryText
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 70);
  if (!cleanQuery) return [];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const endpoint = `https://${lang}.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
      cleanQuery
    )}&gsrnamespace=0&gsrlimit=8&prop=pageimages&piprop=thumbnail&pithumbsize=1200&format=json`;
    const response = await fetch(endpoint, {
      signal: controller.signal,
      headers: {
        "User-Agent": "ReadingTimeSpanishApp/1.0 (contact@readingtime.example)",
        Accept: "application/json",
      },
    });
    if (!response.ok) return [];

    const data = (await response.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            index?: number;
            thumbnail?: { source?: string; width?: number; height?: number };
          }
        >;
      };
    };

    const cleanUrl = (raw: string) => raw.split("?")[0];

    return Object.values(data.query?.pages || {})
      .filter((p) => {
        const raw = p.thumbnail?.source || "";
        const url = cleanUrl(raw);
        if (!isValidStoryImageUrl(url)) return false;
        if (!/\.jpe?g$/i.test(url)) return false;
        if (LOW_QUALITY_TITLE_PATTERN.test(url)) return false;
        const w = p.thumbnail?.width || 0;
        const h = p.thumbnail?.height || 0;
        if (w < 800 || h < 450) return false;
        const ratio = w / h;
        return ratio >= 1.2 && ratio <= 1.9;
      })
      .sort((a, b) => (a.index ?? 99) - (b.index ?? 99))
      .map((p) => cleanUrl(p.thumbnail!.source!));
  } catch (err) {
    console.warn(`Wikipedia (${lang}) image search failed for:`, cleanQuery, err);
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

async function searchOpenverseImage(queryText: string): Promise<string[]> {
  const cleanQuery = queryText
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);
  if (!cleanQuery) return [];

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const endpoint = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(
      cleanQuery
    )}&page_size=12&mature=false`;
    const response = await fetch(endpoint, {
      signal: controller.signal,
      headers: {
        "User-Agent": "ReadingTimeSpanishApp/1.0 (contact@readingtime.example)",
        Accept: "application/json",
      },
    });
    if (!response.ok) return [];

    const data = (await response.json()) as {
      results?: Array<{
        url?: string;
        width?: number;
        height?: number;
        mature?: boolean;
        title?: string;
        tags?: Array<{ name?: string }>;
      }>;
    };
    return (Array.isArray(data.results) ? data.results : [])
      .filter((r) => {
        if (!r || r.mature === true) return false;
        const searchableMetadata = [r.title || "", ...(r.tags || []).map((tag) => tag.name || "")].join(" ");
        if (!imageTitleIsRelevant(searchableMetadata, cleanQuery)) return false;
        if (!isValidStoryImageUrl(r.url)) return false;
        const w = r.width || 0;
        const h = r.height || 0;
        if (w < 900 || h < 550) return false;
        const ratio = w / h;
        return ratio >= 1.2 && ratio <= 1.9;
      })
      .map((r) => r.url!);
  } catch (err) {
    console.warn("Openverse image search failed for query:", cleanQuery, err);
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

async function searchCommonsCategoryPhotos(categoryName: string): Promise<string[]> {
  const cleanCat = categoryName.replace(/^Category:/i, "").trim();
  if (!cleanCat) return [];

  const ua = "ReadingTimeSpanishApp/1.0 (https://readingtime.app; hello@readingtime.app)";
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const endpoint = `https://commons.wikimedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=${encodeURIComponent(
      `Category:${cleanCat}`
    )}&gcmtype=file&gcmlimit=30&prop=imageinfo&iiprop=url%7Csize%7Cmime&iiurlwidth=1280&format=json`;
    const r = await fetch(endpoint, {
      signal: controller.signal,
      headers: { "User-Agent": ua, Accept: "application/json" },
    });
    if (!r.ok) return [];
    const data = (await r.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            imageinfo?: Array<{
              url?: string;
              thumburl?: string;
              width?: number;
              height?: number;
              mime?: string;
            }>;
          }
        >;
      };
    };

    return Object.values(data.query?.pages || {})
      .map((p) => ({
        title: p.title || "",
        relevant: imageTitleIsRelevant(p.title || "", cleanCat),
        info: p.imageinfo?.[0],
        proScore: PRO_QUALITY_TITLE_PATTERN.test(p.title || "") ? 1 : 0,
      }))
      .filter((x) => {
        const info = x.info;
        if (!x.relevant) return false;
        if (!info || !["image/jpeg", "image/png", "image/webp"].includes(info.mime || "")) return false;
        const w = info.width || 0;
        const h = info.height || 0;
        if (w < 900 || h < 550) return false;
        const ratio = w / h;
        if (ratio < 1.0 || ratio > 2.0) return false;
        if (LOW_QUALITY_TITLE_PATTERN.test(x.title)) return false;
        const rawUrl = (info.thumburl || info.url || "").split("?")[0];
        return isValidStoryImageUrl(rawUrl) && !LOW_QUALITY_TITLE_PATTERN.test(rawUrl);
      })
      .sort((a, b) => {
        if (b.proScore !== a.proScore) return b.proScore - a.proScore;
        const resA = Math.min(24_000_000, (a.info?.width || 0) * (a.info?.height || 0));
        const resB = Math.min(24_000_000, (b.info?.width || 0) * (b.info?.height || 0));
        return resB - resA;
      })
      .map((x) => (x.info?.thumburl || x.info?.url || "").split("?")[0]);
  } catch (err) {
    console.warn("Commons category lookup failed for:", cleanCat, err);
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

function buildCategoryCandidates(queryText: string): string[] {
  const clean = queryText
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!clean) return [];
  const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  const words = clean.split(" ").filter((w) => w.length >= 3);
  const candidates: string[] = [
    cap(clean),
    words.map(cap).join(" "),
  ];
  if (words.length >= 2) {
    candidates.push(cap(`${words[0]} ${words[1]}`));
  }
  for (const w of words) {
    const cw = cap(w);
    candidates.push(cw);
    if (!cw.endsWith("s")) candidates.push(`${cw}s`);
  }
  return [...new Set(candidates.filter((c) => c.length >= 3))];
}

async function fetchWebStoryImage(
  queryText: string,
  theme: string,
  excludeUrls: string[] = []
): Promise<string> {
  // Image retrieval is best-effort: a missing photo must NEVER cancel story generation.
  void theme;
  const excludeSet = new Set(excludeUrls.filter(Boolean));
  const clean = (s: string) => s.replace(/[^\p{L}\p{N}\s-]/gu, " ").replace(/\s+/g, " ").trim();
  const supplied = queryText.split(/[,;|\n]+/).map(clean).filter((q) => q.length >= 5);
  const queries = [...new Set(supplied)].slice(0, 4);

  // Every query is a complete AI-selected visual concept or scene. Never
  // construct a search from the first few words of the original prompt.
  const expandedQueries = queries.flatMap((q) => {
    const words = q.split(/\s+/).filter((w) => w.length >= 3);
    const shorter = words.length >= 3 ? [words.slice(0, 3).join(" "), words.slice(0, 2).join(" ")] : [];
    return [q, ...shorter];
  });
  const allQueries = [...new Set(expandedQueries)].filter((q) => q.length >= 5).slice(0, 10);

  for (const q of allQueries) {
    const [commons, openverse] = await Promise.all([
      searchCommonsPhotos(q),
      searchOpenverseImage(q),
    ]);
    const chosen = pickDiverseUrl([...commons, ...openverse], excludeSet);
    if (chosen) return chosen;
  }

  for (const q of allQueries) {
    const [enGallery, esGallery] = await Promise.all([
      searchWikipediaArticlePhotos(q, "en"),
      searchWikipediaArticlePhotos(q, "es"),
    ]);
    const chosen = pickDiverseUrl([...enGallery, ...esGallery], excludeSet);
    if (chosen) return chosen;
  }

  return "";
}

function normalizeForMatch(str: string): string {
  return str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[¿¡.,!?;:"'«»()[\]{}\-—_]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function looksLikeRoToEsQuestion(promptRo: string): boolean {
  const norm = normalizeForMatch(promptRo);
  return (
    norm.includes("cuvantului romanesc") ||
    norm.includes("propozitiei in spaniola") ||
    norm.includes("cum se spune in spaniola") ||
    norm.includes("cum se zice in spaniola") ||
    norm.includes("cum traduci in spaniola") ||
    norm.includes("traducerea corecta in spaniola") ||
    norm.includes("traducerea in spaniola") ||
    norm.includes("traduce in spaniola") ||
    norm.includes("traduceti in spaniola") ||
    norm.includes("in limba spaniola")
  );
}

export const app = express();
app.use((req, res, next) => {
  if (req.path === "/api/health" || process.env.GEMINI_API_KEY) return next();
  if (req.path === "/api/images/search") return next();
  return res.status(503).json({ error: "GEMINI_API_KEY nu este configurată în Cloudflare Worker." });
});
app.use((req, res, next) => {
  const contentType = req.headers["content-type"] || "";
  if (!["POST", "PUT", "PATCH"].includes(req.method) || !contentType.includes("application/json")) {
    req.body = {};
    return next();
  }

  let rawBody = "";
  let tooLarge = false;
  req.setEncoding("utf8");
  req.on("data", (chunk: string) => {
    if (tooLarge) return;
    rawBody += chunk;
    if (rawBody.length > 2 * 1024 * 1024) {
      tooLarge = true;
      res.status(413).json({ error: "Corpul cererii este prea mare." });
    }
  });
  req.on("end", () => {
    if (tooLarge || res.headersSent) return;
    try {
      req.body = rawBody ? JSON.parse(rawBody) : {};
      next();
    } catch {
      res.status(400).json({ error: "Corpul JSON nu este valid." });
    }
  });
  req.on("error", () => {
    if (!res.headersSent) res.status(400).json({ error: "Nu am putut citi cererea." });
  });
});

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ ok: true });
});

// Search a real photograph for a story (used to backfill older custom stories too)
app.post("/api/images/search", async (req, res) => {
  try {
    const queryText = sanitizeString(req.body?.query, 100);
    const theme = sanitizeString(req.body?.theme, 20) || "general";
    const excludeUrls = Array.isArray(req.body?.excludeUrls)
      ? req.body.excludeUrls.filter((x: unknown): x is string => typeof x === "string").slice(0, 30)
      : [];
    if (!queryText) {
      res.status(400).json({ error: "Interogarea lipsește." });
      return;
    }
    const imageUrl = await fetchWebStoryImage(queryText, theme, excludeUrls);
    res.json({ imageUrl });
  } catch (err) {
    console.error("Image search route error:", err);
    res.json({ imageUrl: "" });
  }
});

// 1. Generate dynamic Spanish exercises for Romanian learners
app.post("/api/exercises/generate", async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({
        error: "Cheia API Gemini lipsește. Configureaz-o în Settings > Secrets.",
      });
      return;
    }

    const level = sanitizeLevel(req.body?.level);
    const rawCount = Number(req.body?.count);
    const count = Number.isFinite(rawCount)
      ? Math.max(1, Math.min(12, Math.round(rawCount)))
      : 10;
    const rawExclude = Array.isArray(req.body?.excludePrompts)
      ? req.body.excludePrompts
          .filter((x: unknown): x is string => typeof x === "string")
          .slice(-60)
          .map((x: string) => x.slice(0, 140))
      : [];
    const difficultyStage = Number(req.body?.difficultyStage) || 1;
    const topicHint = sanitizeString(req.body?.topicHint, 100);

    const excludeNormSet = new Set(rawExclude.map((p: string) => normalizeForMatch(p)));

    const excludeBlock =
      rawExclude.length > 0
        ? `\nDO NOT repeat, reuse the same vocabulary word/sentence, or closely paraphrase any of these already-used items:\n${rawExclude
            .slice(-40)
            .map((p: string) => `- ${p}`)
            .join("\n")}`
        : "";

    const SCENARIO_DOMAINS = [
      "airports & hotels",
      "restaurants & cooking",
      "music, cinema & art",
      "nature, weather & mountains",
      "workplace, interviews & career",
      "health, pharmacy & sport",
      "neighborhood shopping & markets",
      "family gatherings & celebrations",
      "technology, phones & internet",
      "university, books & science",
      "public transport & directions",
      "emotions, personality & daily habits",
      "Spanish festivals & coastal towns",
      "home repairs, furniture & renting",
      "hobbies, photography & pets",
    ];
    const GRAMMAR_ANGLES = [
      "irregular verb endings",
      "ser vs. estar nuances",
      "por vs. para distinctions",
      "reflexive verbs & daily routine",
      "direct/indirect object pronouns (lo/la/le/les)",
      "written accents (tú/tu, él/el, sí/si, qué/que)",
      "prepositions (a, de, en, con, sin, hacia, desde)",
      "gender & irregular plurals (el agua, el mapa, la mano)",
      "idiomatic expressions & false friends",
      "time connectors (mientras, aunque, sin embargo, antes de)",
      "comparatives & superlatives",
      "numbers, dates, hours & quantities",
    ];
    const pickedDomains = [...SCENARIO_DOMAINS]
      .sort(() => Math.random() - 0.5)
      .slice(0, 5)
      .join(", ");
    const pickedGrammar = [...GRAMMAR_ANGLES]
      .sort(() => Math.random() - 0.5)
      .slice(0, 4)
      .join(", ");

    const seedNote = `Variation seed: ${Date.now()}-${Math.random().toString(36).slice(2, 9)}. Stage: ${difficultyStage}.`;

    const systemInstruction = [
      "You are a senior native Spanish (standard Castilian / neutral Spanish) examiner and DOOM3-certified Romanian linguist writing multiple-choice questions for ROMANIAN-speaking learners.",
      "ALL instructions, question text, and explanations MUST be written in natural, 100% grammatically and orthographically accurate Romanian (exact DOOM3 spelling and proper diacritics: ă, â, î, ș, ț; never confuse s/ș or t/ț, e.g., 'a mirosi', NOT 'a miroși').",
      "ALL Spanish words, conjugations, sentences, and accents (á, é, í, ó, ú, ñ, ¿, ¡) MUST be 100% accurate and strictly verified.",
      "CRITICAL ACCURACY & PHRASING RULES:",
      "1. Every question MUST have EXACTLY 4 DISTINCT options.",
      "2. ONLY ONE option may be grammatically, lexically, and contextually correct.",
      "3. PURE SPANISH ONLY in spanishText: NEVER mix Romanian words (like 'nou', 'în', 'oraș', 'și', 'cu', 'acasă') inside spanishText. Every single word in spanishText must be 100% pure, idiomatic Spanish.",
      "4. NEVER SPOIL THE ANSWER: For ANY Romanian-to-Spanish question (translating a Romanian word or sentence INTO Spanish), spanishText MUST be the empty string \"\". Put the Romanian word/sentence inside promptRo ONLY.",
      "5. NATURAL SPANISH WITH PARENTHETICAL PRONOUNS: Spanish is a pro-drop language! NEVER write unnatural bare pronouns like '¿Dónde _____ tú?'. Whenever the learner needs to know the grammatical person and there is no noun subject, put the subject pronoun in parentheses: '¿Dónde _____ (tú)?', '(Nosotros) _____ mañana a Madrid.', '(Yo) _____ un coche nuevo.'. Even better, prefer natural contexts with names or nouns ('María', 'mis amigos').",
      "6. Double-check verb person/number/tense against the subject and time marker (ayer -> indefinido, todos los días -> presente, mañana -> futuro/ir a).",
      "7. For gender/number agreement, ensure the correct option matches the noun exactly.",
      "8. For translation questions, avoid synonyms among distractors—each distractor must have a clearly different meaning.",
      "9. Always verify that correctAnswer equals options[correctIndex] verbatim.",
      "10. Never include the correct answer inside promptRo or spanishText.",
      "11. HIGH VARIETY & ZERO CLICHÉS: Do NOT keep using 'măr/manzana', 'câine/perro', 'pisică/gato', 'cafea/café', or 'yo tengo un coche'. Draw richly from the assigned themes and grammar angles so every test feels genuinely broad, surprising, and stimulating!",
      "12. Every single question in the batch MUST test a different word, verb, or grammar concept—NO duplicates or near-duplicates.",
      "13. Keep explanations concise, clear, and accurate in Romanian (1-2 sentences).",
      "14. Balance question types across: timpuri (conjugations with blank '_____'), vocabular (ES->RO or RO->ES), gramatica (ser/estar, por/para, prepositions, pronouns, accents, articles), and traducere (full sentence ES->RO or RO->ES).",
    ].join(" ");

    const prompt = `Generate exactly ${count} completely unique, broad, strictly accurate multiple-choice Spanish exercises at CEFR level ${level}.
Level specification: ${LEVEL_GUIDANCE[level]}
${topicHint ? `Focus theme: ${topicHint}.` : `Spread questions across these varied real-life themes: ${pickedDomains}.`}
Include grammar variety covering: ${pickedGrammar}.
${seedNote}${excludeBlock}

Category values MUST be one of: "timpuri", "vocabular", "gramatica", "traducere".
For "spanishText":
- Include the Spanish sentence or word (with "_____" if fill-in-the-blank, and subject pronoun clues in parentheses like "(tú)" if needed).
- MUST be "" (empty string) for ALL RO->ES vocabulary or sentence translation questions so the answer is NEVER spoiled!
For "promptRo": write the clear question in natural Romanian.
Return "options" (4 strictly distinct strings), "correctAnswer" (exact string of the single right answer), "correctIndex" (0-3), and "explanationRo".`;

    const interaction = await createTextInteraction({
      input: prompt,
      system_instruction: systemInstruction,
      thinking_level: "low",
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  category: {
                    type: "string",
                    enum: ["timpuri", "vocabular", "gramatica", "traducere"],
                  },
                  promptRo: { type: "string" },
                  spanishText: { type: "string" },
                  options: {
                    type: "array",
                    items: { type: "string" },
                  },
                  correctAnswer: { type: "string" },
                  correctIndex: { type: "integer" },
                  explanationRo: { type: "string" },
                },
                required: [
                  "category",
                  "promptRo",
                  "spanishText",
                  "options",
                  "correctAnswer",
                  "correctIndex",
                  "explanationRo",
                ],
              },
            },
          },
          required: ["questions"],
        },
      },
    });

    const parsed = parseJsonResponse<{
      questions?: Array<{
        category?: string;
        promptRo?: string;
        spanishText?: string;
        options?: string[];
        correctAnswer?: string;
        correctIndex?: number;
        explanationRo?: string;
      }>;
    }>(interaction.output_text, "Răspuns gol de la AI.");

    const batchSeen = new Set<string>();
    const validQuestions = (parsed.questions || [])
      .map((q, idx) => {
        if (
          typeof q.promptRo !== "string" ||
          !q.promptRo.trim() ||
          !Array.isArray(q.options) ||
          q.options.length !== 4 ||
          !q.options.every((opt) => typeof opt === "string" && opt.trim().length > 0) ||
          typeof q.explanationRo !== "string" ||
          !q.explanationRo.trim()
        ) {
          return null;
        }

        const cleanPrompt = q.promptRo.trim();
        const cleanOptions = q.options.map((o) => o.trim());
        const uniqueLower = new Set(cleanOptions.map((o) => o.toLowerCase()));
        if (uniqueLower.size !== 4) return null;

        // Verify correctIndex against explicit correctAnswer string
        let resolvedIdx = -1;
        if (typeof q.correctAnswer === "string" && q.correctAnswer.trim()) {
          const target = q.correctAnswer.trim().toLowerCase();
          resolvedIdx = cleanOptions.findIndex((o) => o.toLowerCase() === target);
        }
        if (
          resolvedIdx === -1 &&
          typeof q.correctIndex === "number" &&
          q.correctIndex >= 0 &&
          q.correctIndex <= 3
        ) {
          resolvedIdx = Math.floor(q.correctIndex);
        }
        if (resolvedIdx < 0 || resolvedIdx > 3) return null;

        const rightAnswer = cleanOptions[resolvedIdx];
        const normAnswer = normalizeForMatch(rightAnswer);
        const normPrompt = normalizeForMatch(cleanPrompt);

        // Hard anti-spoiler & pure-Spanish guard for spanishText
        let cleanSpanishText = typeof q.spanishText === "string" ? q.spanishText.trim() : "";
        if (cleanSpanishText) {
          // Reject any mixed-language sentence containing Romanian diacritics inside spanishText
          if (/[ăâîșțşţĂÂÎȘȚŞŢ]/.test(cleanSpanishText)) {
            return null;
          }
          const normSpanish = normalizeForMatch(cleanSpanishText);
          const hasBlank = cleanSpanishText.includes("_");
          const isRoToEs = looksLikeRoToEsQuestion(cleanPrompt);

          if (isRoToEs && !hasBlank) {
            cleanSpanishText = "";
          } else if (!hasBlank && normAnswer.length >= 2) {
            // If spanishText equals or contains the full right answer (e.g., "la manzana" for "măr")
            if (normSpanish === normAnswer || normSpanish.includes(normAnswer)) {
              cleanSpanishText = "";
            }
          } else if (hasBlank && normAnswer.length >= 3) {
            // If a fill-in-the-blank sentence accidentally still contains the exact answer as a word
            const escaped = normAnswer.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
            if (new RegExp(`\b${escaped}\b`, "i").test(normSpanish)) {
              return null;
            }
          }

          // Also if prompt asks for Spanish translation and spanishText matches ANY option verbatim, strip it!
          if (cleanSpanishText && !hasBlank) {
            const matchesAnyOption = cleanOptions.some(
              (opt) => normalizeForMatch(opt) === normSpanish
            );
            if (matchesAnyOption && isRoToEs) {
              cleanSpanishText = "";
            }
          }
        }

        // Strict deduplication against previous prompts and within this batch
        const fp = `${normPrompt}|${normalizeForMatch(cleanSpanishText)}|${normAnswer}`;
        const promptOnlyFp = normPrompt;
        const spanishAnswerFp = `${normalizeForMatch(cleanSpanishText)}|${normAnswer}`;
        if (
          batchSeen.has(fp) ||
          batchSeen.has(promptOnlyFp) ||
          (cleanSpanishText && batchSeen.has(spanishAnswerFp)) ||
          excludeNormSet.has(promptOnlyFp) ||
          excludeNormSet.has(fp) ||
          (normAnswer.length >= 3 && excludeNormSet.has(`${normPrompt} ${normAnswer}`))
        ) {
          return null;
        }
        batchSeen.add(fp);
        batchSeen.add(promptOnlyFp);
        if (cleanSpanishText) batchSeen.add(spanishAnswerFp);

        // Fisher-Yates shuffle options so A/B/C/D positions are evenly distributed
        const shuffled = [...cleanOptions];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        const finalCorrectIndex = shuffled.indexOf(rightAnswer);

        return {
          id: `q-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
          level,
          category:
            q.category === "timpuri" ||
            q.category === "vocabular" ||
            q.category === "gramatica" ||
            q.category === "traducere"
              ? q.category
              : "gramatica",
          promptRo: cleanPrompt,
          spanishText: cleanSpanishText,
          options: shuffled,
          correctIndex: finalCorrectIndex,
          explanationRo: q.explanationRo.trim(),
        };
      })
      .filter((q): q is NonNullable<typeof q> => q !== null);

    if (validQuestions.length === 0) {
      throw new Error("Nu am primit întrebări valide de la AI.");
    }

    res.json({ questions: validQuestions });
  } catch (err) {
    console.error("Exercise generation error:", err);
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// 2. Translate a tapped Spanish word in context -> Romanian
app.post("/api/translate-word", async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: "Cheia API Gemini lipsește." });
      return;
    }

    const word = sanitizeString(req.body?.word, 60);
    const context = sanitizeString(req.body?.context, 400);

    if (!word) {
      res.status(400).json({ error: "Cuvântul lipsește." });
      return;
    }

    const interaction = await createTextInteraction({
      input: `Spanish word: "${word}"
Sentence context: "${context || word}"
Return JSON with:
- "translation": the exact meaning of this word IN THIS specific sentence context (100% accurate DOOM3 Romanian with exact diacritics: ă, â, î, ș, ț).
- "standardTranslation": the standard general dictionary meaning(s) of the base word (1-3 short accurate Romanian equivalents separated by commas; verify spelling strictly — e.g. 'a mirosi', NEVER 'a miroși'; 'a ieși'; 'a folosi').
- "partOfSpeech": grammatical part of speech in Romanian (substantiv, verb, adjectiv, adverb, prepoziție, etc.).
- "baseForm": dictionary lemma/infinitive in Spanish.
- "note": very brief helpful Romanian note (max 10 words, e.g. tense/form or tip).`,
      system_instruction:
        "You are a precise Spanish-to-Romanian dictionary and DOOM3 Romanian orthography editor. Double-check EVERY single Romanian letter and diacritic (especially s vs ș and t vs ț: 'a mirosi', 'a folosi', 'a găsi', 'a citi', 'a ieși'). Always provide BOTH the exact contextual meaning and the general standard dictionary meaning.",
      thinking_level: "low",
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            translation: { type: "string" },
            standardTranslation: { type: "string" },
            partOfSpeech: { type: "string" },
            baseForm: { type: "string" },
            note: { type: "string" },
          },
          required: ["translation", "standardTranslation", "partOfSpeech", "baseForm", "note"],
        },
      },
    });

    const parsed = parseJsonResponse<{
      translation: string;
      standardTranslation?: string;
      partOfSpeech: string;
      baseForm: string;
      note: string;
    }>(interaction.output_text, "Traducere goală.");

    res.json({
      word,
      translation: sanitizeString(parsed.translation, 90),
      standardTranslation: sanitizeString(parsed.standardTranslation || parsed.translation, 120),
      partOfSpeech: sanitizeString(parsed.partOfSpeech, 40),
      baseForm: sanitizeString(parsed.baseForm, 60),
      note: sanitizeString(parsed.note, 120),
    });
  } catch (err) {
    console.error("Word translation error:", err);
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// 3. Translate an entire story into natural Romanian
app.post("/api/stories/translate", async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: "Cheia API Gemini lipsește." });
      return;
    }

    const titleEs = sanitizeString(req.body?.titleEs, 160);
    const rawPages = Array.isArray(req.body?.pages) ? req.body.pages.slice(0, 5) : [];
    if (rawPages.length === 0) {
      res.status(400).json({ error: "Paginile poveștii lipsesc." });
      return;
    }

    const pagesInput = rawPages.map((p: { pageNumber?: number; headingEs?: string; textEs?: string }, idx: number) => ({
      pageNumber: idx + 1,
      headingEs: sanitizeString(p?.headingEs, 140),
      textEs: sanitizeString(p?.textEs, 2000),
    }));

    const interaction = await createTextInteraction({
      input: `Translate this entire Spanish story into natural, expressive Romanian (with proper diacritics: ă, â, î, ș, ț). Keep the exact tone, dialogue dashes, and literary warmth.
Title: ${titleEs}
Pages:
${JSON.stringify(pagesInput, null, 2)}`,
      system_instruction:
        "You are an expert Spanish-to-Romanian literary translator and DOOM3 Romanian proofreader. Verify every Romanian word and diacritic (ă, â, î, ș, ț; never confuse s/ș or t/ț, e.g., 'a mirosi', NOT 'a miroși'). Return an accurate, fluent Romanian translation for the title and every page.",
      thinking_level: "low",
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            titleRo: { type: "string" },
            pages: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  pageNumber: { type: "integer" },
                  headingRo: { type: "string" },
                  translationRo: { type: "string" },
                },
                required: ["pageNumber", "headingRo", "translationRo"],
              },
            },
          },
          required: ["titleRo", "pages"],
        },
      },
    });

    const parsed = parseJsonResponse<{
      titleRo?: string;
      pages?: Array<{ pageNumber: number; headingRo: string; translationRo: string }>;
    }>(interaction.output_text, "Traducere goală.");

    res.json({
      titleRo: sanitizeString(parsed.titleRo, 160),
      pages: (parsed.pages || []).map((p, idx) => ({
        pageNumber: idx + 1,
        headingRo: sanitizeString(p.headingRo, 140),
        translationRo: sanitizeString(p.translationRo, 2400),
      })),
    });
  } catch (err) {
    console.error("Story translation error:", err);
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// 4. Create a safe, fun, multi-page AI Spanish story (max 5 pages)
app.post("/api/stories/generate", async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: "Cheia API Gemini lipsește." });
      return;
    }

    const topicPrompt = sanitizeString(req.body?.prompt, 320);
    const level = sanitizeLevel(req.body?.level);
    const rawPages = Number(req.body?.pageCount);
    const pageCount = Number.isFinite(rawPages)
      ? Math.max(1, Math.min(5, Math.round(rawPages)))
      : 3;

    if (!topicPrompt || topicPrompt.length < 4) {
      res.status(400).json({
        error: "Scrie câteva cuvinte despre ce dorești să fie povestea.",
      });
      return;
    }

    if (UNSAFE_PATTERN.test(topicPrompt)) {
      res.json({
        safe: false,
        reason:
          "Nu putem genera povești cu conținut sexual, violent, abuziv sau nepotrivit. Te rog alege o idee creativă și potrivită pentru toți cititorii.",
      });
      return;
    }

    const systemInstruction = [
      "You are a creative, witty, family-friendly Spanish storybook author helping Romanian learners practice reading.",
      "The user may write their idea in Romanian, English, Spanish, or any other language. Understand the original language directly; NEVER assume the user must write in English. Preserve the exact meaning, named entities, cultural references, and requested objects when creating the story and image concept.",
      "SAFETY POLICY (MANDATORY): If the user's topic requests or implies sexual content, erotica, romance turning explicit, nudity, graphic violence, abuse, bullying, hate speech, self-harm, drugs, illegal acts, or harassment, you MUST set safe=false, explain kindly in Romanian in unsafeReason, and return empty strings/arrays for the story fields.",
      "If safe=true: write a fun, charming, memorable short story in natural, 100% grammatically accurate standard Spanish (with proper accents á, é, í, ó, ú, ñ, ¿, ¡).",
      "STRICT LANGUAGE SEPARATION: Every title, heading, and story sentence ending in Es must be entirely Spanish. NEVER insert Romanian words, phrases, diacritics (ă, â, î, ș, ț), or Romanian grammar into Spanish fields. Romanian is allowed ONLY in titleRo, summaryRo, translationRo, glossary translations, questions, and explanations.",
      "NATIVE-LEVEL PROOFREADING: Before returning the JSON, silently proofread the complete Spanish story word by word as a native Spanish editor. Correct spelling, accents, gender/number agreement, verb conjugations, tense consistency, prepositions, punctuation, dialogue, and natural phrasing. Check that every page follows logically from the previous page, characters and facts remain consistent, and the ending resolves the story.",
      "TRANSLATION QA: Verify that every Romanian translation faithfully matches its corresponding Spanish page, without adding, omitting, or changing events. Use correct natural Romanian with all required diacritics.",
      "Adjust vocabulary and grammar strictly to the requested CEFR level.",
      "Every page should feel like a real storybook chapter with lively action, humor, or gentle mystery—never boring textbook filler.",
      "Provide a smooth, faithful Romanian translation (with proper diacritics) for every page so learners can read the entire story in Romanian anytime.",
      "Include a helpful glossary list of 18-30 key Spanish words/expressions from the story mapped to their Romanian meanings and part of speech.",
      "Include EXACTLY 3 comprehension questions written in Romanian (with 4 options A-D and concise Romanian explanations) testing real understanding of the story.",
    ].join(" ");

    const prompt = `User story idea: "${topicPrompt}"
Target CEFR level: ${level} (${LEVEL_GUIDANCE[level]})
Exact number of pages: ${pageCount} (each page ~55-95 words for A1-A2, ~85-130 words for B1-C1).

First evaluate safety. If safe, write the complete ${pageCount}-page Spanish story, then perform a full native-level Spanish proofreading pass before returning it. Every Spanish field must contain Spanish only—never Romanian words or Romanian diacritics. Ensure the plot is coherent across all pages, with consistent characters, chronology, details, and a satisfying ending. Check every sentence for correct Spanish grammar, spelling, accents, punctuation, idiomatic vocabulary, and CEFR-appropriate difficulty. Ensure Romanian translations faithfully match the final Spanish text and are grammatically correct with proper Romanian diacritics. Return exactly ${pageCount} complete pages. First, analyze the ENTIRE user idea and the complete story, not just the first word. The idea may be written in Romanian (including Romanian diacritics), Spanish, English, or another language. Translate its meaning internally into natural English search concepts before searching; do not treat Romanian wording as noise or omit it. Identify the single most iconic, instantly recognizable visual subject that best represents the central idea (a person, object, landmark, symbol, or specific scene). Return it in "iconicVisual" as one concise, concrete ENGLISH photo-search phrase, ideally 3-8 words. For example, Romanian "steagul Mexicului" must become "Mexican flag", and "o petrecere de ziua de naștere" must become "birthday party celebration". It must be directly supported by the user's full idea and story, not an incidental detail. Then return imageSearchQuery as 2-4 distinct concise ENGLISH photo-search queries, each describing a specific photographable scene explicitly present in the story. Prioritize the iconicVisual. Never choose a politician or public figure unless the user explicitly asks for that person. Never use the first word alone as the image subject. Avoid abstract emotions, genres, generic scenery, broad single words, and unrelated alternatives. Also return a Romanian summary, coverTheme (choose one of: "cafe", "market", "music", "travel", "mystery", "general"), glossary entries (Spanish word in lowercase without punctuation, accurate Romanian translation and part of speech), and exactly 3 comprehension questions.`;

    const interaction = await createTextInteraction({
      input: prompt,
      system_instruction: systemInstruction,
      thinking_level: "high",
      response_format: {
        type: "text",
        mime_type: "application/json",
        schema: {
          type: "object",
          properties: {
            safe: { type: "boolean" },
            unsafeReason: { type: "string" },
            titleEs: { type: "string" },
            titleRo: { type: "string" },
            summaryRo: { type: "string" },
            coverTheme: {
              type: "string",
              enum: ["cafe", "market", "music", "travel", "mystery", "general"],
            },
            iconicVisual: { type: "string" },
            imageSearchQuery: { type: "string" },
            pages: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  pageNumber: { type: "integer" },
                  headingEs: { type: "string" },
                  textEs: { type: "string" },
                  translationRo: { type: "string" },
                },
                required: ["pageNumber", "headingEs", "textEs", "translationRo"],
              },
            },
            glossary: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  word: { type: "string" },
                  translation: { type: "string" },
                  partOfSpeech: { type: "string" },
                },
                required: ["word", "translation", "partOfSpeech"],
              },
            },
            questions: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  questionRo: { type: "string" },
                  options: {
                    type: "array",
                    items: { type: "string" },
                  },
                  correctIndex: { type: "integer" },
                  explanationRo: { type: "string" },
                },
                required: [
                  "questionRo",
                  "options",
                  "correctIndex",
                  "explanationRo",
                ],
              },
            },
          },
          required: [
            "safe",
            "unsafeReason",
            "titleEs",
            "titleRo",
            "summaryRo",
            "coverTheme",
            "iconicVisual",
            "imageSearchQuery",
            "pages",
            "glossary",
            "questions",
          ],
        },
      },
    });

    const parsed = parseJsonResponse<{
      safe: boolean;
      unsafeReason?: string;
      titleEs?: string;
      titleRo?: string;
      summaryRo?: string;
      coverTheme?: string;
      iconicVisual?: string;
      imageSearchQuery?: string;
      pages?: Array<{
        pageNumber: number;
        headingEs: string;
        textEs: string;
        translationRo: string;
      }>;
      glossary?: Array<{
        word: string;
        translation: string;
        partOfSpeech: string;
      }>;
      questions?: Array<{
        questionRo: string;
        options: string[];
        correctIndex: number;
        explanationRo: string;
      }>;
    }>(interaction.output_text, "Nu am primit povestea de la AI.");

    if (!parsed.safe) {
      res.json({
        safe: false,
        reason:
          sanitizeString(parsed.unsafeReason, 280) ||
          "Nu putem genera o poveste pe această temă. Te rog încearcă o altă idee.",
      });
      return;
    }

    const pages = (parsed.pages || []).slice(0, 5).map((p, idx) => ({
      pageNumber: idx + 1,
      headingEs: sanitizeString(p.headingEs, 100) || `Página ${idx + 1}`,
      textEs: sanitizeString(p.textEs, 1800),
      translationRo: sanitizeString(p.translationRo, 1800),
    }));

    if (pages.length !== pageCount || pages.some((p) => !p.textEs)) {
      throw new Error("Povestea generată este incompletă. Te rog încearcă din nou.");
    }

    // Hard safety net against Romanian words accidentally leaking into Spanish story fields.
    const spanishFields = [
      sanitizeString(parsed.titleEs, 120),
      ...pages.flatMap((page) => [page.headingEs, page.textEs]),
    ].join(" ");
    const hasRomanianLeak =
      /[ăâîșț]/i.test(spanishFields) ||
      /\b(?:și|în|sunt|este|pentru|acasă|oraș|când|nouă|unde|aceasta|acesta|acestea|acest|fără|între|despre|deoarece)\b/i.test(spanishFields);
    if (hasRomanianLeak) {
      throw new Error("Povestea generată a fost respinsă deoarece conținea fragmente în română în textul spaniol. Te rog genereaz-o din nou.");
    }

    const vocabMap: Record<string, { translation: string; partOfSpeech: string }> = {};
    for (const g of (parsed.glossary || []).slice(0, 40)) {
      const key = sanitizeString(g.word, 50)
        .toLowerCase()
        .replace(/[.,!?;:¿¡"'«»()[\]]/g, "");
      if (key && g.translation) {
        vocabMap[key] = {
          translation: sanitizeString(g.translation, 80),
          partOfSpeech: sanitizeString(g.partOfSpeech, 40),
        };
      }
    }

    const questions = (parsed.questions || [])
      .filter(
        (q) =>
          q.questionRo &&
          Array.isArray(q.options) &&
          q.options.length === 4 &&
          typeof q.correctIndex === "number" &&
          q.correctIndex >= 0 &&
          q.correctIndex <= 3
      )
      .slice(0, 3)
      .map((q) => ({
        questionRo: sanitizeString(q.questionRo, 240),
        options: q.options.map((o) => sanitizeString(o, 140)),
        correctIndex: Math.floor(q.correctIndex),
        explanationRo: sanitizeString(q.explanationRo, 260),
      }));

    const coverTheme = sanitizeString(parsed.coverTheme, 20);
    const validTheme =
      coverTheme === "cafe" ||
      coverTheme === "market" ||
      coverTheme === "music" ||
      coverTheme === "travel" ||
      coverTheme === "mystery"
        ? coverTheme
        : "general";

    // Fetch a real, fresh, high-resolution aesthetic photograph (excluding already-used story photos)
    const excludeUrls = Array.isArray(req.body?.excludeUrls)
      ? req.body.excludeUrls.filter((x: unknown): x is string => typeof x === "string").slice(0, 30)
      : [];
    const iconicVisual = sanitizeString(parsed.iconicVisual, 100);
    const imageQuery = sanitizeString(parsed.imageSearchQuery, 320);
    // Search from the AI's interpretation of the complete idea/story.
    // Do not fall back to the first words of the user's prompt: that often
    // selects an incidental or unrelated subject.
    const storySearchText = [
      iconicVisual,
      imageQuery,
      sanitizeString(parsed.titleEs, 120),
    ].filter(Boolean).join(", ");
    let imageUrl = "";
    try {
      imageUrl = await fetchWebStoryImage(storySearchText, validTheme, excludeUrls);
    } catch (imageErr) {
      console.warn("Optional story image lookup failed; continuing without image:", imageErr);
    }

    const story = {
      id: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      level,
      titleEs: sanitizeString(parsed.titleEs, 120) || "Una historia nueva",
      titleRo: sanitizeString(parsed.titleRo, 120) || "O poveste nouă",
      summaryRo: sanitizeString(parsed.summaryRo, 260),
      coverTheme: validTheme,
      imageUrl,
      pages,
      vocab: vocabMap,
      questions,
      prompt: topicPrompt,
      isCustom: true,
      createdAtMs: Date.now(),
    };

    res.json({ safe: true, story });
  } catch (err) {
    console.error("Story generation error:", err);
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});

// 5. Optional high-quality Spanish TTS for reading pages aloud
app.post("/api/tts", async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      res.status(500).json({ error: "Cheia API lipsește." });
      return;
    }

    const text = sanitizeString(req.body?.text, 900);
    if (!text) {
      res.status(400).json({ error: "Textul lipsește." });
      return;
    }

    const interaction = await audioAi.interactions.create({
      model: "gemini-3.8-flash-lite-tts",
      input: [
        {
          type: "text",
          text,
          annotations: [
            {
              type: "speech_metadata",
              style: "Warm, clear, natural Spanish storyteller voice",
            },
          ],
        },
      ],
      response_format: { type: "audio" },
      generation_config: {
        speech_config: [
          {
            language: "es-ES",
            voice: "Kore",
          },
        ],
      },
      store: false,
    });

    const audioData = interaction.output_audio?.data;
    if (!audioData) {
      res.status(500).json({ error: "Audio indisponibil." });
      return;
    }

    res.json({ audioBase64: audioData, mimeType: "audio/wav" });
  } catch (err) {
    console.error("TTS error:", err);
    const { status, message } = formatGeminiError(err);
    res.status(status).json({ error: message });
  }
});
