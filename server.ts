import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = 3000;

app.use(express.json({ limit: '15mb' }));

// Initialize GoogleGenAI server-side with User-Agent header as required
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

import { VOICES_CATALOG } from './src/data/voices';

// Endpoint: List available voices
app.get('/api/tts/voices', (_req, res) => {
  res.json({ voices: VOICES_CATALOG });
});

// In-memory cache to avoid redundant API calls for identical voice/script/style combinations
const ttsCache = new Map<string, { audioBase64: string; mimeType: string; model: string }>();
const MAX_CACHE_ENTRIES = 60;
let primaryTtsCooldownUntil = 0;

function isQuotaOrRateLimitError(error: any): boolean {
  const rawMsg = String(error?.message || '');
  return (
    error?.status === 429 ||
    rawMsg.includes('"code":429') ||
    rawMsg.includes('RESOURCE_EXHAUSTED') ||
    rawMsg.includes('quota')
  );
}

async function synthesizeWithGemini(
  modelName: string,
  speechPart: Record<string, unknown>,
  geminiBaseVoice: string
) {
  const response = await ai.models.generateContent({
    model: modelName,
    contents: [
      {
        role: 'user',
        parts: [speechPart],
      },
    ],
    config: {
      responseModalities: ['AUDIO'],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: {
            voiceName: geminiBaseVoice,
          },
        },
      },
    },
  });

  const candidate = response.candidates?.[0];
  const candidateParts = candidate?.content?.parts || [];
  const audioPart =
    candidateParts.find(
      (part: any) =>
        part.inlineData && (part.inlineData.mimeType?.startsWith('audio/') || part.inlineData.data)
    ) || candidateParts[0];

  const base64Audio = audioPart?.inlineData?.data;
  const mimeType = audioPart?.inlineData?.mimeType || 'audio/wav';

  if (!base64Audio) {
    throw Object.assign(
      new Error('No audio stream returned from Gemini TTS. Please verify the prompt and try again.'),
      { status: 502, details: candidate?.finishReason || 'NO_AUDIO_PART' }
    );
  }

  return { base64Audio, mimeType, model: modelName };
}

// Endpoint: Generate Speech via Gemini 3.8 Flash TTS (with automatic lite fallback on quota)
app.post('/api/tts/generate', async (req, res) => {
  try {
    const {
      text,
      promptStyle,
      voiceId,
      voiceName = 'Fenrir',
      model = 'gemini-3.8-flash-tts',
    } = req.body;

    if (!text || typeof text !== 'string' || text.trim().length === 0) {
      return res.status(400).json({ error: 'Text script is required.' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY is not configured in the server environment.',
      });
    }

    // Resolve voice profile from catalog
    const lookupKey = voiceId || voiceName;
    const matchedVoice = VOICES_CATALOG.find(
      (v) => v.id === lookupKey || v.baseVoice === lookupKey || v.name === lookupKey
    );

    const geminiBaseVoice = matchedVoice?.baseVoice || voiceName || 'Fenrir';
    const displayVoiceName = matchedVoice
      ? matchedVoice.region
        ? `${matchedVoice.name} (${matchedVoice.region})`
        : matchedVoice.name
      : voiceName;

    const requestedModel =
      model === 'gemini-3.8-flash-lite-tts'
        ? 'gemini-3.8-flash-lite-tts'
        : 'gemini-3.8-flash-tts';

    const cleanText = text.trim();

    // Build speechMetadata style combining dialect directive (for Sudanese voices) & user promptStyle
    const styleParts: string[] = [];
    if (matchedVoice?.dialectDirective) {
      styleParts.push(matchedVoice.dialectDirective);
    }
    if (promptStyle && typeof promptStyle === 'string' && promptStyle.trim().length > 0) {
      styleParts.push(promptStyle.trim());
    }
    const combinedStyle = styleParts.join(' ').trim();

    // Check cache first
    const cacheKey = `${requestedModel}::${geminiBaseVoice}::${cleanText}::${combinedStyle}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      return res.json({
        audioBase64: cached.audioBase64,
        mimeType: cached.mimeType,
        voiceId: matchedVoice?.id || geminiBaseVoice,
        voiceName: displayVoiceName,
        baseVoice: geminiBaseVoice,
        model: cached.model,
        text: cleanText,
        promptStyle: promptStyle || '',
        cached: true,
        generatedAt: new Date().toISOString(),
      });
    }

    // Prepare speech parts with speechMetadata style
    const speechPart: Record<string, unknown> = {
      text: cleanText,
    };

    if (combinedStyle.length > 0) {
      speechPart.speechMetadata = {
        style: combinedStyle,
      };
    }

    // Select active model (skip primary if currently in quota cooldown)
    const initialModel =
      requestedModel === 'gemini-3.8-flash-tts' && Date.now() < primaryTtsCooldownUntil
        ? 'gemini-3.8-flash-lite-tts'
        : requestedModel;

    let result: { base64Audio: string; mimeType: string; model: string };
    let fallbackUsed = initialModel !== requestedModel;

    try {
      result = await synthesizeWithGemini(initialModel, speechPart, geminiBaseVoice);
    } catch (primaryErr: any) {
      if (initialModel === 'gemini-3.8-flash-tts' && isQuotaOrRateLimitError(primaryErr)) {
        const isDailyQuota = String(primaryErr?.message || '').includes('PerDay');
        primaryTtsCooldownUntil = Date.now() + (isDailyQuota ? 15 * 60 * 1000 : 60 * 1000);
        console.warn(
          `[Evertrust Audio Studio] ${initialModel} quota reached; automatically switching to gemini-3.8-flash-lite-tts.`
        );
        result = await synthesizeWithGemini('gemini-3.8-flash-lite-tts', speechPart, geminiBaseVoice);
        fallbackUsed = true;
      } else {
        throw primaryErr;
      }
    }

    // Store in cache
    if (ttsCache.size >= MAX_CACHE_ENTRIES) {
      const oldestKey = ttsCache.keys().next().value;
      if (oldestKey) ttsCache.delete(oldestKey);
    }
    ttsCache.set(cacheKey, {
      audioBase64: result.base64Audio,
      mimeType: result.mimeType,
      model: result.model,
    });

    return res.json({
      audioBase64: result.base64Audio,
      mimeType: result.mimeType,
      voiceId: matchedVoice?.id || geminiBaseVoice,
      voiceName: displayVoiceName,
      baseVoice: geminiBaseVoice,
      model: result.model,
      fallbackUsed,
      text: cleanText,
      promptStyle: promptStyle || '',
      generatedAt: new Date().toISOString(),
    });
  } catch (error: any) {
    const isQuotaError = isQuotaOrRateLimitError(error);
    if (!isQuotaError) {
      console.error('TTS Generation error:', error);
    } else {
      console.warn('TTS rate limit reached across available models.');
    }
    const statusCode = isQuotaError ? 429 : error?.status || 500;
    return res.status(statusCode).json({
      error: isQuotaError
        ? 'تم الوصول للحد الأقصى للطلبات حالياً. يرجى الانتظار بضع ثوانٍ ثم المحاولة مرة أخرى.'
        : error.message || 'An error occurred during audio generation.',
      details: error.status || error.code || null,
    });
  }
});

// Setup Vite middleware in dev or static server in prod
async function startServer() {
  if (process.env.NODE_ENV === 'production') {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(port, '0.0.0.0', () => {
    console.log(`[Evertrust Audio Studio] Server listening on http://0.0.0.0:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
