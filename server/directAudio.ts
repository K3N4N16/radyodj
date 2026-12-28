import { spawn } from 'child_process';
import fs from 'fs';
import type express from 'express';

function resolveFfmpegPath(): string {
  const candidates = [
    process.env.FFMPEG_PATH,
    '/usr/bin/ffmpeg',
    '/usr/local/bin/ffmpeg',
  ].filter((v): v is string => Boolean(v && v.trim()));
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) return p;
    } catch {
      // ignore
    }
  }
  return 'ffmpeg';
}

const FFMPEG_BIN = resolveFfmpegPath();

export interface DirectAudioResult {
  trackId: string;
  source: 'soundcloud' | 'deezer';
  title: string;
  artist: string;
  durationSec: number;
  durationLabel: string;
  thumbnail: string;
  streamUrl: string;
}

interface TranscodingCandidate {
  url: string;
  protocol: 'progressive' | 'hls';
  mimeType: string;
}

interface SoundCloudCachedTrack {
  source: 'soundcloud';
  id: string;
  query: string;
  title: string;
  artist: string;
  durationSec: number;
  thumbnail: string;
  transcodings: TranscodingCandidate[];
  trackAuthorization: string;
}

interface DeezerCachedTrack {
  source: 'deezer';
  id: string;
  title: string;
  artist: string;
  durationSec: number;
  thumbnail: string;
  mp3Url: string;
}

type CachedDirectTrack = SoundCloudCachedTrack | DeezerCachedTrack;

interface SoundCloudTranscoding {
  url?: string;
  snipped?: boolean;
  duration?: number;
  format?: {
    protocol?: string;
    mime_type?: string;
  };
}

interface SoundCloudTrackItem {
  id?: number | string;
  title?: string;
  duration?: number;
  artwork_url?: string;
  track_authorization?: string;
  user?: {
    username?: string;
    avatar_url?: string;
  };
  media?: {
    transcodings?: SoundCloudTranscoding[];
  };
}

const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';

let cachedScClientId = '';
let cachedScClientIdFetchedAt = 0;
const CLIENT_ID_TTL_MS = 6 * 60 * 60 * 1000;

const trackCache = new Map<string, CachedDirectTrack>();

function setCachedTrack(key: string, value: CachedDirectTrack): void {
  if (trackCache.size >= 500) {
    const oldestKey = trackCache.keys().next().value;
    if (oldestKey) trackCache.delete(oldestKey);
  }
  trackCache.set(key, value);
}

