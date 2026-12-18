import 'dotenv/config';
import express from 'express';
import type {Request, Response} from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Shared text/JSON Gemini client (free-tier gemini-4-hydrogen)
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
});

// Dedicated v1beta audio client for TTS and audio transcription
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
});

const TEXT_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_TEXT_MODEL = 'gemini-4-hydrogen';
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const TRANSCRIBE_MODEL = 'gemini-3.5-transcribe';

const ALLOWED_LANGS = new Set(['en', 'vi', 'zh']);
type LangCode = 'en' | 'vi' | 'zh';

function normalizeLang(value: unknown): LangCode {
  if (typeof value === 'string' && ALLOWED_LANGS.has(value)) {
    return value as LangCode;
  }
  return 'en';
}

function langPromptRule(lang: LangCode): string {
  if (lang === 'vi') {
    return (
      'Write your explanation in clear, natural Vietnamese (Tiếng Việt). ' +
      'ALWAYS keep official English California DMV traffic terms in square brackets right after or beside the Vietnamese term, ' +
      'for example: dừng hẳn [full stop], nhường đường [right-of-way], vạch giới hạn [limit line], đèn vàng nhấp nháy [flashing yellow arrow], làn đường [lane]. ' +
      'Never translate away the official English DMV terms because the real test is in English.'
    );
  }
  if (lang === 'zh') {
    return (
      'Write your explanation in clear, natural Simplified Chinese (中文). ' +
      'ALWAYS keep official English California DMV traffic terms in square brackets right after or beside the Chinese term, ' +
      'for example: 完全停车 [full stop], 先行权 [right-of-way], 停车限制线 [limit line], 闪烁黄灯箭头 [flashing yellow arrow], 盲区 [blind spot]. ' +
      'Never translate away the official English DMV terms because the real test is in English.'
    );
  }
  return 'Write in simple, plain, friendly English that is easy for a new driver to understand.';
}

function ttsLanguageTag(lang: LangCode): string {
  if (lang === 'vi') return 'vi-VN';
  if (lang === 'zh') return 'cmn-CN';
  return 'en-US';
}

function safeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isAllowedDmvUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' && parsed.hostname === 'www.dmv.ca.gov';
  } catch {
    return false;
  }
}

function getErrorStatus(err: unknown): number {
  if (typeof err === 'object' && err !== null) {
    if ('status' in err) return Number((err as {status?: unknown}).status) || 0;
    if ('statusCode' in err) return Number((err as {statusCode?: unknown}).statusCode) || 0;
  }
  return 0;
}

async function withRetry<T>(fn: () => Promise<T>, retries = 1): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastError = err;
      const status = getErrorStatus(err);
      const retryable = status === 500 || status === 502 || status === 503 || status === 504;
      if (!retryable || attempt === retries) {
        throw err;
      }
      await new Promise((resolve) => setTimeout(resolve, 450 * (attempt + 1)));
    }
  }
  throw lastError;
}

async function createTextInteraction(params: {
  input: string;
  system_instruction: string;
  response_format: {
    type: 'text';
    mime_type: 'application/json';
    schema: Record<string, unknown>;
  };
}) {
  // Try fast free-tier gemini-3.5-flash-lite first, then fall back to free-tier gemini-4-hydrogen on 503/timeout
  try {
    return await ai.interactions.create(
      {
        model: TEXT_MODEL,
        input: params.input,
        system_instruction: params.system_instruction,
        response_format: params.response_format,
        store: false,
      },
      {signal: AbortSignal.timeout(25000), maxRetries: 1},
    );
  } catch (primaryErr) {
    const status = getErrorStatus(primaryErr);
    const msg = primaryErr instanceof Error ? primaryErr.message : String(primaryErr);
    const shouldFallback =
      status === 503 ||
      status === 429 ||
      status === 500 ||
      status === 504 ||
      msg.includes('timed out') ||
      msg.includes('aborted') ||
      msg.includes('high demand');
    if (!shouldFallback) throw primaryErr;

    return await ai.interactions.create(
      {
        model: FALLBACK_TEXT_MODEL,
        input: params.input,
        system_instruction: params.system_instruction,
        generation_config: {thinking_level: 'low'},
        response_format: params.response_format,
        store: false,
      },
      {signal: AbortSignal.timeout(25000), maxRetries: 0},
    );
  }
}

