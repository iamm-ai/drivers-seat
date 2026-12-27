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

// Dedicated v1beta client for Gemini Decisions API (gemini-decision-2)
const decisionsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {headers: {'User-Agent': 'aistudio-build'}},
});

const TEXT_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_TEXT_MODEL = 'gemini-4-hydrogen';
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const TRANSCRIBE_MODEL = 'gemini-3.5-transcribe';
const DECISION_MODEL = 'gemini-decision-2';

type ChatRole = 'fast' | 'general' | 'deep' | 'interactive';
const CHAT_ROLE_CONFIG: Record<
  ChatRole,
  {model: string; label: string; styleInstruction: string}
> = {
  fast: {
    model: 'gemini-3.5-flash-lite',
    label: 'Quick Tutor · Fast',
    styleInstruction:
      'Keep your answer super crisp and direct: 2 short sentences max focusing on the exact California DMV rule or number.',
  },
  general: {
    model: 'gemini-helium',
    label: 'Driving Coach · General',
    styleInstruction:
      'Answer as a warm, reassuring California driving instructor in 2 to 4 short sentences in plain everyday language.',
  },
  deep: {
    model: 'gemini-helium',
    label: 'CA Law Expert · Deep',
    styleInstruction:
      'Give a thorough, precise California Vehicle Code & Driver Handbook explanation in 3 to 5 concise sentences, calling out edge cases, right-of-way exceptions, and safety numbers.',
  },
  interactive: {
    model: 'gemini-4-hydrogen',
    label: 'Scenario Drill · Interactive',
    styleInstruction:
      'Answer concisely in 2 to 3 short sentences, then end with 1 short real-world California road check question so the student can test their instinct in the next reply.',
  },
};