function formatDuration(seconds: number): string {
  const total = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(input: string): string[] {
  return normalizeText(input)
    .split(' ')
    .filter((w) => w.length >= 2);
}

export function stripVideoNoiseTags(input: string): string {
  return String(input || '')
    .replace(
      /\((?:official\s*(?:music\s*)?(?:video|audio|lyric(?:s)?|klip)|lyric\s*video|video\s*klip|klip|hd|4k|hq|audio\s*only|resmi\s*(?:klip|video)|canl[ıi]\s*performans|akustik\s*versiyon)\)/gi,
      ' '
    )
    .replace(
      /\[(?:official\s*(?:music\s*)?(?:video|audio|lyric(?:s)?)|lyric\s*video|hd|4k|hq|full\s*hd|klip|video)\]/gi,
      ' '
    )
    .replace(/\s*\|\s*(?:netd\s*m[üu]zik|poll\s*production|dokuz\s*sekiz|sony\s*music|dmc).*$/i, '')
    .replace(/\b(?:official\s*(?:music\s*)?(?:video|audio)|video\s*klip|full\s*hd|4k\s*uhd)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const STRICT_EDIT_KEYWORDS = [
  'slowed',
  'reverb',
  'sped up',
  'speed up',
  'nightcore',
  '8d',
  'bass boosted',
  'bass boost',
  'earrape',
  'karaoke',
  'instrumental',
  'enstrumantal',
  'acapella',
  'a capella',
  'chipmunk',
  'muffled',
  'underwater',
  'chopped',
  'screwed',
  'lofi',
  'lo-fi',
  'phonk',
  'remix',
  'bootleg',
  'mashup',
  'cover',
  'tribute',
  'akustik',
  'acoustic',
  'konser',
  'concert',
  'canli performans',
  'live session',
  'live at',
  'extended',
  'club mix',
  'dj mix',
  'teaser',
  'fragment',
  'tanitim',
  'tiktok version',
];

function scoreTrackCandidate(params: {
  candidateTitle: string;
  candidateArtist: string;
  query: string;
  artistHint?: string;
  songHint?: string;
  durationSec: number;
  hasProgressive: boolean;
}): number {
  const fullNorm = normalizeText(`${params.candidateArtist} ${params.candidateTitle}`);
  const queryNorm = normalizeText(params.query);
  const songTokens = tokenize(params.songHint || params.query);
  const artistTokens = tokenize(params.artistHint || '');

  let score = 0;

  let songHits = 0;
  for (const tok of songTokens) {
    if (fullNorm.includes(tok)) {
      songHits += 1;
      score += 12;
    }
  }
  if (songTokens.length > 0 && songHits === 0) {
    score -= 35;
  }

  let artistHits = 0;
  for (const tok of artistTokens) {
    if (fullNorm.includes(tok)) {
      artistHits += 1;
      score += 12;
    }
  }
  if (artistTokens.length > 0) {
    if (artistHits === 0) {
      // Strictly avoid replacing an artist's original track with another singer's cover/version
      score -= 60;
    } else if (artistTokens.every((t) => fullNorm.includes(t))) {
      score += 14;
    }
  }

  // Strictly reject unofficial/distorted edits (slowed+reverb, 8D, bass boosted, etc.) unless explicitly requested
  for (const noise of STRICT_EDIT_KEYWORDS) {
    const noiseNorm = normalizeText(noise);
    if (noiseNorm && fullNorm.includes(noiseNorm) && !queryNorm.includes(noiseNorm)) {
      score -= 90;
    }
  }

  if (
    fullNorm.includes('original') ||
    fullNorm.includes('orijinal')
  ) {
    score += 6;
  }

  if (params.durationSec >= 90 && params.durationSec <= 480) {
    score += 12;
  } else if (params.durationSec < 45) {
    score -= 40;
  }

  if (params.hasProgressive) {
    score += 8;
  }

  return score;
}

export async function getSoundCloudClientId(forceRefresh = false): Promise<string> {
  if (
    !forceRefresh &&
    cachedScClientId &&
    Date.now() - cachedScClientIdFetchedAt < CLIENT_ID_TTL_MS
  ) {
    return cachedScClientId;
  }

  const homeHtml = await fetch('https://soundcloud.com', {
    headers: { 'User-Agent': USER_AGENT },
  }).then((r) => r.text());

  const scriptUrls = Array.from(
    homeHtml.matchAll(/src="(https:\/\/a-v2\.sndcdn\.com\/assets\/[^"]+\.js)"/g)
  ).map((m) => m[1]);

  for (const url of scriptUrls.slice(-6).reverse()) {
    try {
      const js = await fetch(url, {
        headers: { 'User-Agent': USER_AGENT },
      }).then((r) => r.text());
      const match = js.match(/client_id:"([a-zA-Z0-9]{20,45})"/);
      if (match?.[1]) {
        cachedScClientId = match[1];
        cachedScClientIdFetchedAt = Date.now();
        return cachedScClientId;
      }
    } catch {
      // try next script bundle
    }
  }

  throw new Error('SoundCloud client_id alınamadı.');
}

function collectPlayableTranscodings(
  transcodings: SoundCloudTranscoding[] | undefined
): TranscodingCandidate[] {
  if (!Array.isArray(transcodings)) return [];

  const valid = transcodings
    .filter((t) => {
      if (!t.url) return false;
      if (t.snipped) return false;
      if (t.url.includes('/preview/')) return false;
      const proto = t.format?.protocol;
      return proto === 'progressive' || proto === 'hls';
    })
    .map((t) => ({
      url: t.url as string,
      protocol: t.format!.protocol as 'progressive' | 'hls',
      mimeType: t.format?.mime_type || '',
    }));

  // Order: progressive mp3/any -> hls mp4 (modern non-404) -> hls mpeg -> hls mpegurl (often 404 legacy)
  const rank = (c: TranscodingCandidate): number => {
    if (c.protocol === 'progressive' && c.mimeType.includes('mpeg')) return 0;
    if (c.protocol === 'progressive') return 1;
    if (c.mimeType.includes('mp4')) return 2;
    if (c.mimeType === 'audio/mpeg') return 3;
    return 4;
  };

  return valid.sort((a, b) => rank(a) - rank(b));
}

async function searchSoundCloudSingleQuery(
  searchStr: string,
  scoreQuery: string,
  artistHint?: string,
  songHint?: string,
  excludeTrackIds?: Set<string>
): Promise<{ track: SoundCloudCachedTrack; score: number } | null> {
  const cleanSearch = searchStr.replace(/\s*-\s*/g, ' ').replace(/\s+/g, ' ').trim();
  if (!cleanSearch) return null;

  const runSearch = async (clientId: string) => {
    const url = `https://api-v2.soundcloud.com/search/tracks?q=${encodeURIComponent(
      cleanSearch
    )}&client_id=${encodeURIComponent(clientId)}&limit=15`;
    return fetch(url, { headers: { 'User-Agent': USER_AGENT } });
  };

  let clientId = await getSoundCloudClientId();
  let resp = await runSearch(clientId);
  if (resp.status === 401 || resp.status === 403) {
    clientId = await getSoundCloudClientId(true);
    resp = await runSearch(clientId);
  }
  if (!resp.ok) return null;

  const data = (await resp.json()) as { collection?: SoundCloudTrackItem[] };
  const items = Array.isArray(data.collection) ? data.collection : [];

  let best: { track: SoundCloudCachedTrack; score: number } | null = null;

  for (const item of items) {
    const trackKey = `sc:${item.id}`;
    if (excludeTrackIds?.has(trackKey)) {
      continue;
    }
    const transcodings = collectPlayableTranscodings(item.media?.transcodings);
    const durationSec = Math.round((item.duration || 0) / 1000);
    if (transcodings.length === 0 || !item.id || durationSec < 45 || durationSec > 1500) {
      continue;
    }

    const title = (item.title || scoreQuery).trim();
    const artist = (item.user?.username || artistHint || 'SoundCloud').trim();
    const score = scoreTrackCandidate({
      candidateTitle: title,
      candidateArtist: artist,
      query: scoreQuery,
      artistHint,
      songHint,
      durationSec,
      hasProgressive: transcodings.some((t) => t.protocol === 'progressive'),
    });

    const thumb = (item.artwork_url || item.user?.avatar_url || '').replace('-large', '-t500x500');
    const candidate: SoundCloudCachedTrack = {
      source: 'soundcloud',
      id: trackKey,
      query: scoreQuery,
      title,
      artist,
      durationSec,
      thumbnail: thumb,
      transcodings,
      trackAuthorization: item.track_authorization || '',
    };

    if (!best || score > best.score) {
      best = { track: candidate, score };
    }
  }

  return best && best.score >= 18 ? best : null;
}

async function searchSoundCloud(
  rawQuery: string,
  artistHint?: string,
  songHint?: string,
  excludeTrackIds?: Set<string>
): Promise<SoundCloudCachedTrack | null> {
  const cleanArtist = stripVideoNoiseTags(artistHint || '').trim();
  const cleanSong = stripVideoNoiseTags(songHint || '').trim();
  const cleanFull = stripVideoNoiseTags(rawQuery).trim();
  const primaryArtist = cleanArtist.split(/\s*(?:feat\.?|ft\.?|&|,|x)\s*/i)[0]?.trim() || '';

  const candidateQueries = Array.from(
    new Set(
      [
        cleanArtist && cleanSong ? `${cleanArtist} ${cleanSong}` : '',
        cleanFull,
        primaryArtist && cleanSong ? `${primaryArtist} ${cleanSong}` : '',
        !cleanArtist && cleanSong && cleanSong.split(/\s+/).length >= 2 ? cleanSong : '',
      ].filter((q) => q.length >= 2)
    )
  );

  const scoreBase = cleanArtist && cleanSong ? `${cleanArtist} ${cleanSong}` : cleanFull || rawQuery;
  let overallBest: { track: SoundCloudCachedTrack; score: number } | null = null;

  for (const q of candidateQueries) {
    const res = await searchSoundCloudSingleQuery(
      q,
      scoreBase,
      cleanArtist || undefined,
      cleanSong || undefined,
      excludeTrackIds
    );
    if (res) {
      if (!overallBest || res.score > overallBest.score) {
        overallBest = res;
      }
      if (res.score >= 22) {
        return res.track;
      }
    }
  }

  return overallBest ? overallBest.track : null;
}

async function searchDeezer(query: string, excludeTrackIds?: Set<string>): Promise<DeezerCachedTrack | null> {
  try {
    const cleanQ = query.replace(/\s*-\s*/g, ' ').trim();
    const resp = await fetch(
      `https://api.deezer.com/search?q=${encodeURIComponent(cleanQ)}&limit=6`,
      { headers: { 'User-Agent': USER_AGENT } }
    );
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      data?: Array<{
        id?: number;
        title?: string;
        duration?: number;
        preview?: string;
        artist?: { name?: string };
        album?: { cover_medium?: string; cover_big?: string };
      }>;
    };
    const hit = (data.data || []).find((d) => {
      if (!d.preview) return false;
      const trackKey = `dz:${d.id || ''}`;
      return !excludeTrackIds?.has(trackKey);
    });
    if (!hit || !hit.preview) return null;

    return {
      source: 'deezer',
      id: `dz:${hit.id || Date.now()}`,
      title: hit.title || query,
      artist: hit.artist?.name || 'Deezer',
      durationSec: 30,
      thumbnail: hit.album?.cover_big || hit.album?.cover_medium || '',
      mp3Url: hit.preview,
    };
  } catch {
    return null;
  }
}

export async function findDirectAudioTrack(
  rawQuery: string,
  artistHint?: string,
  songHint?: string,
  excludeTrackIds?: string[],
  options?: { excludePreviews?: boolean }
): Promise<DirectAudioResult | null> {
  const query = rawQuery.trim();
  if (!query) return null;

  let derivedArtist = artistHint?.trim() || '';
  let derivedSong = songHint?.trim() || '';
  if (!derivedSong && query.includes('-')) {
    const [first, ...rest] = query.split('-');
    derivedArtist = derivedArtist || first.trim();
    derivedSong = rest.join('-').trim();
  }

  const excluded =
    Array.isArray(excludeTrackIds) && excludeTrackIds.length > 0
      ? new Set(excludeTrackIds.filter(Boolean))
      : undefined;

  let picked: CachedDirectTrack | null = null;

  const cleanQuery = stripVideoNoiseTags(query) || query;
  const derivedCleanArtist = stripVideoNoiseTags(derivedArtist);
  const derivedCleanSong = stripVideoNoiseTags(derivedSong);

  try {
    picked = await searchSoundCloud(
      cleanQuery,
      derivedCleanArtist || derivedArtist,
      derivedCleanSong || derivedSong,
      excluded
    );
  } catch {
    picked = null;
  }

  if (!picked && !options?.excludePreviews) {
    picked = await searchDeezer(
      derivedCleanArtist && derivedCleanSong
        ? `${derivedCleanArtist} ${derivedCleanSong}`
        : cleanQuery,
      excluded
    );
  }

  if (!picked) return null;

  setCachedTrack(picked.id, picked);
  const proxyUrl = `/api/audio/proxy?trackId=${encodeURIComponent(picked.id)}&q=${encodeURIComponent(
    query
  )}`;

  return {
    trackId: picked.id,
    source: picked.source,
    title: picked.title,
    artist: picked.artist,
    durationSec: picked.durationSec,
    durationLabel: formatDuration(picked.durationSec),
    thumbnail: picked.thumbnail,
    streamUrl: proxyUrl,
  };
}

async function resolveSoundCloudStreamUrl(
  track: SoundCloudCachedTrack
): Promise<{ streamUrl: string; protocol: 'progressive' | 'hls' } | null> {
  let clientId = await getSoundCloudClientId();

  for (const cand of track.transcodings) {
    const fetchUrl = async (cid: string) => {
      const sep = cand.url.includes('?') ? '&' : '?';
      const metaUrl = `${cand.url}${sep}client_id=${encodeURIComponent(
        cid
      )}&track_authorization=${encodeURIComponent(track.trackAuthorization)}`;
      return fetch(metaUrl, { headers: { 'User-Agent': USER_AGENT } });
    };

    try {
      let resp = await fetchUrl(clientId);
      if (resp.status === 401 || resp.status === 403) {
        clientId = await getSoundCloudClientId(true);
        resp = await fetchUrl(clientId);
      }
      if (!resp.ok) continue;
      const json = (await resp.json()) as { url?: string };
      if (json.url) {
        return { streamUrl: json.url, protocol: cand.protocol };
      }
    } catch {
      // try next transcoding candidate
    }
  }

  return null;
}

async function proxyDirectMp3Url(
  upstreamUrl: string,
  req: express.Request,
  res: express.Response
): Promise<void> {
  const headers: Record<string, string> = { 'User-Agent': USER_AGENT };
  if (typeof req.headers.range === 'string') {
    headers.Range = req.headers.range;
  }

  const upstream = await fetch(upstreamUrl, { headers });
  if (!upstream.ok || !upstream.body) {
    res.status(502).json({ error: 'Ses akışı alınamadı.' });
    return;
  }

  res.status(upstream.status);
  res.setHeader('Content-Type', upstream.headers.get('content-type') || 'audio/mpeg');
  const contentLength = upstream.headers.get('content-length');
  if (contentLength) res.setHeader('Content-Length', contentLength);
  const contentRange = upstream.headers.get('content-range');
  if (contentRange) res.setHeader('Content-Range', contentRange);
  const acceptRanges = upstream.headers.get('accept-ranges');
  if (acceptRanges) res.setHeader('Accept-Ranges', acceptRanges);
  res.setHeader('Cache-Control', 'no-store');

  const reader = upstream.body.getReader();
  let closed = false;
  req.on('close', () => {
    closed = true;
    reader.cancel().catch(() => {});
  });

  while (!closed) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) res.write(Buffer.from(value));
  }
  if (!res.writableEnded) {
    res.end();
  }
}