function formatApiError(err: unknown): {status: number; message: string} {
  const status = getErrorStatus(err);
  const rawMessage = err instanceof Error ? err.message : String(err);

  if (!process.env.GEMINI_API_KEY) {
    return {status: 503, message: 'Gemini AI is not configured on this server.'};
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'Free-tier AI limit reached right now. Please wait a moment and try again.',
    };
  }
  if (status === 503 || rawMessage.includes('high demand') || rawMessage.includes('service_unavailable')) {
    return {
      status: 503,
      message: 'Gemini free-tier is temporarily busy (high demand). Please try again in a few seconds.',
    };
  }
  if (rawMessage.includes('timed out') || rawMessage.includes('aborted')) {
    return {
      status: 504,
      message: 'Gemini took too long to respond right now. Please try again.',
    };
  }
  if (status === 403 || status === 401 || rawMessage.includes('API_KEY_INVALID')) {
    return {status: 403, message: 'Gemini API key was rejected. Check Settings > Secrets.'};
  }
  return {status: status >= 400 && status < 600 ? status : 500, message: 'AI request failed. Please try again.'};
}

// Simple bounded in-memory LRU cache for TTS WAV clips (saves free-tier quota)
const ttsCache = new Map<string, Buffer>();
const TTS_CACHE_MAX = 180;

function getCachedTts(key: string): Buffer | undefined {
  const hit = ttsCache.get(key);
  if (!hit) return undefined;
  ttsCache.delete(key);
  ttsCache.set(key, hit);
  return hit;
}

function setCachedTts(key: string, buf: Buffer): void {
  if (ttsCache.size >= TTS_CACHE_MAX) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey !== undefined) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, buf);
}

// Rebuild a clean canonical 44-byte RIFF/WAVE PCM file (strips trailing C2PA/jumb metadata
// chunks that can cause browser AudioContext.decodeAudioData or <audio> decoders to stay silent)
function sanitizeWavBuffer(raw: Buffer): Buffer | null {
  if (raw.length < 44) return null;
  if (raw.subarray(0, 4).toString('ascii') !== 'RIFF' || raw.subarray(8, 12).toString('ascii') !== 'WAVE') {
    return raw;
  }

  let audioFormat = 1;
  let numChannels = 1;
  let sampleRate = 24000;
  let bitsPerSample = 16;
  let pcmData: Buffer | null = null;

  let offset = 12;
  while (offset + 8 <= raw.length) {
    const chunkId = raw.subarray(offset, offset + 4).toString('ascii');
    const chunkSize = raw.readUInt32LE(offset + 4);
    const chunkStart = offset + 8;
    const chunkEnd = Math.min(raw.length, chunkStart + chunkSize);

    if (chunkId === 'fmt ' && chunkEnd - chunkStart >= 16) {
      audioFormat = raw.readUInt16LE(chunkStart);
      numChannels = raw.readUInt16LE(chunkStart + 2);
      sampleRate = raw.readUInt32LE(chunkStart + 4);
      bitsPerSample = raw.readUInt16LE(chunkStart + 14);
    } else if (chunkId === 'data' && chunkEnd > chunkStart) {
      pcmData = raw.subarray(chunkStart, chunkEnd);
      break;
    }

    // RIFF chunks are word-aligned (padded to even byte boundary)
    offset = chunkStart + chunkSize + (chunkSize % 2);
  }

  if (!pcmData || pcmData.length < 16 || audioFormat !== 1) {
    return raw;
  }

  const blockAlign = (numChannels * bitsPerSample) / 8;
  const byteRate = sampleRate * blockAlign;
  const out = Buffer.allocUnsafe(44 + pcmData.length);
  out.write('RIFF', 0, 'ascii');
  out.writeUInt32LE(36 + pcmData.length, 4);
  out.write('WAVE', 8, 'ascii');
  out.write('fmt ', 12, 'ascii');
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(numChannels, 22);
  out.writeUInt32LE(sampleRate, 24);
  out.writeUInt32LE(byteRate, 28);
  out.writeUInt16LE(blockAlign, 32);
  out.writeUInt16LE(bitsPerSample, 34);
  out.write('data', 36, 'ascii');
  out.writeUInt32LE(pcmData.length, 40);
  pcmData.copy(out, 44);
  return out;
}