function normalizeChatRole(value: unknown): ChatRole {
  if (value === 'fast' || value === 'general' || value === 'deep' || value === 'interactive') {
    return value;
  }
  return 'general';
}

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
  model?: string;
  response_format: {
    type: 'text';
    mime_type: 'application/json';
    schema: Record<string, unknown>;
  };
}) {
  const primaryModel = params.model || TEXT_MODEL;
  const fallbackQueue = [TEXT_MODEL, FALLBACK_TEXT_MODEL].filter((m, idx, arr) => m !== primaryModel && arr.indexOf(m) === idx);

  const attemptModels = [primaryModel, ...fallbackQueue];
  let lastErr: unknown = null;

  for (let i = 0; i < attemptModels.length; i++) {
    const modelName = attemptModels[i];
    const isLast = i === attemptModels.length - 1;
    try {
      const interaction = await ai.interactions.create(
        {
          model: modelName,
          input: params.input,
          system_instruction: params.system_instruction,
          ...(modelName === FALLBACK_TEXT_MODEL ? {generation_config: {thinking_level: 'low'}} : {}),
          response_format: params.response_format,
          store: false,
        },
        {signal: AbortSignal.timeout(25000), maxRetries: i === 0 ? 1 : 0},
      );
      return Object.assign(interaction, {_modelUsed: modelName});
    } catch (err) {
      lastErr = err;
      if (isLast) throw err;
      const status = getErrorStatus(err);
      const msg = err instanceof Error ? err.message : String(err);
      const canFallback =
        status === 404 ||
        status === 400 ||
        status === 503 ||
        status === 429 ||
        status === 500 ||
        status === 504 ||
        msg.includes('timed out') ||
        msg.includes('aborted') ||
        msg.includes('high demand') ||
        msg.includes('not found') ||
        msg.includes('unsupported');
      if (!canFallback) throw err;
    }
  }
  throw lastErr;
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

type DmvNewsCacheEntry = {
  fetchedAt: string;
  expiresAt: number;
  topic: string;
  lang: LangCode;
  summary: string;
  items: Array<{headline: string; details: string; date?: string; url?: string}>;
  sources: Array<{title: string; url: string}>;
  model: string;
};

const dmvNewsCache = new Map<string, DmvNewsCacheEntry>();
const DMV_NEWS_TTL_MS = 15 * 60 * 1000;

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
        decision: DECISION_MODEL,
        chatRoles: {
          fast: CHAT_ROLE_CONFIG.fast.model,
          general: CHAT_ROLE_CONFIG.general.model,
          deep: CHAT_ROLE_CONFIG.deep.model,
          interactive: CHAT_ROLE_CONFIG.interactive.model,
        },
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

  // 2b. Ask the Instructor (multi-turn Gemini chatbot with selectable role & model routing)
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
      const chatRole = normalizeChatRole(req.body?.role);
      const roleCfg = CHAT_ROLE_CONFIG[chatRole];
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
            .slice(-12)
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
        `Active persona: ${roleCfg.label}.`,
        roleCfg.styleInstruction,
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
        model: roleCfg.model,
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
                description: 'Direct, clear answer matching the active instructor persona.',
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
        answer: safeString(parsed.answer, 1400) || 'I am not completely sure about that detail. Please check the California Driver’s Handbook section below.',
        unsure: Boolean(parsed.unsure),
        dmvRef: ref,
        role: chatRole,
        modelUsed: interaction._modelUsed || roleCfg.model,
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

  // Helper: decode basic HTML entities and strip markup from official DMV feed fields
  function cleanDmvHtmlText(raw: unknown, maxLen: number): string {
    if (typeof raw !== 'string') return '';
    const stripped = raw
      .replace(/<[^>]*>/g, ' ')
      .replace(/&#8217;|&rsquo;/gi, '’')
      .replace(/&#8216;|&lsquo;/gi, '‘')
      .replace(/&#8220;|&ldquo;/gi, '“')
      .replace(/&#8221;|&rdquo;/gi, '”')
      .replace(/&#8211;|&ndash;/gi, '–')
      .replace(/&#8212;|&mdash;/gi, '—')
      .replace(/&#038;|&amp;/gi, '&')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&#(\d+);/g, (_m, code) => {
        const n = Number(code);
        return Number.isFinite(n) && n >= 32 && n <= 126 ? String.fromCharCode(n) : ' ';
      })
      .replace(/\s+/g, ' ')
      .trim();
    return stripped.slice(0, maxLen);
  }

  type RawDmvRelease = {
    title: string;
    date: string;
    url: string;
    excerpt: string;
  };

  async function fetchDmvFeedEndpoint(query: string): Promise<RawDmvRelease[]> {
    // Hardcoded official California DMV WordPress REST endpoint (strict host allowlist, no user-controlled URL)
    const endpoint = `https://www.dmv.ca.gov/portal/wp-json/wp/v2/pages?parent=1542&orderby=date&order=desc&_fields=date,link,title,excerpt&${query}`;
    const resp = await fetch(endpoint, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'DriversSeatCAStudyApp/1.0 (+https://www.dmv.ca.gov)',
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!resp.ok) {
      throw new Error(`DMV feed HTTP ${resp.status}`);
    }
    const text = await resp.text();
    if (text.length > 500_000) {
      throw new Error('DMV feed payload too large');
    }
    const parsed = JSON.parse(text) as unknown;
    if (!Array.isArray(parsed)) return [];
    const results: RawDmvRelease[] = [];
    for (const row of parsed) {
      if (!row || typeof row !== 'object') continue;
      const rec = row as {
        date?: unknown;
        link?: unknown;
        title?: {rendered?: unknown};
        excerpt?: {rendered?: unknown};
      };
      if (!isAllowedDmvUrl(rec.link)) continue;
      const title = cleanDmvHtmlText(rec.title?.rendered, 180);
      if (!title) continue;
      const rawDate = typeof rec.date === 'string' ? rec.date.slice(0, 10) : '';
      const excerpt = cleanDmvHtmlText(rec.excerpt?.rendered, 420);
      results.push({title, date: rawDate, url: rec.link, excerpt});
    }
    return results;
  }

  function formatDmvDate(isoDate: string): string {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return 'Recent';
    const d = new Date(`${isoDate}T12:00:00Z`);
    if (Number.isNaN(d.getTime())) return isoDate;
    return d.toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'});
  }

  function isOfficeClosureNotice(title: string): boolean {
    return /\b(office to close|office reopens|office reopening|temporarily closed|reopening postponed)\b/i.test(title);
  }

  async function fetchOfficialDmvReleases(topic: 'all' | 'laws' | 'permits'): Promise<RawDmvRelease[]> {
    const queries =
      topic === 'laws'
        ? ['per_page=15&search=law', 'per_page=15&search=regulations', 'per_page=20']
        : topic === 'permits'
          ? ['per_page=15&search=license', 'per_page=15&search=teen', 'per_page=20']
          : ['per_page=25'];

    const settled = await Promise.allSettled(queries.map((q) => fetchDmvFeedEndpoint(q)));
    const byUrl = new Map<string, RawDmvRelease>();
    for (const res of settled) {
      if (res.status === 'fulfilled') {
        for (const item of res.value) {
          if (!byUrl.has(item.url)) {
            byUrl.set(item.url, item);
          }
        }
      }
    }

    const allItems = Array.from(byUrl.values()).sort((a, b) => b.date.localeCompare(a.date));
    if (!allItems.length) {
      throw new Error('Official California DMV Newsroom feed returned no items.');
    }

    // Prioritize statewide law, permit, safety, and digital service announcements over routine single-office closures
    const nonClosures = allItems.filter((item) => !isOfficeClosureNotice(item.title));
    const closures = allItems.filter((item) => isOfficeClosureNotice(item.title));
    const prioritized = [...nonClosures, ...closures.slice(0, 2)];

    if (topic === 'laws') {
      const lawMatches = prioritized.filter((item) =>
        /\b(law|laws|regulation|regulations|safety|autonomous|enforcement|vehicle|scam|traffic|speed|act)\b/i.test(
          `${item.title} ${item.excerpt}`,
        ),
      );
      return (lawMatches.length >= 3 ? lawMatches : prioritized).slice(0, 8);
    }

    if (topic === 'permits') {
      const permitMatches = prioritized.filter((item) =>
        /\b(permit|license|teen|driver|real id|digital|name|online|test|safer|renew)\b/i.test(
          `${item.title} ${item.excerpt}`,
        ),
      );
      return (permitMatches.length >= 3 ? permitMatches : prioritized).slice(0, 8);
    }

    return prioritized.slice(0, 8);
  }

  // 5. California DMV News Updates via Official CA DMV Newsroom Feed + Free-Tier Gemini Summary
  router.post('/dmv-news', async (req: Request, res: Response) => {
    try {
      const lang = normalizeLang(req.body?.lang);
      const rawTopic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : 'all';
      const topic: 'all' | 'laws' | 'permits' =
        rawTopic === 'laws' || rawTopic === 'permits' ? rawTopic : 'all';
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

      // Step 1: Fetch real official California DMV news releases directly from www.dmv.ca.gov (free, no search quota)
      const releases = await fetchOfficialDmvReleases(topic);
      const sources = releases.slice(0, 6).map((r) => ({title: r.title, url: r.url}));

      // Fallback summary directly from official feed if Gemini key is absent or temporarily busy
      const buildDirectFeedFallback = () => ({
        summary: 'Latest official announcements fetched directly from the California DMV Newsroom.',
        items: releases.slice(0, 5).map((r) => ({
          headline: r.title,
          date: formatDmvDate(r.date),
          details: r.excerpt || 'Open the official California DMV press release below for full details.',
          url: r.url,
        })),
        model: 'dmv-official-feed',
      });

      let summary = '';
      let items: Array<{headline: string; details: string; date?: string; url?: string}> = [];
      let usedModel = TEXT_MODEL;

      if (process.env.GEMINI_API_KEY) {
        try {
          const feedListText = releases
            .slice(0, 6)
            .map(
              (r, idx) =>
                `[${idx}] (${formatDmvDate(r.date)}) ${r.title}\nExcerpt: ${r.excerpt || 'Official California DMV news release.'}`,
            )
            .join('\n\n');

          const systemInstruction = [
            'You are a helpful California DMV permit study assistant summarizing official press releases fetched directly from dmv.ca.gov.',
            'ONLY use facts stated in the provided official DMV releases. Never invent laws, fines, dates, or statistics.',
            'Pick the 4 to 5 most useful updates for California drivers and permit learners.',
            'Keep each item concise (1 to 2 short plain sentences) and map sourceIndex to the exact [index] of the source release.',
            langPromptRule(lang),
          ].join(' ');

          const interaction = await createTextInteraction({
            input: `Topic filter: ${topic}\n\nOfficial California DMV Newsroom releases:\n${feedListText}`,
            system_instruction: systemInstruction,
            response_format: {
              type: 'text',
              mime_type: 'application/json',
              schema: {
                type: 'object',
                properties: {
                  summary: {
                    type: 'string',
                    description: '1 to 2 concise sentences giving an overview of these official California DMV updates.',
                  },
                  items: {
                    type: 'array',
                    items: {
                      type: 'object',
                      properties: {
                        headline: {type: 'string'},
                        date: {type: 'string'},
                        details: {type: 'string'},
                        sourceIndex: {type: 'integer'},
                      },
                      required: ['headline', 'date', 'details', 'sourceIndex'],
                    },
                  },
                },
                required: ['summary', 'items'],
              },
            },
          });

          const parsed = JSON.parse((interaction.output_text ?? '{}').trim()) as {
            summary?: string;
            items?: Array<{headline?: string; date?: string; details?: string; sourceIndex?: number}>;
          };

          summary = safeString(parsed.summary, 420);
          items = (parsed.items ?? [])
            .slice(0, 5)
            .map((it) => {
              const srcIdx =
                typeof it.sourceIndex === 'number' &&
                Number.isInteger(it.sourceIndex) &&
                it.sourceIndex >= 0 &&
                it.sourceIndex < releases.length
                  ? it.sourceIndex
                  : -1;
              const matched = srcIdx >= 0 ? releases[srcIdx] : null;
              return {
                headline: safeString(it.headline, 170) || matched?.title || '',
                date: safeString(it.date, 50) || (matched ? formatDmvDate(matched.date) : 'Recent'),
                details: safeString(it.details, 460),
                url: matched && isAllowedDmvUrl(matched.url) ? matched.url : undefined,
              };
            })
            .filter((it) => Boolean(it.headline));
        } catch {
          const direct = buildDirectFeedFallback();
          summary = direct.summary;
          items = direct.items;
          usedModel = direct.model;
        }
      } else {
        const direct = buildDirectFeedFallback();
        summary = direct.summary;
        items = direct.items;
        usedModel = direct.model;
      }

      if (!items.length) {
        const direct = buildDirectFeedFallback();
        summary = summary || direct.summary;
        items = direct.items;
      }

      const entry: DmvNewsCacheEntry = {
        fetchedAt: new Date().toISOString(),
        expiresAt: Date.now() + DMV_NEWS_TTL_MS,
        topic,
        lang,
        summary: summary || 'Latest official announcements from the California DMV Newsroom.',
        items: items.slice(0, 5),
        sources,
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
        error: message || 'Could not reach the California DMV Newsroom feed right now.',
        officialNewsUrl: OFFICIAL_DMV_NEWS_URL,
      });
    }
  });

  // 6. Calibrated Chapter Readiness, Difficulty Tier & Mastery Rubric via Gemini Decisions API (gemini-decision-2)
  router.post('/decision', async (req: Request, res: Response) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(503).json({error: 'Gemini Decisions API is not configured on this server.'});
      }

      const chapterTitle = safeString(req.body?.chapterTitle, 160);
      const chapterSummary = safeString(req.body?.chapterSummary, 2400);
      const studentExplanation = safeString(req.body?.studentExplanation, 1200);

      if (!chapterTitle) {
        return res.status(400).json({error: 'Missing chapterTitle.'});
      }
      if (studentExplanation.length < 5) {
        return res.status(400).json({
          error: 'Write at least one short sentence explaining the rule so it can be scored.',
        });
      }

      const evaluationInput = [
        `California DMV Study Book Chapter: ${chapterTitle}`,
        chapterSummary ? `Official Chapter Reference Summary:\n${chapterSummary}` : '',
        `Student's Rule Recall / Explanation:\n${studentExplanation}`,
      ]
        .filter(Boolean)
        .join('\n\n');

      const result = await decisionsAi.decisions.create({
        model: DECISION_MODEL,
        input: evaluationInput,
        questions: {
          exam_ready: {
            type: 'noul',
            instructions:
              'Decide whether the student explanation is accurate according to the California Driver Handbook and ready for the California DMV permit exam.',
            criteria: {
              true_description: 'Accurate California DMV rule with safe driving action.',
              false_description: 'Incorrect, unsafe, or missing essential California DMV rule details.',
            },
          },
          difficulty_tier: {
            type: 'choice',
            instructions:
              'Classify this student mastery tier for this California DMV chapter based on their explanation.',
            criteria: {
              needs_review:
                'Student missed the core rule, gave an unsafe/wrong California rule, or left major gaps — should bookmark and review this chapter.',
              moderate:
                'Student understands the general idea but omitted key California safety numbers, right-of-way order, or edge conditions.',
              exam_ready:
                'Student stated the accurate California rule clearly with the essential safety details needed to pass the DMV exam.',
            },
          },
          mastery_rubric: {
            type: 'score',
            instructions:
              'Score how complete and accurate the student explanation is against California DMV rules.',
            criteria: [
              'Incorrect, off-topic, or states an unsafe/wrong California driving rule.',
              'Vague or mostly incomplete; shows minimal grasp of the chapter rule.',
              'Partially correct; captures the general idea but misses important conditions or safety numbers.',
              'Accurate California rule with clear safe-driving action, missing only minor detail.',
              'Complete, exam-ready California DMV rule with exact safety numbers, right-of-way, or key exceptions.',
            ],
          },
        },
      });

      const answers = result.answers;
      const examReadyAns = answers?.exam_ready;
      const tierAns = answers?.difficulty_tier;
      const rubricAns = answers?.mastery_rubric;

      if (
        !examReadyAns ||
        examReadyAns.type !== 'noul' ||
        !tierAns ||
        tierAns.type !== 'choice' ||
        !rubricAns ||
        rubricAns.type !== 'score'
      ) {
        return res.status(502).json({
          error: 'Gemini Decisions API returned an incomplete evaluation. Please try again.',
        });
      }

      const yesProb = Number(examReadyAns.noul ?? 0);
      const rawScore = Number(rubricAns.score ?? 0);
      const nearestLevel = Math.max(0, Math.min(4, Math.round(rawScore)));
      const rubricProbs = Array.isArray(rubricAns.probabilities) ? rubricAns.probabilities : [];
      const expectedScore =
        rubricProbs.length > 0
          ? rubricProbs.reduce((sum: number, p: number, idx: number) => sum + Number(p) * idx, 0)
          : rawScore;
      const matchedCriterion =
        (rubricAns.legend && rubricAns.legend[String(nearestLevel)]) || '';

      return res.json({
        model: DECISION_MODEL,
        examReady: {
          answer: yesProb >= 0.5,
          probability: Number(examReadyAns.confidence ?? Math.max(yesProb, 1 - yesProb)),
          yesProbability: yesProb,
          noProbability: Number((1 - yesProb).toFixed(4)),
        },
        difficultyTier: {
          choice: String(tierAns.choice || 'moderate'),
          probability: Number(tierAns.confidence ?? 0),
          probabilities: tierAns.probabilities || {},
        },
        masteryRubric: {
          score: Number(rawScore.toFixed(1)),
          level: nearestLevel,
          maxScore: 4,
          criterion: String(matchedCriterion),
          expectedScore: Number(expectedScore.toFixed(2)),
          probabilities: rubricProbs,
        },
      });
    } catch (err) {
      const {status, message} = formatApiError(err);
      return res.status(status).json({error: message});
    }
  });

  return router;
}

const STATIC_TEXT_FILES: Record<string, string> = {
  'index.html': 'text/html; charset=utf-8',
  'test.html': 'text/html; charset=utf-8',
  'ai-layer.js': 'application/javascript; charset=utf-8',
  'ai-layer.css': 'text/css; charset=utf-8',
  'design.css': 'text/css; charset=utf-8',
  'road-preview.png': 'image/png',
  'three-explorer.js': 'application/javascript; charset=utf-8',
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
    // Rewrite /three-explorer.js to /src/three-explorer.ts in dev so Vite resolves Three.js & TS on the fly
    app.use((req, _res, next) => {
      if ((req.method === 'GET' || req.method === 'HEAD') && req.url) {
        const [pathname, query] = req.url.split('?');
        if (pathname === '/three-explorer.js') {
          req.url = `/src/three-explorer.ts${query ? '?' + query : ''}`;
        }
      }
      next();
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
