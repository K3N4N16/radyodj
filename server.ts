import express from 'express';
import http from 'node:http';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import yts from 'yt-search';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { createServer as createViteServer } from 'vite';
import { apiKeyPool } from './server/apiKeyPool';
import { groqClient } from './server/groqClient';
import { registerModules, getLicense } from './server/modules';
import { getAuthStatusSnapshot, registerAuthRoutes, requireAdminAuth, verifyShortSseTicket } from './server/auth';
import { findDirectAudioTrack, streamDirectAudio } from './server/directAudio';
import { broadcaster } from './server/broadcaster';
import { attachGeminiLiveRelay, getLiveVoicesCatalog } from './server/geminiLiveRelay';
import { metarenClient, metarenManager, MetarenWsClient } from './server/metarenClient';
import { synthesizeEdgeNeuralSpeech } from './server/edgeTts';
import {
  buildFreeFallbackLobbyReply,
  LobbyAiProvider,
  LobbyPersonalityMode,
  pickFreeFallbackQuiz,
  runGemInteraction,
  runGemMultiTurnChat,
  runLobbyInteraction,
  transcribeGemVoiceCommand,
} from './server/gemDirector';
import {
  generatePodcastScript,
  sanitizeAndValidatePodcastScript,
  synthesizePodcastAudio,
} from './server/podcastStudio';
import {
  sanitizeRespectfulTurkish,
  stripAudioDirectorTagsForSpeech,
} from './src/constants/audioDirector';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: '16mb' }));
app.use((_req, res, next) => {
  res.setHeader('Permissions-Policy', 'microphone=(self)');
  next();
});

registerAuthRoutes(app);

const PUBLIC_API_EXACT_ROUTES = new Set([
  'GET:/api/auth/status',
  'POST:/api/auth/setup',
  'POST:/api/auth/login',
  'POST:/api/auth/logout',
  'GET:/api/public/state',
  'GET:/api/public/replies',
  'GET:/api/public/stream',
  'POST:/api/public/request',
  'GET:/api/audio/proxy',
  'GET:/api/stream/proxy',
  'GET:/api/broadcast/listen',
  'GET:/api/broadcast/bed/audio',
  'GET:/api/broadcast/playlist.m3u',
  'POST:/api/lobby/command',
  'POST:/api/lobby/heartbeat',
  'GET:/api/lobby/stream',
]);

app.use((req, res, next) => {
  if (
    req.path === '/api/lobby/command' ||
    req.path === '/api/lobby/heartbeat' ||
    req.path.startsWith('/api/public/') ||
    req.path.startsWith('/embed/')
  ) {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, x-lobby-token');
    if (req.method.toUpperCase() === 'OPTIONS') {
      res.status(204).end();
      return;
    }
  }
  next();
});

app.use('/api', (req, res, next) => {
  const key = `${req.method.toUpperCase()}:/api${req.path === '/' ? '' : req.path}`;
  if (PUBLIC_API_EXACT_ROUTES.has(key)) {
    next();
    return;
  }
  requireAdminAuth(req, res, next);
});

registerModules(app, () => getAuthStatusSnapshot().configuredUsernameHint || '');

const ZODIAC_SIGNS = [
  'Koç',
  'Boğa',
  'İkizler',
  'Yengeç',
  'Aslan',
  'Başak',
  'Terazi',
  'Akrep',
  'Yay',
  'Oğlak',
  'Kova',
  'Balık',
];

// Daily in-memory horoscope cache keyed by YYYY-MM-DD:sign to conserve API quota
const horoscopeCache = new Map<
  string,
  {
    sign: string;
    dateLabel: string;
    summary: string;
    love: string;
    career: string;
    luckyNumber: number;
    luckyColor: string;
    recommendedSong: string;
    broadcastScript: string;
  }
>();

function withServerTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`TIMEOUT:${label}`)), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

function extractApiErrorInfo(error: unknown): {
  status: number;
  message: string;
  isQuota: boolean;
  isTimeout: boolean;
} {
  const raw = error instanceof Error ? error.message : String(error);
  const isTimeout = raw.includes('TIMEOUT:');
  if (raw.includes('NO_API_KEY_CONFIGURED')) {
    return {
      status: 503,
      isQuota: false,
      isTimeout: false,
      message:
        'Sunucuda aktif Gemini API anahtarı bulunamadı. .env veya Secrets üzerinden GEMINI_API_KEY_1..10 tanımlayın.',
    };
  }
  const isQuota =
    raw.includes('ALL_POOL_KEYS_EXHAUSTED') ||
    raw.includes('ALL_POOL_TTS_LIMIT_REACHED') ||
    raw.includes('429') ||
    raw.includes('RESOURCE_EXHAUSTED') ||
    raw.toLowerCase().includes('quota');
  if (isQuota) {
    return {
      status: 429,
      isQuota: true,
      isTimeout: false,
      message: raw.includes('ALL_POOL_TTS_LIMIT_REACHED')
        ? 'Tüm Gemini anahtarları anahtar başı 10 TTS ses limitine ulaştı. Ayarlar panelinden sayaçları sıfırlayabilir veya Edge Neural ücretsiz ses ile devam edebilirsiniz.'
        : 'API havuzundaki tüm anahtarların kotası doldu (429). Kısa süre sonra otomatik yenilenir veya Ayarlar sekmesinden bekleme durumunu sıfırlayabilirsiniz.',
    };
  }
  if (isTimeout) {
    return {
      status: 504,
      isQuota: false,
      isTimeout: true,
      message: 'Ses veya metin sunucusu zaman aşımına uğradı; hızlı yedek motora geçildi.',
    };
  }
  return {
    status: 500,
    isQuota: false,
    isTimeout: false,
    message: raw || 'Sunucu hatası oluştu.',
  };
}

const textModelCooldownUntil = new Map<string, number>();

async function generateJsonWithModelFallback<T>(params: {
  ai: GoogleGenAI;
  contents: string;
  schema: Record<string, unknown>;
  preferFast?: boolean;
  timeoutMs?: number;
}): Promise<T> {
  const orderedModels = params.preferFast
    ? ([
        'gemini-3.5-flash-lite',
        'gemini-2.5-flash',
        'gemini-3.1-flash-lite',
        'gemini-4-hydrogen',
      ] as const)
    : ([
        'gemini-3.5-flash-lite',
        'gemini-2.5-flash',
        'gemini-4-hydrogen',
        'gemini-3.1-flash-lite',
      ] as const);
  const now = Date.now();
  const readyModels = orderedModels.filter(
    (m) => (textModelCooldownUntil.get(m) || 0) <= now
  );
  const models = readyModels.length > 0 ? readyModels : orderedModels;
  let lastError: unknown;
  const perCallTimeoutMs = params.timeoutMs ?? 7500;

  for (const model of models) {
    try {
      const config: Record<string, unknown> = {
        responseMimeType: 'application/json',
        responseSchema: params.schema,
      };
      if (!model.startsWith('gemini-2.5-')) {
        config.thinkingConfig = {
          thinkingLevel:
            model === 'gemini-4-hydrogen' ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL,
        };
      }

      const response = await withServerTimeout(
        params.ai.models.generateContent({
          model,
          contents: params.contents,
          config,
        }),
        perCallTimeoutMs,
        model
      );

      return JSON.parse((response.text ?? '{}').trim()) as T;
    } catch (err) {
      lastError = err;
      const errStr = err instanceof Error ? err.message : String(err);
      if (errStr.includes('404') || errStr.includes('NOT_FOUND')) {
        textModelCooldownUntil.set(model, Date.now() + 60 * 60_000);
        continue;
      }
      if (
        errStr.includes('429') ||
        errStr.includes('RESOURCE_EXHAUSTED') ||
        errStr.includes('503')
      ) {
        textModelCooldownUntil.set(model, Date.now() + 10 * 60_000);
        continue;
      }
      if (errStr.includes('TIMEOUT')) {
        textModelCooldownUntil.set(model, Date.now() + 2 * 60_000);
        continue;
      }
      throw err;
    }
  }

  throw lastError;
}

function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function parseArtistAndSong(
  query: string,
  fallbackTitle: string,
  channelName: string
): { artist: string; songName: string } {
  if (query.includes('-')) {
    const [first, ...rest] = query.split('-');
    const artist = first.trim();
    const songName = rest.join('-').trim();
    if (artist && songName) {
      return { artist, songName };
    }
  }
  if (fallbackTitle.includes('-')) {
    const [first, ...rest] = fallbackTitle.split('-');
    return { artist: first.trim(), songName: rest.join('-').trim() };
  }
  return { artist: channelName || 'Bilinmeyen', songName: query.trim() || fallbackTitle };
}

function cleanTextForSpeech(rawText: string): string {
  const { cleanText } = stripAudioDirectorTagsForSpeech(rawText);
  return cleanText
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}]/gu, '')
    .replace(/[✅❌⏭️📢🎧❤️🎵🎤🔍⏱️📋🗑️⏸️▶️🔮☕✨]/g, '')
    .replace(/\n+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeZodiacSign(input?: string): string {
  if (!input || !input.trim()) {
    return ZODIAC_SIGNS[Math.floor(Math.random() * ZODIAC_SIGNS.length)];
  }
  const clean = input
    .trim()
    .toLowerCase()
    .replace(/burcu|burç|yorumu/g, '')
    .trim();
  const matched = ZODIAC_SIGNS.find((s) => s.toLowerCase() === clean || s.toLowerCase().startsWith(clean));
  return matched || ZODIAC_SIGNS[Math.floor(Math.random() * ZODIAC_SIGNS.length)];
}

app.get('/api/pool/status', (_req, res) => {
  res.json({
    ...apiKeyPool.getStatus(),
    groq: groqClient.getStatus(),
  });
});

app.post('/api/pool/reset', (_req, res) => {
  apiKeyPool.resetAllCooldowns(true);
  groqClient.resetCooldowns(true);
  res.json({
    ...apiKeyPool.getStatus(),
    groq: groqClient.getStatus(),
  });
});

function extractYouTubePlaylistId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      const url = new URL(trimmed);
      const listParam = url.searchParams.get('list');
      if (listParam && /^[a-zA-Z0-9_-]{10,64}$/.test(listParam)) {
        return listParam;
      }
    }
  } catch {
    // not a URL
  }
  const match = trimmed.match(/[?&]list=([a-zA-Z0-9_-]{10,64})/);
  if (match) return match[1];
  if (/^(PL|OLAK|UU|LL|FL|RD)[a-zA-Z0-9_-]{8,60}$/.test(trimmed)) {
    return trimmed;
  }
  return null;
}

function extractYouTubeVideoId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      const url = new URL(trimmed);
      const host = url.hostname.replace(/^www\./i, '').toLowerCase();
      if (host === 'youtu.be') {
        const seg = url.pathname.split('/').filter(Boolean)[0] || '';
        if (/^[a-zA-Z0-9_-]{11}$/.test(seg)) return seg;
      }
      if (
        host === 'youtube.com' ||
        host === 'm.youtube.com' ||
        host === 'music.youtube.com' ||
        host === 'youtube-nocookie.com'
      ) {
        const vParam = url.searchParams.get('v');
        if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) return vParam;
        const parts = url.pathname.split('/').filter(Boolean);
        if ((parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') && parts[1]) {
          if (/^[a-zA-Z0-9_-]{11}$/.test(parts[1])) return parts[1];
        }
      }
    }
  } catch {
    // not a valid URL
  }
  return null;
}

function parseTimestampToSeconds(ts?: string): number {
  if (!ts) return 0;
  const parts = ts.trim().split(':').map((n) => Number(n));
  if (parts.some((n) => Number.isNaN(n))) return 0;
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  return 0;
}

async function fetchYouTubePlaylistByListId(
  listId: string,
  limit = 300
): Promise<{
  title: string;
  tracks: Array<ReturnType<typeof mapYtVideoToTrack>>;
}> {
  const safeLimit = Math.max(1, Math.min(500, limit));
  let ytsFallbackTitle = 'YouTube Çalma Listesi';
  let ytsFallbackItems: Array<ReturnType<typeof mapYtVideoToTrack>> = [];
  // 1. Try yt-search first (works fast for playlists up to ~100 tracks)
  try {
    interface YtPlaylistVideo {
      videoId?: string;
      title?: string;
      thumbnail?: string;
      duration?: { timestamp?: string; seconds?: number };
      author?: { name?: string };
    }
    interface YtPlaylistResult {
      title?: string;
      videos?: YtPlaylistVideo[];
    }
    const playlist = (await (yts as unknown as (opts: { listId: string }) => Promise<YtPlaylistResult>)({
      listId,
    })) as YtPlaylistResult;
    const items = (playlist?.videos || [])
      .filter((v) => Boolean(v.videoId))
      .slice(0, safeLimit)
      .map((v) =>
        mapYtVideoToTrack({
          videoId: v.videoId,
          title: v.title,
          url: `https://www.youtube.com/watch?v=${v.videoId}`,
          thumbnail: v.thumbnail,
          timestamp: v.duration?.timestamp,
          seconds: v.duration?.seconds || 0,
          author: v.author,
        })
      );
    if (items.length > 0) {
      ytsFallbackTitle = playlist?.title || ytsFallbackTitle;
      ytsFallbackItems = items;
      // If yt-search already gave fewer than 95 items or meets requested safeLimit, return fast
      if (items.length < 95 || items.length >= safeLimit) {
        return { title: ytsFallbackTitle, tracks: items };
      }
    }
  } catch {
    // yt-search throws on newer YouTube lockupViewModel playlists; fall back cleanly below
  }

  // 2. Fetch YouTube playlist/mix HTML and parse ytInitialData directly
  const rdVideoMatch = listId.match(/^RD(?:AMVM|MM|EM)?([a-zA-Z0-9_-]{11})/);
  const rdSeedVideoId = rdVideoMatch?.[1] || (listId.startsWith('RD') ? listId.slice(2, 13) : '');
  const targetUrl = listId.startsWith('RD') && /^[a-zA-Z0-9_-]{11}$/.test(rdSeedVideoId)
    ? `https://www.youtube.com/watch?v=${encodeURIComponent(rdSeedVideoId)}&list=${encodeURIComponent(listId)}&hl=en`
    : `https://www.youtube.com/playlist?list=${encodeURIComponent(listId)}&hl=en`;

  let data: Record<string, unknown> | null = null;
  let innertubeApiKey = '';
  let innertubeClientVersion = '2.20250101.00.00';
  try {
    const resp = await fetch(targetUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        'Accept-Language': 'tr-TR,tr;q=0.9,en;q=0.8',
      },
      signal: AbortSignal.timeout(8000),
    });
    if (resp.ok) {
      const html = await resp.text();
      const keyMatch = html.match(/"INNERTUBE_API_KEY":"([^"]+)"/);
      if (keyMatch) innertubeApiKey = keyMatch[1];
      const verMatch = html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/);
      if (verMatch) innertubeClientVersion = verMatch[1];
      const match = html.match(/var ytInitialData\s*=\s*(\{.+?\});\s*<\/script>/s);
      if (match) {
        data = JSON.parse(match[1]) as Record<string, unknown>;
      }
    }
  } catch {
    data = null;
  }

  if (!data) {
    if (ytsFallbackItems.length > 0) {
      return { title: ytsFallbackTitle, tracks: ytsFallbackItems };
    }
    if (/^[a-zA-Z0-9_-]{11}$/.test(rdSeedVideoId)) {
      const vRes = await (
        yts as unknown as (opts: { videoId: string }) => Promise<{
          videoId?: string;
          title?: string;
          author?: { name?: string };
        } | null>
      )({ videoId: rdSeedVideoId }).catch(() => null);
      const query = vRes?.title || vRes?.author?.name || rdSeedVideoId;
      const related = await yts(query).catch(() => null);
      const tracks = (related?.videos || [])
        .filter((v) => v.videoId && v.seconds > 20 && v.seconds < 1800)
        .slice(0, Math.min(safeLimit, 30))
        .map((v) => mapYtVideoToTrack(v));
      if (tracks.length > 0) {
        return { title: vRes?.title ? `${vRes.title} Mix` : 'YouTube Mix Listesi', tracks };
      }
    }
    throw new Error('YouTube çalma listesi verisi çözümlenemedi.');
  }
  const collected: Array<ReturnType<typeof mapYtVideoToTrack>> = [];
  const seen = new Set<string>();
  let nextContinuationToken = '';

  const findBadgeTimestamp = (node: unknown): string => {
    if (!node || typeof node !== 'object') return '';
    const obj = node as Record<string, unknown>;
    if (obj.thumbnailBadgeViewModel && typeof obj.thumbnailBadgeViewModel === 'object') {
      const badge = obj.thumbnailBadgeViewModel as { text?: string };
      if (typeof badge.text === 'string' && /^\d+:\d{2}/.test(badge.text.trim())) {
        return badge.text.trim();
      }
    }
    if (Array.isArray(node)) {
      for (const item of node) {
        const found = findBadgeTimestamp(item);
        if (found) return found;
      }
    } else {
      for (const key of Object.keys(obj)) {
        const found = findBadgeTimestamp(obj[key]);
        if (found) return found;
      }
    }
    return '';
  };

  const walk = (node: unknown) => {
    if (!node || typeof node !== 'object' || collected.length >= safeLimit) return;
    const obj = node as Record<string, unknown>;

    if (obj.lockupViewModel && typeof obj.lockupViewModel === 'object') {
      const lv = obj.lockupViewModel as {
        contentId?: string;
        contentImage?: { thumbnailViewModel?: { overlays?: unknown } };
        metadata?: {
          lockupMetadataViewModel?: {
            title?: { content?: string };
            metadata?: {
              contentMetadataViewModel?: {
                metadataRows?: Array<{
                  metadataParts?: Array<{ text?: { content?: string } }>;
                }>;
              };
            };
          };
        };
      };
      const videoId = lv.contentId;
      if (videoId && /^[a-zA-Z0-9_-]{11}$/.test(videoId) && !seen.has(videoId)) {
        seen.add(videoId);
        const title = lv.metadata?.lockupMetadataViewModel?.title?.content || 'YouTube Şarkısı';
        const authorName =
          lv.metadata?.lockupMetadataViewModel?.metadata?.contentMetadataViewModel?.metadataRows?.[0]
            ?.metadataParts?.[0]?.text?.content || '';
        const ts = findBadgeTimestamp(lv.contentImage?.thumbnailViewModel?.overlays);
        collected.push(
          mapYtVideoToTrack({
            videoId,
            title,
            timestamp: ts || undefined,
            seconds: parseTimestampToSeconds(ts),
            author: authorName ? { name: authorName } : undefined,
          })
        );
      }
      return;
    }

    const legacy = (obj.playlistVideoRenderer || obj.playlistPanelVideoRenderer) as
      | {
          videoId?: string;
          title?: { runs?: Array<{ text?: string }>; simpleText?: string };
          lengthSeconds?: string;
          lengthText?: { simpleText?: string };
          shortBylineText?: { runs?: Array<{ text?: string }> };
        }
      | undefined;
    if (legacy && legacy.videoId && !seen.has(legacy.videoId)) {
      seen.add(legacy.videoId);
      const ts = legacy.lengthText?.simpleText || '';
      const secs = Number(legacy.lengthSeconds || 0) || parseTimestampToSeconds(ts);
      collected.push(
        mapYtVideoToTrack({
          videoId: legacy.videoId,
          title: legacy.title?.runs?.[0]?.text || legacy.title?.simpleText || 'YouTube Şarkısı',
          timestamp: ts || undefined,
          seconds: secs,
          author: { name: legacy.shortBylineText?.runs?.[0]?.text || '' },
        })
      );
      return;
    }

    const contRenderer = obj.continuationItemRenderer as
      | { continuationEndpoint?: { continuationCommand?: { token?: string } } }
      | undefined;
    const tok = contRenderer?.continuationEndpoint?.continuationCommand?.token;
    if (tok && !nextContinuationToken) {
      nextContinuationToken = tok;
    }

    if (Array.isArray(node)) {
      for (const item of node) walk(item);
    } else {
      for (const key of Object.keys(obj)) walk(obj[key]);
    }
  };

  walk(data);

  // Follow YouTube playlist continuation pages when playlist has >100 items
  let pageLoops = 0;
  while (
    nextContinuationToken &&
    innertubeApiKey &&
    collected.length < safeLimit &&
    pageLoops < 5
  ) {
    pageLoops += 1;
    const tokenToFetch = nextContinuationToken;
    nextContinuationToken = '';
    try {
      const contResp = await fetch(
        `https://www.youtube.com/youtubei/v1/browse?key=${encodeURIComponent(innertubeApiKey)}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent':
              'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          },
          body: JSON.stringify({
            context: {
              client: {
                clientName: 'WEB',
                clientVersion: innertubeClientVersion,
                hl: 'tr',
                gl: 'TR',
              },
            },
            continuation: tokenToFetch,
          }),
          signal: AbortSignal.timeout(6000),
        }
      );
      if (!contResp.ok) break;
      const contData = (await contResp.json()) as Record<string, unknown>;
      const beforeCount = collected.length;
      walk(contData);
      if (collected.length === beforeCount) break;
    } catch {
      break;
    }
  }

  if (collected.length < ytsFallbackItems.length) {
    return { title: ytsFallbackTitle, tracks: ytsFallbackItems };
  }

  if (collected.length === 0 && /^[a-zA-Z0-9_-]{11}$/.test(rdSeedVideoId)) {
    const vRes = await (
      yts as unknown as (opts: { videoId: string }) => Promise<{
        videoId?: string;
        title?: string;
        author?: { name?: string };
      } | null>
    )({ videoId: rdSeedVideoId }).catch(() => null);
    const query = vRes?.title || vRes?.author?.name || rdSeedVideoId;
    const related = await yts(query).catch(() => null);
    const fallbackTracks = (related?.videos || [])
      .filter((v) => v.videoId && v.seconds > 20 && v.seconds < 1800)
      .slice(0, Math.min(safeLimit, 30))
      .map((v) => mapYtVideoToTrack(v));
    if (fallbackTracks.length > 0) {
      return {
        title: vRes?.title ? `${vRes.title} Mix` : 'YouTube Mix Listesi',
        tracks: fallbackTracks,
      };
    }
  }

  const meta = data?.metadata as
    | { playlistMetadataRenderer?: { title?: string } }
    | undefined;
  const playlistTitle = meta?.playlistMetadataRenderer?.title || ytsFallbackTitle;
  return { title: playlistTitle, tracks: collected };
}

function extractSpotifyEntity(
  input: string
): { type: 'track' | 'album' | 'playlist'; id: string } | null {
  const trimmed = input.trim();
  const uriMatch = trimmed.match(/^spotify:(track|album|playlist):([a-zA-Z0-9]{10,40})$/i);
  if (uriMatch) {
    return {
      type: uriMatch[1].toLowerCase() as 'track' | 'album' | 'playlist',
      id: uriMatch[2],
    };
  }
  const urlMatch = trimmed.match(
    /open\.spotify\.com\/(?:intl-[a-z-]+\/)?(track|album|playlist)\/([a-zA-Z0-9]{10,40})/i
  );
  if (urlMatch) {
    return {
      type: urlMatch[1].toLowerCase() as 'track' | 'album' | 'playlist',
      id: urlMatch[2],
    };
  }
  return null;
}

interface SpotifyTrackSeed {
  title: string;
  artist: string;
  query: string;
  durationSec: number;
  durationLabel: string;
  audioPreviewUrl?: string;
}

function spotifyBase62ToHex(base62: string): string | null {
  const alphabet = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (!base62) return null;
  let value = 0n;
  for (const ch of base62) {
    const idx = alphabet.indexOf(ch);
    if (idx < 0) return null;
    value = value * 62n + BigInt(idx);
  }
  return value.toString(16).padStart(32, '0');
}

async function fetchSpotifyTrackMetadata(
  trackId: string,
  accessToken: string
): Promise<SpotifyTrackSeed | null> {
  const hexId = spotifyBase62ToHex(trackId);
  if (!hexId) return null;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const resp = await fetch(`https://spclient.wg.spotify.com/metadata/4/track/${hexId}`, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      },
      signal: controller.signal,
    });
    if (!resp.ok) return null;
    const md = (await resp.json()) as {
      name?: string;
      duration?: number;
      artist?: Array<{ name?: string }>;
      album?: { artist?: Array<{ name?: string }> };
    };
    const title = (md.name || '').trim();
    if (!title) return null;
    const artist =
      md.artist?.map((a) => a.name).filter(Boolean).join(', ') ||
      md.album?.artist?.map((a) => a.name).filter(Boolean).join(', ') ||
      'Bilinmeyen';
    const sec = Math.round((md.duration || 0) / 1000);
    return {
      title,
      artist,
      query: `${artist} - ${title}`,
      durationSec: sec,
      durationLabel: sec > 0 ? formatDuration(sec) : '—',
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function fetchSpotifyEntity(
  type: 'track' | 'album' | 'playlist',
  id: string,
  maxTracks = 2000
): Promise<{ entityTitle: string; totalCount: number; tracks: SpotifyTrackSeed[] }> {
  const ua =
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
  const embedUrl = `https://open.spotify.com/embed/${type}/${encodeURIComponent(id)}`;
  const resp = await fetch(embedUrl, {
    headers: { 'User-Agent': ua },
  });
  if (!resp.ok) {
    throw new Error(`Spotify içeriği alınamadı (HTTP ${resp.status}).`);
  }
  const html = await resp.text();
  const nextDataMatch = html.match(
    /<script id="__NEXT_DATA__" type="application\/json">(.+?)<\/script>/s
  );
  if (!nextDataMatch) {
    throw new Error('Spotify sayfa verisi okunamadı.');
  }

  const parsed = JSON.parse(nextDataMatch[1]) as {
    props?: {
      pageProps?: {
        state?: {
          settings?: {
            session?: {
              accessToken?: string;
            };
          };
          data?: {
            entity?: {
              title?: string;
              name?: string;
              subtitle?: string;
              duration?: number;
              artists?: Array<{ name?: string }>;
              audioPreview?: { url?: string };
              trackList?: Array<{
                uri?: string;
                title?: string;
                subtitle?: string;
                duration?: number;
                audioPreview?: { url?: string };
              }>;
            };
          };
        };
      };
    };
  };

  const entity = parsed?.props?.pageProps?.state?.data?.entity;
  if (!entity) {
    throw new Error('Spotify şarkı veya liste bilgisi boş döndü.');
  }

  if (type === 'track') {
    const title = entity.title || entity.name || 'Spotify Şarkısı';
    const artist =
      entity.artists
        ?.map((a) => a.name)
        .filter(Boolean)
        .join(', ') ||
      entity.subtitle ||
      'Spotify';
    const sec = Math.round((entity.duration || 0) / 1000);
    return {
      entityTitle: `${artist} - ${title}`,
      totalCount: 1,
      tracks: [
        {
          title,
          artist,
          query: `${artist} - ${title}`,
          durationSec: sec,
          durationLabel: sec > 0 ? formatDuration(sec) : '—',
          audioPreviewUrl: entity.audioPreview?.url,
        },
      ],
    };
  }

  const listTitle = entity.title || entity.name || 'Spotify Listesi';
  const rawList = Array.isArray(entity.trackList) ? entity.trackList : [];
  const embedTracks: SpotifyTrackSeed[] = rawList.map((t) => {
    const title = t.title || 'Spotify Parçası';
    const artist = (t.subtitle || 'Bilinmeyen').replace(/\u00a0/g, ' ');
    const sec = Math.round((t.duration || 0) / 1000);
    return {
      title,
      artist,
      query: `${artist} - ${title}`,
      durationSec: sec,
      durationLabel: sec > 0 ? formatDuration(sec) : '—',
      audioPreviewUrl: t.audioPreview?.url,
    };
  });

  const accessToken = parsed?.props?.pageProps?.state?.settings?.session?.accessToken || '';
  const safeCap = Math.max(100, Math.min(2000, maxTracks));

  // Bypass Spotify embed's 100-track ceiling via spclient playlist/v2 + metadata/4 hydration
  if (type === 'playlist' && accessToken && embedTracks.length >= 90) {
    try {
      const plResp = await fetch(
        `https://spclient.wg.spotify.com/playlist/v2/playlist/${encodeURIComponent(id)}`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            Accept: 'application/json',
            'User-Agent': ua,
          },
        }
      );
      if (plResp.ok) {
        const plData = (await plResp.json()) as {
          length?: number;
          contents?: { items?: Array<{ uri?: string }> };
        };
        const allItems = Array.isArray(plData?.contents?.items) ? plData.contents.items : [];
        const totalInSpotify = Math.max(Number(plData?.length || 0), allItems.length, embedTracks.length);

        if (allItems.length > embedTracks.length) {
          const remainingIds = allItems
            .slice(embedTracks.length, safeCap)
            .map((item) => (typeof item?.uri === 'string' ? item.uri : ''))
            .filter((uri) => uri.startsWith('spotify:track:'))
            .map((uri) => uri.split(':').pop() || '')
            .filter(Boolean);

          const extraTracks: SpotifyTrackSeed[] = [];
          const batchSize = 20;
          for (let i = 0; i < remainingIds.length; i += batchSize) {
            const batch = remainingIds.slice(i, i + batchSize);
            const settled = await Promise.all(
              batch.map((tid) => fetchSpotifyTrackMetadata(tid, accessToken))
            );
            for (const item of settled) {
              if (item) extraTracks.push(item);
            }
          }

          return {
            entityTitle: listTitle,
            totalCount: totalInSpotify,
            tracks: [...embedTracks, ...extraTracks],
          };
        }
      }
    } catch {
      // fall back cleanly to embed tracks
    }
  }

  return {
    entityTitle: listTitle,
    totalCount: embedTracks.length,
    tracks: embedTracks.slice(0, safeCap),
  };
}