function isSafeHttpUrl(url: unknown): url is string {
  if (typeof url !== 'string') return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

type DmvNewsCacheEntry = {
  fetchedAt: string;
  expiresAt: number;
  topic: string;
  lang: LangCode;
  summary: string;
  items: Array<{headline: string; details: string; date?: string}>;
  sources: Array<{title: string; url: string}>;
  model: string;
};

const dmvNewsCache = new Map<string, DmvNewsCacheEntry>();
const DMV_NEWS_TTL_MS = 10 * 60 * 1000;

const DEFAULT_DMV_REF = {
  title: 'California Driver’s Handbook',
  url: 'https://www.dmv.ca.gov/portal/handbook/california-driver-handbook/',
};

const OFFICIAL_DMV_NEWS_URL = 'https://www.dmv.ca.gov/portal/news-and-media/';

function createApiRouter(): express.Router {
  const router = express.Router();

  router.get('/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      aiReady: Boolean(process.env.GEMINI_API_KEY),
      models: {
        text: TEXT_MODEL,
        textFallback: FALLBACK_TEXT_MODEL,
        tts: TTS_MODEL,
        transcribe: TRANSCRIBE_MODEL,
      },
    });
  });

  // 1. Gemini Voice TTS (gemini-3.8-flash-lite-tts, free tier)
  router.post('/tts', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({error: 'Gemini AI is not configured.'});
      }
      const text = safeString(req.body?.text, 700);
      if (!text) {
        return res.status(400).json({error: 'Missing text for speech generation.'});
      }
      const lang = normalizeLang(req.body?.lang);
      const cacheKey = `${lang}|${text}`;

      const cached = getCachedTts(cacheKey);
      if (cached) {
        res.setHeader('Content-Type', 'audio/wav');
        res.setHeader('X-TTS-Cache', 'HIT');
        res.setHeader('Cache-Control', 'public, max-age=86400');
        return res.send(cached);
      }

      const interaction = await withRetry(() =>
        audioAi.interactions.create({
          model: TTS_MODEL,
          input: [
            {
              type: 'text',
              text,
              annotations: [
                {
                  type: 'speech_metadata',
                  style: 'Calm, warm, friendly California driving instructor speaking clearly at a steady, reassuring pace',
                },
              ],
            },
          ],
          response_format: {type: 'audio'},
          generation_config: {
            speech_config: [
              {
                language: ttsLanguageTag(lang),
                voice: 'Kore',
              },
            ],
          },
          store: false,
        }),
      );

      const audio = interaction.output_audio;
      if (!audio?.data) {
        return res.status(502).json({error: 'No audio returned by Gemini TTS.'});
      }

      const rawWav = Buffer.from(audio.data, 'base64');
      const wavBuffer = sanitizeWavBuffer(rawWav);
      if (!wavBuffer || wavBuffer.length < 64) {
        return res.status(502).json({error: 'Gemini TTS returned invalid audio.'});
      }
      setCachedTts(cacheKey, wavBuffer);

      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.setHeader('Accept-Ranges', 'bytes');
      res.setHeader('X-TTS-Cache', 'MISS');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.send(wavBuffer);
    } catch (err) {
      const {status, message} = formatApiError(err);
      return res.status(status).json({error: message});
    }
  });

  // 2a. Audio Transcription for Hold-to-Talk Mic (gemini-3.5-transcribe, free tier)
  router.post('/transcribe', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({error: 'Gemini AI is not configured.'});
      }
      const rawBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
      if (!rawBase64 || rawBase64.length > 7_500_000) {
        return res.status(400).json({error: 'Invalid or too-large audio clip.'});
      }

      const rawMime = typeof req.body?.mimeType === 'string' ? req.body.mimeType.split(';')[0].trim().toLowerCase() : 'audio/webm';
      const allowedMimes = new Set(['audio/webm', 'audio/ogg', 'audio/mp4', 'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-m4a']);
      const mimeType = allowedMimes.has(rawMime) ? (rawMime === 'audio/x-m4a' ? 'audio/mp4' : rawMime) : 'audio/webm';
      const lang = normalizeLang(req.body?.lang);
      const langHint =
        lang === 'vi'
          ? 'The speaker may speak Vietnamese or English.'
          : lang === 'zh'
            ? 'The speaker may speak Mandarin Chinese or English.'
            : 'The speaker is speaking English about California driving rules.';

      const interaction = await withRetry(() =>
        audioAi.interactions.create({
          model: TRANSCRIBE_MODEL,
          input: [
            {
              type: 'audio',
              data: rawBase64,
              mime_type: mimeType,
            },
            {
              type: 'text',
              text: `Transcribe the spoken driving question accurately. ${langHint} Return only the spoken words.`,
            },
          ],
          store: false,
        }),
      );

      const transcript = (interaction.output_text ?? '').trim();
      return res.json({transcript});
    } catch (err) {
      const {status, message} = formatApiError(err);
      return res.status(status).json({error: message});
    }
  });

  // 2b. Ask the Instructor (gemini-4-hydrogen, free tier)
  router.post('/ask', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({error: 'Gemini AI is not configured.'});
      }
      const question = safeString(req.body?.question, 600);
      if (!question) {
        return res.status(400).json({error: 'Please enter a question.'});
      }
      const lang = normalizeLang(req.body?.lang);
      const ctx = req.body?.context && typeof req.body.context === 'object' ? req.body.context : {};

      const page = safeString(ctx.page, 30);
      const title = safeString(ctx.title, 160);
      const summary = safeString(ctx.summary, 4200);

      // Sanitize official DMV refs sent from the app (strict allowlist)
      const rawRefs: Array<{title: string; url: string}> = Array.isArray(ctx.refs)
        ? (ctx.refs as unknown[])
            .filter((r: unknown): r is {title?: unknown; url?: unknown} => Boolean(r && typeof r === 'object'))
            .map((r: {title?: unknown; url?: unknown}) => ({
              title: safeString(r.title, 120),
              url: typeof r.url === 'string' ? r.url.trim() : '',
            }))
            .filter((r: {title: string; url: string}) => Boolean(r.title && isAllowedDmvUrl(r.url)))
            .slice(0, 12)
        : [];
      const validRefs = rawRefs.length ? rawRefs : [DEFAULT_DMV_REF];

      const rawHistory: Array<{role: string; text: string}> = Array.isArray(req.body?.history)
        ? (req.body.history as unknown[])
            .filter((m: unknown): m is {role?: unknown; text?: unknown} => Boolean(m && typeof m === 'object'))
            .slice(-6)
            .map((m: {role?: unknown; text?: unknown}) => ({
              role: m.role === 'instructor' ? 'Instructor' : 'Student',
              text: safeString(m.text, 500),
            }))
            .filter((m: {role: string; text: string}) => Boolean(m.text))
        : [];

      const refsListText = validRefs.map((r, i) => `${i + 1}. ${r.title} (${r.url})`).join('\n');
      const historyText = rawHistory.length
        ? `\nRecent conversation:\n${rawHistory.map((m) => `${m.role}: ${m.text}`).join('\n')}`
        : '';

      const systemInstruction = [
        'You are a calm, supportive California DMV permit driving instructor inside the "Driver\'s Seat" study app.',
        'Keep every answer to 2 to 4 short sentences.',
        'Base your answer ONLY on the official California Driver\'s Handbook and the app context provided below.',
        'NEVER make up driving laws, fines, distances, speed limits, or exceptions.',
        'If you are not sure, or if the question goes beyond the California Driver\'s Handbook / provided context, clearly say you are not sure and point the student to the matching California DMV Handbook section from the provided list.',
        'Always pick the single most relevant DMV section from the provided official DMV references list for dmvSectionIndex (0-based).',
        langPromptRule(lang),
      ].join(' ');

      const prompt = [
        `Current page: ${page || 'study'}`,
        title ? `Current topic/scene: ${title}` : '',
        summary ? `App lesson/scene context:\n${summary}` : '',
        `Official California DMV handbook references available in this app:\n${refsListText}`,
        historyText,
        `\nStudent question: ${question}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const interaction = await createTextInteraction({
        input: prompt,
        system_instruction: systemInstruction,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              answer: {
                type: 'string',
                description: '2 to 4 short sentences answering the student directly.',
              },
              unsure: {
                type: 'boolean',
                description: 'True if the instructor is not completely certain based on the California Driver Handbook and app context.',
              },
              dmvSectionIndex: {
                type: 'integer',
                description: '0-based index into the provided Official California DMV handbook references list.',
              },
            },
            required: ['answer', 'unsure', 'dmvSectionIndex'],
          },
        },
      });

      const parsed = JSON.parse((interaction.output_text ?? '{}').trim()) as {
        answer?: string;
        unsure?: boolean;
        dmvSectionIndex?: number;
      };
      const idx =
        typeof parsed.dmvSectionIndex === 'number' &&
        Number.isInteger(parsed.dmvSectionIndex) &&
        parsed.dmvSectionIndex >= 0 &&
        parsed.dmvSectionIndex < validRefs.length
          ? parsed.dmvSectionIndex
          : 0;
      const ref = validRefs[idx];

      return res.json({
        answer: safeString(parsed.answer, 1200) || 'I am not completely sure about that detail. Please check the California Driver’s Handbook section below.',
        unsure: Boolean(parsed.unsure),
        dmvRef: ref,
      });
    } catch (err) {
      const {status, message} = formatApiError(err);
      return res.status(status).json({error: message});
    }
  });

  // 3. "Why? Explain it to me" after answering a Visual Test scene (gemini-4-hydrogen, free tier)
  router.post('/why', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({error: 'Gemini AI is not configured.'});
      }
      const scene = req.body?.scene;
      if (!scene || typeof scene !== 'object') {
        return res.status(400).json({error: 'Missing scene information.'});
      }
      const lang = normalizeLang(req.body?.lang);

      const title = safeString(scene.title, 140);
      const setting = safeString(scene.setting, 120);
      const promptText = safeString(scene.prompt, 300);
      const whyText = safeString(scene.why, 600);
      const actionText = safeString(scene.action, 200);
      const description = Array.isArray(scene.description)
        ? scene.description.map((d: unknown) => safeString(d, 300)).filter(Boolean).join(' ')
        : safeString(scene.description, 600);
      const choices: string[] = Array.isArray(scene.choices)
        ? scene.choices.map((c: unknown) => safeString(c, 220)).slice(0, 4)
        : [];
      const answerIndex = Number.isInteger(scene.answerIndex) ? Number(scene.answerIndex) : 0;
      const selectedIndex = Number.isInteger(scene.selectedIndex) ? Number(scene.selectedIndex) : -1;
      const isCorrect = selectedIndex === answerIndex;
      const correctChoice = choices[answerIndex] || '';
      const userChoice = selectedIndex >= 0 && selectedIndex < choices.length ? choices[selectedIndex] : '';

      const systemInstruction = [
        'You are a friendly California DMV permit driving instructor explaining one specific visual driving test scene.',
        'Base your explanation strictly on the California Driver\'s Handbook and the official explanation provided.',
        'Never invent extra rules or contradict the provided correct answer.',
        'Keep every part short, concrete, and easy to remember.',
        langPromptRule(lang),
      ].join(' ');

      const input = [
        `Scene: ${title} (${setting})`,
        `What is visible in the picture: ${description}`,
        `Question: ${promptText}`,
        `Correct answer: ${correctChoice}`,
        `Student's answer: ${userChoice || 'Not answered'} (${isCorrect ? 'CORRECT' : 'WRONG'})`,
        `App's official rule explanation: ${whyText}`,
        actionText ? `Safe driving action: ${actionText}` : '',
        '',
        isCorrect
          ? 'Explain the California rule in 2 short sentences, and in visualCue highlight the exact detail in the picture that confirms the right move.'
          : 'Explain the California rule in 2 short sentences, and in visualCue clearly explain what the student missed in the picture and why their chosen option is unsafe.',
      ]
        .filter(Boolean)
        .join('\n');

      const interaction = await createTextInteraction({
        input,
        system_instruction: systemInstruction,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              ruleExplanation: {
                type: 'string',
                description: '2-3 short sentences explaining the California DMV rule for this scene.',
              },
              visualCue: {
                type: 'string',
                description: '1-2 concrete sentences explaining what was missed in the picture (if wrong) or what key cue confirmed the right move (if right).',
              },
              quickTip: {
                type: 'string',
                description: 'One short memorable rule-of-thumb sentence.',
              },
            },
            required: ['ruleExplanation', 'visualCue', 'quickTip'],
          },
        },
      });

      const parsed = JSON.parse((interaction.output_text ?? '{}').trim()) as {
        ruleExplanation?: string;
        visualCue?: string;
        quickTip?: string;
      };

      return res.json({
        isCorrect,
        ruleExplanation: safeString(parsed.ruleExplanation, 800),
        visualCue: safeString(parsed.visualCue, 600),
        quickTip: safeString(parsed.quickTip, 300),
      });
    } catch (err) {
      const {status, message} = formatApiError(err);
      return res.status(status).json({error: message});
    }
  });

  // 4. AI Study Coach (uses saved wrong answers from localStorage; gemini-4-hydrogen, free tier)
  router.post('/coach', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({error: 'Gemini AI is not configured.'});
      }
      const lang = normalizeLang(req.body?.lang);
      const totalAnswered = Math.max(0, Math.min(100, Number(req.body?.totalAnswered) || 0));
      const totalCorrect = Math.max(0, Math.min(totalAnswered, Number(req.body?.totalCorrect) || 0));

      const chapters: Array<{id: string; title: string}> = Array.isArray(req.body?.chapters)
        ? (req.body.chapters as unknown[])
            .filter((c: unknown): c is {id?: unknown; title?: unknown} => Boolean(c && typeof c === 'object'))
            .map((c: {id?: unknown; title?: unknown}) => ({
              id: safeString(c.id, 40),
              title: safeString(c.title, 80),
            }))
            .filter((c: {id: string; title: string}) => Boolean(/^[a-z0-9-]+$/.test(c.id) && c.title))
            .slice(0, 20)
        : [];
      const validChapterIds = new Set(chapters.map((c) => c.id));
      const chapterTitleById = new Map(chapters.map((c) => [c.id, c.title]));

      const missedItems = Array.isArray(req.body?.missedItems)
        ? (req.body.missedItems as unknown[])
            .filter((m: unknown): m is Record<string, unknown> => Boolean(m && typeof m === 'object'))
            .slice(0, 30)
            .map((m: Record<string, unknown>) => ({
              key: safeString(m.key, 40),
              title: safeString(m.title, 120),
              topic: safeString(m.topic, 40),
              userChoice: safeString(m.userChoice, 200),
              correctChoice: safeString(m.correctChoice, 200),
              why: safeString(m.why, 300),
            }))
            .filter((m) => Boolean(m.title))
        : [];

      if (!missedItems.length) {
        return res.status(400).json({error: 'No missed questions to analyze.'});
      }

      // Tally actual miss counts per topic so weakest topics stay strictly grounded in real data
      const topicCounts = new Map<string, number>();
      for (const m of missedItems) {
        if (m.topic) {
          topicCounts.set(m.topic, (topicCounts.get(m.topic) ?? 0) + 1);
        }
      }
      const sortedTopics = [...topicCounts.entries()]
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3)
        .map(([id, missCount]) => ({
          topicId: validChapterIds.has(id) ? id : chapters[0]?.id || id,
          topicTitle: chapterTitleById.get(id) || id,
          missCount,
        }));

      const systemInstruction = [
        'You are an encouraging, practical California DMV permit study coach.',
        'Analyze the student\'s exact wrong answers and spot a real, helpful mistake pattern (e.g., rushing yields, missing curb/lane cues, guessing distances).',
        'Never invent California driving laws or chapter IDs. Only use chapterIds from the provided Available Study Book Chapters list.',
        'Make the 3-day review plan realistic, bite-sized (10–15 minutes per day), and have Day 3 include doing the Retest.',
        langPromptRule(lang),
      ].join(' ');

      const input = [
        `Score: ${totalCorrect} of ${totalAnswered} correct (${missedItems.length} missed).`,
        `Available Study Book chapters (use ONLY these chapterIds):\n${chapters.map((c) => `- ${c.id}: ${c.title}`).join('\n')}`,
        `Top missed topics by count:\n${sortedTopics.map((t) => `- ${t.topicId} (${t.topicTitle}): ${t.missCount} missed`).join('\n')}`,
        'Missed scenes:',
        ...missedItems.map(
          (m, idx) =>
            `${idx + 1}. [${m.topic}] ${m.title} | Student chose: "${m.userChoice}" | Correct: "${m.correctChoice}" | Rule: ${m.why}`,
        ),
      ].join('\n');

      const interaction = await createTextInteraction({
        input,
        system_instruction: systemInstruction,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reasonPattern: {
                type: 'string',
                description: 'A short, insightful 1-2 sentence summary of the main mistake pattern across the wrong answers.',
              },
              weakestTopics: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    topicId: {type: 'string'},
                    topicTitle: {type: 'string'},
                    focusTip: {type: 'string', description: 'One short sentence on what to fix in this topic.'},
                  },
                  required: ['topicId', 'topicTitle', 'focusTip'],
                },
              },
              reviewPlan: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    day: {type: 'integer'},
                    headline: {type: 'string'},
                    action: {type: 'string', description: '1-2 short sentences describing what to practice that day.'},
                    chapterIds: {type: 'array', items: {type: 'string'}},
                    includeRetest: {type: 'boolean'},
                  },
                  required: ['day', 'headline', 'action', 'chapterIds', 'includeRetest'],
                },
              },
            },
            required: ['reasonPattern', 'weakestTopics', 'reviewPlan'],
          },
        },
      });

      const parsed = JSON.parse((interaction.output_text ?? '{}').trim()) as {
        reasonPattern?: string;
        weakestTopics?: Array<{topicId?: string; topicTitle?: string; focusTip?: string}>;
        reviewPlan?: Array<{
          day?: number;
          headline?: string;
          action?: string;
          chapterIds?: string[];
          includeRetest?: boolean;
        }>;
      };

      // Strictly sanitize chapterIds against known chapters
      const weakestTopics = (parsed.weakestTopics ?? [])
        .slice(0, 3)
        .map((item, idx) => {
          const fallback = sortedTopics[idx];
          const id = item.topicId && validChapterIds.has(item.topicId) ? item.topicId : fallback?.topicId || '';
          return {
            topicId: id,
            topicTitle: chapterTitleById.get(id) || safeString(item.topicTitle, 80) || fallback?.topicTitle || 'Review topic',
            missCount: topicCounts.get(id) ?? fallback?.missCount ?? 1,
            focusTip: safeString(item.focusTip, 260),
          };
        })
        .filter((t) => t.topicId);

      const reviewPlan = (parsed.reviewPlan ?? []).slice(0, 3).map((d, idx) => {
        const cleanIds = Array.isArray(d.chapterIds)
          ? [...new Set(d.chapterIds.filter((id) => typeof id === 'string' && validChapterIds.has(id)))].slice(0, 3)
          : [];
        if (!cleanIds.length && sortedTopics[idx % sortedTopics.length]) {
          cleanIds.push(sortedTopics[idx % sortedTopics.length].topicId);
        }
        return {
          day: idx + 1,
          headline: safeString(d.headline, 100) || `Day ${idx + 1} review`,
          action: safeString(d.action, 340),
          chapterIds: cleanIds,
          includeRetest: idx === 2 ? true : Boolean(d.includeRetest),
        };
      });

      return res.json({
        reasonPattern: safeString(parsed.reasonPattern, 400),
        weakestTopics: weakestTopics.length
          ? weakestTopics
          : sortedTopics.map((t) => ({...t, focusTip: 'Review the animations and rules in this chapter.'})),
        reviewPlan,
      });
    } catch (err) {
      const {status, message} = formatApiError(err);
      return res.status(status).json({error: message});
    }
  });

  // 5. California DMV News Updates via Google Search Grounding
  router.post('/dmv-news', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({
          error: 'Gemini AI is not configured on this server.',
          officialNewsUrl: OFFICIAL_DMV_NEWS_URL,
        });
      }

      const lang = normalizeLang(req.body?.lang);
      const rawTopic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : 'all';
      const topic = rawTopic === 'laws' || rawTopic === 'permits' ? rawTopic : 'all';
      const forceRefresh = Boolean(req.body?.refresh);
      const cacheKey = `${topic}|${lang}`;

      const cached = dmvNewsCache.get(cacheKey);
      if (!forceRefresh && cached && cached.expiresAt > Date.now()) {
        return res.json({
          ...cached,
          cached: true,
          officialNewsUrl: OFFICIAL_DMV_NEWS_URL,
        });
      }

      const todayIso = new Date().toISOString().slice(0, 10);
      const topicFocus =
        topic === 'laws'
          ? 'recent California traffic laws, Vehicle Code updates, speed/camera/parking/safety rules taking effect recently or soon'
          : topic === 'permits'
            ? 'recent California DMV instruction permit, knowledge test, driver license renewal, teen driver, and REAL ID updates'
            : 'the most recent official California DMV news announcements, new California traffic laws, and permit or driver license updates';

      const systemInstruction = [
        'You are a careful California DMV study assistant summarizing real, current California DMV news and traffic law updates using Google Search.',
        'ONLY report real, verifiable updates found in search results. Never invent dates, bill numbers, or rules.',
        'Format your answer cleanly in plain text using this exact structure:',
        'SUMMARY: One concise 1–2 sentence overview.',
        'Then list 3 to 5 updates, each on separate lines starting with:',
        'ITEM: <Short clear headline> | <Month Year or Recent> | <1–2 short sentences explaining what changed for California drivers or permit applicants.>',
        'Do not use markdown bold asterisks or code fences.',
        langPromptRule(lang),
      ].join(' ');

      const prompt = `Today is ${todayIso}. Search the web (prioritizing dmv.ca.gov and official California announcements) for ${topicFocus}. Provide 3 to 5 clear, up-to-date items helpful for someone preparing for a California driver permit or license.`;

      const modelsToTry = [TEXT_MODEL, FALLBACK_TEXT_MODEL];
      let interaction: Awaited<ReturnType<typeof ai.interactions.create>> | null = null;
      let usedModel = TEXT_MODEL;
      let lastErr: unknown = null;

      for (const model of modelsToTry) {
        try {
          usedModel = model;
          interaction = await ai.interactions.create(
            {
              model,
              input: prompt,
              system_instruction: systemInstruction,
              tools: [{type: 'google_search'}],
              ...(model === FALLBACK_TEXT_MODEL ? {generation_config: {thinking_level: 'low'}} : {}),
              store: false,
            },
            {signal: AbortSignal.timeout(25000), maxRetries: 0},
          );
          break;
        } catch (err) {
          lastErr = err;
          const status = getErrorStatus(err);
          // Only fall back to secondary model on transient/quota errors
          if (status !== 429 && status !== 503 && status !== 500 && status !== 504) {
            throw err;
          }
        }
      }

      if (!interaction) {
        const status = getErrorStatus(lastErr);
        const rawMsg = lastErr instanceof Error ? lastErr.message : String(lastErr);
        if (status === 429 || rawMsg.includes('RESOURCE_EXHAUSTED') || rawMsg.includes('exceeded your current quota')) {
          return res.status(429).json({
            error:
              'Google Search grounding is currently out of quota on this free-tier API key. To fetch live Google Search results, switch to a billing-enabled key in Settings > Secrets, or open the official California DMV Newsroom link below.',
            quotaExceeded: true,
            officialNewsUrl: OFFICIAL_DMV_NEWS_URL,
          });
        }
        throw lastErr;
      }

      // Extract grounded web citation URLs from model_output annotations and google_search_result steps
      const sourcesByUrl = new Map<string, {title: string; url: string}>();
      for (const step of interaction.steps ?? []) {
        if (step.type === 'model_output') {
          for (const block of step.content ?? []) {
            if (block.type === 'text') {
              for (const ann of block.annotations ?? []) {
                if (ann.type === 'url_citation' && isSafeHttpUrl(ann.url) && !sourcesByUrl.has(ann.url)) {
                  const host = new URL(ann.url).hostname.replace(/^www\./, '');
                  sourcesByUrl.set(ann.url, {
                    title: safeString(ann.title, 120) || host,
                    url: ann.url,
                  });
                }
              }
            }
          }
        } else if (step.type === 'google_search_result' && Array.isArray(step.result)) {
          for (const entry of step.result) {
            if (entry && typeof entry === 'object' && 'url' in entry && isSafeHttpUrl(entry.url) && !sourcesByUrl.has(entry.url)) {
              const titleVal = 'title' in entry ? safeString(entry.title, 120) : '';
              const host = new URL(entry.url).hostname.replace(/^www\./, '');
              sourcesByUrl.set(entry.url, {
                title: titleVal || host,
                url: entry.url,
              });
            }
          }
        }
      }

      const rawText = (interaction.output_text ?? '').trim();
      let summary = '';
      const items: Array<{headline: string; details: string; date?: string}> = [];

      for (const rawLine of rawText.split(/\r?\n/)) {
        const line = rawLine.trim();
        if (!line) continue;
        if (/^SUMMARY:/i.test(line)) {
          summary = safeString(line.replace(/^SUMMARY:\s*/i, ''), 420);
        } else if (/^ITEM:/i.test(line)) {
          const body = line.replace(/^ITEM:\s*/i, '');
          const parts = body.split('|').map((p) => p.trim());
          if (parts.length >= 3) {
            items.push({
              headline: safeString(parts[0], 160),
              date: safeString(parts[1], 60),
              details: safeString(parts.slice(2).join(' — '), 460),
            });
          } else if (parts.length === 2) {
            items.push({
              headline: safeString(parts[0], 160),
              details: safeString(parts[1], 460),
            });
          } else if (parts[0]) {
            items.push({
              headline: safeString(parts[0], 160),
              details: '',
            });
          }
        }
      }

      if (!items.length && rawText) {
        // Fallback plain-text paragraph parsing if model didn't follow ITEM: lines strictly
        const fallbackLines = rawText
          .split(/\r?\n/)
          .map((l) => l.replace(/^[-•*\d.)\s]+/, '').trim())
          .filter(Boolean);
        if (!summary && fallbackLines.length) {
          summary = safeString(fallbackLines[0], 420);
        }
        for (const l of fallbackLines.slice(1, 6)) {
          items.push({headline: safeString(l, 220), details: ''});
        }
      }

      const entry: DmvNewsCacheEntry = {
        fetchedAt: new Date().toISOString(),
        expiresAt: Date.now() + DMV_NEWS_TTL_MS,
        topic,
        lang,
        summary: summary || safeString(rawText, 400),
        items: items.slice(0, 6),
        sources: Array.from(sourcesByUrl.values()).slice(0, 8),
        model: usedModel,
      };
      dmvNewsCache.set(cacheKey, entry);

      return res.json({
        ...entry,
        cached: false,
        officialNewsUrl: OFFICIAL_DMV_NEWS_URL,
      });
    } catch (err) {
      const {status, message} = formatApiError(err);
      return res.status(status).json({
        error: message,
        officialNewsUrl: OFFICIAL_DMV_NEWS_URL,
      });
    }
  });

  return router;
}