export async function streamDirectAudio(
  trackId: string,
  queryFallback: string,
  req: express.Request,
  res: express.Response
): Promise<void> {
  let record = trackId ? trackCache.get(trackId) : undefined;

  if (!record && queryFallback) {
    const resolved = await findDirectAudioTrack(queryFallback);
    if (resolved) {
      record = trackCache.get(resolved.trackId);
    }
  }

  if (!record) {
    res.status(404).json({ error: 'Çalınabilir ses kaynağı bulunamadı.' });
    return;
  }

  if (record.source === 'deezer') {
    await proxyDirectMp3Url(record.mp3Url, req, res);
    return;
  }

  const resolvedStream = await resolveSoundCloudStreamUrl(record);
  if (!resolvedStream) {
    // Fallback to Deezer MP3 if all SoundCloud transcodings failed
    const dz = await searchDeezer(queryFallback || record.query || record.title);
    if (dz) {
      await proxyDirectMp3Url(dz.mp3Url, req, res);
      return;
    }
    res.status(404).json({ error: 'Ses akışı çözülemedi.' });
    return;
  }

  if (resolvedStream.protocol === 'progressive') {
    await proxyDirectMp3Url(resolvedStream.streamUrl, req, res);
    return;
  }

  await new Promise<void>((resolve) => {
    // Do NOT pass -reconnect_streamed on HLS (.m3u8) playlists; ffmpeg's HLS demuxer handles segments internally
    const ff = spawn(FFMPEG_BIN, [
      '-hide_banner',
      '-loglevel',
      'error',
      '-rw_timeout',
      '10000000',
      '-i',
      resolvedStream.streamUrl,
      '-vn',
      '-af',
      'aresample=async=1:first_pts=0,alimiter=limit=0.92',
      '-c:a',
      'libmp3lame',
      '-b:a',
      '192k',
      '-ar',
      '44100',
      '-ac',
      '2',
      '-f',
      'mp3',
      'pipe:1',
    ]);

    let clientClosed = false;
    let firstByteSent = false;
    let settled = false;

    const cleanup = () => {
      clientClosed = true;
      if (!ff.killed) {
        try {
          ff.kill('SIGKILL');
        } catch {
          // ignore
        }
      }
      if (!settled) {
        settled = true;
        resolve();
      }
    };

    const startupTimer = setTimeout(() => {
      if (!firstByteSent && !clientClosed) {
        cleanup();
      }
    }, 9000);

    req.on('close', cleanup);
    res.on('close', cleanup);

    ff.stderr.on('data', () => {
      // drain stderr to prevent pipe backpressure stalls
    });

    ff.stdout.on('data', (chunk: Buffer) => {
      if (clientClosed || res.writableEnded || !chunk || chunk.length === 0) return;
      if (!firstByteSent) {
        firstByteSent = true;
        clearTimeout(startupTimer);
        if (!res.headersSent) {
          res.status(200);
          res.setHeader('Content-Type', 'audio/mpeg');
          res.setHeader('Cache-Control', 'no-store');
        }
      }
      res.write(chunk);
    });

    const handleZeroByteFailure = async () => {
      clearTimeout(startupTimer);
      if (settled) return;
      settled = true;
      if (clientClosed || res.writableEnded) {
        resolve();
        return;
      }
      if (firstByteSent) {
        if (!res.writableEnded) res.end();
        resolve();
        return;
      }
      // 0 bytes came out of ffmpeg HLS: fall back to Deezer MP3 instead of returning an empty 200 OK
      try {
        const dz = await searchDeezer(queryFallback || record.query || record.title);
        if (dz && !clientClosed && !res.headersSent) {
          await proxyDirectMp3Url(dz.mp3Url, req, res);
          resolve();
          return;
        }
      } catch {
        // fall through to 404
      }
      if (!res.headersSent) {
        res.status(404).json({ error: 'Ses akışı başlatılamadı.' });
      } else if (!res.writableEnded) {
        res.end();
      }
      resolve();
    };

    ff.stdout.on('end', () => {
      void handleZeroByteFailure();
    });

    ff.on('error', (err) => {
      console.error('ffmpeg stream error:', err);
      void handleZeroByteFailure();
    });
  });
}