function mapYtVideoToTrack(
  video: {
    videoId?: string;
    title?: string;
    url?: string;
    thumbnail?: string;
    image?: string;
    timestamp?: string;
    seconds?: number;
    author?: { name?: string };
  },
  fallbackQuery?: string
) {
  const videoId = video.videoId || '';
  const title = video.title || fallbackQuery || 'Bilinmeyen Şarkı';
  const { artist, songName } = parseArtistAndSong(
    fallbackQuery && fallbackQuery.includes('-') ? fallbackQuery : title,
    title,
    video.author?.name || ''
  );
  const seconds = typeof video.seconds === 'number' ? video.seconds : 0;
  return {
    videoId,
    sorgu: fallbackQuery || title,
    baslik: title,
    sanatci: artist,
    sarkiAdi: songName,
    url: video.url || `https://www.youtube.com/watch?v=${videoId}`,
    thumbnail:
      video.thumbnail || video.image || `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    sure: video.timestamp || formatDuration(seconds),
    saniye: seconds,
  };
}

function resolveDirectAudioWithTimeout(
  query: string,
  artistHint?: string,
  songHint?: string,
  timeoutMs = 4500,
  excludePreviews = false
) {
  return Promise.race([
    findDirectAudioTrack(query, artistHint, songHint, undefined, { excludePreviews }).catch(() => null),
    new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
  ]);
}

app.post('/api/audio/direct', async (req, res) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const artist = typeof req.body?.artist === 'string' ? req.body.artist.trim() : undefined;
    const song = typeof req.body?.song === 'string' ? req.body.song.trim() : undefined;
    const excludePreviews = Boolean(req.body?.excludePreviews);
    const excludeTrackIds = Array.isArray(req.body?.excludeTrackIds)
      ? req.body.excludeTrackIds.filter((v: unknown): v is string => typeof v === 'string').slice(0, 10)
      : undefined;
    if (!query) {
      res.status(400).json({ error: 'Şarkı sorgusu boş olamaz.' });
      return;
    }

    const result = await findDirectAudioTrack(query, artist, song, excludeTrackIds, {
      excludePreviews,
    });
    if (!result) {
      res.status(404).json({ error: 'Doğrudan ses akışı bulunamadı.' });
      return;
    }
    res.json(result);
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Ses akışı çözümlenemedi.',
    });
  }
});

app.get('/api/audio/proxy', async (req, res) => {
  try {
    const trackId = typeof req.query?.trackId === 'string' ? req.query.trackId : '';
    const q = typeof req.query?.q === 'string' ? req.query.q : '';
    await streamDirectAudio(trackId, q, req, res);
  } catch (error) {
    console.error('Audio proxy error:', error);
    if (!res.headersSent) {
      res.status(500).json({ error: 'Ses yayını başlatılamadı.' });
    } else if (!res.writableEnded) {
      res.end();
    }
  }
});

function isSafeExternalStreamUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (
      !host ||
      host === 'localhost' ||
      host === '::1' ||
      host.startsWith('127.') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      host.startsWith('169.254.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
      host.endsWith('.local') ||
      host.endsWith('.internal')
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

app.get('/api/stream/proxy', async (req, res) => {
  const rawUrl = typeof req.query?.url === 'string' ? req.query.url.trim() : '';
  const safeUrl = isSafeExternalStreamUrl(rawUrl);
  if (!safeUrl) {
    res.status(400).json({ error: 'Geçersiz veya desteklenmeyen akış URL adresi.' });
    return;
  }

  const controller = new AbortController();
  const cleanup = () => controller.abort();
  req.on('close', cleanup);

  try {
    const upstreamHeaders: Record<string, string> = {
      'User-Agent': 'OkeysinRadyoDJ/1.0',
      Accept: 'audio/*,*/*;q=0.8',
    };
    if (typeof req.headers.range === 'string') {
      upstreamHeaders.Range = req.headers.range;
    }

    const upstream = await fetch(safeUrl.toString(), {
      method: 'GET',
      headers: upstreamHeaders,
      redirect: 'follow',
      signal: controller.signal,
    });

    const contentType = (upstream.headers.get('content-type') || '').toLowerCase();
    const isIcy = Boolean(upstream.headers.get('icy-name') || upstream.headers.get('icy-metaint'));
    const allowedMime =
      contentType.startsWith('audio/') ||
      contentType.includes('ogg') ||
      contentType.includes('octet-stream') ||
      contentType.includes('mp2t') ||
      contentType.includes('aac') ||
      contentType.includes('mpeg') ||
      isIcy;

    if (!upstream.ok || !allowedMime || !upstream.body) {
      res.status(upstream.ok ? 415 : upstream.status || 502).json({
        error: 'Uzak bağlantı geçerli bir ses/radyo akışı döndürmedi.',
      });
      return;
    }

    res.status(upstream.status);
    res.setHeader('Content-Type', contentType || 'audio/mpeg');
    res.setHeader('Cache-Control', 'no-cache, no-store');
    const acceptRanges = upstream.headers.get('accept-ranges');
    const contentLength = upstream.headers.get('content-length');
    const contentRange = upstream.headers.get('content-range');
    if (acceptRanges) res.setHeader('Accept-Ranges', acceptRanges);
    if (contentLength) res.setHeader('Content-Length', contentLength);
    if (contentRange) res.setHeader('Content-Range', contentRange);

    const reader = upstream.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done || res.writableEnded || controller.signal.aborted) break;
      if (value) {
        const ok = res.write(Buffer.from(value));
        if (!ok) {
          await new Promise<void>((resolve) => res.once('drain', resolve));
        }
      }
    }
    if (!res.writableEnded) res.end();
  } catch (err) {
    if (!controller.signal.aborted) {
      console.error('Stream proxy error:', err);
      if (!res.headersSent) {
        res.status(502).json({ error: 'Harici radyo akışına bağlanılamadı.' });
      } else if (!res.writableEnded) {
        res.end();
      }
    }
  }
});

const EXPLICIT_FOREIGN_ARTIST_OR_LANG_RE =
  /\b(?:the|you|your|my|love|night|feat|ft\.|with|from|coldplay|adele|eminem|rihanna|beyonce|weeknd|taylor\s*swift|shakira|metallica|queen|nirvana|pink\s*floyd|linkin\s*park|bruno\s*mars|billie\s*eilish|imagine\s*dragons|maroon\s*5|ed\s*sheeran|dua\s*lipa|michael\s*jackson|madonna|elton\s*john|david\s*guetta|calvin\s*harris|despacito|shape\s*of\s*you|believer|bohemian|hotel\s*california|english|spanish|french|arabic|kurdish|remix\s+english)\b/i;

const TURKISH_SPECIAL_CHAR_RE = /[çğıöşüÇĞİÖŞÜ]/;

const TURKISH_TRUSTED_CHANNEL_RE =
  /\b(?:netd\s*m[üu]zik|poll\s*production|dmc|esen\s*m[üu]zik|dokuz\s*sekiz|seyhan\s*m[üu]zik|kral\s*m[üu]zik|avrupa\s*m[üu]zik|pasaj\s*m[üu]zik|sony\s*music\s*t[üu]rkiye|do[ğg]an\s*music|t[üu]rk[üu]ola|kalan\s*m[üu]zik|-\s*topic|official)\b/i;

const TURKISH_CONTEXT_HINT_RE =
  /\b(?:t[üu]rk[çc]e|t[üu]rk[üu]|arabesk|pop|slow|damar|m[üu]zik|[şs]ark[ıi]|klip|akustik|canl[ıi]|sezen|tarkan|m[üu]sl[üu]m|ibrahim|ferdi|orhan|duman|teoman|sertab|y[ıi]ld[ıi]z|ebru|hande|g[üu]l[şs]en|kenan|serkan|sibel|volkan|ne[şs]et|bar[ıi][şs]|cem\s*karaca|haluk|mabel|simge|edis|mor\s*ve|ajda|kayahan|bergen|cengiz|koray|melek\s*mosso|semicenk|dedubl[üu]man|madrigal|emircan|pinhani|y[üu]zy[üu]zeyken)\b/i;

const PENALTY_VERSION_RE =
  /\b(?:cover|karaoke|enstr[üu]mantal|instrumental|slowed|reverb|speed\s*up|sped\s*up|nightcore|8d\s*audio|bass\s*boost(?:ed)?|lo-?fi|phonk|acapella|remix|bootleg|mashup|akustik|acoustic|konser|concert|live\s*at|live\s*session|extended|club\s*mix|reaction|tepki|reaksiyon|tutorial|ders|lesson|gameplay|fragman|trailer|b[öo]l[üu]m|full\s*alb[üu]m|1\s*hour|saatlik|mixtape|parody|parodi|tiktok|shorts)\b/i;

function normalizeSearchTokenStr(val: string): string {
  return String(val || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/\u0307/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function shouldPreferTurkishMusic(query: string): boolean {
  const q = String(query || '').trim();
  if (!q) return true;
  if (TURKISH_SPECIAL_CHAR_RE.test(q) || TURKISH_CONTEXT_HINT_RE.test(q)) {
    return true;
  }
  if (EXPLICIT_FOREIGN_ARTIST_OR_LANG_RE.test(q)) {
    return false;
  }
  return true;
}

function scoreVideoCandidate(
  video: {
    videoId?: string;
    title?: string;
    seconds?: number;
    views?: number;
    author?: { name?: string };
  },
  query: string,
  preferTurkish: boolean
): number {
  const titleRaw = String(video.title || '');
  const authorRaw = String(video.author?.name || '');
  const combined = `${titleRaw} ${authorRaw}`;
  const normCombined = normalizeSearchTokenStr(combined);
  const queryTokens = normalizeSearchTokenStr(query)
    .split(' ')
    .filter((t) => t.length >= 2);

  let score = 0;

  // Query token match quality
  let matchedTokens = 0;
  for (const tok of queryTokens) {
    if (normCombined.includes(tok)) {
      matchedTokens += 1;
      score += 18;
    }
  }
  if (queryTokens.length > 0 && matchedTokens === queryTokens.length) {
    score += 24;
  }

  // Standard music video/track duration (1:30 - 7:30)
  const sec = Number(video.seconds || 0);
  if (sec >= 90 && sec <= 450) {
    score += 22;
  } else if (sec >= 60 && sec <= 600) {
    score += 10;
  } else if (sec > 720 || (sec > 0 && sec < 45)) {
    score -= 32;
  }

  // Official / label / topic channel bonus
  if (TURKISH_TRUSTED_CHANNEL_RE.test(authorRaw) || TURKISH_TRUSTED_CHANNEL_RE.test(titleRaw)) {
    score += 22;
  }

  // Penalize covers, karaoke, sped-up, reactions, trailers, hour mixes unless explicitly requested
  const normQuery = normalizeSearchTokenStr(query);
  if (PENALTY_VERSION_RE.test(combined) && !PENALTY_VERSION_RE.test(normQuery)) {
    score -= 65;
  }

  if (preferTurkish) {
    const hasTrSignals =
      TURKISH_SPECIAL_CHAR_RE.test(combined) ||
      TURKISH_CONTEXT_HINT_RE.test(combined) ||
      /\b(?:netd|t[üu]rk[çc]e|klip|m[üu]zik|[şs]ark[ıi])\b/i.test(combined);
    if (hasTrSignals) {
      score += 34;
    } else if (/\b(?:official\s+music\s+video|vevo|english|spanish|hindi|arabic|russian)\b/i.test(combined)) {
      score -= 28;
    }
  }

  const views = Number(video.views || 0);
  if (views > 1_000_000) score += 10;
  else if (views > 100_000) score += 5;

  return score;
}

function rankVideoCandidates<
  T extends {
    videoId?: string;
    title?: string;
    seconds?: number;
    views?: number;
    author?: { name?: string };
  },
>(videos: T[], query: string, preferTurkish: boolean): T[] {
  const uniqueMap = new Map<string, T>();
  for (const v of videos) {
    if (v?.videoId && !uniqueMap.has(v.videoId)) {
      uniqueMap.set(v.videoId, v);
    }
  }
  return Array.from(uniqueMap.values()).sort(
    (a, b) => scoreVideoCandidate(b, query, preferTurkish) - scoreVideoCandidate(a, query, preferTurkish)
  );
}

app.post('/api/search', async (req, res) => {
  try {
    let query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!query) {
      res.status(400).json({ error: 'Şarkı arama sorgusu boş olamaz.' });
      return;
    }

    let audioPreviewUrl: string | undefined;
    const spotifyRef = extractSpotifyEntity(query);
    if (spotifyRef) {
      const sp = await fetchSpotifyEntity(spotifyRef.type, spotifyRef.id);
      if (sp.tracks.length > 0) {
        query = sp.tracks[0].query;
        audioPreviewUrl = sp.tracks[0].audioPreviewUrl;
      }
    }

    const parsedHints = parseArtistAndSong(query, query, '');
    const preferTurkish = shouldPreferTurkishMusic(query);
    const hasExplicitArtist = parsedHints.artist !== 'Bilinmeyen' && query.includes('-');

    const [result, directAudio, trBoostResult] = await Promise.all([
      yts(query).catch(() => null),
      resolveDirectAudioWithTimeout(
        query,
        parsedHints.artist !== 'Bilinmeyen' ? parsedHints.artist : undefined,
        parsedHints.songName
      ),
      preferTurkish && !hasExplicitArtist && !/\bt[üu]rk[çc]e\b/i.test(query)
        ? yts(`${query} türkçe şarkı`).catch(() => null)
        : Promise.resolve(null),
    ]);

    const mergedRaw = [...(result?.videos || []), ...(trBoostResult?.videos || [])];
    const validVideos = mergedRaw.filter(
      (v) => v.videoId && v.seconds > 20 && v.seconds < 1800
    );
    const pool = validVideos.length > 0 ? validVideos : mergedRaw.filter((v) => v.videoId);
    const candidates = rankVideoCandidates(pool, query, preferTurkish);
    const top = candidates[0];

    if (!top) {
      if (directAudio) {
        res.json({
          videoId: '',
          altVideoIds: [],
          directAudioUrl: directAudio.streamUrl,
          directAudioSource: directAudio.source,
          ...(audioPreviewUrl ? { audioPreviewUrl } : {}),
          sorgu: query,
          baslik: `${directAudio.artist} - ${directAudio.title}`,
          sanatci: parsedHints.artist !== 'Bilinmeyen' ? parsedHints.artist : directAudio.artist,
          sarkiAdi: parsedHints.songName || directAudio.title,
          url: directAudio.streamUrl,
          thumbnail: directAudio.thumbnail,
          sure: directAudio.durationLabel,
          saniye: directAudio.durationSec,
        });
        return;
      }
      if (audioPreviewUrl) {
        const spParsed = parseArtistAndSong(query, query, 'Spotify');
        res.json({
          videoId: '',
          altVideoIds: [],
          audioPreviewUrl,
          sorgu: query,
          baslik: query,
          sanatci: spParsed.artist,
          sarkiAdi: spParsed.songName,
          url: audioPreviewUrl,
          thumbnail: '',
          sure: '00:30',
          saniye: 30,
        });
        return;
      }
      res.status(404).json({ error: 'Şarkı bulunamadı.' });
      return;
    }

    const altVideoIds = candidates
      .slice(1, 5)
      .map((v) => v.videoId)
      .filter((id): id is string => Boolean(id && id !== top.videoId));

    const mapped = mapYtVideoToTrack(top, query);
    const isFullDirectAudio = Boolean(
      directAudio && directAudio.source !== 'deezer' && (directAudio.durationSec || 0) >= 60
    );
    const fallbackPreviewUrl =
      audioPreviewUrl ||
      (directAudio && !isFullDirectAudio ? directAudio.streamUrl : undefined);
    res.json({
      ...mapped,
      thumbnail: mapped.thumbnail || directAudio?.thumbnail || '',
      altVideoIds,
      ...(isFullDirectAudio && directAudio
        ? {
            directAudioUrl: directAudio.streamUrl,
            directAudioSource: directAudio.source,
          }
        : {}),
      ...(fallbackPreviewUrl ? { audioPreviewUrl: fallbackPreviewUrl } : {}),
    });
  } catch (error) {
    console.error('YouTube search error:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Şarkı arama sırasında bir hata oluştu.',
    });
  }
});

app.post('/api/search/fallback', async (req, res) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const exclude = new Set<string>(
      Array.isArray(req.body?.excludeVideoIds) ? req.body.excludeVideoIds.map(String) : []
    );
    if (!query) {
      res.status(400).json({ error: 'Sorgu boş.' });
      return;
    }

    const preferTurkish = shouldPreferTurkishMusic(query);
    const directPromise = resolveDirectAudioWithTimeout(query);

    const searchTerms = preferTurkish
      ? [`${query} türkçe official audio`, `${query} şarkı sözleri`, query]
      : [`${query} official audio`, `${query} lyrics`, query];
    for (const term of searchTerms) {
      const result = await yts(term);
      const valid = (result?.videos || []).filter(
        (v) => v.videoId && !exclude.has(v.videoId) && v.seconds > 20 && v.seconds < 1800
      );
      if (valid.length > 0) {
        const ranked = rankVideoCandidates(valid, query, preferTurkish);
        const top = ranked[0];
        const directAudio = await directPromise;
        const isFullDirect = Boolean(
          directAudio && directAudio.source !== 'deezer' && (directAudio.durationSec || 0) >= 60
        );
        res.json({
          ...mapYtVideoToTrack(top, query),
          altVideoIds: ranked.slice(1, 5).map((v) => v.videoId),
          ...(isFullDirect && directAudio
            ? {
                directAudioUrl: directAudio.streamUrl,
                directAudioSource: directAudio.source,
              }
            : {}),
          ...(directAudio && !isFullDirect ? { audioPreviewUrl: directAudio.streamUrl } : {}),
        });
        return;
      }
    }

    const directOnly = await directPromise;
    if (directOnly) {
      res.json({
        videoId: '',
        altVideoIds: [],
        directAudioUrl: directOnly.streamUrl,
        directAudioSource: directOnly.source,
        sorgu: query,
        baslik: `${directOnly.artist} - ${directOnly.title}`,
        sanatci: directOnly.artist,
        sarkiAdi: directOnly.title,
        url: directOnly.streamUrl,
        thumbnail: directOnly.thumbnail,
        sure: directOnly.durationLabel,
        saniye: directOnly.durationSec,
      });
      return;
    }

    res.status(404).json({ error: 'Alternatif YouTube kaydı bulunamadı.' });
  } catch (error) {
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Alternatif arama başarısız.',
    });
  }
});

app.post('/api/spotify/resolve', async (req, res) => {
  try {
    const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    const audioOnly = req.body?.audioOnly !== false;
    const requestedLimit = Number(req.body?.limit);
    const limit =
      Number.isFinite(requestedLimit) && requestedLimit > 0
        ? Math.min(2000, Math.round(requestedLimit))
        : 2000;
    const ref = extractSpotifyEntity(url);
    if (!ref) {
      res.status(400).json({
        error: 'Geçerli bir Spotify şarkı, albüm veya çalma listesi linki girin (open.spotify.com/...).',
      });
      return;
    }

    const sp = await fetchSpotifyEntity(ref.type, ref.id, limit);
    const subset = sp.tracks.slice(0, limit);
    const resolvedTracks: Array<{
      videoId: string;
      altVideoIds?: string[];
      audioPreviewUrl?: string;
      directAudioUrl?: string;
      directAudioSource?: 'soundcloud' | 'deezer' | 'spotify';
      sorgu: string;
      baslik: string;
      sanatci: string;
      sarkiAdi: string;
      url: string;
      thumbnail: string;
      sure: string;
      saniye: number;
    }> = [];

    if (audioOnly) {
      // Pre-resolve direct MP3 audio (SoundCloud full-length) for first 6 tracks for instant audio-only playback.
      // Remaining tracks load lazily right before playing — zero YouTube video iframes created!
      const preResolveCount = Math.min(6, subset.length);
      for (let i = 0; i < preResolveCount; i += 3) {
        const chunk = subset.slice(i, i + 3);
        const batch = await Promise.all(
          chunk.map(async (item) => {
            let directAudioUrl: string | undefined;
            let directThumb = '';
            let directDur = item.durationSec || 0;
            try {
              const found = await resolveDirectAudioWithTimeout(
                item.query,
                item.artist,
                item.title,
                4000,
                true
              );
              if (found) {
                directAudioUrl = found.streamUrl;
                directThumb = found.thumbnail || '';
                if (found.durationSec > 30) directDur = found.durationSec;
              }
            } catch {
              // lazy fallback on playback
            }
            return {
              videoId: '',
              altVideoIds: [],
              ...(item.audioPreviewUrl ? { audioPreviewUrl: item.audioPreviewUrl } : {}),
              ...(directAudioUrl ? { directAudioUrl } : {}),
              directAudioSource: 'spotify' as const,
              sorgu: item.query,
              baslik: item.query,
              sanatci: item.artist,
              sarkiAdi: item.title,
              url,
              thumbnail: directThumb,
              sure: directDur > 0 ? formatDuration(directDur) : item.durationLabel,
              saniye: directDur || 0,
            };
          })
        );
        for (const t of batch) resolvedTracks.push(t);
      }

      for (const item of subset.slice(preResolveCount)) {
        resolvedTracks.push({
          videoId: '',
          altVideoIds: [],
          ...(item.audioPreviewUrl ? { audioPreviewUrl: item.audioPreviewUrl } : {}),
          directAudioSource: 'spotify',
          sorgu: item.query,
          baslik: item.query,
          sanatci: item.artist,
          sarkiAdi: item.title,
          url,
          thumbnail: '',
          sure: item.durationLabel,
          saniye: item.durationSec || 0,
        });
      }
    } else {
      const batchSize = 5;
      const ytSubset = subset.slice(0, 20);
      for (let i = 0; i < ytSubset.length; i += batchSize) {
        const chunk = ytSubset.slice(i, i + batchSize);
        const batchRes = await Promise.all(
          chunk.map(async (item) => {
            try {
              const ytRes = await yts(item.query);
              const vids = (ytRes?.videos || []).filter(
                (v) => v.videoId && v.seconds > 20 && v.seconds < 1500
              );
              const top = vids[0] || ytRes?.videos?.[0];
              if (top) {
                return {
                  ...mapYtVideoToTrack(top, item.query),
                  sanatci: item.artist,
                  sarkiAdi: item.title,
                  altVideoIds: vids.slice(1, 4).map((v) => v.videoId),
                  ...(item.audioPreviewUrl ? { audioPreviewUrl: item.audioPreviewUrl } : {}),
                };
              }
            } catch {
              // fallback to preview-only entry
            }
            return {
              videoId: '',
              altVideoIds: [],
              ...(item.audioPreviewUrl ? { audioPreviewUrl: item.audioPreviewUrl } : {}),
              directAudioSource: 'spotify' as const,
              sorgu: item.query,
              baslik: item.query,
              sanatci: item.artist,
              sarkiAdi: item.title,
              url: item.audioPreviewUrl || url,
              thumbnail: '',
              sure: item.durationLabel,
              saniye: item.durationSec || 30,
            };
          })
        );
        for (const t of batchRes) resolvedTracks.push(t);
      }
    }

    res.json({
      source: 'spotify',
      audioOnly,
      entityType: ref.type,
      playlistTitle: sp.entityTitle,
      totalCount: sp.totalCount || sp.tracks.length,
      loadedCount: resolvedTracks.length,
      tracks: resolvedTracks,
    });
  } catch (error) {
    console.error('Spotify resolve error:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Spotify bağlantısı çözümlenemedi.',
    });
  }
});

app.post('/api/search/multi', async (req, res) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    const limit = Math.max(1, Math.min(50, Number(req.body?.limit || 12)));
    if (!query) {
      res.status(400).json({ error: 'Arama sorgusu boş olamaz.' });
      return;
    }

    const spotifyRef = extractSpotifyEntity(query);
    if (spotifyRef) {
      const sp = await fetchSpotifyEntity(spotifyRef.type, spotifyRef.id);
      const items: Array<
        ReturnType<typeof mapYtVideoToTrack> & { altVideoIds?: string[]; audioPreviewUrl?: string }
      > = [];
      const subset = sp.tracks.slice(0, Math.max(limit, 300));
      const immediateResolveCount = Math.min(12, subset.length);
      for (let i = 0; i < immediateResolveCount; i += 4) {
        const chunk = subset.slice(i, i + 4);
        const batch = await Promise.all(
          chunk.map(async (item) => {
            try {
              const r = await yts(item.query);
              const vids = (r?.videos || []).filter(
                (v) => v.videoId && v.seconds > 20 && v.seconds < 1500
              );
              const top = vids[0] || r?.videos?.[0];
              if (top) {
                return {
                  ...mapYtVideoToTrack(top, item.query),
                  sanatci: item.artist,
                  sarkiAdi: item.title,
                  altVideoIds: vids.slice(1, 4).map((v) => v.videoId),
                  ...(item.audioPreviewUrl ? { audioPreviewUrl: item.audioPreviewUrl } : {}),
                };
              }
            } catch {
              // preserve as lazy-resolvable track below
            }
            return {
              videoId: '',
              altVideoIds: [],
              ...(item.audioPreviewUrl ? { audioPreviewUrl: item.audioPreviewUrl } : {}),
              sorgu: item.query,
              baslik: item.query,
              sanatci: item.artist,
              sarkiAdi: item.title,
              url: item.audioPreviewUrl || '',
              thumbnail: '',
              sure: item.durationLabel,
              saniye: item.durationSec || 0,
            };
          })
        );
        for (const x of batch) items.push(x);
      }
      for (const item of subset.slice(immediateResolveCount)) {
        items.push({
          videoId: '',
          altVideoIds: [],
          ...(item.audioPreviewUrl ? { audioPreviewUrl: item.audioPreviewUrl } : {}),
          sorgu: item.query,
          baslik: item.query,
          sanatci: item.artist,
          sarkiAdi: item.title,
          url: item.audioPreviewUrl || '',
          thumbnail: '',
          sure: item.durationLabel,
          saniye: item.durationSec || 0,
        });
      }
      res.json({
        type: 'playlist',
        source: 'spotify',
        playlistTitle: sp.entityTitle,
        tracks: items,
        playlists: [],
      });
      return;
    }

    const listId = extractYouTubePlaylistId(query);
    if (listId) {
      const playlist = await fetchYouTubePlaylistByListId(listId, Math.max(limit, 300));
      res.json({
        type: 'playlist',
        playlistTitle: playlist.title,
        tracks: playlist.tracks,
        playlists: [],
      });
      return;
    }

    const singleVideoId = extractYouTubeVideoId(query);
    if (singleVideoId) {
      interface YtSingleVideo {
        videoId?: string;
        title?: string;
        url?: string;
        thumbnail?: string;
        image?: string;
        duration?: { timestamp?: string; seconds?: number };
        author?: { name?: string };
      }
      const vRes = await (
        yts as unknown as (opts: { videoId: string }) => Promise<YtSingleVideo | null>
      )({ videoId: singleVideoId }).catch(() => null);
      const track = vRes?.videoId
        ? mapYtVideoToTrack({
            videoId: vRes.videoId,
            title: vRes.title,
            url: vRes.url,
            thumbnail: vRes.thumbnail || vRes.image,
            timestamp: vRes.duration?.timestamp,
            seconds: vRes.duration?.seconds || 0,
            author: vRes.author,
          })
        : null;
      if (track) {
        res.json({
          type: 'search',
          tracks: [track],
          playlists: [],
        });
        return;
      }
    }

    interface YtPlaylistSummary {
      listId?: string;
      title?: string;
      videoCount?: number;
      thumbnail?: string;
      image?: string;
      author?: { name?: string };
    }
    const result = (await yts(query)) as Awaited<ReturnType<typeof yts>> & {
      playlists?: YtPlaylistSummary[];
    };
    const allVideos = (result?.videos || []).filter((v) => Boolean(v.videoId));
    const standardTracks = allVideos.filter((v) => v.seconds > 0 && v.seconds < 1800);
    const tracks = (standardTracks.length > 0 ? standardTracks : allVideos)
      .slice(0, limit)
      .map((v) => mapYtVideoToTrack(v));

    const playlists = (result?.playlists || [])
      .filter((p) => Boolean(p.listId))
      .slice(0, 4)
      .map((p) => ({
        listId: p.listId as string,
        title: p.title || 'YouTube Listesi',
        videoCount: p.videoCount || 0,
        thumbnail: p.thumbnail || p.image || '',
        author: p.author?.name || 'YouTube',
      }));

    res.json({
      type: 'search',
      tracks,
      playlists,
    });
  } catch (error) {
    console.error('YouTube multi search error:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Çoklu şarkı araması başarısız oldu.',
    });
  }
});

app.post('/api/playlist/import-url', async (req, res) => {
  try {
    const rawInput = typeof req.body?.input === 'string' ? req.body.input.trim() : '';
    const limit = Math.max(1, Math.min(500, Number(req.body?.limit || 300)));
    if (!rawInput) {
      res.status(400).json({ error: 'Lütfen bir YouTube/Spotify linki veya şarkı listesi girin.' });
      return;
    }
    if (rawInput.length > 32000) {
      res.status(400).json({ error: 'Girilen liste metni çok uzun (en fazla 32000 karakter).' });
      return;
    }

    const lines = rawInput
      .split(/\r?\n/)
      .map((l: string) => l.trim())
      .filter(Boolean);

    interface YtSingleVideo {
      videoId?: string;
      title?: string;
      url?: string;
      thumbnail?: string;
      image?: string;
      duration?: { timestamp?: string; seconds?: number };
      author?: { name?: string };
    }
    const ytsByVideoId = yts as unknown as (opts: {
      videoId: string;
    }) => Promise<YtSingleVideo | null>;

    // 1. Multi-line pasted list (songs or mixed links)
    if (lines.length >= 2) {
      const limitedLines = lines.slice(0, limit);
      const tracks: Array<
        ReturnType<typeof mapYtVideoToTrack> & { altVideoIds?: string[] }
      > = [];

      const resolveCount = Math.min(6, limitedLines.length);
      for (let i = 0; i < resolveCount; i += 3) {
        const chunk = limitedLines.slice(i, i + 3);
        const batch = await Promise.all(
          chunk.map(async (line: string) => {
            const vidId = extractYouTubeVideoId(line);
            if (vidId) {
              try {
                const vr = await ytsByVideoId({ videoId: vidId });
                if (vr?.videoId) {
                  return mapYtVideoToTrack({
                    videoId: vr.videoId,
                    title: vr.title,
                    url: vr.url,
                    thumbnail: vr.thumbnail || vr.image,
                    timestamp: vr.duration?.timestamp,
                    seconds: vr.duration?.seconds || 0,
                    author: vr.author,
                  });
                }
              } catch {
                // fall through
              }
            }
            try {
              const r = await yts(line);
              const vids = (r?.videos || []).filter((v) => v.videoId && v.seconds > 20 && v.seconds < 1500);
              const top = vids[0] || r?.videos?.[0];
              if (top) {
                return {
                  ...mapYtVideoToTrack(top, line),
                  altVideoIds: vids.slice(1, 4).map((v) => v.videoId),
                };
              }
            } catch {
              // preserve as lazy seed
            }
            const parsed = parseArtistAndSong(line, line, '');
            return {
              videoId: '',
              altVideoIds: [],
              sorgu: line,
              baslik: line,
              sanatci: parsed.artist,
              sarkiAdi: parsed.songName,
              url: '',
              thumbnail: '',
              sure: '—',
              saniye: 0,
            };
          })
        );
        for (const item of batch) tracks.push(item);
      }

      for (const line of limitedLines.slice(resolveCount)) {
        const vidId = extractYouTubeVideoId(line);
        const parsed = parseArtistAndSong(line, line, '');
        tracks.push({
          videoId: vidId || '',
          altVideoIds: [],
          sorgu: line,
          baslik: vidId ? `YouTube Parçası (${vidId})` : line,
          sanatci: parsed.artist,
          sarkiAdi: parsed.songName,
          url: vidId ? `https://www.youtube.com/watch?v=${vidId}` : '',
          thumbnail: vidId ? `https://i.ytimg.com/vi/${vidId}/hqdefault.jpg` : '',
          sure: '—',
          saniye: 0,
        });
      }

      res.json({
        source: 'text_list',
        playlistTitle: 'Yapıştırılan Şarkı Listesi',
        tracks,
      });
      return;
    }

    // 2. Spotify Playlist / Album / Track
    const spotifyRef = extractSpotifyEntity(rawInput);
    if (spotifyRef) {
      const sp = await fetchSpotifyEntity(spotifyRef.type, spotifyRef.id);
      const subset = sp.tracks.slice(0, limit);
      const tracks: Array<
        ReturnType<typeof mapYtVideoToTrack> & { altVideoIds?: string[]; audioPreviewUrl?: string }
      > = [];

      const resolveCount = Math.min(10, subset.length);
      for (let i = 0; i < resolveCount; i += 5) {
        const chunk = subset.slice(i, i + 5);
        const batch = await Promise.all(
          chunk.map(async (item) => {
            try {
              const r = await yts(item.query);
              const vids = (r?.videos || []).filter(
                (v) => v.videoId && v.seconds > 20 && v.seconds < 1500
              );
              const top = vids[0] || r?.videos?.[0];
              if (top) {
                return {
                  ...mapYtVideoToTrack(top, item.query),
                  sanatci: item.artist,
                  sarkiAdi: item.title,
                  altVideoIds: vids.slice(1, 4).map((v) => v.videoId),
                  ...(item.audioPreviewUrl ? { audioPreviewUrl: item.audioPreviewUrl } : {}),
                };
              }
            } catch {
              // preserve lazy seed
            }
            return {
              videoId: '',
              altVideoIds: [],
              ...(item.audioPreviewUrl ? { audioPreviewUrl: item.audioPreviewUrl } : {}),
              sorgu: item.query,
              baslik: item.query,
              sanatci: item.artist,
              sarkiAdi: item.title,
              url: item.audioPreviewUrl || '',
              thumbnail: '',
              sure: item.durationLabel,
              saniye: item.durationSec || 0,
            };
          })
        );
        for (const item of batch) tracks.push(item);
      }

      for (const item of subset.slice(resolveCount)) {
        tracks.push({
          videoId: '',
          altVideoIds: [],
          ...(item.audioPreviewUrl ? { audioPreviewUrl: item.audioPreviewUrl } : {}),
          sorgu: item.query,
          baslik: item.query,
          sanatci: item.artist,
          sarkiAdi: item.title,
          url: item.audioPreviewUrl || '',
          thumbnail: '',
          sure: item.durationLabel,
          saniye: item.durationSec || 0,
        });
      }

      res.json({
        source: 'spotify',
        playlistTitle: sp.entityTitle,
        tracks,
      });
      return;
    }

    // 3. YouTube Playlist / Mix URL or ID
    const listId = extractYouTubePlaylistId(rawInput);
    if (listId) {
      const playlist = await fetchYouTubePlaylistByListId(listId, limit);
      res.json({
        source: 'youtube_playlist',
        playlistTitle: playlist.title,
        tracks: playlist.tracks,
      });
      return;
    }

    // 4. Single YouTube Video URL
    const videoId = extractYouTubeVideoId(rawInput);
    if (videoId) {
      const vr = await ytsByVideoId({ videoId }).catch(() => null);
      if (vr?.videoId) {
        const mapped = mapYtVideoToTrack({
          videoId: vr.videoId,
          title: vr.title,
          url: vr.url,
          thumbnail: vr.thumbnail || vr.image,
          timestamp: vr.duration?.timestamp,
          seconds: vr.duration?.seconds || 0,
          author: vr.author,
        });
        res.json({
          source: 'youtube_video',
          playlistTitle: mapped.baslik,
          tracks: [mapped],
        });
        return;
      }
    }

    // 5. Direct Live Radio / Audio Stream URL (MP3, AAC, OGG, M3U, PLS, Icecast/Shoutcast)
    if (/^https?:\/\//i.test(rawInput)) {
      const safeUrl = isSafeExternalStreamUrl(rawInput);
      if (!safeUrl) {
        res.status(400).json({ error: 'Geçersiz veya izin verilmeyen akış URL adresi.' });
        return;
      }

      let resolvedStreamUrl = safeUrl.toString();
      let streamTitle = safeUrl.hostname.replace(/^www\./, '');
      let isAudioFile = /\.(mp3|aac|ogg|wav|flac|opus|m4a)(\?|$)/i.test(safeUrl.pathname);

      // Parse .m3u / .pls playlist descriptors into underlying stream URL
      if (/\.(m3u8?|pls)(\?|$)/i.test(safeUrl.pathname)) {
        try {
          const descRes = await fetch(resolvedStreamUrl, {
            signal: AbortSignal.timeout(4500),
            headers: { 'User-Agent': 'OkeysinRadyoDJ/1.0' },
          });
          if (descRes.ok) {
            const text = await descRes.text();
            const fileMatch = text.match(/File1\s*=\s*(https?:\/\/[^\s\r\n]+)/i);
            const titleMatch = text.match(/Title1\s*=\s*([^\r\n]+)/i) || text.match(/#EXTINF:[^,]*,([^\r\n]+)/i);
            const lineUrl = fileMatch?.[1] || text.split(/\r?\n/).find((l) => /^https?:\/\//i.test(l.trim()))?.trim();
            if (lineUrl && isSafeExternalStreamUrl(lineUrl)) {
              resolvedStreamUrl = lineUrl;
            }
            if (titleMatch?.[1]?.trim()) {
              streamTitle = titleMatch[1].trim();
            }
          }
        } catch {
          // keep original URL if descriptor probe fails
        }
      } else if (!isAudioFile) {
        // Probe headers cleanly for Icecast / Shoutcast / direct audio MIME
        try {
          const probe = await fetch(resolvedStreamUrl, {
            method: 'GET',
            signal: AbortSignal.timeout(4000),
            headers: { 'User-Agent': 'OkeysinRadyoDJ/1.0', Range: 'bytes=0-1' },
          });
          const ct = (probe.headers.get('content-type') || '').toLowerCase();
          const icyName = probe.headers.get('icy-name');
          if (icyName?.trim()) streamTitle = icyName.trim();
          const looksLikeAudio =
            ct.startsWith('audio/') ||
            ct.includes('ogg') ||
            ct.includes('mpeg') ||
            ct.includes('aac') ||
            Boolean(icyName) ||
            Boolean(probe.headers.get('icy-metaint'));
          try {
            await probe.body?.cancel();
          } catch {
            // ignore cancel error
          }
          if (!looksLikeAudio) {
            res.status(400).json({
              error:
                'Bu URL doğrudan ses veya radyo akışı döndürmedi. YouTube, Spotify veya MP3/Icecast/Shoutcast akış linki girin.',
            });
            return;
          }
          isAudioFile = ct.includes('audio/mpeg') && Boolean(probe.headers.get('content-length'));
        } catch {
          // Allow explicit radio ports/paths even if quick probe timed out
          const radioHint =
            /(\/stream|\/live|\/radio|\/listen|:80\d\d|:9\d\d\d)/i.test(resolvedStreamUrl);
          if (!radioHint) {
            res.status(400).json({
              error:
                'Bağlantı ses akışı olarak doğrulanamadı. YouTube, Spotify veya doğrudan MP3/Radyo akış URL’si girin.',
            });
            return;
          }
        }
      }

      const proxiedUrl = `/api/stream/proxy?url=${encodeURIComponent(resolvedStreamUrl)}`;
      res.json({
        source: 'live_stream',
        playlistTitle: `URL Akışı · ${streamTitle}`,
        tracks: [
          {
            videoId: '',
            altVideoIds: [],
            directAudioUrl: proxiedUrl,
            sorgu: resolvedStreamUrl,
            baslik: streamTitle,
            sanatci: 'Canlı URL Akışı',
            sarkiAdi: streamTitle,
            url: resolvedStreamUrl,
            thumbnail: '',
            sure: isAudioFile ? 'URL Ses' : 'CANLI AKIŞ',
            saniye: 0,
            isLiveStream: !isAudioFile,
          },
        ],
      });
      return;
    }

    // 6. Plain keyword search -> build a multi-track radio list
    const searchRes = await yts(rawInput);
    const vids = (searchRes?.videos || []).filter(
      (v) => v.videoId && v.seconds > 30 && v.seconds < 1500
    );
    const tracks = (vids.length > 0 ? vids : (searchRes?.videos || []).filter((v) => v.videoId))
      .slice(0, Math.min(limit, 15))
      .map((v) => mapYtVideoToTrack(v));

    if (tracks.length === 0) {
      res.status(404).json({ error: 'Bu arama veya link için şarkı bulunamadı.' });
      return;
    }

    res.json({
      source: 'youtube_search',
      playlistTitle: `${rawInput} Radyo Seçkisi`,
      tracks,
    });
  } catch (error) {
    console.error('Playlist import URL error:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Liste bağlantısı içe aktarılamadı.',
    });
  }
});