const STATIC_TEXT_FILES: Record<string, string> = {
  'index.html': 'text/html; charset=utf-8',
  'test.html': 'text/html; charset=utf-8',
  'ai-layer.js': 'application/javascript; charset=utf-8',
  'ai-layer.css': 'text/css; charset=utf-8',
};

function isDataPackFile(fileName: string): boolean {
  return (fileName.startsWith('narration-') || fileName.startsWith('video-')) && fileName.endsWith('.json');
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({limit: '8mb'}));

  // AI API routes (server-side Gemini only)
  app.use('/api/ai', createApiRouter());

  // Determine static root: dist/ in production if present, otherwise project root
  const distDir = path.resolve(__dirname, 'dist');
  const staticRoot = IS_PROD && fs.existsSync(path.join(distDir, 'index.html')) ? distDir : __dirname;

  // Serve the exact HTML pages, AI layer files, and binary JSON data packs verbatim
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      return next();
    }
    const urlPath = (req.url || '/').split('?')[0];
    const fileName = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    if (!fileName || fileName.includes('..') || fileName.includes('/') || fileName.includes('\\')) {
      return next();
    }

    const staticMime = STATIC_TEXT_FILES[fileName];
    const dataPack = isDataPackFile(fileName);
    if (!staticMime && !dataPack) {
      return next();
    }

    const resolvedPath = path.resolve(staticRoot, fileName);
    if (!resolvedPath.startsWith(staticRoot + path.sep) || !fs.existsSync(resolvedPath)) {
      return next();
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', staticMime || 'application/json; charset=utf-8');
    if (req.method === 'HEAD') {
      const stat = fs.statSync(resolvedPath);
      res.setHeader('Content-Length', String(stat.size));
      return res.end();
    }
    fs.createReadStream(resolvedPath).pipe(res);
  });

  if (!IS_PROD) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'custom',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Driver's Seat server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