export async function findDirectAudioByTrackId(trackId: string): Promise<{
  url: string;
  source: 'soundcloud' | 'deezer';
  title: string;
  artist: string;
  durationSec: number;
  isHls: boolean;
} | null> {
  if (!trackId) return null;
  const record = trackCache.get(trackId);
  if (!record) return null;

  if (record.source === 'deezer') {
    return {
      url: record.mp3Url,
      source: 'deezer',
      title: record.title,
      artist: record.artist,
      durationSec: record.durationSec,
      isHls: false,
    };
  }

  const resolved = await resolveSoundCloudStreamUrl(record);
  if (!resolved) return null;

  return {
    url: resolved.streamUrl,
    source: 'soundcloud',
    title: record.title,
    artist: record.artist,
    durationSec: record.durationSec,
    isHls: resolved.protocol === 'hls',
  };
}

export async function resolvePlayableAudioSource(
  query: string,
  artistHint?: string,
  songHint?: string,
  excludeTrackIds?: string[]
): Promise<{
  trackId: string;
  url: string;
  source: 'soundcloud' | 'deezer';
  title: string;
  artist: string;
  durationSec: number;
  isHls: boolean;
} | null> {
  const excluded = new Set<string>((excludeTrackIds || []).filter(Boolean));

  for (let attempt = 0; attempt < 3; attempt++) {
    const found = await findDirectAudioTrack(
      query,
      artistHint,
      songHint,
      Array.from(excluded)
    );
    if (!found) break;

    const record = trackCache.get(found.trackId);
    if (!record) {
      excluded.add(found.trackId);
      continue;
    }

    if (record.source === 'deezer') {
      return {
        trackId: record.id,
        url: record.mp3Url,
        source: 'deezer',
        title: record.title,
        artist: record.artist,
        durationSec: record.durationSec,
        isHls: false,
      };
    }

    const resolved = await resolveSoundCloudStreamUrl(record);
    if (resolved) {
      return {
        trackId: record.id,
        url: resolved.streamUrl,
        source: 'soundcloud',
        title: record.title,
        artist: record.artist,
        durationSec: record.durationSec,
        isHls: resolved.protocol === 'hls',
      };
    }

    excluded.add(found.trackId);
  }

  const dz = await searchDeezer(query, excluded);
  if (dz) {
    setCachedTrack(dz.id, dz);
    return {
      trackId: dz.id,
      url: dz.mp3Url,
      source: 'deezer',
      title: dz.title,
      artist: dz.artist,
      durationSec: dz.durationSec,
      isHls: false,
    };
  }

  return null;
}