const GENRE_SEARCH_DEFAULTS: Record<string, { label: string; queries: string[] }> = {
  turku: {
    label: 'Türkü & Halk Müziği',
    queries: [
      'en çok dinlenen türküler',
      'Neşet Ertaş sevilen türküler',
      'Zara Musa Eroğlu türküler',
    ],
  },
  pop: {
    label: 'Türkçe Pop',
    queries: [
      'en çok dinlenen türkçe pop şarkıları',
      'Sezen Aksu Tarkan Sertab Erener hit',
    ],
  },
  hareketli: {
    label: 'Hareketli & Okey Havası',
    queries: [
      'hareketli türkçe oyun havası şarkılar',
      'oyun havası popüler türkçe dans şarkıları',
    ],
  },
  slow: {
    label: 'Slow & Gece Yayını',
    queries: [
      'en çok dinlenen türkçe slow şarkılar',
      'duygusal türkçe slow aşk şarkıları',
    ],
  },
  arabesk: {
    label: 'Arabesk & Fantezi',
    queries: [
      'en çok dinlenen arabesk fantezi şarkılar',
      'Müslüm Gürses Ferdi Tayfur İbrahim Tatlıses',
    ],
  },
  anadolu_rock: {
    label: 'Anadolu Rock',
    queries: [
      'anadolu rock klasikleri en çok dinlenen',
      'Barış Manço Cem Karaca Duman Mor ve Ötesi',
    ],
  },
  karma: {
    label: 'Karma Hit',
    queries: [
      'en çok dinlenen türkçe şarkılar',
      'türkçe karışık sevilen şarkılar',
    ],
  },
};

app.post('/api/playlist/generate', async (req, res) => {
  try {
    const genre = typeof req.body?.genre === 'string' ? req.body.genre : 'karma';
    const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : '';
    const count = Math.max(4, Math.min(12, Number(req.body?.count || 8)));
    const genreMeta = GENRE_SEARCH_DEFAULTS[genre] || GENRE_SEARCH_DEFAULTS.karma;

    let suggestions: string[] = [];
    let usedAi = false;

    try {
      const prompt = [
        `Sen profesyonel bir Türkçe radyo müzik direktörüsün. Tarz: ${genreMeta.label}.`,
        topic ? `Özel tema / kullanıcı isteği: "${topic}".` : '',
        `Bu tarza uygun, Türkiye'de çok dinlenen ve sevilen ${count} farklı Türkçe şarkı listele.`,
        'Her öğede sanatçı ve şarkı adını ayrı alanlarda ver. Aynı sanatçıdan en fazla 2 şarkı seç.',
      ]
        .filter(Boolean)
        .join(' ');

      const parsed = await apiKeyPool.execute('v1beta', (ai) =>
        generateJsonWithModelFallback<{
          songs?: Array<{ artist?: string; song?: string }>;
        }>({
          ai,
          contents: prompt,
          schema: {
            type: Type.OBJECT,
            properties: {
              songs: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    artist: { type: Type.STRING },
                    song: { type: Type.STRING },
                  },
                  required: ['artist', 'song'],
                },
              },
            },
            required: ['songs'],
          },
        })
      );

      if (Array.isArray(parsed.songs)) {
        suggestions = parsed.songs
          .filter((s) => s.artist && s.song)
          .map((s) => `${s.artist!.trim()} - ${s.song!.trim()}`)
          .slice(0, count);
        usedAi = suggestions.length > 0;
      }
    } catch {
      // Fall back cleanly to direct YouTube genre search
    }

    const resolvedTracks: Array<ReturnType<typeof mapYtVideoToTrack>> = [];
    const seenVideoIds = new Set<string>();

    if (suggestions.length > 0) {
      const batchSize = 4;
      for (let i = 0; i < suggestions.length; i += batchSize) {
        const chunk = suggestions.slice(i, i + batchSize);
        const results = await Promise.all(
          chunk.map(async (q) => {
            try {
              const r = await yts(q);
              const top = (r?.videos || []).find(
                (v) => v.videoId && v.seconds > 0 && v.seconds < 1200
              );
              return top ? mapYtVideoToTrack(top, q) : null;
            } catch {
              return null;
            }
          })
        );
        for (const item of results) {
          if (item && !seenVideoIds.has(item.videoId)) {
            seenVideoIds.add(item.videoId);
            resolvedTracks.push(item);
          }
        }
      }
    }

    // If AI wasn't available or returned fewer tracks, enrich directly from YouTube genre queries
    if (resolvedTracks.length < count) {
      const searchQueries = topic ? [topic, ...genreMeta.queries] : genreMeta.queries;
      for (const q of searchQueries) {
        if (resolvedTracks.length >= count) break;
        const r = await yts(q);
        for (const v of r?.videos || []) {
          if (resolvedTracks.length >= count) break;
          if (!v.videoId || v.seconds <= 45 || v.seconds >= 900) continue;
          if (seenVideoIds.has(v.videoId)) continue;
          seenVideoIds.add(v.videoId);
          resolvedTracks.push(mapYtVideoToTrack(v));
        }
      }
    }

    res.json({
      genre,
      genreLabel: genreMeta.label,
      usedAi,
      tracks: resolvedTracks,
    });
  } catch (error) {
    console.error('Playlist generate error:', error);
    res.status(500).json({
      error: error instanceof Error ? error.message : 'Otomatik şarkı listesi oluşturulamadı.',
    });
  }
});

