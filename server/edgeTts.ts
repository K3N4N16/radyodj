import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import type { EdgeNeuralVoiceId } from '../src/types/radio';

const ALLOWED_EDGE_VOICES = new Set<EdgeNeuralVoiceId>([
  'tr-TR-EmelNeural',
  'tr-TR-AhmetNeural',
]);

interface CachedClip {
  audioBase64: string;
  createdAt: number;
}

const CACHE_TTL_MS = 30 * 60_000;
const MAX_CACHE_ENTRIES = 150;
const EDGE_SINGLE_TIMEOUT_MS = 7_500;
const edgeAudioCache = new Map<string, CachedClip>();

function sanitizeForEdgeTts(text: string): string {
  return String(text || '')
    .replace(/[<>]/g, ' ')
    .replace(/[\r\n]+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1800);
}

export function normalizeEdgeVoice(raw?: unknown): EdgeNeuralVoiceId {
  if (typeof raw === 'string' && ALLOWED_EDGE_VOICES.has(raw as EdgeNeuralVoiceId)) {
    return raw as EdgeNeuralVoiceId;
  }
  return 'tr-TR-EmelNeural';
}

function splitTextForParallelSynthesis(clean: string, maxChunkLen = 220, maxChunks = 4): string[] {
  if (clean.length <= maxChunkLen) return [clean];
  const sentences = clean
    .split(/(?<=[.!?…])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (sentences.length <= 1) return [clean];

  const chunks: string[] = [];
  let current = '';
  for (const s of sentences) {
    if (current && current.length + 1 + s.length > maxChunkLen && chunks.length + 1 < maxChunks) {
      chunks.push(current);
      current = s;
    } else {
      current = current ? `${current} ${s}` : s;
    }
  }
  if (current) chunks.push(current);
  return chunks.length > 0 ? chunks : [clean];
}

async function synthesizeSingleChunkRaw(params: {
  text: string;
  voiceUsed: EdgeNeuralVoiceId;
  rateStr: string;
  pitchStr: string;
}): Promise<Buffer> {
  const cacheKey = `${params.voiceUsed}|${params.rateStr}|${params.pitchStr}|${params.text}`;
  const now = Date.now();
  const cached = edgeAudioCache.get(cacheKey);
  if (cached && now - cached.createdAt < CACHE_TTL_MS) {
    return Buffer.from(cached.audioBase64, 'base64');
  }

  const synthPromise = (async () => {
    const tts = new MsEdgeTTS();
    await tts.setMetadata(params.voiceUsed, OUTPUT_FORMAT.AUDIO_24KHZ_48KBITRATE_MONO_MP3);
    const { audioStream } = tts.toStream(params.text, {
      rate: params.rateStr,
      pitch: params.pitchStr,
    });

    const chunks: Buffer[] = [];
    try {
      for await (const chunk of audioStream) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
      }
    } finally {
      try {
        tts.close();
      } catch {
        // ignore close errors
      }
    }

    const buf = Buffer.concat(chunks);
    if (buf.length < 128) {
      throw new Error('EDGE_TTS_EMPTY_AUDIO');
    }
    return buf;
  })();

  const timeoutPromise = new Promise<never>((_, reject) => {
    setTimeout(() => reject(new Error('EDGE_TTS_TIMEOUT')), EDGE_SINGLE_TIMEOUT_MS);
  });

  const buf = await Promise.race([synthPromise, timeoutPromise]);
  edgeAudioCache.set(cacheKey, { audioBase64: buf.toString('base64'), createdAt: now });
  if (edgeAudioCache.size > MAX_CACHE_ENTRIES) {
    for (const [k, v] of edgeAudioCache.entries()) {
      if (now - v.createdAt > CACHE_TTL_MS || edgeAudioCache.size > MAX_CACHE_ENTRIES) {
        edgeAudioCache.delete(k);
        if (edgeAudioCache.size <= MAX_CACHE_ENTRIES) break;
      }
    }
  }
  return buf;
}

export async function synthesizeEdgeNeuralSpeech(params: {
  cleanText: string;
  voiceId?: unknown;
  ratePct?: unknown;
  pitchHz?: unknown;
}): Promise<{
  audioBase64: string;
  mimeType: 'audio/mpeg';
  voiceUsed: EdgeNeuralVoiceId;
}> {
  const clean = sanitizeForEdgeTts(params.cleanText);
  if (!clean) {
    throw new Error('EDGE_TTS_EMPTY_TEXT');
  }

  const voiceUsed = normalizeEdgeVoice(params.voiceId);
  const rawRate = Number(params.ratePct);
  const rateNum = Number.isFinite(rawRate) ? Math.max(-25, Math.min(25, Math.round(rawRate))) : 4;
  const rawPitch = Number(params.pitchHz);
  const pitchNum = Number.isFinite(rawPitch) ? Math.max(-15, Math.min(15, Math.round(rawPitch))) : 0;

  const rateStr = `${rateNum >= 0 ? '+' : ''}${rateNum}%`;
  const pitchStr = `${pitchNum >= 0 ? '+' : ''}${pitchNum}Hz`;

  const wholeCacheKey = `${voiceUsed}|${rateStr}|${pitchStr}|${clean}`;
  const now = Date.now();
  const wholeCached = edgeAudioCache.get(wholeCacheKey);
  if (wholeCached && now - wholeCached.createdAt < CACHE_TTL_MS) {
    return { audioBase64: wholeCached.audioBase64, mimeType: 'audio/mpeg', voiceUsed };
  }

  const parts = splitTextForParallelSynthesis(clean, 220, 4);
  const buffers = await Promise.all(
    parts.map((part) =>
      synthesizeSingleChunkRaw({
        text: part,
        voiceUsed,
        rateStr,
        pitchStr,
      })
    )
  );
  const merged = Buffer.concat(buffers);
  const audioBase64 = merged.toString('base64');

  edgeAudioCache.set(wholeCacheKey, { audioBase64, createdAt: now });
  if (edgeAudioCache.size > MAX_CACHE_ENTRIES) {
    for (const [k, v] of edgeAudioCache.entries()) {
      if (now - v.createdAt > CACHE_TTL_MS || edgeAudioCache.size > MAX_CACHE_ENTRIES) {
        edgeAudioCache.delete(k);
        if (edgeAudioCache.size <= MAX_CACHE_ENTRIES) break;
      }
    }
  }

  return {
    audioBase64,
    mimeType: 'audio/mpeg',
    voiceUsed,
  };
}

export async function synthesizeEdgeNeuralDialogueParallel(
  lines: Array<{
    cleanText: string;
    voiceId?: unknown;
    ratePct?: unknown;
    pitchHz?: unknown;
  }>,
  concurrency = 4
): Promise<Buffer> {
  const validLines = lines.filter((l) => sanitizeForEdgeTts(l.cleanText).length > 0);
  if (validLines.length === 0) {
    throw new Error('EDGE_TTS_EMPTY_TEXT');
  }

  const results: Buffer[] = new Array(validLines.length);
  const safeConcurrency = Math.max(1, Math.min(6, concurrency));

  for (let start = 0; start < validLines.length; start += safeConcurrency) {
    const slice = validLines.slice(start, start + safeConcurrency);
    const chunkBufs = await Promise.all(
      slice.map(async (item) => {
        const res = await synthesizeEdgeNeuralSpeech(item);
        return Buffer.from(res.audioBase64, 'base64');
      })
    );
    chunkBufs.forEach((b, offset) => {
      results[start + offset] = b;
    });
  }

  return Buffer.concat(results);
}