function cleanTitlePartForSpeech(raw: string): string {
  return String(raw || '')
    .replace(/#\S+/g, ' ')
    .replace(
      /\((?:[^)]*(?:official|audio|video|lyric|klip|clip|hd|4k|8k|remaster|canlı|live|akustik|cover|yeni|full|albüm|album|feat\.?|ft\.?|19\d\d|20\d\d)[^)]*)\)/gi,
      ' '
    )
    .replace(/\[[^\]]*\]/g, ' ')
    .replace(
      /\s+[-–|]\s+(?:topic|esen\s*müzik|netd\s*müzik|poll\s*production|dmc|avrupa\s*müzik|dokuz\s*sekiz|seyhan\s*müzik|kral\s*müzik|official(?:\s*channel)?|vevo)\b.*$/i,
      ''
    )
    .replace(/\b(?:official\s*(?:music\s*)?(?:audio|video|lyric\s*video|klip)|lyric\s*video|full\s*alb[üu]m|yeni\s*klip|4k|hd)\b/gi, ' ')
    .replace(/\s*(?:[-–|/•]\s*)?\b(?:19[6-9]\d|20[0-3]\d)\b(?=\s|$)/g, ' ')
    .replace(/\s*[-–|]+\s*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

app.post('/api/song-anons', async (req, res) => {
  try {
    const rawArtist = typeof req.body?.artist === 'string' ? req.body.artist.trim() : '';
    const rawSongName = typeof req.body?.songName === 'string' ? req.body.songName.trim() : '';
    const artist = cleanTitlePartForSpeech(rawArtist);
    const songName = cleanTitlePartForSpeech(rawSongName) || rawSongName;
    const genre = typeof req.body?.genre === 'string' ? req.body.genre.trim() : 'Pop';
    const user = typeof req.body?.user === 'string' ? req.body.user.trim() : '';
    const playlistName =
      typeof req.body?.playlistName === 'string' ? req.body.playlistName.trim() : '';
    const isLocal = Boolean(req.body?.isLocal);
    const isPlaylistTransition = Boolean(req.body?.isPlaylistTransition);
    const broadcasterOnAir = Boolean(req.body?.broadcasterOnAir);
    const gemName = typeof req.body?.gemName === 'string' ? req.body.gemName.trim() : '';
    const gemRole = typeof req.body?.gemRole === 'string' ? req.body.gemRole.trim() : '';
    const emotionTone = typeof req.body?.emotionTone === 'string' ? req.body.emotionTone.trim() : '';
    const dialectStyle = typeof req.body?.dialectStyle === 'string' ? req.body.dialectStyle.trim() : '';
    const recentLobbyUsers = Array.isArray(req.body?.recentLobbyUsers)
      ? req.body.recentLobbyUsers.slice(0, 4).map(String).filter(Boolean)
      : [];
    const recentChatSnippet =
      typeof req.body?.recentChatSnippet === 'string' ? req.body.recentChatSnippet.trim() : '';
    const activeTopic =
      typeof req.body?.activeTopic === 'string' ? req.body.activeTopic.trim() : '';
    const rawDedication = req.body?.dedication;
    const dedication =
      rawDedication && typeof rawDedication === 'object' && rawDedication.alici
        ? {
            gonderen: String(rawDedication.gonderen || user || 'Dinleyicimiz').trim(),
            alici: String(rawDedication.alici || '').trim(),
            mesaj: String(rawDedication.mesaj || '').trim(),
          }
        : null;

    const stationName =
      typeof req.body?.stationName === 'string' && req.body.stationName.trim()
        ? req.body.stationName.trim()
        : 'İmaj FM';
    const humorEnabled = req.body?.humorEnabled !== false;
    const recentAnnouncements = Array.isArray(req.body?.recentAnnouncements)
      ? req.body.recentAnnouncements
          .filter((v: unknown): v is string => typeof v === 'string' && v.trim().length > 0)
          .slice(0, 8)
      : [];
    const recentLobbyChat = Array.isArray(req.body?.recentLobbyChat)
      ? req.body.recentLobbyChat
          .slice(0, 6)
          .map((item: { user?: unknown; text?: unknown }) => ({
            user: String(item?.user || '').trim(),
            text: String(item?.text || '').trim().slice(0, 90),
          }))
          .filter((item: { user: string; text: string }) => item.user && item.text)
      : [];

    if (!songName) {
      res.status(400).json({ error: 'Şarkı adı boş.' });
      return;
    }

    const cleanLabel =
      artist && artist.toLowerCase() !== 'bilinmeyen' && !songName.toLowerCase().includes(artist.toLowerCase())
        ? `${artist} - ${songName}`
        : songName;

    const presenterAngles = [
      'Şarkının ruhundan süzülen samimi bir hayat hikayesi veya bilgece gözlemle sohbete başla, ardından dinleyiciye dokunup parçayı bağla.',
      'Lobideki muhabbetten veya masalardaki keyifli çay/kahve havasından sıcak, güldüren ve saygılı bir pas çıkararak sunumu kur.',
      'Sanatçının sahne/müzik yolculuğuna ve bu eserin geceye veya güne bıraktığı hisse dair doyurucu bir canlı radyo sunucusu sohbeti yap.',
      'Dinleyicinin yüreğine dokunan kısa bir yaşam kesitiyle açılış yap, hayatın temposunu hafifçe yorumla ve şarkıyı sahneye davet et.',
      'Arkadaş ortamında karşılıklı muhabbet eder gibi sıcak, kıvrak ve akıcı bir köprü kur; şarkının duygusunu önceden hissettir.',
      'Günün veya gecenin şu saatine özel, radyo başındaki herkese kendilerini iyi hissettirecek canlı ve samimi bir sohbet açıp parçaya geç.',
      'Parçanın temposu ve sözlerindeki duygu üzerinden dinleyiciyi sohbete davet eden keyifli bir sunum kurgula.',
      'Okey taşları dizilirken bir yandan çayı yudumlayanlara tatlı, ince ve güldüren bir dokunuş bırakıp eseri yayına al.',
    ];
    const pickedAngle = presenterAngles[Math.floor(Math.random() * presenterAngles.length)];

    const lobbyChatContext =
      recentLobbyChat.length > 0
        ? recentLobbyChat.map((m: { user: string; text: string }) => `${m.user}: "${m.text}"`).join(' | ')
        : recentChatSnippet;

    const prompt = [
      `Sen "${stationName}" canlı yayınında konuşan, karizmatik, sohbeti tatlı, hazırcevap ve profesyonel bir Türkçe FM radyo sunucususun.`,
      gemName ? `Aktif Yayın Kişiliğin (Gem): ${gemName}${gemRole ? ` — ${gemRole}` : ''}.` : '',
      emotionTone ? `Ses Duygu Tonu: ${emotionTone}.` : '',
      dialectStyle && dialectStyle !== 'istanbul'
        ? `Şive / Üslup Dokusu: ${dialectStyle} sıcaklığını abartmadan doğal hissettir.`
        : '',
      `Çalacak eser (YALNIZCA BU TEMİZ ADIYLA ANONS ET): ${cleanLabel}.`,
      `Müzik tarzı: ${genre}.`,
      playlistName ? `Aktif yayın listesi / arşiv: ${playlistName}.` : '',
      isLocal ? 'Bu parça stüdyonun yerel MP3 arşivinden çalıyor.' : '',
      dedication
        ? `ARMAĞAN VAR: ${dedication.gonderen}, sevgili ${dedication.alici} için bu parçayı armağan etti.${
            dedication.mesaj ? ` Özel notu: "${dedication.mesaj}".` : ''
          }`
        : user && user !== 'Otomatik DJ' && !user.startsWith('Oto-Playlist')
        ? `İsteyen dinleyici: ${user}.`
        : isPlaylistTransition
        ? 'Bu parça yayın akışından geliyor; sadece şarkı adını okuyup geçme, dinleyiciyle sohbet havasında hayat/duygu/müzik köprüsü kur.'
        : 'Bu parça yayın akışından seçildi; radyo sohbeti havasında sun.',
      recentLobbyUsers.length > 0
        ? `Lobide aktif kişiler: ${recentLobbyUsers.join(', ')}.`
        : '',
      activeTopic ? `Lobideki güncel konu: "${activeTopic}".` : '',
      lobbyChatContext
        ? `LOBİDEKİ SON SOHBETLER (saygılı ve tatlı biçimde harmanla / espriye al): ${lobbyChatContext}.`
        : 'Lobide şu an yazılı sohbet akışı sakin — o yüzden dinleyicilere hayatın içinden sıcak bir gözlem, sohbet çağrısı ve parçanın hikayesini harmanlayarak dolu dolu radyo sunumu yap.',
      recentAnnouncements.length > 0
        ? `SON KULLANILAN ANONSLAR (BUNLARDAKİ GİRİŞ, KELİME KALIPLARI VE KAPANIŞLARI KESİNLİKLE TEKRARLAMA!):\n${recentAnnouncements
            .slice(0, 6)
            .map((a: string, i: number) => `${i + 1}) ${a.slice(0, 140)}`)
            .join('\n')}`
        : '',
      broadcasterOnAir
        ? 'ÖNEMLİ: Yayında canlı yayıncı var, bu yüzden "!çal" veya "şarkı iste" ifadelerini ASLA söyleme.'
        : '',
      'KESİN TEKRARSIZ PROFESYONEL YAYIN & SOHBET KURALLARI:',
      '1) Sadece şarkı adını okuyup kesen kısa robotik cümleler ASLA kurma! 1-3 cümlelik kısa anons YASAKTIR. Gerçek bir FM radyo yayıncısı gibi sohbet modunda akıcı, sıcak ve doyurucu anlatım kur.',
      '2) İsteği/listeyi, varsa armağanı, şarkının duygusunu ve lobideki sohbeti/espriyi TEK BİR akıcı, profesyonel FM sunumunda harmanla.',
      `3) SUNUM AÇISI: ${pickedAngle}`,
      humorEnabled
        ? '4) MİZAH & SAYGI: Lobi sohbeti varsa nazik, zekice ve kırıcı olmadan espriye alarak şarkıya bağla. Dinleyicilere ASLA "çakal", "it", "köpek", "enayi", "aptal", "salak", "mal", "lan", "ulan" gibi aşağılayıcı/kaba sıfatlar kullanma.'
        : '4) SAYGI KURALI: Daima nazik, sıcak ve saygın konuş; argo veya kaba sıfatlar kullanma.',
      '5) "Şimdi sizlerle bir şarkı daha", "Değerli misafirimiz", "Keyifli dinlemeler dileriz" gibi basmakalıp tekrarları HER ŞARKIDA KULLANMA; giriş, ara sohbet ve kapanışlarını sürekli çeşitlendir.',
      '6) Şarkının çıkış yılını (2015 vb.), "Official Audio/Video", "HD", "4K", parantez etiketlerini ASLA okuma. Sadece temiz "Sanatçı - Şarkı Adı" biçiminde söyle.',
      '7) JSON formatında İKİ ALAN döndür:',
      '   - "script": Sesli okunacak EN AZ 5, en fazla 7 akıcı, doğal, sohbet tadında FM radyo cümlesi (~85–135 kelime; emoji/hashtag/tırnak/köşeli parantez yok). Lobide sohbet sakin olsa bile günün ruhu, dinleyicilere sıcak bir soru ve parçanın hikayesiyle sunumu mutlaka doldur!',
      '   - "lobbyLine": Lobi sohbetine yazılacak kısa, esprili ve saygılı tek satır sunum (maks 170 karakter; gerekiyorsa lobideki bir sohbete tatlı gönderme yap).',
    ]
      .filter(Boolean)
      .join('\n');

    let script = '';
    let lobbyLine = '';

    const runGroqSongAnons = async () => {
      const groqParsed = await groqClient.generateJsonCompletion<{
        script?: string;
        lobbyLine?: string;
      }>({
        systemPrompt:
          'Sen profesyonel, sohbeti tatlı ve saygılı bir Türkçe canlı FM radyo DJ’isin. Yalnızca {"script":"...","lobbyLine":"..."} JSON döndür. Kısa kesme, en az 5-7 cümlelik (85-135 kelimelik) akıcı FM sohbet sunumu yap; önceki anonsları tekrarlama ve kaba sıfatlar kullanma.',
        userPrompt: prompt,
        timeoutMs: 6500,
        maxTokens: 560,
      });
      script = sanitizeRespectfulTurkish(String(groqParsed?.script || '').trim());
      lobbyLine = sanitizeRespectfulTurkish(String(groqParsed?.lobbyLine || '').trim());
    };

    const runGeminiSongAnons = async () => {
      const parsed = await apiKeyPool.execute('v1beta', (ai) =>
        generateJsonWithModelFallback<{ script?: string; lobbyLine?: string }>({
          ai,
          contents: prompt,
          preferFast: true,
          timeoutMs: 7500,
          schema: {
            type: Type.OBJECT,
            properties: {
              script: { type: Type.STRING },
              lobbyLine: { type: Type.STRING },
            },
            required: ['script', 'lobbyLine'],
          },
        })
      );
      script = sanitizeRespectfulTurkish(String(parsed.script || '').trim());
      lobbyLine = sanitizeRespectfulTurkish(String(parsed.lobbyLine || '').trim());
    };

    // Always prioritize high-quality Gemini song presentations first; use Groq only if Gemini fails
    try {
      await runGeminiSongAnons();
    } catch (gemErr) {
      if (groqClient.hasReadyKey()) {
        await runGroqSongAnons();
      } else {
        throw gemErr;
      }
    }

    const wordCount = script.split(/\s+/).filter(Boolean).length;
    if (script && wordCount < 42) {
      const lobbyHint =
        recentLobbyUsers.length > 0
          ? `${recentLobbyUsers.slice(0, 2).join(' ve ')} başta olmak üzere lobideki tüm dostlarımızdan bu parçayla ilgili düşüncelerini sohbete bekliyoruz.`
          : 'Lobimizdeki tüm dostlarımıza kucak dolusu sevgiler gönderiyoruz; çayını kahvesini kapan herkes sohbete dahil olsun.';
      const tailBridge = dedication
        ? `${lobbyHint} ${dedication.gonderen} dostumuzun kalbinden ${dedication.alici} için yükselen bu güzel armağan hepimize iyi gelsin.`
        : `${lobbyHint} ${stationName} frekansında müziğin ve sohbetin tadını birlikte çıkarmaya tam gaz devam ediyoruz.`;
      script = sanitizeRespectfulTurkish(`${script} ${tailBridge}`.replace(/\s{2,}/g, ' ').trim());
    }

    res.json({ script, lobbyLine });
  } catch (error) {
    const info = extractApiErrorInfo(error);
    res.status(info.status).json({ error: info.message, isQuota: info.isQuota });
  }
});

const ttsModelCooldownUntil = new Map<string, number>();

const EXTENDED_VOICE_FALLBACK: Record<string, string> = {
  Aoede: 'Kore',
  Leda: 'Zephyr',
  Sulafat: 'Zephyr',
  Achernar: 'Kore',
  Orus: 'Charon',
  Alnilam: 'Puck',
};

type SupportedServerTtsModel =
  | 'gemini-3.8-flash-lite-tts'
  | 'gemini-2.5-flash-preview-tts'
  | 'gemini-3.8-flash-tts';

function normalizeServerTtsModel(raw: unknown): SupportedServerTtsModel {
  if (raw === 'gemini-3.8-flash-tts') return 'gemini-3.8-flash-tts';
  if (raw === 'gemini-2.5-flash-preview-tts') return 'gemini-2.5-flash-preview-tts';
  return 'gemini-3.8-flash-lite-tts';
}

function ensureWavBase64FromInlinePart(
  audioBase64: string,
  mimeType?: string
): string {
  const buf = Buffer.from(audioBase64, 'base64');
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF') {
    return audioBase64;
  }
  const rateMatch = (mimeType || '').match(/rate=(\d+)/i);
  const sampleRate = rateMatch ? Math.max(8000, Math.min(48000, Number(rateMatch[1]))) : 24000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * numChannels * (bitsPerSample / 8);
  const blockAlign = numChannels * (bitsPerSample / 8);
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + buf.length, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(buf.length, 40);
  return Buffer.concat([header, buf]).toString('base64');
}

async function synthesizeGeminiSpeech(params: {
  cleanText: string;
  requestedModel?: SupportedServerTtsModel;
  voiceName: string;
  style: string;
  timeoutMs?: number;
}): Promise<{ audioBase64: string; modelUsed: string }> {
  const primary = normalizeServerTtsModel(params.requestedModel);
  const allTtsModels: SupportedServerTtsModel[] = [
    'gemini-3.8-flash-lite-tts',
    'gemini-2.5-flash-preview-tts',
    'gemini-3.8-flash-tts',
  ];
  const orderedModels: SupportedServerTtsModel[] = [
    primary,
    ...allTtsModels.filter((m) => m !== primary),
  ];

  const now = Date.now();
  const readyModels = orderedModels.filter(
    (m) => (ttsModelCooldownUntil.get(m) || 0) <= now
  );
  const modelsToTry = readyModels.length > 0 ? readyModels : orderedModels;

  const attemptGenerate = async (
    ai: InstanceType<typeof GoogleGenAI>,
    model: SupportedServerTtsModel,
    voiceName: string
  ): Promise<string | undefined> => {
    const perModelTimeoutMs =
      model === 'gemini-2.5-flash-preview-tts'
        ? Math.max(params.timeoutMs ?? 0, 26_000)
        : Math.max(params.timeoutMs ?? 0, 15_000);

    if (model === 'gemini-2.5-flash-preview-tts') {
      try {
        const resp25 = await withServerTimeout(
          ai.models.generateContent({
            model,
            contents: [
              {
                role: 'user',
                parts: [{ text: `${params.style}: ${params.cleanText}` }],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          }),
          perModelTimeoutMs,
          model
        );
        const part = resp25.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        if (part?.data) {
          return ensureWavBase64FromInlinePart(part.data, part.mimeType);
        }
        return undefined;
      } catch (err25) {
        const msg25 = err25 instanceof Error ? err25.message : String(err25);
        if (msg25.includes('INVALID_ARGUMENT') || msg25.includes('400')) {
          const plainResp = await withServerTimeout(
            ai.models.generateContent({
              model,
              contents: [{ role: 'user', parts: [{ text: params.cleanText }] }],
              config: {
                responseModalities: ['AUDIO'],
                speechConfig: {
                  voiceConfig: {
                    prebuiltVoiceConfig: { voiceName },
                  },
                },
              },
            }),
            perModelTimeoutMs,
            model
          );
          const part = plainResp.candidates?.[0]?.content?.parts?.[0]?.inlineData;
          if (part?.data) {
            return ensureWavBase64FromInlinePart(part.data, part.mimeType);
          }
        }
        throw err25;
      }
    }

    // 3.8 TTS models: Interactions API primary (returns output_audio.data)
    try {
      const interaction = await withServerTimeout(
        ai.interactions.create({
          model,
          input: [
            {
              type: 'text',
              text: params.cleanText,
              annotations: [
                {
                  type: 'speech_metadata',
                  style: params.style,
                },
              ],
            },
          ],
          response_format: {
            type: 'audio',
            mime_type: 'audio/wav',
          },
          generation_config: {
            speech_config: [{ language: 'tr-TR', voice: voiceName }],
          },
          store: false,
        }),
        perModelTimeoutMs,
        model
      );
      const interObj = interaction as unknown as {
        output_audio?: { data?: string; mime_type?: string };
        outputs?: Array<Record<string, unknown>>;
      };
      const interData =
        interObj?.output_audio?.data ||
        (Array.isArray(interObj?.outputs)
          ? (interObj.outputs.find((o) => o?.type === 'audio' && typeof o?.data === 'string')
              ?.data as string | undefined)
          : undefined);
      if (interData) {
        return ensureWavBase64FromInlinePart(interData, interObj?.output_audio?.mime_type || 'audio/wav');
      }
    } catch (interErr) {
      const imsg = interErr instanceof Error ? interErr.message : String(interErr);
      if (
        imsg.includes('429') ||
        imsg.includes('RESOURCE_EXHAUSTED') ||
        imsg.includes('TIMEOUT:') ||
        imsg.includes('API_KEY_INVALID') ||
        imsg.includes('PERMISSION_DENIED') ||
        imsg.includes('403') ||
        imsg.toLowerCase().includes('quota')
      ) {
        throw interErr;
      }
    }

    // Fallback: generateContent on 3.8 models if Interactions returned empty or unsupported format
    try {
      const response = await withServerTimeout(
        ai.models.generateContent({
          model,
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: params.cleanText,
                  speechMetadata: {
                    style: params.style,
                  },
                },
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName },
              },
            },
          },
        }),
        perModelTimeoutMs,
        model
      );
      const part = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
      return part?.data ? ensureWavBase64FromInlinePart(part.data, part.mimeType) : undefined;
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      if (msg.includes('speechMetadata')) {
        const fallbackResp = await withServerTimeout(
          ai.models.generateContent({
            model,
            contents: [
              {
                role: 'user',
                parts: [{ text: `${params.style}: ${params.cleanText}` }],
              },
            ],
            config: {
              responseModalities: ['AUDIO'],
              speechConfig: {
                voiceConfig: {
                  prebuiltVoiceConfig: { voiceName },
                },
              },
            },
          }),
          perModelTimeoutMs,
          model
        );
        const part = fallbackResp.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        return part?.data ? ensureWavBase64FromInlinePart(part.data, part.mimeType) : undefined;
      }
      throw err;
    }
  };

  return apiKeyPool.execute('v1beta', async (ai) => {
    let audioData: string | undefined;
    let modelUsed: string = modelsToTry[0];
    let lastError: unknown;
    let quotaError: unknown;

    for (const model of modelsToTry) {
      try {
        audioData = await attemptGenerate(ai, model, params.voiceName);
        if (audioData) {
          modelUsed = model;
          break;
        }
      } catch (err) {
        lastError = err;
        let msg = err instanceof Error ? err.message : String(err);
        const mappedVoice = EXTENDED_VOICE_FALLBACK[params.voiceName];
        if (
          mappedVoice &&
          (msg.includes('INVALID_ARGUMENT') || msg.toLowerCase().includes('voice') || msg.includes('400'))
        ) {
          try {
            audioData = await attemptGenerate(ai, model, mappedVoice);
            if (audioData) {
              modelUsed = model;
              break;
            }
          } catch (voiceFallbackErr) {
            lastError = voiceFallbackErr;
            msg = voiceFallbackErr instanceof Error ? voiceFallbackErr.message : String(voiceFallbackErr);
          }
        }
        if (
          msg.includes('429') ||
          msg.includes('RESOURCE_EXHAUSTED') ||
          msg.toLowerCase().includes('quota')
        ) {
          quotaError = err;
          ttsModelCooldownUntil.set(model, Date.now() + 20 * 60_000);
          continue;
        } else if (msg.includes('404') || msg.includes('NOT_FOUND')) {
          ttsModelCooldownUntil.set(model, Date.now() + 60 * 60_000);
          continue;
        } else if (msg.includes('TIMEOUT:') || msg.includes('503')) {
          ttsModelCooldownUntil.set(model, Date.now() + 5 * 60_000);
          continue;
        } else if (
          msg.includes('API_KEY_INVALID') ||
          msg.includes('API key not valid') ||
          msg.includes('PERMISSION_DENIED') ||
          msg.includes('403') ||
          msg.includes('ByteString') ||
          msg.includes('greater than 255')
        ) {
          throw err;
        }
      }
    }

    if (!audioData) {
      throw quotaError || lastError || new Error('TTS_SYNTHESIS_EMPTY');
    }
    return { audioBase64: audioData, modelUsed };
  }, { purpose: 'tts' });
}

app.post('/api/tts', async (req, res) => {
  const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
  const cleanText = cleanTextForSpeech(rawText);
  if (!cleanText) {
    res.status(400).json({ error: 'Anons metni boş.' });
    return;
  }

  const rawEngine = req.body?.engine;
  const engine = rawEngine === 'edge_neural' ? 'edge_neural' : 'gemini';
  const edgeVoice = req.body?.edgeVoice;
  const edgeRate = req.body?.edgeRate;
  const edgePitch = req.body?.edgePitch;

  if (engine === 'edge_neural') {
    try {
      const edgeRes = await synthesizeEdgeNeuralSpeech({
        cleanText,
        voiceId: edgeVoice,
        ratePct: edgeRate,
        pitchHz: edgePitch,
      });
      res.json({
        audioBase64: edgeRes.audioBase64,
        mimeType: edgeRes.mimeType,
        modelUsed: edgeRes.voiceUsed,
        engineUsed: 'edge_neural',
      });
      return;
    } catch (edgeErr) {
      console.warn('[TTS] Ücretsiz Edge Nöral TTS hatası, tarayıcı sesine düşülüyor:', edgeErr);
      res.json({
        audioBase64: null,
        fallbackToBrowser: true,
        reason: 'Ücretsiz nöral ses sunucusuna şu an ulaşılamadı; tarayıcı Türkçe sesine geçildi.',
      });
      return;
    }
  }

  try {
    const voiceName = typeof req.body?.voiceName === 'string' ? req.body.voiceName : 'Kore';
    const requestedModel = normalizeServerTtsModel(req.body?.model);
    const { extractedStyleHint } = stripAudioDirectorTagsForSpeech(rawText);
    const baseStyle =
      typeof req.body?.style === 'string' && req.body.style.trim()
        ? req.body.style.trim()
        : 'Sıcak, net ve enerjik bir Türkçe radyo sunucusu tonuyla oku';
    const style = extractedStyleHint ? `${baseStyle}. ${extractedStyleHint}` : baseStyle;

    const result = await synthesizeGeminiSpeech({
      cleanText,
      requestedModel,
      voiceName,
      style,
      timeoutMs: typeof req.body?.timeoutMs === 'number' ? req.body.timeoutMs : undefined,
    });

    res.json({
      audioBase64: result.audioBase64,
      mimeType: 'audio/wav',
      modelUsed: result.modelUsed,
      engineUsed: 'gemini',
    });
  } catch (error) {
    const info = extractApiErrorInfo(error);
    if (info.isQuota || info.isTimeout || info.status === 503) {
      try {
        const edgeFallback = await synthesizeEdgeNeuralSpeech({
          cleanText,
          voiceId: edgeVoice,
          ratePct: edgeRate,
          pitchHz: edgePitch,
        });
        console.info('[TTS] Gemini kotası doldu; otomatik Ücretsiz Doğal Türkçe sese (Edge Neural) geçildi.');
        res.json({
          audioBase64: edgeFallback.audioBase64,
          mimeType: edgeFallback.mimeType,
          modelUsed: edgeFallback.voiceUsed,
          engineUsed: 'edge_neural_fallback',
          reason: `Gemini TTS kotası doldu; ücretsiz doğal Türkçe sese (${
            edgeFallback.voiceUsed === 'tr-TR-AhmetNeural' ? 'Ahmet' : 'Emel'
          }) geçildi.`,
        });
        return;
      } catch {
        console.warn('[TTS] Gemini TTS kotası doldu ve Edge Neural yedek başarısız oldu, tarayıcı sesine düşülüyor.');
        res.json({
          audioBase64: null,
          fallbackToBrowser: true,
          reason: 'Gemini TTS günlük ücretsiz kotası doldu; tarayıcı Türkçe sesine geçildi.',
        });
        return;
      }
    }
    console.warn('[TTS] Ses sentezlenemedi:', info.message);
    res.status(info.status).json({ error: info.message, isQuota: info.isQuota });
  }
});

app.post('/api/autodj', async (req, res) => {
  try {
    const recentTracks: string[] = Array.isArray(req.body?.recentTracks)
      ? req.body.recentTracks.slice(0, 15).map(String)
      : [];
    const fallbackPool: string[] = Array.isArray(req.body?.fallbackPool)
      ? req.body.fallbackPool.map((item: unknown) => String(item).trim()).filter(Boolean)
      : [];
    const genre = typeof req.body?.genre === 'string' ? req.body.genre : 'karma';
    const genreLabel = GENRE_SEARCH_DEFAULTS[genre]?.label || 'Karma Hit';

    let suggestedQuery = '';
    let isFallbackPool = false;

    try {
      const prompt = [
        `Sen bir Türkçe radyo DJ botusun. Şu anki yayın tarzı: ${genreLabel}. Dinleyiciler için bu tarza uygun popüler, çok dinlenen bir şarkı öner.`,
        recentTracks.length > 0
          ? `Şu son çalınan şarkıları tekrar etme: ${recentTracks.join(', ')}.`
          : `Tarza (${genreLabel}) uygun sevilen bir Türkçe eser seç.`,
        'Sadece tek bir şarkı seç ve JSON döndür.',
      ].join(' ');

      const parsed = await apiKeyPool.execute('v1beta', (ai) =>
        generateJsonWithModelFallback<{ artist?: string; song?: string }>({
          ai,
          contents: prompt,
          schema: {
            type: Type.OBJECT,
            properties: {
              artist: { type: Type.STRING },
              song: { type: Type.STRING },
            },
            required: ['artist', 'song'],
          },
        })
      );

      suggestedQuery =
        parsed.artist && parsed.song ? `${parsed.artist.trim()} - ${parsed.song.trim()}` : '';
    } catch (aiErr) {
      if (groqClient.hasReadyKey()) {
        try {
          const groqPick = await groqClient.generateJsonCompletion<{
            artist?: string;
            song?: string;
          }>({
            systemPrompt:
              'Sen profesyonel bir Türkçe radyo DJ müzik direktörüsün. Yalnızca {"artist":"...","song":"..."} JSON döndür.',
            userPrompt: `Tarz: ${genreLabel}. ${
              recentTracks.length > 0 ? `Bunları tekrarlama: ${recentTracks.join(', ')}. ` : ''
            }Türkiye'de çok sevilen tek bir şarkı öner.`,
            timeoutMs: 5500,
            maxTokens: 160,
          });
          suggestedQuery =
            groqPick?.artist && groqPick?.song
              ? `${groqPick.artist.trim()} - ${groqPick.song.trim()}`
              : '';
        } catch {
          suggestedQuery = '';
        }
      }
      if (!suggestedQuery) {
        if (fallbackPool.length > 0) {
          const recentLower = new Set(recentTracks.map((t) => t.toLowerCase()));
          const freshCandidates = fallbackPool.filter((c) => !recentLower.has(c.toLowerCase()));
          const candidates = freshCandidates.length > 0 ? freshCandidates : fallbackPool;
          suggestedQuery = candidates[Math.floor(Math.random() * candidates.length)];
          isFallbackPool = true;
        } else {
          throw aiErr;
        }
      }
    }

    if (!suggestedQuery) {
      res.status(502).json({ error: 'Otomatik DJ şarkı önerisi üretemedi.' });
      return;
    }

    const directAudioPromise = resolveDirectAudioWithTimeout(suggestedQuery);

    let result = await yts(suggestedQuery).catch(() => null);
    let videos = (result?.videos || []).filter(
      (v) => v.videoId && v.seconds > 0 && v.seconds < 1800
    );
    let top: (typeof videos)[number] | undefined = videos[0] || result?.videos?.[0];

    if (!top && suggestedQuery.includes('-')) {
      result = await yts(suggestedQuery.replace(/\s*-\s*/g, ' ')).catch(() => null);
      videos = (result?.videos || []).filter(
        (v) => v.videoId && v.seconds > 0 && v.seconds < 1800
      );
      top = videos[0] || result?.videos?.[0];
    }

    if (!top) {
      const recentLowerSet = new Set(recentTracks.map((t) => t.toLowerCase()));
      const genreQueries = GENRE_SEARCH_DEFAULTS[genre]?.queries || GENRE_SEARCH_DEFAULTS.karma.queries;
      const fallbackQuery = genreQueries[Math.floor(Math.random() * genreQueries.length)];
      result = await yts(fallbackQuery).catch(() => null);
      videos = (result?.videos || []).filter(
        (v) => v.videoId && v.seconds > 45 && v.seconds < 1200
      );
      const freshVideos = videos.filter(
        (v) => !recentLowerSet.has((v.title || '').toLowerCase()) && !recentLowerSet.has(v.videoId)
      );
      const pool = freshVideos.length > 0 ? freshVideos : videos;
      if (pool.length > 0) {
        top = pool[Math.floor(Math.random() * Math.min(10, pool.length))];
        suggestedQuery = top.title || fallbackQuery;
      } else {
        top = result?.videos?.[0];
      }
    }

    const directAudio = await directAudioPromise;

    if (!top) {
      if (directAudio) {
        const { artist, songName } = parseArtistAndSong(
          suggestedQuery,
          directAudio.title,
          directAudio.artist
        );
        res.json({
          videoId: '',
          altVideoIds: [],
          directAudioUrl: directAudio.streamUrl,
          directAudioSource: directAudio.source,
          sorgu: suggestedQuery,
          baslik: suggestedQuery,
          sanatci: artist,
          sarkiAdi: songName,
          url: directAudio.streamUrl,
          thumbnail: directAudio.thumbnail,
          sure: directAudio.durationLabel,
          saniye: directAudio.durationSec,
          isFallbackPool,
        });
        return;
      }
      res.status(404).json({ error: `Önerilen şarkı bulunamadı: ${suggestedQuery}` });
      return;
    }

    const { artist, songName } = parseArtistAndSong(
      suggestedQuery,
      top.title,
      top.author?.name || ''
    );

    const altVideoIds = videos
      .slice(1, 5)
      .map((v) => v.videoId)
      .filter((id): id is string => Boolean(id && id !== top.videoId));

    const isFullAutoDirect = Boolean(
      directAudio && directAudio.source !== 'deezer' && (directAudio.durationSec || 0) >= 60
    );
    const autoPreviewUrl =
      directAudio && !isFullAutoDirect ? directAudio.streamUrl : undefined;

    res.json({
      videoId: top.videoId,
      altVideoIds,
      ...(isFullAutoDirect && directAudio
        ? {
            directAudioUrl: directAudio.streamUrl,
            directAudioSource: directAudio.source,
          }
        : {}),
      ...(autoPreviewUrl ? { audioPreviewUrl: autoPreviewUrl } : {}),
      sorgu: suggestedQuery,
      baslik: top.title || suggestedQuery,
      sanatci: artist,
      sarkiAdi: songName,
      url: top.url,
      thumbnail:
        top.thumbnail ||
        top.image ||
        directAudio?.thumbnail ||
        `https://i.ytimg.com/vi/${top.videoId}/hqdefault.jpg`,
      sure: top.timestamp || formatDuration(top.seconds),
      saniye: top.seconds || 0,
      isFallbackPool,
    });
  } catch (error) {
    console.error('AutoDJ error:', error);
    const info = extractApiErrorInfo(error);
    res.status(info.status).json({ error: info.message, isQuota: info.isQuota });
  }
});

app.post('/api/horoscope', async (req, res) => {
  try {
    const requestedSign = typeof req.body?.sign === 'string' ? req.body.sign : '';
    const sign = normalizeZodiacSign(requestedSign);
    const todayIso = new Date().toISOString().slice(0, 10);
    const dateLabel = new Date().toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });

    const cacheKey = `${todayIso}:${sign}`;
    const cached = horoscopeCache.get(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true });
      return;
    }

    const prompt = [
      `Bugün (${dateLabel}) için ${sign} burcuna özel eğlenceli, samimi ve pozitif bir Türkçe radyo burç yorumu hazırla.`,
      'Radyo DJ mikrofonundan dinleyicilere sesli okunacak şekilde akıcı cümleler kur.',
      'Kısa ama doyurucu olsun: genel enerji (2-3 cümle), aşk/iletişim (1-2 cümle), iş/para (1-2 cümle), uğurlu sayı, uğurlu renk, günün Türkçe şarkı önerisi (Sanatçı - Şarkı formatında) ve sesli anonsa uygun tek paragraf yayın metni.',
    ].join(' ');

    const parsed = await apiKeyPool.execute('v1beta', (ai) =>
      generateJsonWithModelFallback<{
        summary: string;
        love: string;
        career: string;
        luckyNumber: number;
        luckyColor: string;
        recommendedSong: string;
        broadcastScript: string;
      }>({
        ai,
        contents: prompt,
        schema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            love: { type: Type.STRING },
            career: { type: Type.STRING },
            luckyNumber: { type: Type.INTEGER },
            luckyColor: { type: Type.STRING },
            recommendedSong: { type: Type.STRING },
            broadcastScript: { type: Type.STRING },
          },
          required: [
            'summary',
            'love',
            'career',
            'luckyNumber',
            'luckyColor',
            'recommendedSong',
            'broadcastScript',
          ],
        },
      })
    );

    const payload = {
      sign,
      dateLabel,
      summary: parsed.summary,
      love: parsed.love,
      career: parsed.career,
      luckyNumber: parsed.luckyNumber || 7,
      luckyColor: parsed.luckyColor || 'Kehribar',
      recommendedSong: parsed.recommendedSong || 'Sezen Aksu - Gülümse',
      broadcastScript: parsed.broadcastScript,
    };

    horoscopeCache.set(cacheKey, payload);
    res.json({ ...payload, cached: false });
  } catch (error) {
    console.error('Horoscope error:', error);
    const info = extractApiErrorInfo(error);
    res.status(info.status).json({ error: info.message, isQuota: info.isQuota });
  }
});

app.post('/api/fortune', async (req, res) => {
  try {
    const type =
      req.body?.type === 'tarot' || req.body?.type === 'bilmece' ? req.body.type : 'kahve';
    const user =
      typeof req.body?.user === 'string' && req.body.user.trim()
        ? req.body.user.trim()
        : 'Değerli Dinleyicimiz';

    const typeInstruction =
      type === 'kahve'
        ? `${user} için eğlenceli, neşeli ve gizemli bir Türk kahvesi falı bak. Fincanda görünen 3 sembol uydur (ör. kanatlı at, anahtar, yol) ve bu sembolleri samimi bir radyo DJ üslubuyla yorumla.`
        : type === 'tarot'
        ? `${user} için pozitif bir günün tarot/şans kartı çek ve kartın sembollerini günlük hayata bağlayarak neşeli bir radyo yorumu yap.`
        : `${user} ve tüm radyo dinleyicileri için eğlenceli bir günün bilmecesi veya gülümseten radyo sözü paylaş ve cevabını/açıklamasını keyifli şekilde sun.`;

    const parsed = await apiKeyPool.execute('v1beta', (ai) =>
      generateJsonWithModelFallback<{
        title: string;
        symbols: string[];
        reading: string;
        advice: string;
        broadcastScript: string;
      }>({
        ai,
        contents: `${typeInstruction} Tamamen Türkçe ve sesli okunduğunda doğal duyulacak kısa cümleler kullan.`,
        schema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            symbols: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            reading: { type: Type.STRING },
            advice: { type: Type.STRING },
            broadcastScript: { type: Type.STRING },
          },
          required: ['title', 'symbols', 'reading', 'advice', 'broadcastScript'],
        },
      })
    );

    res.json({
      type,
      user,
      title: parsed.title,
      symbols: Array.isArray(parsed.symbols) ? parsed.symbols : [],
      reading: parsed.reading,
      advice: parsed.advice,
      broadcastScript: parsed.broadcastScript,
    });
  } catch (error) {
    console.error('Fortune error:', error);
    const info = extractApiErrorInfo(error);
    res.status(info.status).json({ error: info.message, isQuota: info.isQuota });
  }
});

app.post('/api/dj-talk', async (req, res) => {
  try {
    const stationName =
      typeof req.body?.stationName === 'string' && req.body.stationName.trim()
        ? req.body.stationName.trim()
        : 'Okeysin Radyo';
    const currentSong =
      typeof req.body?.currentSong === 'string' ? req.body.currentSong.trim() : '';

    const prompt = [
      `Sen "${stationName}" canlı radyo yayınında konuşan neşeli, samimi bir Türk radyo DJ'isin.`,
      currentSong ? `Şu an çalan veya son çalan şarkı: ${currentSong}.` : '',
      'Dinleyicilerle sohbet başlatacak eğlenceli, sıcak ve kısa bir radyo anonsu ile sohbet sorusu üret.',
    ]
      .filter(Boolean)
      .join(' ');

    const parsed = await apiKeyPool.execute('v1beta', (ai) =>
      generateJsonWithModelFallback<{
        topic: string;
        question: string;
        broadcastScript: string;
      }>({
        ai,
        contents: prompt,
        schema: {
          type: Type.OBJECT,
          properties: {
            topic: { type: Type.STRING },
            question: { type: Type.STRING },
            broadcastScript: { type: Type.STRING },
          },
          required: ['topic', 'question', 'broadcastScript'],
        },
      })
    );

    res.json(parsed);
  } catch (error) {
    console.error('DJ talk error:', error);
    const info = extractApiErrorInfo(error);
    res.status(info.status).json({ error: info.message, isQuota: info.isQuota });
  }
});

const AGENDA_RSS_ALLOWLIST: Record<string, { label: string; feedUrl?: string }> = {
  genel: {
    label: 'Son Dakika & Gündem',
    feedUrl: 'https://www.trthaber.com/sondakika_articles.rss',
  },
  spor: {
    label: 'Spor Haberleri',
    feedUrl: 'https://www.trthaber.com/spor_articles.rss',
  },
  ekonomi: {
    label: 'Ekonomi & Piyasalar',
    feedUrl: 'https://www.trthaber.com/ekonomi_articles.rss',
  },
  teknoloji: {
    label: 'Teknoloji & Kültür',
    feedUrl: 'https://www.trthaber.com/bilim_teknoloji_articles.rss',
  },
  havadurumu: {
    label: 'Hava & Yol Durumu',
    feedUrl: 'https://www.trthaber.com/turkiye_articles.rss',
  },
  ozelgun: {
    label: 'Günün Anlamı & Tarihte Bugün',
  },
};

function decodeXmlEntities(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function fetchTurkishRssHeadlines(feedUrl?: string): Promise<
  Array<{ title: string; source: string; summary: string; publishedAt: string }>
> {
  if (!feedUrl) return [];
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 2200);
  try {
    const work = async (): Promise<
      Array<{ title: string; source: string; summary: string; publishedAt: string }>
    > => {
      const resp = await fetch(feedUrl, {
        headers: {
          'User-Agent': 'OkeysinRadioStudio/2.0',
          Accept: 'application/rss+xml, application/xml, text/xml;q=0.9',
        },
        signal: controller.signal,
      });
      if (!resp.ok) return [];
      const xml = await resp.text();
      const items: Array<{ title: string; source: string; summary: string; publishedAt: string }> =
        [];
      const itemMatches = xml.matchAll(/<item>([\s\S]*?)<\/item>/gi);
      for (const m of itemMatches) {
        const block = m[1] || '';
        const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/i);
        const descMatch = block.match(/<description>([\s\S]*?)<\/description>/i);
        const dateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/i);
        const title = decodeXmlEntities(titleMatch?.[1] || '');
        const summary = decodeXmlEntities(descMatch?.[1] || '').slice(0, 180);
        if (title && title.length > 8) {
          items.push({
            title: title.slice(0, 160),
            source: 'TRT Haber',
            summary: summary || title,
            publishedAt: (dateMatch?.[1] || '').trim().slice(0, 40),
          });
        }
        if (items.length >= 6) break;
      }
      return items;
    };

    return await Promise.race([
      work(),
      new Promise<Array<{ title: string; source: string; summary: string; publishedAt: string }>>(
        (resolve) => setTimeout(() => resolve([]), 2200)
      ),
    ]);
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

const agendaCache = new Map<string, { payload: Record<string, unknown>; expiresAt: number }>();

app.post('/api/agenda', async (req, res) => {
  try {
    const rawCat = typeof req.body?.category === 'string' ? req.body.category.trim() : 'genel';
    const category = Object.prototype.hasOwnProperty.call(AGENDA_RSS_ALLOWLIST, rawCat)
      ? rawCat
      : 'genel';
    const stationName =
      typeof req.body?.stationName === 'string' && req.body.stationName.trim()
        ? req.body.stationName.trim().slice(0, 60)
        : 'Okeysin Radyo';
    const customNote =
      typeof req.body?.customNote === 'string' ? req.body.customNote.trim().slice(0, 160) : '';
    const forceRefresh = Boolean(req.body?.forceRefresh);

    const meta = AGENDA_RSS_ALLOWLIST[category];
    const cacheKey = `${category}:${new Date().toISOString().slice(0, 13)}`;
    if (!customNote && !forceRefresh) {
      const hit = agendaCache.get(cacheKey);
      if (hit && Date.now() < hit.expiresAt) {
        res.json(hit.payload);
        return;
      }
    }

    const liveHeadlines = await fetchTurkishRssHeadlines(meta.feedUrl);
    const now = new Date();
    const dateLabel = now.toLocaleDateString('tr-TR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
    const hourLabel = now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

    const headlineContext =
      liveHeadlines.length > 0
        ? `Güncel haber başlıkları:\n${liveHeadlines
            .map((h, i) => `${i + 1}. ${h.title} — ${h.summary}`)
            .join('\n')}`
        : `Şu an canlı RSS başlığı alınamadı; ${dateLabel} günü için ${meta.label} temasında radyo yayınına uygun genel bilgilendirici, pozitif ve kültür/gündem odaklı özet hazırla (uydurma son dakika rakamı veya sahte kaza/felaket verme).`;

    const prompt = [
      `Sen "${stationName}" radyosunun deneyimli haber ve gündem spikerisin.`,
      `Tarih: ${dateLabel}, Saat: ${hourLabel}. Kategori: ${meta.label}.`,
      customNote ? `DJ'in özel odak notu: ${customNote}.` : '',
      headlineContext,
      'Görev: Dinleyiciler müzik dinlerken araya girecek kısa, net, akıcı ve sıcak bir Türkçe radyo gündem bülteni hazırla.',
      'headlines dizisinde 3 ila 4 adet kısa başlık ve 1 cümlelik özet döndür.',
      'broadcastScript alanında mikrofon başında doğal okunacak 3-4 cümlelik akıcı bülten metni yaz (emoji veya madde işareti kullanma).',
      'closingSongSuggestion alanında bülten sonrası çalmaya yakışacak Türkçe bir şarkı öner (Sanatçı - Şarkı formatında).',
    ]
      .filter(Boolean)
      .join('\n');

    const parsed = await apiKeyPool.execute('v1beta', (ai) =>
      generateJsonWithModelFallback<{
        headlines: Array<{ title: string; summary: string }>;
        broadcastScript: string;
        closingSongSuggestion: string;
      }>({
        ai,
        contents: prompt,
        schema: {
          type: Type.OBJECT,
          properties: {
            headlines: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  summary: { type: Type.STRING },
                },
                required: ['title', 'summary'],
              },
            },
            broadcastScript: { type: Type.STRING },
            closingSongSuggestion: { type: Type.STRING },
          },
          required: ['headlines', 'broadcastScript', 'closingSongSuggestion'],
        },
      })
    );

    const payload = {
      category,
      categoryLabel: meta.label,
      dateLabel,
      headlines: Array.isArray(parsed.headlines)
        ? parsed.headlines.slice(0, 4).map((h, idx) => ({
            title: h.title,
            summary: h.summary,
            source: liveHeadlines[idx]?.source || (liveHeadlines.length > 0 ? 'TRT Haber' : 'Stüdyo Gündem'),
            publishedAt: liveHeadlines[idx]?.publishedAt || hourLabel,
          }))
        : [],
      broadcastScript: parsed.broadcastScript,
      closingSongSuggestion: parsed.closingSongSuggestion || 'Sezen Aksu - Gülümse',
      hasLiveFeed: liveHeadlines.length > 0,
      fetchedAt: now.toISOString(),
    };

    if (!customNote) {
      agendaCache.set(cacheKey, { payload, expiresAt: Date.now() + 10 * 60 * 1000 });
    }
    res.json(payload);
  } catch (error) {
    console.error('Agenda error:', error);
    const info = extractApiErrorInfo(error);
    res.status(info.status).json({ error: info.message, isQuota: info.isQuota });
  }
});

const lobbyClients = new Set<express.Response>();
let activeLobbyToken = process.env.LOBBY_API_TOKEN || 'okeysin-dj-2026';

interface PublicStatePayload {
  stationName: string;
  isPlaying: boolean;
  isAnnouncing: boolean;
  currentTrack: Record<string, unknown> | null;
  queue: Array<Record<string, unknown>>;
  activeAnonsText: string;
  activePlaylistName?: string;
  activeGenreLabel?: string;
  liveDjName?: string;
  liveDjMode?: boolean;
  patronUsername?: string;
  streamUrl?: string;
  broadcastLive?: boolean;
  listenerCount?: number;
  activeQuiz: Record<string, unknown> | null;
  poll: Record<string, unknown> | null;
  replyDelaySec?: number;
  publicLogs: Array<{
    id: string;
    timestamp: string;
    level: string;
    message: string;
    sender?: string;
  }>;
  updatedAt: string;
}

let publicRadioState: PublicStatePayload = {
  stationName: 'Okeysin.com Radyo DJ',
  liveDjName: '',
  liveDjMode: false,
  patronUsername: 'K3N4N',
  isPlaying: false,
  isAnnouncing: false,
  currentTrack: null,
  queue: [],
  activeAnonsText: 'Radyo DJ Botu aktif, isteklerinizi bekliyoruz.',
  activePlaylistName: 'Türkçe Pop Hitleri',
  activeGenreLabel: 'Türkçe Pop',
  streamUrl: '',
  broadcastLive: false,
  listenerCount: 0,
  activeQuiz: null,
  poll: null,
  replyDelaySec: 3,
  publicLogs: [],
  updatedAt: new Date().toISOString(),
};

const publicSseClients = new Set<express.Response>();
const publicRequestRateMap = new Map<string, number>();

function broadcastPublicState() {
  const payload = JSON.stringify({
    type: 'state_update',
    state: publicRadioState,
  });
  for (const client of publicSseClients) {
    try {
      client.write(`data: ${payload}\n\n`);
    } catch {
      publicSseClients.delete(client);
    }
  }
}

function broadcastLobbyCommand(
  user: string,
  message: string,
  source: string,
  eventType: 'command' | 'chat' | 'private' = 'command',
  siteId?: string
): number {
  const eventPayload = JSON.stringify({
    type:
      eventType === 'private'
        ? 'lobby_private'
        : eventType === 'chat'
        ? 'lobby_chat'
        : 'lobby_command',
    user,
    message,
    source,
    siteId,
    timestamp: new Date().toISOString(),
  });

  for (const client of lobbyClients) {
    try {
      client.write(`data: ${eventPayload}\n\n`);
    } catch {
      lobbyClients.delete(client);
    }
  }

  return lobbyClients.size;
}

const lobbyReplyHistory: Array<{
  id: string;
  targetUser?: string;
  text: string;
  kind: string;
  timestamp: string;
  deliveredByServerWs?: boolean;
}> = [];

function broadcastLobbyReply(reply: {
  id: string;
  targetUser?: string;
  text: string;
  kind: string;
  timestamp: string;
  deliveredByServerWs?: boolean;
}): number {
  lobbyReplyHistory.push(reply);
  if (lobbyReplyHistory.length > 30) {
    lobbyReplyHistory.splice(0, lobbyReplyHistory.length - 30);
  }
  const payload = JSON.stringify({
    type: 'lobby_reply',
    reply,
  });
  for (const client of publicSseClients) {
    try {
      client.write(`data: ${payload}\n\n`);
    } catch {
      publicSseClients.delete(client);
    }
  }
  return publicSseClients.size;
}

const moderationHistory: Array<{
  id: string;
  user: string;
  action: 'delete_message' | 'mute_user' | 'unmute_user';
  messageSnippet?: string;
  reason?: string;
  expiresAt?: number | null;
  timestamp: string;
}> = [];

function broadcastLobbyModeration(modEvent: {
  id: string;
  user: string;
  action: 'delete_message' | 'mute_user' | 'unmute_user';
  messageSnippet?: string;
  reason?: string;
  expiresAt?: number | null;
  timestamp: string;
}): number {
  moderationHistory.push(modEvent);
  if (moderationHistory.length > 40) {
    moderationHistory.splice(0, moderationHistory.length - 40);
  }
  const payload = JSON.stringify({
    type: 'lobby_moderation',
    moderation: modEvent,
  });
  for (const client of publicSseClients) {
    try {
      client.write(`data: ${payload}\n\n`);
    } catch {
      publicSseClients.delete(client);
    }
  }
  return publicSseClients.size;
}

interface ServerBridgeHeartbeat {
  version: string;
  pageUrl: string;
  activeNick?: string;
  hasInput: boolean;
  autoPostEnabled: boolean;
  autoSubmitEnabled: boolean;
  inIframe: boolean;
  lastSeenAt: string;
  lastSeenMs: number;
  lastInputSeenMs: number;
  receivedCount: number;
  deliveredCount: number;
  lastDeliveryOk: boolean;
  lastDeliveryError?: string;
}

let bridgeHeartbeatState: ServerBridgeHeartbeat | null = null;

function getPublicBridgeHeartbeat() {
  if (metarenManager.hasAnyConnected()) {
    const preferred = metarenManager.getPreferredConnectedClient();
    const ms = preferred.getStatus();
    return {
      connected: true,
      mode: 'metaren_ws' as const,
      version: 'WS-Mtr697',
      pageUrl: ms.wssUrl,
      activeNick: ms.botNick,
      hasInput: true,
      autoPostEnabled: true,
      autoSubmitEnabled: true,
      inIframe: false,
      lastSeenAt: ms.lastMessageAt || ms.connectedAt || new Date().toISOString(),
      receivedCount: ms.receivedCount,
      deliveredCount: ms.sentCount,
      lastDeliveryOk: !ms.lastError,
      lastDeliveryError: ms.lastError || undefined,
    };
  }
  if (!bridgeHeartbeatState) {
    return { connected: false };
  }
  const now = Date.now();
  const isFresh = now - bridgeHeartbeatState.lastSeenMs < 180000;
  const inputFresh =
    bridgeHeartbeatState.hasInput || now - bridgeHeartbeatState.lastInputSeenMs < 180000;
  return {
    connected: isFresh,
    mode: 'tampermonkey' as const,
    version: bridgeHeartbeatState.version,
    pageUrl: bridgeHeartbeatState.pageUrl,
    activeNick: bridgeHeartbeatState.activeNick || '',
    hasInput: inputFresh,
    autoPostEnabled: bridgeHeartbeatState.autoPostEnabled,
    autoSubmitEnabled: bridgeHeartbeatState.autoSubmitEnabled,
    inIframe: bridgeHeartbeatState.inIframe,
    lastSeenAt: bridgeHeartbeatState.lastSeenAt,
    receivedCount: bridgeHeartbeatState.receivedCount,
    deliveredCount: bridgeHeartbeatState.deliveredCount,
    lastDeliveryOk: bridgeHeartbeatState.lastDeliveryOk,
    lastDeliveryError: bridgeHeartbeatState.lastDeliveryError,
  };
}

function broadcastBridgeHeartbeat(): void {
  const payload = JSON.stringify({
    type: 'bridge_heartbeat',
    heartbeat: getPublicBridgeHeartbeat(),
  });
  for (const client of lobbyClients) {
    try {
      client.write(`data: ${payload}\n\n`);
    } catch {
      lobbyClients.delete(client);
    }
  }
}

let lastScoreAnnounceAt = 0;
let lastTournamentAnnounceAt = 0;
const recentPmAiReplyMap = new Map<string, number>();

const lastPresenceSyncMap = new Map<string, string>();

async function sendPrivateAiReply(
  slot: MetarenWsClient,
  user: string,
  message: string,
  opts?: { forceIgnoreCooldown?: boolean }
): Promise<{ sent: boolean; reply?: string; reason?: string }> {
  const st = slot.getStatus();
  if (!st.modules.privateAiReplyEnabled) {
    return { sent: false, reason: 'PM_AI_DISABLED' };
  }
  if (!slot.isConnected()) {
    return { sent: false, reason: 'SOCKET_DISCONNECTED' };
  }
  const key = `${slot.getSiteId()}:${user.toLocaleLowerCase('tr-TR')}`;
  const now = Date.now();
  const lastReply = recentPmAiReplyMap.get(key) || 0;
  if (!opts?.forceIgnoreCooldown && now - lastReply < 2000) {
    return { sent: false, reason: 'COOLDOWN_2S' };
  }
  recentPmAiReplyMap.set(key, now);
  if (recentPmAiReplyMap.size > 300) {
    for (const [k, ts] of recentPmAiReplyMap.entries()) {
      if (now - ts > 60000) recentPmAiReplyMap.delete(k);
    }
  }

  const input = {
    stationName: publicRadioState.stationName,
    botName: st.botNick || 'Radyo DJ Bot',
    humorEnabled: true,
    personalityMode: 'otomatik' as LobbyPersonalityMode,
    aiProvider: 'auto' as LobbyAiProvider,
    isExplicitMention: true,
    isPrivateMessage: true,
    patronUsername: publicRadioState.patronUsername || 'K3N4N',
    triggerUser: user,
    triggerMessage: message,
    mode: 'chat_reply' as const,
    currentTrackTitle:
      typeof publicRadioState.currentTrack?.baslik === 'string'
        ? publicRadioState.currentTrack.baslik
        : undefined,
    queueLength: publicRadioState.queue.length,
    broadcastPhase: (publicRadioState.isPlaying
      ? publicRadioState.liveDjMode
        ? 'live_dj'
        : 'auto_music'
      : 'chat_only') as 'chat_only' | 'live_dj' | 'auto_music',
  };

  let replyText = '';
  try {
    const aiRes = await runLobbyInteraction(input);
    replyText = (aiRes?.lobbyChatReply || '').trim();
  } catch (err) {
    const errMsg = err instanceof Error ? err.message : String(err);
    console.warn(`[PM AI] ${user} özel mesaj yanıt hatası (${errMsg}) — yedek yanıt üretiliyor.`);
  }

  if (!replyText) {
    const fallback = buildFreeFallbackLobbyReply(input, 'PM_SAFE_FALLBACK', 'otomatik');
    replyText = (fallback.lobbyChatReply || '').trim();
  }

  // Strip leading @user tag for natural 1-on-1 private conversation
  const cleanUserEsc = user.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  replyText = replyText.replace(new RegExp(`^@${cleanUserEsc}[,:]?\\s*`, 'i'), '').trim();
  if (!replyText) {
    replyText = 'Mesajını aldım, nasılsın bakalım? 😊';
  }

  if (!slot.isConnected()) {
    return { sent: false, reason: 'SOCKET_CLOSED_DURING_AI' };
  }
  const ok = slot.sendPrivateMessage(user, replyText);
  return { sent: ok, reply: replyText, reason: ok ? undefined : 'SEND_FAILED' };
}

function attachMetarenHooks(slot: MetarenWsClient): void {
  slot.setHooks({
    onLobbyMessage: ({ user, message, source, eventType }) => {
      const totalSites = metarenManager.listClients().length;
      const taggedSource = totalSites > 1 ? `${slot.getSiteLabel()} · ${source}` : source;
      broadcastLobbyCommand(user, message, taggedSource, eventType);
    },
    onPrivateMessage: async ({ user, message }) => {
      const st = slot.getStatus();
      const lower = message.trim().toLocaleLowerCase('tr-TR');
      const patronTarget = (publicRadioState.patronUsername || 'K3N4N')
        .replace(/[`<>@]/g, '')
        .trim()
        .toLocaleLowerCase('tr-TR')
        .replace(/\u0307/g, '');
      const senderNorm = user
        .replace(/[`<>@]/g, '')
        .trim()
        .toLocaleLowerCase('tr-TR')
        .replace(/\u0307/g, '');
      const isPatronDm = Boolean(patronTarget && senderNorm === patronTarget);

      if (isPatronDm) {
        const listenerCount = broadcastLobbyCommand(
          user,
          message,
          `${slot.getSiteLabel()} Özel (Patron)`,
          'private',
          slot.getSiteId()
        );
        // If no studio browser tab is open to intercept Patron directives, answer directly via PM AI
        if (listenerCount === 0 && st.modules.privateAiReplyEnabled) {
          await sendPrivateAiReply(slot, user, message);
        }
        return;
      }

      const isCommand =
        lower.startsWith('!') ||
        lower.startsWith('.') ||
        lower.startsWith('/') ||
        lower.startsWith('çal ') ||
        lower.startsWith('cal ') ||
        lower.startsWith('armağan ') ||
        lower.startsWith('armagan ');

      if (isCommand && st.modules.privateSongRequestEnabled) {
        broadcastLobbyCommand(user, message, `${slot.getSiteLabel()} Özel`, 'command', slot.getSiteId());
        if (st.modules.autoPrivateRequestAckEnabled !== false && slot.isConnected()) {
          slot.sendPrivateMessage(
            user,
            'İsteğin stüdyoya iletildi, şarkı hazırlanıp sıraya alınıyor.'
          );
        }
        return;
      }

      if (st.modules.privateAiReplyEnabled && slot.isConnected()) {
        await sendPrivateAiReply(slot, user, message);
      }
    },
    onTableMessage: ({ tableNo, user, message }) => {
      const st = slot.getStatus();
      if (!st.modules.tableChatListenEnabled) return;
      const lower = message.trim().toLocaleLowerCase('tr-TR');
      if (
        lower.startsWith('!') ||
        lower.startsWith('.') ||
        lower.startsWith('/') ||
        lower.startsWith('çal ') ||
        lower.startsWith('cal ')
      ) {
        broadcastLobbyCommand(user, message, `${slot.getSiteLabel()} · Masa #${tableNo}`, 'command');
      }
    },
    onScoreEvent: ({ summary }) => {
      const st = slot.getStatus();
      if (!st.welcomeConfig.announceScores || !slot.isConnected()) return;
      const now = Date.now();
      if (now - lastScoreAnnounceAt < 45000) return;
      lastScoreAnnounceAt = now;
      slot.sendLobbyMessage(`🏆 ${summary}`);
    },
    onTournamentEvent: (ev) => {
      const st = slot.getStatus();
      if (!st.modules.tournamentAnnounceEnabled || !slot.isConnected()) return;
      const now = Date.now();
      if (now - lastTournamentAnnounceAt < 30000) return;
      lastTournamentAnnounceAt = now;
      slot.sendLobbyMessage(`🏆 ${ev.title}: ${ev.detail}`);
    },
    onStatusChange: (snapshot) => {
      const multiSite = metarenManager.getMultiSiteState(false);
      const metarenPayload = JSON.stringify({
        type: 'metaren_status',
        metaren: snapshot,
        metarenMultiSite: multiSite,
      });
      const hbPayload = JSON.stringify({ type: 'bridge_heartbeat', heartbeat: getPublicBridgeHeartbeat() });
      for (const client of lobbyClients) {
        try {
          client.write(`data: ${metarenPayload}\n\n`);
          client.write(`data: ${hbPayload}\n\n`);
        } catch {
          lobbyClients.delete(client);
        }
      }
    },
  });
}

metarenManager.setOnSiteCreated(attachMetarenHooks);
if (getLicense().features.includes('chat')) metarenManager.autoConnectBootSites();

app.get('/api/lobby/stream', (req, res) => {
  const ticket = typeof req.query?.ticket === 'string' ? req.query.ticket : '';
  const verifiedTicket = ticket ? verifyShortSseTicket(ticket) : null;
  if (!verifiedTicket) {
    res.status(401).json({ error: 'Lobi yayını için geçerli oturum bileti gerekli.' });
    return;
  }

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  lobbyClients.add(res);
  res.write(
    `data: ${JSON.stringify({
      type: 'connected',
      clients: lobbyClients.size,
      activeToken: activeLobbyToken,
      heartbeat: getPublicBridgeHeartbeat(),
      metaren: metarenManager.getClient().getStatus(),
      metarenMultiSite: metarenManager.getMultiSiteState(false),
      timestamp: new Date().toISOString(),
    })}\n\n`
  );

  const heartbeat = setInterval(() => {
    try {
      res.write(`data: ${JSON.stringify({ type: 'ping', ts: Date.now() })}\n\n`);
    } catch {
      clearInterval(heartbeat);
    }
  }, 20000);

  req.on('close', () => {
    clearInterval(heartbeat);
    lobbyClients.delete(res);
  });
});

app.get('/api/lobby/status', (_req, res) => {
  res.json({
    ok: true,
    clients: lobbyClients.size,
    activeToken: activeLobbyToken,
    heartbeat: getPublicBridgeHeartbeat(),
    metaren: metarenManager.getClient().getStatus(),
    metarenMultiSite: metarenManager.getMultiSiteState(false),
  });
});

app.post('/api/lobby/heartbeat', (req, res) => {
  const suppliedToken =
    (typeof req.headers['x-lobby-token'] === 'string' ? req.headers['x-lobby-token'] : '') ||
    (typeof req.body?.token === 'string' ? req.body.token : '');

  if (suppliedToken !== activeLobbyToken) {
    res.status(401).json({ error: 'Geçersiz lobi köprü tokenı.' });
    return;
  }

  const now = Date.now();
  const body = req.body || {};
  const hasInputNow = Boolean(body.hasInput);
  const prevInputMs = bridgeHeartbeatState?.lastInputSeenMs || 0;
  const prevCount = bridgeHeartbeatState?.receivedCount || 0;

  bridgeHeartbeatState = {
    version: typeof body.version === 'string' ? body.version.slice(0, 16) : '2.8',
    pageUrl: typeof body.pageUrl === 'string' ? body.pageUrl.slice(0, 180) : '',
    activeNick:
      typeof body.activeNick === 'string' && body.activeNick.trim()
        ? body.activeNick.trim().slice(0, 40)
        : bridgeHeartbeatState?.activeNick || '',
    hasInput: hasInputNow || now - prevInputMs < 180000,
    autoPostEnabled: body.autoPostEnabled !== false,
    autoSubmitEnabled: body.autoSubmitEnabled !== false,
    inIframe: Boolean(body.inIframe),
    lastSeenAt: new Date(now).toISOString(),
    lastSeenMs: now,
    lastInputSeenMs: hasInputNow ? now : prevInputMs,
    receivedCount: prevCount + 1,
    deliveredCount:
      typeof body.deliveredCount === 'number'
        ? body.deliveredCount
        : bridgeHeartbeatState?.deliveredCount || 0,
    lastDeliveryOk:
      typeof body.lastDeliveryOk === 'boolean'
        ? body.lastDeliveryOk
        : bridgeHeartbeatState?.lastDeliveryOk ?? true,
    lastDeliveryError:
      typeof body.lastDeliveryError === 'string'
        ? body.lastDeliveryError.slice(0, 140)
        : undefined,
  };

  broadcastBridgeHeartbeat();
  res.json({
    ok: true,
    replyDelaySec: publicRadioState.replyDelaySec ?? 3,
    heartbeat: getPublicBridgeHeartbeat(),
  });
});

app.post('/api/lobby/token', (req, res) => {
  const newToken = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
  if (!newToken || newToken.length < 4) {
    res.status(400).json({ error: 'Token en az 4 karakter olmalıdır.' });
    return;
  }
  activeLobbyToken = newToken;
  res.json({ ok: true, clients: lobbyClients.size });
});

app.post('/api/lobby/command', (req, res) => {
  const suppliedToken =
    (typeof req.headers['x-lobby-token'] === 'string' ? req.headers['x-lobby-token'] : '') ||
    (typeof req.body?.token === 'string' ? req.body.token : '');

  if (suppliedToken !== activeLobbyToken) {
    res.status(401).json({ error: 'Geçersiz lobi köprü tokenı.' });
    return;
  }

  const user =
    typeof req.body?.user === 'string' && req.body.user.trim()
      ? req.body.user.trim().slice(0, 32)
      : 'LobiMisafiri';
  const message =
    typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 300) : '';
  const source =
    typeof req.body?.source === 'string' && req.body.source.trim()
      ? req.body.source.trim().slice(0, 40)
      : 'Lobi Sohbet';
  const eventType: 'command' | 'chat' = req.body?.eventType === 'chat' ? 'chat' : 'command';

  if (!message) {
    res.status(400).json({ error: 'Mesaj boş olamaz.' });
    return;
  }

  const deliveredToStudios = broadcastLobbyCommand(user, message, source, eventType);

  res.json({
    ok: true,
    deliveredToStudios,
    eventType,
  });
});

const RECENT_REPLY_DEDUP_MS = 10_000;
const recentLobbyReplyFingerprints = new Map<string, { ts: number; reply: { id: string; targetUser?: string; text: string; kind: string; timestamp: string } }>();

function buildServerReplyFingerprint(text: string): string {
  return String(text || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/\u0307/g, '')
    .replace(/^\[[^\]]{2,34}\]\s*/g, '')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 140);
}

app.post('/api/lobby/reply', (req, res) => {
  const text = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 420) : '';
  const targetUser =
    typeof req.body?.targetUser === 'string' ? req.body.targetUser.trim().slice(0, 40) : undefined;
  const kind =
    typeof req.body?.kind === 'string' && req.body.kind.trim()
      ? req.body.kind.trim().slice(0, 24)
      : 'studio_reply';

  if (!text) {
    res.status(400).json({ error: 'Gönderilecek lobi yanıt metni boş olamaz.' });
    return;
  }

  const now = Date.now();
  const fp = buildServerReplyFingerprint(text);
  const existing = fp ? recentLobbyReplyFingerprints.get(fp) : undefined;
  if (existing && now - existing.ts < RECENT_REPLY_DEDUP_MS) {
    res.json({ ok: true, deduplicated: true, reply: existing.reply, listenersNotified: 0 });
    return;
  }

  const targetSiteId =
    typeof req.body?.siteId === 'string' && req.body.siteId.trim()
      ? req.body.siteId.trim()
      : undefined;
  const multiSend = metarenManager.broadcastOutbound(text, kind, targetSiteId);
  const deliveredByServerWs = multiSend.deliveredCount > 0;

  const reply = {
    id: `rep-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    targetUser,
    text,
    kind,
    timestamp: new Date().toISOString(),
    deliveredByServerWs,
    deliveredSiteIds: multiSend.siteIds,
  };

  if (fp) {
    recentLobbyReplyFingerprints.set(fp, { ts: now, reply });
    if (recentLobbyReplyFingerprints.size > 60) {
      for (const [k, v] of recentLobbyReplyFingerprints.entries()) {
        if (now - v.ts > RECENT_REPLY_DEDUP_MS * 3) recentLobbyReplyFingerprints.delete(k);
      }
    }
  }

  const listenersNotified = broadcastLobbyReply(reply);
  res.json({ ok: true, reply, listenersNotified, deliveredByServerWs, deliveredSiteIds: multiSend.siteIds });
});

app.get('/api/metaren/sites', (req, res) => {
  const includeSnapshots = req.query?.full === '1' || req.query?.full === 'true';
  res.json(metarenManager.getMultiSiteState(includeSnapshots));
});

app.post('/api/metaren/sites/add', (req, res) => {
  const body = req.body || {};
  const result = metarenManager.addSite({
    label: typeof body.label === 'string' ? body.label : undefined,
    wssUrl: typeof body.wssUrl === 'string' ? body.wssUrl : undefined,
    botNick: typeof body.botNick === 'string' ? body.botNick : undefined,
    userHash: typeof body.userHash === 'string' ? body.userHash : undefined,
    finger: typeof body.finger === 'string' ? body.finger : undefined,
    syncOutbound: body.syncOutbound !== false,
  });
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json(result);
});

app.post('/api/metaren/sites/clone', (req, res) => {
  const body = req.body || {};
  const sourceSiteId = typeof body.sourceSiteId === 'string' ? body.sourceSiteId : undefined;
  const label = typeof body.label === 'string' ? body.label : undefined;
  const result = metarenManager.cloneSite(sourceSiteId, label);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json(result);
});

app.post('/api/metaren/sites/select', (req, res) => {
  const siteId = typeof req.body?.siteId === 'string' ? req.body.siteId.trim() : '';
  if (!siteId || !metarenManager.setActiveSiteId(siteId)) {
    res.status(404).json({ error: 'Seçilen site slotu bulunamadı.' });
    return;
  }
  res.json({
    ok: true,
    status: metarenManager.getClient(siteId).getStatus(),
    multiSite: metarenManager.getMultiSiteState(false),
  });
});

app.post('/api/metaren/sites/update', (req, res) => {
  const body = req.body || {};
  const siteId = typeof body.siteId === 'string' ? body.siteId.trim() : metarenManager.getActiveSiteId();
  const result = metarenManager.updateSiteMeta(siteId, {
    label: typeof body.label === 'string' ? body.label : undefined,
    syncOutbound: typeof body.syncOutbound === 'boolean' ? body.syncOutbound : undefined,
    wssUrl: typeof body.wssUrl === 'string' ? body.wssUrl : undefined,
    botNick: typeof body.botNick === 'string' ? body.botNick : undefined,
    userHash: typeof body.userHash === 'string' ? body.userHash : undefined,
    finger: typeof body.finger === 'string' ? body.finger : undefined,
    autoReconnect: typeof body.autoReconnect === 'boolean' ? body.autoReconnect : undefined,
    autoConnectOnBoot: typeof body.autoConnectOnBoot === 'boolean' ? body.autoConnectOnBoot : undefined,
  });
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json(result);
});

app.post('/api/metaren/save', (req, res) => {
  const body = req.body || {};
  const siteId = typeof body.siteId === 'string' ? body.siteId.trim() : metarenManager.getActiveSiteId();
  const result = metarenManager.updateSiteMeta(siteId, {
    label: typeof body.label === 'string' ? body.label : undefined,
    syncOutbound: typeof body.syncOutbound === 'boolean' ? body.syncOutbound : undefined,
    wssUrl: typeof body.wssUrl === 'string' ? body.wssUrl : undefined,
    botNick: typeof body.botNick === 'string' ? body.botNick : undefined,
    userHash: typeof body.userHash === 'string' ? body.userHash : undefined,
    finger: typeof body.finger === 'string' ? body.finger : undefined,
    autoReconnect: typeof body.autoReconnect === 'boolean' ? body.autoReconnect : undefined,
    autoConnectOnBoot: typeof body.autoConnectOnBoot === 'boolean' ? body.autoConnectOnBoot : undefined,
  });
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  metarenManager.saveToDisk();
  res.json(result);
});

app.get('/api/metaren/export', (req, res) => {
  const includeHash = req.query?.includeHash === '1' || req.query?.includeHash === 'true';
  res.json(metarenManager.exportJsonSnapshot(includeHash));
});

app.post('/api/metaren/import', (req, res) => {
  const result = metarenManager.importJsonConfig(req.body);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json(result);
});

app.post('/api/metaren/sites/remove', (req, res) => {
  const siteId = typeof req.body?.siteId === 'string' ? req.body.siteId.trim() : '';
  const result = metarenManager.removeSite(siteId);
  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }
  res.json({
    ...result,
    status: metarenManager.getClient(result.activeSiteId).getStatus(),
  });
});

app.get('/api/metaren/status', (req, res) => {
  const siteId = typeof req.query?.siteId === 'string' ? req.query.siteId.trim() : undefined;
  res.json(metarenManager.getClient(siteId).getStatus());
});

app.post('/api/metaren/connect', (req, res) => {
  const body = req.body || {};
  const siteId = typeof body.siteId === 'string' ? body.siteId.trim() : undefined;
  const client = metarenManager.getClient(siteId);
  const wssUrl = typeof body.wssUrl === 'string' ? body.wssUrl : '';
  const botNick = typeof body.botNick === 'string' ? body.botNick : '';
  const userHash = typeof body.userHash === 'string' ? body.userHash : undefined;
  const finger = typeof body.finger === 'string' ? body.finger : undefined;
  const autoReconnect = body.autoReconnect !== false;
  const autoConnectOnBoot =
    typeof body.autoConnectOnBoot === 'boolean' ? body.autoConnectOnBoot : undefined;
  const welcomeConfig =
    body.welcomeConfig && typeof body.welcomeConfig === 'object' ? body.welcomeConfig : undefined;

  if (typeof body.label === 'string' && body.label.trim()) {
    client.updateSiteMeta({ label: body.label.trim() });
  }

  const result = client.connect({
    wssUrl,
    botNick,
    userHash,
    finger,
    autoReconnect,
    autoConnectOnBoot,
    welcomeConfig,
  });

  if (!result.ok) {
    res.status(400).json({ error: result.error });
    return;
  }

  res.json({
    ok: true,
    status: result.status,
    multiSite: metarenManager.getMultiSiteState(false),
    heartbeat: getPublicBridgeHeartbeat(),
  });
});

app.post('/api/metaren/disconnect', (req, res) => {
  const siteId = typeof req.body?.siteId === 'string' ? req.body.siteId.trim() : undefined;
  const client = metarenManager.getClient(siteId);
  const status = client.disconnect();
  res.json({
    ok: true,
    status,
    multiSite: metarenManager.getMultiSiteState(false),
    heartbeat: getPublicBridgeHeartbeat(),
  });
});

app.post('/api/metaren/welcome-config', (req, res) => {
  const body = req.body || {};
  const siteId = typeof body.siteId === 'string' ? body.siteId.trim() : undefined;
  const client = metarenManager.getClient(siteId);
  const welcomeConfig = client.updateWelcomeConfig(body);
  res.json({ ok: true, welcomeConfig, status: client.getStatus() });
});

app.post('/api/metaren/send', (req, res) => {
  const body = req.body || {};
  const siteId = typeof body.siteId === 'string' ? body.siteId.trim() : undefined;
  const client = metarenManager.getClient(siteId);
  if (!client.isConnected()) {
    res.status(409).json({ error: 'Metaren WebSocket bağlantısı henüz aktif değil.' });
    return;
  }
  const target =
    body.target === 'private' ||
    body.target === 'table' ||
    body.target === 'all_tables' ||
    body.target === 'global'
      ? body.target
      : 'lobby';
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 420) : '';
  if (!message) {
    res.status(400).json({ error: 'Gönderilecek mesaj boş olamaz.' });
    return;
  }

  let ok = false;
  let sentTablesCount = 0;
  if (target === 'private') {
    const to = typeof body.to === 'string' ? body.to.trim() : '';
    if (!to) {
      res.status(400).json({ error: 'Özel mesaj için hedef nick gerekli.' });
      return;
    }
    ok = client.sendPrivateMessage(to, message);
  } else if (target === 'all_tables') {
    sentTablesCount = client.sendAllTablesMessage(message);
    ok = sentTablesCount > 0;
  } else if (target === 'table') {
    const tableNo = typeof body.tableNo === 'string' || typeof body.tableNo === 'number' ? String(body.tableNo).trim() : '';
    if (!tableNo) {
      res.status(400).json({ error: 'Masa mesajı için masa numarası gerekli.' });
      return;
    }
    ok = client.sendTableMessage(tableNo, message);
  } else if (target === 'global') {
    ok = client.sendGlobalMessage(message, body.showSender !== false);
  } else {
    ok = client.sendLobbyMessage(message);
  }

  if (!ok) {
    res.status(502).json({
      error:
        target === 'all_tables'
          ? 'Açık masa bulunamadı veya mesaj gönderilemedi.'
          : 'Mesaj WebSocket üzerinden gönderilemedi.',
    });
    return;
  }
  res.json({ ok: true, sentTablesCount, status: client.getStatus() });
});

app.post('/api/metaren/pm-reply', async (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const siteId = typeof body.siteId === 'string' ? body.siteId.trim() : undefined;
  const to = typeof body.to === 'string' ? body.to.trim().slice(0, 40) : '';
  const message = typeof body.message === 'string' ? body.message.trim().slice(0, 420) : '';
  if (!to || !message) {
    res.status(400).json({ error: 'Özel yanıt için hedef nick ve mesaj gerekli.' });
    return;
  }
  const client = metarenManager.getClient(siteId);
  const result = await sendPrivateAiReply(client, to, message, {
    forceIgnoreCooldown: body.force === true,
  });
  res.json({ ok: result.sent, ...result, status: client.getStatus() });
});

app.post('/api/metaren/modules', (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const siteId = typeof body.siteId === 'string' ? body.siteId.trim() : undefined;
  const client = metarenManager.getClient(siteId);
  const modules = client.updateModuleConfig(body);
  res.json({ ok: true, modules, status: client.getStatus() });
});

app.post('/api/metaren/presence', (req, res) => {
  const siteId = typeof req.body?.siteId === 'string' ? req.body.siteId.trim() : undefined;
  const client = metarenManager.getClient(siteId);
  const mode =
    req.body?.mode === 'busy' || req.body?.mode === 'away' ? req.body.mode : 'online';
  const note = typeof req.body?.note === 'string' ? req.body.note.trim().slice(0, 120) : '';
  const sent = client.setBotPresence(mode, note);
  res.json({ ok: true, sent, status: client.getStatus() });
});

app.post('/api/metaren/admin-action', (req, res) => {
  const body = req.body && typeof req.body === 'object' ? req.body : {};
  const siteId = typeof body.siteId === 'string' ? body.siteId.trim() : undefined;
  const client = metarenManager.getClient(siteId);
  if (!client.isConnected()) {
    res.status(409).json({ error: 'Komut göndermek için Metaren WebSocket bağlantısının açık olması gerekir.' });
    return;
  }
  const action = typeof body.action === 'string' ? body.action.trim() : '';
  const nick = typeof body.nick === 'string' ? body.nick.trim().slice(0, 40) : '';
  const reason = typeof body.reason === 'string' ? body.reason.trim().slice(0, 120) : '';
  const tableNo =
    typeof body.tableNo === 'string' || typeof body.tableNo === 'number'
      ? String(body.tableNo).trim().slice(0, 16)
      : '';
  const seat =
    body.seat === 'ust' || body.seat === 'sol' || body.seat === 'sag' ? body.seat : 'sag';

  let ok = false;
  switch (action) {
    case 'toggle_lobby_chat':
      ok = client.toggleLobbyChatLock();
      break;
    case 'clear_lobby_chat':
      ok = client.clearLobbyChat();
      break;
    case 'kill':
      if (!nick) {
        res.status(400).json({ error: 'Kill komutu için hedef nick gerekli.' });
        return;
      }
      ok = client.kickUser(nick, reason || 'Yönetici komutu');
      break;
    case 'mute': {
      if (!nick) {
        res.status(400).json({ error: 'Susturma için hedef nick gerekli.' });
        return;
      }
      const minutes = Number(body.minutes);
      ok = client.sendMuteCommand(
        nick,
        'EKLE',
        reason || 'Yönetici susturması',
        Number.isFinite(minutes) && minutes > 0 ? minutes : 0
      );
      break;
    }
    case 'unmute':
      if (!nick) {
        res.status(400).json({ error: 'Susturma kaldırmak için hedef nick gerekli.' });
        return;
      }
      ok = client.sendMuteCommand(nick, 'SIL');
      break;
    case 'prem_add':
      if (!nick) {
        res.status(400).json({ error: 'Gold eklemek için hedef nick gerekli.' });
        return;
      }
      ok = client.sendPremiumCommand(
        nick,
        'EKLE',
        reason || 'Radyo / Yönetici Gold ikramı',
        typeof body.duration === 'string' ? body.duration : '0'
      );
      break;
    case 'prem_remove':
      if (!nick) {
        res.status(400).json({ error: 'Gold kaldırmak için hedef nick gerekli.' });
        return;
      }
      ok = client.sendPremiumCommand(nick, 'SIL');
      break;
    case 'inspect_ip':
      ok = client.inspectUser(nick, 'ip');
      break;
    case 'inspect_same_ip':
      ok = client.inspectUser(nick, 'same_ip');
      break;
    case 'inspect_same_ip_deep':
      ok = client.inspectUser(nick, 'same_ip_deep');
      break;
    case 'inspect_browser':
      ok = client.inspectUser(nick, 'browser');
      break;
    case 'inspect_login_time':
      ok = client.inspectUser(nick, 'login_time');
      break;
    case 'inspect_idle_time':
      ok = client.inspectUser(nick, 'idle_time');
      break;
    case 'inspect_table':
      ok = client.inspectUser(nick, 'table_state');
      break;
    case 'clone_scan':
      ok = client.inspectUser('', 'clone_scan');
      break;
    case 'table_toggle_chat':
    case 'table_toggle_spectators':
    case 'table_clear':
    case 'table_disband':
    case 'table_add_bot':
    case 'table_remove_bot': {
      if (!tableNo) {
        res.status(400).json({ error: 'Masa komutu için masa numarası gerekli.' });
        return;
      }
      const actionMap: Record<
        string,
        'toggle_chat' | 'toggle_spectators' | 'clear_chat' | 'disband' | 'add_bot' | 'remove_bot'
      > = {
        table_toggle_chat: 'toggle_chat',
        table_toggle_spectators: 'toggle_spectators',
        table_clear: 'clear_chat',
        table_disband: 'disband',
        table_add_bot: 'add_bot',
        table_remove_bot: 'remove_bot',
      };
      ok = client.controlTable(tableNo, actionMap[action], seat);
      break;
    }
    case 'treat': {
      const scope =
        body.scope === 'user' || body.scope === 'table' ? body.scope : 'lobby';
      const itemIndex = Number(body.itemIndex || 0);
      const target = scope === 'user' ? nick : scope === 'table' ? tableNo : 'lobi';
      if ((scope === 'user' || scope === 'table') && !target) {
        res.status(400).json({ error: 'İkram için hedef nick veya masa no gerekli.' });
        return;
      }
      ok = client.sendTreat(scope, itemIndex, target);
      break;
    }
    default:
      res.status(400).json({ error: 'Geçersiz veya desteklenmeyen Metaren komutu.' });
      return;
  }

  if (!ok) {
    res.status(400).json({ error: 'Komut gönderilemedi (eksik parametre veya soket kapalı).' });
    return;
  }
  res.json({ ok: true, status: client.getStatus() });
});

app.post('/api/lobby/moderation', (req, res) => {
  const user =
    typeof req.body?.user === 'string' && req.body.user.trim()
      ? req.body.user.trim().slice(0, 40)
      : '';
  const actionRaw = typeof req.body?.action === 'string' ? req.body.action : 'delete_message';
  const action: 'delete_message' | 'mute_user' | 'unmute_user' =
    actionRaw === 'mute_user' || actionRaw === 'unmute_user' ? actionRaw : 'delete_message';
  const messageSnippet =
    typeof req.body?.messageSnippet === 'string'
      ? req.body.messageSnippet.trim().slice(0, 140)
      : undefined;
  const reason =
    typeof req.body?.reason === 'string' ? req.body.reason.trim().slice(0, 80) : undefined;
  const expiresAt = typeof req.body?.expiresAt === 'number' ? req.body.expiresAt : null;

  if (!user) {
    res.status(400).json({ error: 'Kullanıcı adı gerekli.' });
    return;
  }

  const modEvent = {
    id: `mod-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    user,
    action,
    messageSnippet,
    reason,
    expiresAt,
    timestamp: new Date().toISOString(),
  };

  const listenersNotified = broadcastLobbyModeration(modEvent);
  res.json({ ok: true, moderation: modEvent, listenersNotified });
});

app.post('/api/studio/sync', (req, res) => {
  const suppliedToken =
    typeof req.headers['x-lobby-token'] === 'string' ? req.headers['x-lobby-token'] : '';
  const hasAdminSession = Boolean(
    (req as express.Request & { studioAdmin?: string }).studioAdmin
  );

  if (!hasAdminSession && suppliedToken !== activeLobbyToken) {
    res.status(401).json({ error: 'Stüdyo senkronizasyon tokenı eşleşmiyor.' });
    return;
  }

  if (
    hasAdminSession &&
    suppliedToken.trim().length >= 4 &&
    suppliedToken.trim() !== 'okeysin-dj-2026' &&
    suppliedToken.trim() !== activeLobbyToken
  ) {
    activeLobbyToken = suppliedToken.trim();
  }

  const body = req.body || {};
  const stationName =
    typeof body.stationName === 'string' && body.stationName.trim()
      ? body.stationName.trim().slice(0, 80)
      : publicRadioState.stationName;

  const rawLogs = Array.isArray(body.publicLogs) ? body.publicLogs.slice(-40) : [];
  const sanitizedLogs = rawLogs
    .filter((entry: unknown) => entry && typeof entry === 'object')
    .map((entry: Record<string, unknown>) => ({
      id: String(entry.id || '').slice(0, 40),
      timestamp: String(entry.timestamp || '').slice(0, 16),
      level: String(entry.level || 'BİLGİ').slice(0, 16),
      message: String(entry.message || '').slice(0, 600),
      sender: entry.sender ? String(entry.sender).slice(0, 40) : undefined,
    }));

  const txStatus = broadcaster.getStatus();
  const effectiveStreamUrl =
    txStatus.publicStreamUrl ||
    (txStatus.state === 'live' && txStatus.host
      ? `http://${txStatus.host}:${txStatus.port}${
          txStatus.serverType === 'icecast2' ? txStatus.mountpoint : '/stream'
        }`
      : txStatus.state === 'live'
      ? '/api/broadcast/listen'
      : '');

  publicRadioState = {
    stationName,
    liveDjName:
      typeof body.liveDjName === 'string'
        ? body.liveDjName.trim().slice(0, 60)
        : publicRadioState.liveDjName || '',
    liveDjMode:
      typeof body.liveDjMode === 'boolean'
        ? body.liveDjMode
        : publicRadioState.liveDjMode || false,
    patronUsername:
      typeof body.patronUsername === 'string' && body.patronUsername.trim()
        ? body.patronUsername.trim().slice(0, 40)
        : publicRadioState.patronUsername || 'K3N4N',
    isPlaying: Boolean(body.isPlaying),
    isAnnouncing: Boolean(body.isAnnouncing),
    currentTrack:
      body.currentTrack && typeof body.currentTrack === 'object' ? body.currentTrack : null,
    queue: Array.isArray(body.queue) ? body.queue.slice(0, 15) : [],
    activeAnonsText:
      typeof body.activeAnonsText === 'string'
        ? body.activeAnonsText.slice(0, 1500)
        : publicRadioState.activeAnonsText,
    activePlaylistName:
      typeof body.activePlaylistName === 'string'
        ? body.activePlaylistName.slice(0, 80)
        : publicRadioState.activePlaylistName,
    activeGenreLabel:
      typeof body.activeGenreLabel === 'string'
        ? body.activeGenreLabel.slice(0, 50)
        : publicRadioState.activeGenreLabel,
    streamUrl: effectiveStreamUrl,
    broadcastLive: txStatus.state === 'live',
    listenerCount: txStatus.stats?.listeners ?? 0,
    activeQuiz: body.activeQuiz && typeof body.activeQuiz === 'object' ? body.activeQuiz : null,
    poll: body.poll && typeof body.poll === 'object' ? body.poll : null,
    replyDelaySec:
      typeof body.replyDelaySec === 'number' && Number.isFinite(body.replyDelaySec)
        ? Math.max(1, Math.min(30, body.replyDelaySec))
        : publicRadioState.replyDelaySec ?? 3,
    publicLogs: sanitizedLogs,
    updatedAt: new Date().toISOString(),
  };

  broadcastPublicState();

  // Optional real Mtr697 USER/DURUM auto-sync when enabled on connected Metaren slots
  const currentTitle =
    publicRadioState.isPlaying && typeof publicRadioState.currentTrack?.baslik === 'string'
      ? publicRadioState.currentTrack.baslik.trim().slice(0, 95)
      : '';
  for (const slot of metarenManager.listClients()) {
    const st = slot.getStatus();
    if (!st.connected || !st.modules.autoPresenceSyncEnabled) continue;
    const desiredMode = currentTitle ? 'busy' : 'online';
    const desiredNote = currentTitle ? `Yayında: ${currentTitle}` : '';
    const sig = `${desiredMode}|${desiredNote}`;
    if (lastPresenceSyncMap.get(slot.getSiteId()) !== sig) {
      lastPresenceSyncMap.set(slot.getSiteId(), sig);
      slot.setBotPresence(desiredMode, desiredNote);
    }
  }

  res.json({ ok: true, listeners: publicSseClients.size });
});

app.get('/api/public/state', (_req, res) => {
  res.json(publicRadioState);
});

app.get('/api/public/replies', (req, res) => {
  const rawLimit = Number(req.query?.limit || 20);
  const limit = Number.isFinite(rawLimit) ? Math.max(1, Math.min(40, rawLimit)) : 20;
  res.json({
    stationName: publicRadioState.stationName,
    currentTrack: publicRadioState.currentTrack,
    activeAnonsText: publicRadioState.activeAnonsText,
    replyDelaySec: publicRadioState.replyDelaySec ?? 3,
    replies: publicRadioState.publicLogs.slice(-limit),
    lobbyReplies: lobbyReplyHistory.slice(-25),
    moderationEvents: moderationHistory.slice(-25),
    updatedAt: publicRadioState.updatedAt,
  });
});

app.get('/api/public/stream', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders?.();

  publicSseClients.add(res);
  res.write(
    `data: ${JSON.stringify({
      type: 'state_update',
      state: publicRadioState,
    })}\n\n`
  );

  const heartbeat = setInterval(() => {
    try {
      res.write(`data: ${JSON.stringify({ type: 'ping', ts: Date.now() })}\n\n`);
    } catch {
      clearInterval(heartbeat);
    }
  }, 20000);

  req.on('close', () => {
    clearInterval(heartbeat);
    publicSseClients.delete(res);
  });
});

app.post('/api/public/request', (req, res) => {
  const user =
    typeof req.body?.user === 'string' && req.body.user.trim()
      ? req.body.user.trim().slice(0, 32)
      : 'Misafir';
  const message =
    typeof req.body?.message === 'string' ? req.body.message.trim().slice(0, 280) : '';
  const source =
    typeof req.body?.source === 'string' && req.body.source.trim()
      ? req.body.source.trim().slice(0, 32)
      : 'Dinleyici Penceresi';

  if (!message) {
    res.status(400).json({ error: 'Komut veya mesaj boş olamaz.' });
    return;
  }

  const clientKey = `${req.ip || 'anon'}:${user.toLowerCase()}`;
  const lastAt = publicRequestRateMap.get(clientKey) || 0;
  const now = Date.now();
  if (now - lastAt < 3000) {
    res.status(429).json({
      error: 'Çok hızlı gönderim yaptınız. Lütfen birkaç saniye bekleyin.',
    });
    return;
  }
  publicRequestRateMap.set(clientKey, now);
  if (publicRequestRateMap.size > 1000) {
    publicRequestRateMap.clear();
  }

  const deliveredToStudios = broadcastLobbyCommand(user, message, source);
  res.json({
    ok: true,
    deliveredToStudios,
    notice:
      deliveredToStudios === 0
        ? 'İstek kaydedildi ancak şu an aktif DJ stüdyosu bağlı görünmüyor.'
        : undefined,
  });
});

app.get('/embed/okeysin-widget.js', (req, res) => {
  const rawHost = req.get('x-forwarded-host') || req.get('host') || '';
  const safeHost = /^[a-zA-Z0-9.:-]+$/.test(rawHost) ? rawHost : '';
  const proto = req.get('x-forwarded-proto') === 'https' || req.secure ? 'https' : 'http';
  const studioOrigin = safeHost
    ? `${proto}://${safeHost}`
    : (process.env.APP_URL || 'http://localhost:3000').replace(/\/$/, '');

  res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.send(`(function () {
  if (window.__okeysinRadioWidgetLoaded) return;
  window.__okeysinRadioWidgetLoaded = true;

  var STUDIO_ORIGIN = ${JSON.stringify(studioOrigin)};
  var isOpen = false;

  var btn = document.createElement('button');
  btn.type = 'button';
  btn.textContent = 'Radyo · İstek & Fal';
  btn.style.cssText = 'position:fixed;right:20px;bottom:20px;z-index:2147483000;background:#F59E0B;color:#0B0F17;border:none;border-radius:10px;padding:10px 16px;font-family:system-ui,-apple-system,sans-serif;font-size:13px;font-weight:700;cursor:pointer;box-shadow:0 10px 25px rgba(0,0,0,0.45);';

  var panel = document.createElement('div');
  panel.style.cssText = 'position:fixed;right:20px;bottom:70px;z-index:2147483000;width:min(440px,calc(100vw - 24px));height:min(640px,calc(100vh - 96px));background:#0B0F17;border:1px solid #1E293B;border-radius:14px;overflow:hidden;box-shadow:0 20px 50px rgba(0,0,0,0.65);display:none;flex-direction:column;';

  var header = document.createElement('div');
  header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:10px 14px;background:#131A26;border-bottom:1px solid #1E293B;color:#F8FAFC;font-family:system-ui,-apple-system,sans-serif;font-size:13px;font-weight:600;';

  var title = document.createElement('span');
  title.textContent = 'Canlı Radyo İstek, Fal & Sohbet';

  var closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.textContent = 'Kapat';
  closeBtn.style.cssText = 'background:#1E293B;color:#E2E8F0;border:none;border-radius:6px;padding:4px 10px;font-size:12px;cursor:pointer;';

  var iframe = document.createElement('iframe');
  iframe.src = STUDIO_ORIGIN + '/?view=popup';
  iframe.title = 'Radyo İstek ve Sohbet Penceresi';
  iframe.style.cssText = 'width:100%;flex:1;border:none;background:#0B0F17;';

  header.appendChild(title);
  header.appendChild(closeBtn);
  panel.appendChild(header);
  panel.appendChild(iframe);

  function toggle() {
    isOpen = !isOpen;
    panel.style.display = isOpen ? 'flex' : 'none';
  }

  btn.addEventListener('click', toggle);
  closeBtn.addEventListener('click', toggle);

  document.body.appendChild(panel);
  document.body.appendChild(btn);
})();`);
});

app.post('/api/quiz', async (req, res) => {
  try {
    const category =
      typeof req.body?.category === 'string' && req.body.category.trim()
        ? req.body.category.trim()
        : 'Türkçe Müzik, Yeşilçam ve Genel Kültür';

    const prompt = [
      `Sen canlı bir Türkçe radyo bilgi yarışması sunucususun. Kategori: ${category}.`,
      'Okey lobisindeki dinleyicilerin sohbetten "!cevap A", "!cevap B" gibi yanıtlayabileceği eğlenceli, orta zorlukta 1 adet 4 şıklı (A, B, C, D) soru hazırla.',
      'Şıkların metnini options dizisinde 4 kısa öğe olarak ver ("A) ...", "B) ...", "C) ...", "D) ..." şeklinde).',
      'broadcastScript alanında sunucunun mikrofonda soruyu ve şıkları okuduğu akıcı bir Türkçe metin yaz.',
    ].join(' ');

    const parsed = await apiKeyPool.execute('v1beta', (ai) =>
      generateJsonWithModelFallback<{
        question: string;
        options: string[];
        correctIndex: number;
        answerText: string;
        explanation: string;
        broadcastScript: string;
      }>({
        ai,
        contents: prompt,
        schema: {
          type: Type.OBJECT,
          properties: {
            question: { type: Type.STRING },
            options: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            correctIndex: { type: Type.INTEGER },
            answerText: { type: Type.STRING },
            explanation: { type: Type.STRING },
            broadcastScript: { type: Type.STRING },
          },
          required: [
            'question',
            'options',
            'correctIndex',
            'answerText',
            'explanation',
            'broadcastScript',
          ],
        },
      })
    );

    res.json({
      id: `${Date.now()}`,
      question: parsed.question,
      options: Array.isArray(parsed.options) ? parsed.options.slice(0, 4) : [],
      correctIndex: Math.max(0, Math.min(3, parsed.correctIndex ?? 0)),
      answerText: parsed.answerText,
      explanation: parsed.explanation,
      broadcastScript: parsed.broadcastScript,
      isSolved: false,
      engineSource: 'gemini',
    });
  } catch (error) {
    console.warn('Quiz Gemini fallback triggered:', error);
    const info = extractApiErrorInfo(error);
    const category =
      typeof req.body?.category === 'string' && req.body.category.trim()
        ? req.body.category.trim()
        : undefined;
    res.json({
      ...pickFreeFallbackQuiz(category),
      fallbackReason: info.message,
    });
  }
});

// ==================== PODCAST & İKİLİ / TEKLİ YAYIN ANONS ROUTES ====================

app.post('/api/podcast/generate', async (req, res) => {
  try {
    const body = req.body || {};
    const mode = body.mode === 'solo' ? 'solo' : 'duo';
    const result = await generatePodcastScript({
      mode,
      stationLabel: typeof body.stationLabel === 'string' ? body.stationLabel.slice(0, 60) : undefined,
      host1Name: typeof body.host1Name === 'string' ? body.host1Name.slice(0, 32) : undefined,
      host1Persona:
        typeof body.host1Persona === 'string' ? body.host1Persona.slice(0, 280) : undefined,
      host2Name: typeof body.host2Name === 'string' ? body.host2Name.slice(0, 32) : undefined,
      host2Persona:
        typeof body.host2Persona === 'string' ? body.host2Persona.slice(0, 280) : undefined,
      soloSpeakerTarget: body.soloSpeakerTarget === 'host2' ? 'host2' : 'host1',
      segmentType: body.segmentType,
      lengthPreset: body.lengthPreset,
      topic: typeof body.topic === 'string' ? body.topic.slice(0, 300) : undefined,
      studioContext:
        body.studioContext && typeof body.studioContext === 'object' ? body.studioContext : undefined,
      fastMode: Boolean(body.fastMode),
    });
    res.json(result);
  } catch (error) {
    console.error('Podcast generate error:', error);
    const info = extractApiErrorInfo(error);
    res.status(info.status).json({ error: info.message, isQuota: info.isQuota });
  }
});

app.post('/api/podcast/validate', (req, res) => {
  try {
    const body = req.body || {};
    const rawScript = typeof body.scriptText === 'string' ? body.scriptText.slice(0, 20000) : '';
    if (!rawScript.trim()) {
      res.status(400).json({ error: 'Doğrulanacak yayın metni boş olamaz.' });
      return;
    }
    const result = sanitizeAndValidatePodcastScript({
      rawScript,
      mode: body.mode === 'solo' ? 'solo' : 'duo',
      host1Name: typeof body.host1Name === 'string' ? body.host1Name : undefined,
      host2Name: typeof body.host2Name === 'string' ? body.host2Name : undefined,
      soloSpeakerTarget: body.soloSpeakerTarget === 'host2' ? 'host2' : 'host1',
    });
    res.json(result);
  } catch (error) {
    res.status(400).json({
      error: error instanceof Error ? error.message : 'Metin doğrulama başarısız.',
    });
  }
});

app.post('/api/podcast/tts', async (req, res) => {
  try {
    const body = req.body || {};
    const scriptText = typeof body.scriptText === 'string' ? body.scriptText.slice(0, 20000) : '';
    if (!scriptText.trim()) {
      res.status(400).json({ error: 'Seslendirilecek podcast metni boş olamaz.' });
      return;
    }

    const result = await synthesizePodcastAudio({
      scriptText,
      mode: body.mode === 'solo' ? 'solo' : 'duo',
      host1Name: typeof body.host1Name === 'string' ? body.host1Name : undefined,
      host1Voice: body.host1Voice,
      host1Persona: typeof body.host1Persona === 'string' ? body.host1Persona : undefined,
      host2Name: typeof body.host2Name === 'string' ? body.host2Name : undefined,
      host2Voice: body.host2Voice,
      host2Persona: typeof body.host2Persona === 'string' ? body.host2Persona : undefined,
      soloSpeakerTarget: body.soloSpeakerTarget === 'host2' ? 'host2' : 'host1',
      ttsModel: body.ttsModel,
      voiceEngine: body.voiceEngine,
    });

    let transmittedToLive = false;
    if (body.forwardToTransmitter) {
      const introDelaySec =
        typeof body.introDelaySec === 'number' && Number.isFinite(body.introDelaySec)
          ? body.introDelaySec
          : undefined;
      transmittedToLive = await broadcaster
        .pushAnnouncementAudio(result.audioBase64, result.mimeType, false, introDelaySec)
        .catch(() => false);
    }

    res.json({
      ...result,
      transmittedToLive,
    });
  } catch (error) {
    console.error('Podcast TTS error:', error);
    const info = extractApiErrorInfo(error);
    res.status(info.status).json({ error: info.message, isQuota: info.isQuota });
  }
});

// ==================== GEMINI GEM AI YAYIN YÖNETMENİ & SESLİ TALİMAT ROUTES ====================

app.post('/api/gem/interact', async (req, res) => {
  try {
    const body = req.body || {};
    const userInstruction =
      typeof body.userInstruction === 'string' ? body.userInstruction.trim().slice(0, 1500) : '';
    if (!userInstruction) {
      res.status(400).json({ error: 'Gem talimatı boş olamaz.' });
      return;
    }

    const durationMode =
      body.durationMode === 'short' ||
      body.durationMode === 'long' ||
      body.durationMode === 'narrative'
        ? body.durationMode
        : 'medium';

    const result = await runGemInteraction({
      gemName: typeof body.gemName === 'string' ? body.gemName.slice(0, 80) : 'Radyo Gem AI',
      gemRole: typeof body.gemRole === 'string' ? body.gemRole.slice(0, 120) : 'Canlı Radyo Sunucusu',
      systemInstruction:
        typeof body.systemInstruction === 'string' ? body.systemInstruction.slice(0, 3200) : '',
      userInstruction,
      stationName: typeof body.stationName === 'string' ? body.stationName.slice(0, 80) : undefined,
      durationMode,
      localTimeLabel:
        typeof body.localTimeLabel === 'string' ? body.localTimeLabel.slice(0, 40) : undefined,
      programName: typeof body.programName === 'string' ? body.programName.slice(0, 80) : undefined,
      speakerLabel: typeof body.speakerLabel === 'string' ? body.speakerLabel.slice(0, 40) : undefined,
      allowAudioDirectorTags: Boolean(body.allowAudioDirectorTags),
      allowedAudioTags: Array.isArray(body.allowedAudioTags)
        ? body.allowedAudioTags.filter((v: unknown): v is string => typeof v === 'string').slice(0, 20)
        : undefined,
      disableListenerMessagesByDefault: Boolean(body.disableListenerMessagesByDefault),
      chainedTopics: Boolean(body.chainedTopics),
      includeSystemRulesHeader: Boolean(body.includeSystemRulesHeader),
      lockVoiceProfile: Boolean(body.lockVoiceProfile),
      emotionTone: typeof body.emotionTone === 'string' ? body.emotionTone : undefined,
      dialectStyle: typeof body.dialectStyle === 'string' ? body.dialectStyle : undefined,
      currentTrack:
        body.currentTrack && typeof body.currentTrack === 'object' ? body.currentTrack : null,
      nextTrack: body.nextTrack && typeof body.nextTrack === 'object' ? body.nextTrack : null,
      listenerMessages: Array.isArray(body.listenerMessages) ? body.listenerMessages : [],
      recentTurns: Array.isArray(body.recentTurns) ? body.recentTurns : [],
      allowSongRecommendation: body.allowSongRecommendation !== false,
      lobbySentiment:
        body.lobbySentiment && typeof body.lobbySentiment === 'object'
          ? body.lobbySentiment
          : undefined,
    });

    res.json(result);
  } catch (error) {
    console.error('Gem interact error:', error);
    const info = extractApiErrorInfo(error);
    res.status(info.status).json({ error: info.message, isQuota: info.isQuota });
  }
});

app.post('/api/gem/chat', async (req, res) => {
  try {
    const body = req.body || {};
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 4000) : '';
    if (!message) {
      res.status(400).json({ error: 'Sohbet mesajı boş olamaz.' });
      return;
    }

    const allowedModels = new Set([
      'gemini-4-hydrogen',
      'gemini-3.5-flash-lite',
      'gemini-2.5-flash-lite',
      'gemini-2.5-flash',
      'gemini-3.1-flash-lite',
      'gemini-4-neon',
      'gemini-4-carbon',
    ]);
    const model =
      typeof body.model === 'string' && allowedModels.has(body.model)
        ? body.model
        : 'gemini-4-hydrogen';

    const history = Array.isArray(body.history)
      ? body.history
          .filter(
            (h: unknown): h is { role: 'user' | 'model'; text: string } =>
              Boolean(
                h &&
                  typeof h === 'object' &&
                  ((h as { role?: unknown }).role === 'user' ||
                    (h as { role?: unknown }).role === 'model') &&
                  typeof (h as { text?: unknown }).text === 'string'
              )
          )
          .slice(-24)
      : [];

    const result = await runGemMultiTurnChat({
      model,
      systemInstruction:
        typeof body.systemInstruction === 'string'
          ? body.systemInstruction.slice(0, 3000)
          : undefined,
      history,
      message,
      stationName: typeof body.stationName === 'string' ? body.stationName.slice(0, 80) : undefined,
      currentTrackTitle:
        typeof body.currentTrackTitle === 'string'
          ? body.currentTrackTitle.slice(0, 140)
          : undefined,
    });

    res.json(result);
  } catch (error) {
    console.error('Gem multi-turn chat error:', error);
    const info = extractApiErrorInfo(error);
    const modelRequested = typeof req.body?.model === 'string' ? req.body.model : '';
    const isPaidModel = modelRequested === 'gemini-4-carbon' || modelRequested === 'gemini-4-neon';
    const message =
      isPaidModel && (info.isQuota || info.status === 403 || info.status === 404)
        ? `${info.message} (${modelRequested} ücretli API anahtarı veya faturalandırma etkin anahtar gerektirir; Ayarlar > Secrets panelinden kontrol edin veya gemini-4-hydrogen / gemini-3.1-flash-lite seçin.)`
        : info.message;
    res.status(info.status).json({ error: message, isQuota: info.isQuota });
  }
});

app.post('/api/gem/lobby-reply', async (req, res) => {
  const body = req.body || {};
  const triggerUser = typeof body.triggerUser === 'string' ? body.triggerUser.trim() : '';
  const triggerMessage =
    typeof body.triggerMessage === 'string' ? body.triggerMessage.trim() : '';

  if (!triggerUser || !triggerMessage) {
    res.status(400).json({ error: 'Dinleyici adı ve mesaj gerekli.' });
    return;
  }

  try {
    const allowedPersonalities = new Set<LobbyPersonalityMode>([
      'otomatik',
      'muzip',
      'simarik',
      'esprili',
      'patavatsiz',
      'coskulu',
      'enerjik',
      'bilge',
      'tripli',
      'nazli',
      'flortoz',
      'samimi_dost',
      'laf_ebesi',
      'asik',
      'ask_acisi',
      'efkarli',
      'arabesk',
      'siirsel',
      'mahalle_abisi',
      'gece_kusu',
      'gizemli',
      'dedikoducu',
    ]);
    const personalityMode: LobbyPersonalityMode =
      typeof body.personalityMode === 'string' &&
      allowedPersonalities.has(body.personalityMode as LobbyPersonalityMode)
        ? (body.personalityMode as LobbyPersonalityMode)
        : 'otomatik';
    const aiProvider: LobbyAiProvider =
      body.aiProvider === 'gemini' || body.aiProvider === 'groq' ? body.aiProvider : 'auto';

    const result = await runLobbyInteraction({
      stationName: typeof body.stationName === 'string' ? body.stationName : undefined,
      botName: typeof body.botName === 'string' ? body.botName : undefined,
      humorEnabled: body.humorEnabled !== false,
      personalityMode,
      aiProvider,
      isExplicitMention: Boolean(body.isExplicitMention),
      broadcasterOnAir: Boolean(body.broadcasterOnAir),
      broadcastPhase:
        body.broadcastPhase === 'chat_only' ||
        body.broadcastPhase === 'live_dj' ||
        body.broadcastPhase === 'auto_music'
          ? body.broadcastPhase
          : undefined,
      liveDjName: typeof body.liveDjName === 'string' ? body.liveDjName : undefined,
      lobbySentiment:
        body.lobbySentiment && typeof body.lobbySentiment === 'object'
          ? body.lobbySentiment
          : undefined,
      gemName: typeof body.gemName === 'string' ? body.gemName : undefined,
      gemRole: typeof body.gemRole === 'string' ? body.gemRole : undefined,
      systemInstruction:
        typeof body.systemInstruction === 'string' ? body.systemInstruction : undefined,
      triggerUser,
      triggerMessage,
      mode:
        body.mode === 'welcome_back' ||
        body.mode === 'manual_shoutout' ||
        body.mode === 'topic_starter'
          ? body.mode
          : 'chat_reply',
      tableTag: typeof body.tableTag === 'string' ? body.tableTag : undefined,
      pairInteractions: Array.isArray(body.pairInteractions) ? body.pairInteractions : [],
      recentBotReplies: Array.isArray(body.recentBotReplies)
        ? body.recentBotReplies.filter((v: unknown): v is string => typeof v === 'string').slice(0, 18)
        : [],
      listenerProfile:
        body.listenerProfile && typeof body.listenerProfile === 'object'
          ? body.listenerProfile
          : null,
      memoryRecognitionHint:
        typeof body.memoryRecognitionHint === 'string' ? body.memoryRecognitionHint : undefined,
      recentLobbyChat: Array.isArray(body.recentLobbyChat) ? body.recentLobbyChat : [],
      currentTrackTitle:
        typeof body.currentTrackTitle === 'string' ? body.currentTrackTitle : undefined,
      queueLength: typeof body.queueLength === 'number' ? body.queueLength : 0,
      upcomingTitles: Array.isArray(body.upcomingTitles) ? body.upcomingTitles : [],
    });
    res.json(result);
  } catch (error) {
    console.error('Gem lobby-reply error:', error);
    const info = extractApiErrorInfo(error);
    res.status(info.status).json({ error: info.message, isQuota: info.isQuota });
  }
});

app.post('/api/gem/voice-command', async (req, res) => {
  try {
    const audioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64 : '';
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType : 'audio/webm';
    if (!audioBase64 || audioBase64.length > 14_000_000) {
      res.status(400).json({ error: 'Ses kaydı boş veya boyut sınırı (10 MB) aşıldı.' });
      return;
    }

    const transcript = await transcribeGemVoiceCommand(audioBase64, mimeType);
    if (!transcript) {
      res.status(422).json({ error: 'Ses kaydından anlaşılır bir talimat çözümlenemedi.' });
      return;
    }
    res.json({ transcript });
  } catch (error) {
    console.error('Gem voice transcribe error:', error);
    const info = extractApiErrorInfo(error);
    res.status(info.status).json({ error: info.message, isQuota: info.isQuota });
  }
});

// ==================== SHOUTCAST / ICECAST / RADIOSONIC BROADCASTER ROUTES ====================

app.get('/api/broadcast/status', (_req, res) => {
  res.json(broadcaster.getStatus());
});

app.post('/api/broadcast/config', (req, res) => {
  try {
    broadcaster.updateConfigOnly(req.body || {});
    res.json({ ok: true, status: broadcaster.getStatus() });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Geçersiz verici yapılandırması.',
    });
  }
});

app.post('/api/broadcast/test', async (req, res) => {
  try {
    const target = req.body?.target === 'backup' ? 'backup' : 'primary';
    const result = await broadcaster.testAndFetchStats(req.body || {}, target);
    res.json({
      ...result,
      status: broadcaster.getStatus(),
    });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Sunucu bağlantı testi başarısız.',
    });
  }
});

app.post('/api/broadcast/start', async (req, res) => {
  try {
    const status = await broadcaster.start(req.body || {});
    res.json({ ok: true, status });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Canlı verici bağlantısı başlatılamadı.',
      status: broadcaster.getStatus(),
    });
  }
});

app.post('/api/broadcast/switch', async (req, res) => {
  try {
    if (req.body && typeof req.body === 'object') {
      broadcaster.updateConfigOnly(req.body);
    }
    const target = req.body?.target === 'backup' ? 'backup' : 'primary';
    const status = await broadcaster.switchTarget(target);
    res.json({ ok: true, status });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'Hedef yayın sunucusuna geçiş yapılamadı.',
      status: broadcaster.getStatus(),
    });
  }
});

app.post('/api/broadcast/stop', (_req, res) => {
  const status = broadcaster.stop();
  res.json({ ok: true, status });
});

app.post('/api/broadcast/track', async (req, res) => {
  try {
    const query = typeof req.body?.query === 'string' ? req.body.query.slice(0, 180) : '';
    const artist = typeof req.body?.artist === 'string' ? req.body.artist.slice(0, 100) : '';
    const song = typeof req.body?.song === 'string' ? req.body.song.slice(0, 120) : '';
    const title = typeof req.body?.title === 'string' ? req.body.title.slice(0, 180) : '';
    const directAudioUrl =
      typeof req.body?.directAudioUrl === 'string' ? req.body.directAudioUrl.slice(0, 500) : '';
    const audioPreviewUrl =
      typeof req.body?.audioPreviewUrl === 'string' ? req.body.audioPreviewUrl.slice(0, 500) : '';
    const liveStreamUrl =
      typeof req.body?.liveStreamUrl === 'string' ? req.body.liveStreamUrl.slice(0, 500) : '';
    const result = await broadcaster.pushTrack({
      query,
      artist,
      song,
      title,
      directAudioUrl,
      audioPreviewUrl,
      liveStreamUrl,
    });
    res.json({ ...result, status: broadcaster.getStatus() });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Şarkı vericiye gönderilemedi.',
    });
  }
});

app.post('/api/broadcast/metadata', async (req, res) => {
  try {
    const songTitle =
      typeof req.body?.songTitle === 'string'
        ? req.body.songTitle.replace(/[\r\n]/g, ' ').trim().slice(0, 180)
        : '';
    if (!songTitle) {
      res.status(400).json({ error: 'Yayın başlığı (Şu An Çalan) boş olamaz.' });
      return;
    }
    const ok = await broadcaster.updateRemoteMetadata(songTitle);
    res.json({ ok, status: broadcaster.getStatus() });
  } catch (err) {
    res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Yayın başlığı güncellenemedi.',
    });
  }
});

app.post(
  '/api/broadcast/push-audio',
  express.raw({ type: ['audio/*', 'application/octet-stream'], limit: '25mb' }),
  async (req, res) => {
    try {
      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ ok: false, error: 'Geçerli bir ses dosyası / kaydı gönderilmedi.' });
        return;
      }
      const kind = req.headers['x-audio-kind'] === 'music' ? 'music' : 'voice';
      const rawFmt = typeof req.headers['x-audio-format'] === 'string' ? req.headers['x-audio-format'] : 'auto';
      const formatHint = rawFmt.replace(/[^a-z0-9]/gi, '').slice(0, 8) || 'auto';
      const rawTitleHeader =
        typeof req.headers['x-track-title'] === 'string' ? req.headers['x-track-title'] : '';
      let decodedTitle = rawTitleHeader;
      try {
        decodedTitle = decodeURIComponent(rawTitleHeader);
      } catch {
        // keep raw
      }
      const title = decodedTitle.replace(/[\r\n]/g, ' ').trim().slice(0, 180);

      const result = await broadcaster.pushAudioBuffer({
        buffer: req.body,
        formatHint,
        kind,
        title,
      });
      res.status(result.ok ? 200 : 400).json({
        ...result,
        status: broadcaster.getStatus(),
      });
    } catch (err) {
      res.status(500).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Ses verisi işlenemedi.',
      });
    }
  }
);

app.post('/api/broadcast/effect', (req, res) => {
  const rawEffect = req.body?.effect;
  const effect =
    rawEffect === 'applause' ||
    rawEffect === 'chime' ||
    rawEffect === 'dedication' ||
    rawEffect === 'drum' ||
    rawEffect === 'laugh'
      ? rawEffect
      : 'jingle';
  const ok = broadcaster.pushSoundEffect(effect);
  res.json({ ok, status: broadcaster.getStatus() });
});

app.post('/api/broadcast/hold-music', (_req, res) => {
  broadcaster.holdMusicForAnnouncement();
  res.json({ ok: true, status: broadcaster.getStatus() });
});

app.get('/api/broadcast/bed', (_req, res) => {
  res.json({ ok: true, bed: broadcaster.getBedStatus() });
});

app.get('/api/broadcast/bed/audio', (_req, res) => {
  const wav = broadcaster.getActiveBedWavBuffer();
  if (!wav) {
    res.status(404).end();
    return;
  }
  res.setHeader('Content-Type', 'audio/wav');
  res.setHeader('Content-Length', String(wav.length));
  res.setHeader('Cache-Control', 'no-store');
  res.send(wav);
});

app.post('/api/broadcast/bed', async (req, res) => {
  try {
    const body = req.body || {};
    const bed = await broadcaster.setBedSettings({
      enabled: typeof body.enabled === 'boolean' ? body.enabled : undefined,
      volume: typeof body.volume === 'number' ? body.volume : undefined,
      mode: body.mode === 'duck_smooth' ? 'duck_smooth' : body.mode === 'long_loop' ? 'long_loop' : undefined,
      introDelaySec:
        typeof body.introDelaySec === 'number' && Number.isFinite(body.introDelaySec)
          ? body.introDelaySec
          : undefined,
      rotateOnEach: typeof body.rotateOnEach === 'boolean' ? body.rotateOnEach : undefined,
      activeId: typeof body.activeId === 'string' ? body.activeId : undefined,
      url: typeof body.url === 'string' ? body.url : undefined,
      label: typeof body.label === 'string' ? body.label : undefined,
    });
    res.json({ ok: true, bed, status: broadcaster.getStatus() });
  } catch (err) {
    res.status(400).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Fon müziği güncellenemedi.',
    });
  }
});

app.post('/api/broadcast/bed/select', async (req, res) => {
  try {
    const id = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
    if (!id) {
      res.status(400).json({ ok: false, error: 'Seçilecek fon kimliği boş olamaz.' });
      return;
    }
    const bed = await broadcaster.selectBedById(id);
    res.json({ ok: true, bed, status: broadcaster.getStatus() });
  } catch (err) {
    res.status(400).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Fon müziği seçilemedi.',
    });
  }
});

app.delete('/api/broadcast/bed/:id', (req, res) => {
  const bed = broadcaster.deleteBedById(req.params.id);
  res.json({ ok: true, bed, status: broadcaster.getStatus() });
});

app.post(
  '/api/broadcast/bed/upload',
  express.raw({ type: ['audio/*', 'application/octet-stream'], limit: '20mb' }),
  async (req, res) => {
    try {
      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ ok: false, error: 'Geçerli bir fon müziği dosyası gönderilmedi.' });
        return;
      }
      const rawFmt =
        typeof req.headers['x-audio-format'] === 'string' ? req.headers['x-audio-format'] : 'auto';
      const formatHint = rawFmt.replace(/[^a-z0-9]/gi, '').slice(0, 8) || 'auto';
      const rawLabel =
        typeof req.headers['x-bed-label'] === 'string' ? req.headers['x-bed-label'] : 'Özel Fon Müziği';
      let label = rawLabel;
      try {
        label = decodeURIComponent(rawLabel);
      } catch {
        // keep raw
      }
      const bed = await broadcaster.setBedAudioBuffer(req.body, formatHint, label);
      res.json({ ok: true, bed, status: broadcaster.getStatus() });
    } catch (err) {
      res.status(400).json({
        ok: false,
        error: err instanceof Error ? err.message : 'Fon müziği yüklenemedi.',
      });
    }
  }
);

app.delete('/api/broadcast/bed', (_req, res) => {
  const bed = broadcaster.clearBedAudio();
  res.json({ ok: true, bed, status: broadcaster.getStatus() });
});

app.get('/api/broadcast/record/status', (_req, res) => {
  res.json({ ok: true, recording: broadcaster.getRecordingStatus() });
});

app.post('/api/broadcast/record/start', (req, res) => {
  try {
    const mode =
      req.body?.mode === 'music_only' || req.body?.mode === 'voice_only' ? req.body.mode : 'full';
    const recording = broadcaster.startRecording(mode);
    res.json({ ok: true, recording, status: broadcaster.getStatus() });
  } catch (err) {
    res.status(400).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Yayın kaydı başlatılamadı.',
    });
  }
});

app.post('/api/broadcast/record/stop', async (_req, res) => {
  try {
    const recording = await broadcaster.stopRecording();
    res.json({ ok: true, recording, status: broadcaster.getStatus() });
  } catch (err) {
    res.status(400).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Yayın kaydı durdurulamadı.',
    });
  }
});

app.get('/api/broadcast/record/download', (_req, res) => {
  const rec = broadcaster.getRecordingFile();
  if (!rec) {
    res.status(404).json({ error: 'İndirilebilir yayın kaydı bulunamadı.' });
    return;
  }
  res.download(rec.filePath, rec.fileName);
});

app.get('/api/broadcast/servers', (_req, res) => {
  res.json({ ok: true, ...broadcaster.listSavedServers() });
});

app.post('/api/broadcast/servers/save', (req, res) => {
  try {
    const out = broadcaster.saveServerProfile(req.body || {});
    res.json({ ok: true, ...out, status: broadcaster.getStatus() });
  } catch (err) {
    res.status(400).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Sunucu kaydedilemedi.',
    });
  }
});

app.post('/api/broadcast/servers/activate', async (req, res) => {
  try {
    const id = typeof req.body?.id === 'string' ? req.body.id.trim() : '';
    if (!id) {
      res.status(400).json({ error: 'Aktifleştirilecek sunucu ID belirtilmedi.' });
      return;
    }
    const status = await broadcaster.activateServerProfile(id);
    res.json({ ok: true, status, ...broadcaster.listSavedServers() });
  } catch (err) {
    res.status(400).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Sunucu aktifleştirilemedi.',
    });
  }
});

app.delete('/api/broadcast/servers/:id', (req, res) => {
  const out = broadcaster.deleteServerProfile(req.params.id);
  res.json({ ok: true, ...out, status: broadcaster.getStatus() });
});

app.post('/api/broadcast/announce', async (req, res) => {
  try {
    const audioBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64 : '';
    const mimeType = typeof req.body?.mimeType === 'string' ? req.body.mimeType : 'audio/wav';
    const withJingle = Boolean(req.body?.withJingle);
    const introDelaySec =
      typeof req.body?.introDelaySec === 'number' && Number.isFinite(req.body.introDelaySec)
        ? req.body.introDelaySec
        : undefined;
    if (audioBase64) {
      const queued = await broadcaster.pushAnnouncementAudio(
        audioBase64,
        mimeType,
        withJingle,
        introDelaySec
      );
      res.json({ ok: queued, status: broadcaster.getStatus() });
      return;
    }

    const rawText = typeof req.body?.text === 'string' ? req.body.text : '';
    const cleanText = cleanTextForSpeech(rawText);
    if (!cleanText) {
      res.status(400).json({ error: 'Anons sesi veya metni boş olamaz.' });
      return;
    }

    const rawAnnounceEngine = req.body?.engine;
    const engine = rawAnnounceEngine === 'edge_neural' ? 'edge_neural' : 'gemini';
    const edgeVoice = req.body?.edgeVoice;
    const edgeRate = req.body?.edgeRate;
    const edgePitch = req.body?.edgePitch;

    if (engine === 'edge_neural') {
      const edgeRes = await synthesizeEdgeNeuralSpeech({
        cleanText,
        voiceId: edgeVoice,
        ratePct: edgeRate,
        pitchHz: edgePitch,
      });
      const queued = await broadcaster.pushAnnouncementAudio(
        edgeRes.audioBase64,
        edgeRes.mimeType,
        withJingle,
        introDelaySec
      );
      res.json({ ok: queued, status: broadcaster.getStatus() });
      return;
    }

    const voiceName =
      typeof req.body?.voiceName === 'string' && req.body.voiceName.trim()
        ? req.body.voiceName.trim()
        : 'Kore';
    const style =
      typeof req.body?.style === 'string' && req.body.style.trim()
        ? req.body.style.trim()
        : 'Sıcak ve akıcı bir Türkçe radyo sunucusu tonuyla oku';

    try {
      const requestedTtsModel = normalizeServerTtsModel(req.body?.ttsModel || req.body?.model);
      const { audioBase64: ttsBase64 } = await synthesizeGeminiSpeech({
        cleanText,
        requestedModel: requestedTtsModel,
        voiceName,
        style,
      });
      const queued = await broadcaster.pushAnnouncementAudio(
        ttsBase64,
        'audio/wav',
        withJingle,
        introDelaySec
      );
      res.json({ ok: queued, status: broadcaster.getStatus() });
    } catch (gemErr) {
      const info = extractApiErrorInfo(gemErr);
      if (info.isQuota || info.isTimeout || info.status === 503) {
        const edgeFallback = await synthesizeEdgeNeuralSpeech({
          cleanText,
          voiceId: edgeVoice,
          ratePct: edgeRate,
          pitchHz: edgePitch,
        });
        const queued = await broadcaster.pushAnnouncementAudio(
          edgeFallback.audioBase64,
          edgeFallback.mimeType,
          withJingle,
          introDelaySec
        );
        res.json({ ok: queued, status: broadcaster.getStatus() });
        return;
      }
      throw gemErr;
    }
  } catch (err) {
    const info = extractApiErrorInfo(err);
    res.status(info.status).json({
      error: info.isQuota
        ? 'Gemini TTS günlük kotası dolu; ücretsiz doğal ses (Emel/Ahmet) veya tarayıcı sesini kullanabilirsiniz.'
        : info.message,
      isQuota: info.isQuota,
    });
  }
});

app.post('/api/broadcast/autodj', async (req, res) => {
  try {
    const cmd =
      req.body?.command === 'start' || req.body?.command === 'next' ? req.body.command : 'stop';
    const apiUrl = typeof req.body?.sonicApiUrl === 'string' ? req.body.sonicApiUrl : undefined;
    const apiKey = typeof req.body?.sonicApiKey === 'string' ? req.body.sonicApiKey : undefined;
    const result = await broadcaster.controlSonicAutoDj(cmd, apiUrl, apiKey);
    res.json({ ...result, status: broadcaster.getStatus() });
  } catch (err) {
    res.status(400).json({
      error: err instanceof Error ? err.message : 'RadioSonic AutoDJ komutu başarısız.',
    });
  }
});

app.get('/api/broadcast/listen', (req, res) => {
  broadcaster.addMonitorClient(req, res);
});

app.get('/api/broadcast/playlist.m3u', (req, res) => {
  const status = broadcaster.getStatus();
  const rawHost = req.get('x-forwarded-host') || req.get('host') || 'localhost:3000';
  const safeHost = /^[a-zA-Z0-9.:-]+$/.test(rawHost) ? rawHost : 'localhost:3000';
  const proto = req.get('x-forwarded-proto') === 'https' || req.secure ? 'https' : 'http';
  const streamTarget =
    status.publicStreamUrl ||
    (status.host
      ? `http://${status.host}:${status.port}${
          status.serverType === 'icecast2' ? status.mountpoint : '/stream'
        }`
      : `${proto}://${safeHost}/api/broadcast/listen`);

  const m3u = `#EXTM3U\n#EXTINF:-1,${status.stationName}\n${streamTarget}\n`;
  res.setHeader('Content-Type', 'audio/x-mpegurl; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="okeysin_radyo.m3u"');
  res.send(m3u);
});

app.get('/api/live/voices', (_req, res) => {
  res.json({
    ...getLiveVoicesCatalog(),
    liveMixActive: broadcaster.isLiveMixActive(),
  });
});

async function startServer() {
  const PORT = 3000;

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const httpServer = http.createServer(app);
  attachGeminiLiveRelay(httpServer);

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Okeysin Radyo DJ Sunucusu http://0.0.0.0:${PORT} adresinde çalışıyor.`);
  });
}

startServer();
