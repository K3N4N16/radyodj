import { ChildProcessWithoutNullStreams, spawn } from 'child_process';
import type express from 'express';
import fs from 'fs';
import net from 'net';
import path from 'path';
import { findDirectAudioByTrackId, resolvePlayableAudioSource } from './directAudio';

export type BroadcastServerType =
  | 'shoutcast_v2'
  | 'shoutcast_v1'
  | 'icecast2'
  | 'radiosonic';

export type BroadcastDspProfile = 'radio_warm' | 'clean' | 'club_punch' | 'voice_clarity';

export interface BroadcastEventEntry {
  id: string;
  time: string;
  level: 'info' | 'success' | 'warn' | 'error';
  text: string;
}

export interface BackupServerConfigInput {
  enabled: boolean;
  failoverTimeoutSec: number;
  autoReturnToPrimary: boolean;
  serverType: BroadcastServerType;
  subProtocol?: 'shoutcast' | 'icecast';
  host: string;
  port: number;
  sourcePort?: number;
  mountpoint: string;
  streamId: string;
  sourceUser?: string;
  sourcePassword?: string;
  adminPassword?: string;
  publicStreamUrl?: string;
}

export interface BroadcastConfigInput {
  serverType: BroadcastServerType;
  subProtocol?: 'shoutcast' | 'icecast';
  host: string;
  port: number;
  sourcePort?: number;
  mountpoint: string;
  streamId: string;
  sourceUser?: string;
  sourcePassword?: string;
  adminPassword?: string;
  stationName: string;
  genre: string;
  bitrate: number;
  dspProfile?: BroadcastDspProfile;
  stationUrl?: string;
  publicStreamUrl?: string;
  sonicApiUrl?: string;
  sonicApiKey?: string;
  autoDuckOnBroadcast?: boolean;
  autoReconnect?: boolean;
  backup?: Partial<BackupServerConfigInput>;
}

export interface ServerListenerStats {
  online: boolean;
  listeners: number;
  peakListeners: number;
  maxListeners: number;
  bitrate: number;
  serverTitle: string;
  currentSong: string;
  autodjActive?: boolean | null;
  rawSource?: string;
  checkedAt: string;
}

export type BroadcastRecordingMode = 'full' | 'music_only' | 'voice_only';

export interface BroadcastRecordingStatus {
  recording: boolean;
  mode: BroadcastRecordingMode;
  startedAt: string | null;
  durationSeconds: number;
  bytesRecorded: number;
  fileName: string | null;
  hasDownloadableFile: boolean;
}

export interface BroadcastBedItem {
  id: string;
  label: string;
  sourceType: 'upload' | 'url';
  sourceUrl: string;
  durationSec: number;
  createdAt: string;
}

export interface BroadcastBedStatus {
  enabled: boolean;
  hasAudio: boolean;
  activeId: string | null;
  label: string;
  sourceUrl: string;
  volume: number;
  mode: 'long_loop' | 'duck_smooth';
  introDelaySec: number;
  rotateOnEach: boolean;
  durationSec: number;
  items: BroadcastBedItem[];
}

export interface BroadcastServerSavedItem {
  id: string;
  name: string;
  serverType: BroadcastServerType;
  subProtocol: 'shoutcast' | 'icecast';
  host: string;
  port: number;
  sourcePort?: number;
  mountpoint: string;
  streamId: string;
  sourceUser: string;
  stationName: string;
  genre: string;
  bitrate: number;
  dspProfile?: BroadcastDspProfile;
  stationUrl: string;
  publicStreamUrl: string;
  sonicApiUrl: string;
  hasSourcePassword: boolean;
  hasAdminPassword: boolean;
  hasSonicApiKey: boolean;
  isActive?: boolean;
  updatedAt: string;
}

interface BroadcastServerRecordStored extends Omit<BroadcastServerSavedItem, 'hasSourcePassword' | 'hasAdminPassword' | 'hasSonicApiKey' | 'isActive'> {
  sourcePassword: string;
  adminPassword: string;
  sonicApiKey: string;
}

export interface BroadcastStatusSnapshot {
  state: 'idle' | 'connecting' | 'live' | 'reconnecting' | 'error';
  activeTarget: 'primary' | 'backup';
  serverType: BroadcastServerType;
  host: string;
  port: number;
  sourcePort: number;
  mountpoint: string;
  streamId: string;
  stationName: string;
  bitrate: number;
  dspProfile: BroadcastDspProfile;
  publicStreamUrl: string;
  startedAt: string | null;
  uptimeSeconds: number;
  bytesSent: number;
  currentSong: string;
  musicSourceLabel?: string;
  audioSourceStatus: 'silence' | 'music' | 'announcing' | 'buffering';
  reconnectAttempts: number;
  lastError: string | null;
  hasSourcePassword: boolean;
  hasAdminPassword: boolean;
  hasSonicApiKey: boolean;
  backupConfigured: boolean;
  hasBackupSourcePassword: boolean;
  hasBackupAdminPassword: boolean;
  failoverElapsedSec: number;
  failoverTimeoutSec: number;
  failoverCount: number;
  lastFailoverAt: string | null;
  localMonitorListeners: number;
  bed: BroadcastBedStatus;
  recording: BroadcastRecordingStatus;
  activeServerId: string | null;
  stats: ServerListenerStats | null;
  events: BroadcastEventEntry[];
}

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

const SAMPLE_RATE = 44100;
const CHANNELS = 2;
const BYTES_PER_SAMPLE = 2;
const TICK_MS = 20;
const CHUNK_BYTES = (SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE * TICK_MS) / 1000; // 3528 bytes
const SILENCE_CHUNK = Buffer.alloc(CHUNK_BYTES, 0);
const MIN_MUSIC_PREROLL_BYTES = CHUNK_BYTES * 8; // ~160ms pre-buffer to eliminate startup clicks
const MAX_MUSIC_BUFFER_BYTES = SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE * 24;
const RESUME_MUSIC_BUFFER_BYTES = SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE * 8;
const MAX_VOICE_BUFFER_BYTES = SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE * 240;

function softLimitInt16(sample: number): number {
  // Smooth soft-knee limiter above ~84% headroom to avoid harsh digital clipping distortion
  const threshold = 27500;
  const ceiling = 32200;
  const abs = Math.abs(sample);
  if (abs <= threshold) return Math.round(sample);
  const sign = sample >= 0 ? 1 : -1;
  const excess = abs - threshold;
  const headroom = ceiling - threshold;
  const compressed = threshold + headroom * Math.tanh(excess / headroom);
  return Math.round(sign * Math.min(32767, compressed));
}

function resolveEncoderDspFilter(profile?: BroadcastDspProfile): string {
  switch (profile) {
    case 'clean':
      return 'aresample=async=1,alimiter=limit=0.94:attack=5:release=50';
    case 'club_punch':
      return 'highpass=f=28,equalizer=f=90:t=q:w=1.2:g=2.5,equalizer=f=12000:t=q:w=1.4:g=1.5,acompressor=threshold=-14dB:ratio=3:attack=10:release=150:makeup=2dB,alimiter=limit=0.92:attack=5:release=50';
    case 'voice_clarity':
      return 'highpass=f=85,equalizer=f=2800:t=q:w=1.2:g=2.2,acompressor=threshold=-18dB:ratio=2.8:attack=12:release=140:makeup=2.5dB,alimiter=limit=0.92:attack=5:release=50';
    case 'radio_warm':
    default:
      return 'highpass=f=30,acompressor=threshold=-16dB:ratio=2.5:attack=15:release=180:makeup=2dB,alimiter=limit=0.92:attack=5:release=50';
  }
}

class PcmByteQueue {
  private chunks: Buffer[] = [];
  private totalBytes = 0;

  get length(): number {
    return this.totalBytes;
  }

  push(buf: Buffer): void {
    if (!buf || buf.length === 0) return;
    this.chunks.push(buf);
    this.totalBytes += buf.length;
  }

  clear(): void {
    this.chunks = [];
    this.totalBytes = 0;
  }

  shiftExact(needed: number): Buffer {
    if (this.totalBytes === 0) {
      return Buffer.alloc(0);
    }
    const take = Math.min(needed, this.totalBytes);
    const out = Buffer.allocUnsafe(take);
    let offset = 0;
    while (offset < take && this.chunks.length > 0) {
      const head = this.chunks[0];
      const copyLen = Math.min(head.length, take - offset);
      head.copy(out, offset, 0, copyLen);
      offset += copyLen;
      this.totalBytes -= copyLen;
      if (copyLen < head.length) {
        this.chunks[0] = head.subarray(copyLen);
      } else {
        this.chunks.shift();
      }
    }
    return out;
  }
}

function isDisallowedMetadataHost(hostname: string): boolean {
  const lower = hostname.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!lower) return true;
  if (
    lower === '169.254.169.254' ||
    lower === 'metadata.google.internal' ||
    lower === 'metadata.goog' ||
    lower.startsWith('169.254.') ||
    lower === '0.0.0.0' ||
    lower === '::'
  ) {
    return true;
  }
  return false;
}

function validateExternalStreamUrl(rawUrl?: string): string {
  const checked = validateOptionalHttpUrl(rawUrl);
  if (!checked) return '';
  const parsed = new URL(checked);
  const host = parsed.hostname.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal')
  ) {
    throw new Error('Yerel ağ akış adreslerine izin verilmez.');
  }
  const ipVer = net.isIP(host);
  if (ipVer === 4) {
    const [a, b] = host.split('.').map(Number);
    if (a === 127 || a === 10 || a === 0 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 169 && b === 254)) {
      throw new Error('Özel IP akış adreslerine izin verilmez.');
    }
  } else if (ipVer === 6) {
    if (host === '::1' || host === '::' || host.startsWith('fe80:') || host.startsWith('fc') || host.startsWith('fd')) {
      throw new Error('Özel IPv6 akış adreslerine izin verilmez.');
    }
  }
  return checked;
}

export function validateHost(rawHost: string): string {
  const cleaned = rawHost
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .split(':')[0]
    .trim();

  if (!cleaned || cleaned.length > 253) {
    throw new Error('Geçerli bir sunucu adresi (Host/IP) giriniz.');
  }
  if (!/^[a-zA-Z0-9.-]+$/.test(cleaned)) {
    throw new Error('Sunucu adresi yalnızca harf, rakam, nokta ve tire içerebilir.');
  }
  if (isDisallowedMetadataHost(cleaned)) {
    throw new Error('Bu sunucu adresine güvenlik nedeniyle izin verilmiyor.');
  }
  return cleaned;
}

export function validatePort(rawPort: unknown, fallback = 8000): number {
  const num = Number(rawPort ?? fallback);
  if (!Number.isInteger(num) || num < 1 || num > 65535) {
    throw new Error('Port numarası 1 ile 65535 arasında tam sayı olmalıdır.');
  }
  return num;
}

export function validateMountpoint(rawMount: unknown): string {
  const raw = typeof rawMount === 'string' && rawMount.trim() ? rawMount.trim() : '/stream';
  const normalized = raw.startsWith('/') ? raw : `/${raw}`;
  if (!/^\/[a-zA-Z0-9/_.-]{1,63}$/.test(normalized)) {
    throw new Error('Mountpoint geçersiz karakterler içeriyor.');
  }
  return normalized;
}

export function validateOptionalHttpUrl(rawUrl?: string): string {
  const trimmed = (rawUrl || '').trim();
  if (!trimmed) return '';
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error('URL formatı geçersiz (http:// veya https:// ile başlamalıdır).');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Yalnızca http:// veya https:// adreslerine izin verilir.');
  }
  if (isDisallowedMetadataHost(parsed.hostname)) {
    throw new Error('Bu URL adresine güvenlik nedeniyle izin verilmiyor.');
  }
  return parsed.toString();
}

function sanitizeHeaderValue(input: string, fallback: string): string {
  const cleaned = (input || fallback).replace(/[\r\n]/g, ' ').trim().slice(0, 120);
  return cleaned || fallback;
}

interface NormalizedEndpoint {
  serverType: BroadcastServerType;
  subProtocol: 'shoutcast' | 'icecast';
  host: string;
  port: number;
  sourcePort?: number;
  mountpoint: string;
  streamId: string;
  sourceUser: string;
  sourcePassword: string;
  adminPassword: string;
  publicStreamUrl: string;
}

class RadioBroadcaster {
  private config: BroadcastConfigInput & { backup: BackupServerConfigInput } = {
    serverType: (process.env.BROADCAST_SERVER_TYPE as BroadcastServerType) || 'shoutcast_v2',
    subProtocol: 'shoutcast',
    host: process.env.BROADCAST_HOST || '',
    port: Number(process.env.BROADCAST_PORT || 8000),
    mountpoint: process.env.BROADCAST_MOUNT || '/stream',
    streamId: process.env.BROADCAST_SID || '1',
    sourceUser: 'source',
    sourcePassword: process.env.BROADCAST_SOURCE_PASSWORD || '',
    adminPassword: process.env.BROADCAST_ADMIN_PASSWORD || '',
    stationName: process.env.BROADCAST_STATION_NAME || 'Okeysin.com Radyo DJ',
    genre: 'Turkish Pop & Okey',
    bitrate: 128,
    dspProfile: 'radio_warm',
    stationUrl: process.env.APP_URL || '',
    publicStreamUrl: process.env.BROADCAST_PUBLIC_STREAM_URL || '',
    sonicApiUrl: process.env.RADIOSONIC_API_URL || '',
    sonicApiKey: process.env.RADIOSONIC_API_KEY || '',
    autoDuckOnBroadcast: true,
    autoReconnect: true,
    backup: {
      enabled: false,
      failoverTimeoutSec: 30,
      autoReturnToPrimary: false,
      serverType: 'icecast2',
      subProtocol: 'icecast',
      host: process.env.BACKUP_BROADCAST_HOST || '',
      port: Number(process.env.BACKUP_BROADCAST_PORT || 8000),
      mountpoint: process.env.BACKUP_BROADCAST_MOUNT || '/yedek',
      streamId: process.env.BACKUP_BROADCAST_SID || '1',
      sourceUser: 'source',
      sourcePassword: process.env.BACKUP_BROADCAST_SOURCE_PASSWORD || '',
      adminPassword: process.env.BACKUP_BROADCAST_ADMIN_PASSWORD || '',
      publicStreamUrl: process.env.BACKUP_BROADCAST_PUBLIC_STREAM_URL || '',
    },
  };

  private state: 'idle' | 'connecting' | 'live' | 'reconnecting' | 'error' = 'idle';
  private activeTarget: 'primary' | 'backup' = 'primary';
  private startedAt: number | null = null;
  private bytesSent = 0;
  private currentSong = 'Okeysin.com Radyo DJ — Canlı Yayın';
  private lastError: string | null = null;
  private reconnectAttempts = 0;
  private manualStop = false;
  private latestStats: ServerListenerStats | null = null;

  private primaryUnresponsiveSince: number | null = null;
  private lastSocketHealthyAt = 0;
  private failoverCount = 0;
  private lastFailoverAt: string | null = null;
  private failoverSwitching = false;
  private lastPrimaryProbeAt = 0;
  private primaryRecoveryHits = 0;

  private encoderProc: ChildProcessWithoutNullStreams | null = null;
  private encoderRestartTimer: NodeJS.Timeout | null = null;
  private decoderProc: ChildProcessWithoutNullStreams | null = null;
  private decoderStallTimer: NodeJS.Timeout | null = null;
  private decoderSession = 0;
  private decoderPaused = false;
  private musicBufferingStarted = false;
  private musicSourceLabel = '';
  private lastPushedTrackParams: {
    query?: string;
    artist?: string;
    song?: string;
    title?: string;
    directAudioUrl?: string;
    audioPreviewUrl?: string;
    liveStreamUrl?: string;
  } | null = null;
  private socket: net.Socket | null = null;
  private pumpTimer: NodeJS.Timeout | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private statsTimer: NodeJS.Timeout | null = null;
  private failoverWatchTimer: NodeJS.Timeout | null = null;
  private nextTickAt = 0;

  private musicQueue = new PcmByteQueue();
  private voiceQueue = new PcmByteQueue();
  private liveMixQueue = new PcmByteQueue();
  private liveMixActive = false;
  private lastLiveMixAt = 0;
  private duckGain = 1.0;
  private manualDuckHoldTicks = 0;

  private bedEnabled = false;
  private bedActiveId: string | null = null;
  private bedLabel = 'Fon Müziği Seçilmedi';
  private bedSourceUrl = '';
  private bedVolume = 0.28;
  private bedMode: 'long_loop' | 'duck_smooth' = 'long_loop';
  private bedIntroDelaySec = 2;
  private bedRotateOnEach = false;
  private bedPcmBuffer: Buffer | null = null;
  private bedReadOffset = 0;
  private bedGain = 0;
  private bedSessionActive = false;
  private bedHoldTicks = 0;
  private voiceDelayTicks = 0;
  private bedPostFadeTicks = 0;
  private bedTailWaitTicks = 0;
  private bedItems: Array<BroadcastBedItem & { pcmFileName: string }> = [];
  private bedsLoaded = false;

  private recordingProc: ChildProcessWithoutNullStreams | null = null;
  private recordingMode: BroadcastRecordingMode = 'full';
  private recordingStartedAt: number | null = null;
  private recordingBytes = 0;
  private recordingFilePath: string | null = null;
  private recordingFileName: string | null = null;

  private activeServerId: string | null = null;
  private savedServers: BroadcastServerRecordStored[] = [];
  private serversLoaded = false;

  private monitorClients = new Set<express.Response>();
  private events: BroadcastEventEntry[] = [];

  private getDataDir(): string {
    const dir = path.resolve(process.cwd(), 'data');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    return dir;
  }

  private getServersFilePath(): string {
    return path.join(this.getDataDir(), 'broadcast-servers.json');
  }

  private getBedsFilePath(): string {
    return path.join(this.getDataDir(), 'broadcast-beds.json');
  }

  private getBedsDir(): string {
    const dir = path.join(this.getDataDir(), 'beds');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    return dir;
  }

  private getRecordingsDir(): string {
    const dir = path.join(this.getDataDir(), 'recordings');
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    return dir;
  }

  private ensureServersLoaded(): void {
    if (this.serversLoaded) return;
    this.serversLoaded = true;
    try {
      const fp = this.getServersFilePath();
      if (!fs.existsSync(fp)) return;
      const raw = JSON.parse(fs.readFileSync(fp, 'utf8')) as {
        activeServerId?: string | null;
        servers?: BroadcastServerRecordStored[];
      };
      if (Array.isArray(raw.servers)) {
        this.savedServers = raw.servers.slice(0, 30);
      }
      if (typeof raw.activeServerId === 'string') {
        this.activeServerId = raw.activeServerId;
      }
    } catch {
      this.savedServers = [];
    }
  }

  private persistSavedServers(): void {
    try {
      const fp = this.getServersFilePath();
      fs.writeFileSync(
        fp,
        JSON.stringify(
          {
            activeServerId: this.activeServerId,
            servers: this.savedServers,
          },
          null,
          2
        ),
        'utf8'
      );
    } catch (err) {
      console.warn('[broadcaster] Failed saving servers:', err);
    }
  }

  private toPublicServerItem(rec: BroadcastServerRecordStored): BroadcastServerSavedItem {
    return {
      id: rec.id,
      name: rec.name,
      serverType: rec.serverType,
      subProtocol: rec.subProtocol,
      host: rec.host,
      port: rec.port,
      sourcePort: rec.sourcePort,
      mountpoint: rec.mountpoint,
      streamId: rec.streamId,
      sourceUser: rec.sourceUser,
      stationName: rec.stationName,
      genre: rec.genre,
      bitrate: rec.bitrate,
      dspProfile: rec.dspProfile,
      stationUrl: rec.stationUrl,
      publicStreamUrl: rec.publicStreamUrl,
      sonicApiUrl: rec.sonicApiUrl,
      hasSourcePassword: Boolean(rec.sourcePassword),
      hasAdminPassword: Boolean(rec.adminPassword),
      hasSonicApiKey: Boolean(rec.sonicApiKey),
      isActive: this.activeServerId === rec.id,
      updatedAt: rec.updatedAt,
    };
  }

  public listSavedServers(): { activeServerId: string | null; servers: BroadcastServerSavedItem[] } {
    this.ensureServersLoaded();
    return {
      activeServerId: this.activeServerId,
      servers: this.savedServers.map((s) => this.toPublicServerItem(s)),
    };
  }

  public saveServerProfile(
    raw: Partial<BroadcastConfigInput> & { id?: string; name?: string }
  ): { server: BroadcastServerSavedItem; activeServerId: string | null; servers: BroadcastServerSavedItem[] } {
    this.ensureServersLoaded();
    const id =
      typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim().slice(0, 64)
        : `srv-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const existing = this.savedServers.find((s) => s.id === id);

    const serverType: BroadcastServerType =
      raw.serverType === 'shoutcast_v1' ||
      raw.serverType === 'shoutcast_v2' ||
      raw.serverType === 'icecast2' ||
      raw.serverType === 'radiosonic'
        ? raw.serverType
        : existing?.serverType || this.config.serverType;

    const host = raw.host !== undefined ? (raw.host.trim() ? validateHost(raw.host) : '') : existing?.host || this.config.host;
    if (!host) {
      throw new Error('Kaydedilecek sunucu için Host / IP adresi giriniz.');
    }
    const port = raw.port !== undefined ? validatePort(raw.port, 8000) : existing?.port || this.config.port;
    const sourcePort =
      raw.sourcePort !== undefined && raw.sourcePort > 0
        ? validatePort(raw.sourcePort, port)
        : raw.sourcePort === 0
        ? undefined
        : existing?.sourcePort;
    const mountpoint =
      raw.mountpoint !== undefined ? validateMountpoint(raw.mountpoint) : existing?.mountpoint || this.config.mountpoint;
    const streamId =
      typeof raw.streamId === 'string' && /^[0-9]{1,4}$/.test(raw.streamId.trim())
        ? raw.streamId.trim()
        : existing?.streamId || '1';
    const bitrateNum = Number(raw.bitrate ?? existing?.bitrate ?? this.config.bitrate ?? 128);
    const bitrate = [64, 96, 128, 192, 256, 320].includes(bitrateNum) ? bitrateNum : 128;

    const record: BroadcastServerRecordStored = {
      id,
      name:
        (typeof raw.name === 'string' && raw.name.trim()) ||
        (typeof raw.stationName === 'string' && raw.stationName.trim()) ||
        `${host}:${port}`,
      serverType,
      subProtocol:
        raw.subProtocol === 'icecast' || raw.subProtocol === 'shoutcast'
          ? raw.subProtocol
          : serverType === 'icecast2'
          ? 'icecast'
          : existing?.subProtocol || 'shoutcast',
      host,
      port,
      sourcePort,
      mountpoint,
      streamId,
      sourceUser:
        typeof raw.sourceUser === 'string' && raw.sourceUser.trim()
          ? raw.sourceUser.trim().slice(0, 64)
          : existing?.sourceUser || 'source',
      sourcePassword:
        typeof raw.sourcePassword === 'string' && raw.sourcePassword.length > 0
          ? raw.sourcePassword
          : existing?.sourcePassword || this.config.sourcePassword || '',
      adminPassword:
        typeof raw.adminPassword === 'string' && raw.adminPassword.length > 0
          ? raw.adminPassword
          : existing?.adminPassword || this.config.adminPassword || '',
      sonicApiKey:
        typeof raw.sonicApiKey === 'string' && raw.sonicApiKey.length > 0
          ? raw.sonicApiKey
          : existing?.sonicApiKey || this.config.sonicApiKey || '',
      stationName: sanitizeHeaderValue(
        raw.stationName ?? existing?.stationName ?? this.config.stationName,
        'Okeysin.com Radyo DJ'
      ),
      genre: sanitizeHeaderValue(raw.genre ?? existing?.genre ?? this.config.genre, 'Turkish Pop'),
      bitrate,
      dspProfile: raw.dspProfile || existing?.dspProfile || this.config.dspProfile || 'radio_warm',
      stationUrl: validateOptionalHttpUrl(raw.stationUrl ?? existing?.stationUrl ?? this.config.stationUrl),
      publicStreamUrl: validateOptionalHttpUrl(
        raw.publicStreamUrl ?? existing?.publicStreamUrl ?? this.config.publicStreamUrl
      ),
      sonicApiUrl: validateOptionalHttpUrl(raw.sonicApiUrl ?? existing?.sonicApiUrl ?? this.config.sonicApiUrl),
      updatedAt: new Date().toISOString(),
    };

    const idx = this.savedServers.findIndex((s) => s.id === id);
    if (idx >= 0) {
      this.savedServers[idx] = record;
    } else {
      this.savedServers.unshift(record);
    }
    this.activeServerId = record.id;
    this.persistSavedServers();
    this.pushEvent('success', `Yayın sunucusu kaydedildi: ${record.name}`);
    return {
      server: this.toPublicServerItem(record),
      ...this.listSavedServers(),
    };
  }

  public async activateServerProfile(id: string): Promise<BroadcastStatusSnapshot> {
    this.ensureServersLoaded();
    const rec = this.savedServers.find((s) => s.id === id);
    if (!rec) {
      throw new Error('Seçilen kayıtlı sunucu bulunamadı.');
    }
    this.activeServerId = rec.id;
    this.persistSavedServers();

    this.updateConfigOnly({
      serverType: rec.serverType,
      subProtocol: rec.subProtocol,
      host: rec.host,
      port: rec.port,
      sourcePort: rec.sourcePort ?? 0,
      mountpoint: rec.mountpoint,
      streamId: rec.streamId,
      sourceUser: rec.sourceUser,
      sourcePassword: rec.sourcePassword,
      adminPassword: rec.adminPassword,
      stationName: rec.stationName,
      genre: rec.genre,
      bitrate: rec.bitrate,
      dspProfile: rec.dspProfile,
      stationUrl: rec.stationUrl,
      publicStreamUrl: rec.publicStreamUrl,
      sonicApiUrl: rec.sonicApiUrl,
      sonicApiKey: rec.sonicApiKey,
    });

    this.pushEvent('info', `Aktif yayın sunucusu değiştirildi: ${rec.name} (${rec.host}:${rec.port})`);

    if (this.state === 'live' || this.state === 'connecting' || this.state === 'reconnecting') {
      return this.start({});
    }
    this.fetchLiveServerStats('primary').catch(() => {});
    return this.getStatus();
  }

  public deleteServerProfile(id: string): { activeServerId: string | null; servers: BroadcastServerSavedItem[] } {
    this.ensureServersLoaded();
    this.savedServers = this.savedServers.filter((s) => s.id !== id);
    if (this.activeServerId === id) {
      this.activeServerId = this.savedServers[0]?.id || null;
    }
    this.persistSavedServers();
    return this.listSavedServers();
  }

  private pushEvent(level: BroadcastEventEntry['level'], text: string): void {
    this.events.unshift({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: new Date().toISOString(),
      level,
      text,
    });
    if (this.events.length > 35) {
      this.events.length = 35;
    }
  }

  private getEndpoint(target: 'primary' | 'backup' = this.activeTarget): NormalizedEndpoint {
    if (target === 'backup') {
      const b = this.config.backup;
      return {
        serverType: b.serverType,
        subProtocol: b.subProtocol || 'icecast',
        host: b.host,
        port: b.port,
        sourcePort: b.sourcePort,
        mountpoint: b.mountpoint,
        streamId: b.streamId,
        sourceUser: b.sourceUser || 'source',
        sourcePassword: b.sourcePassword || '',
        adminPassword: b.adminPassword || '',
        publicStreamUrl: b.publicStreamUrl || '',
      };
    }
    return {
      serverType: this.config.serverType,
      subProtocol: this.config.subProtocol || 'shoutcast',
      host: this.config.host,
      port: this.config.port,
      sourcePort: this.config.sourcePort,
      mountpoint: this.config.mountpoint,
      streamId: this.config.streamId,
      sourceUser: this.config.sourceUser || 'source',
      sourcePassword: this.config.sourcePassword || '',
      adminPassword: this.config.adminPassword || '',
      publicStreamUrl: this.config.publicStreamUrl || '',
    };
  }

  private isBackupReady(): boolean {
    const b = this.config.backup;
    return Boolean(b.enabled && b.host.trim() && b.sourcePassword);
  }

  private ensureBedsLoaded(): void {
    if (this.bedsLoaded) return;
    this.bedsLoaded = true;
    try {
      const fp = this.getBedsFilePath();
      if (!fs.existsSync(fp)) return;
      const raw = JSON.parse(fs.readFileSync(fp, 'utf8')) as {
        enabled?: boolean;
        activeId?: string | null;
        volume?: number;
        mode?: 'long_loop' | 'duck_smooth';
        introDelaySec?: number;
        rotateOnEach?: boolean;
        items?: Array<BroadcastBedItem & { pcmFileName: string }>;
      };
      if (typeof raw.enabled === 'boolean') this.bedEnabled = raw.enabled;
      if (typeof raw.volume === 'number' && Number.isFinite(raw.volume)) {
        this.bedVolume = Math.max(0.05, Math.min(1, raw.volume));
      }
      if (raw.mode === 'duck_smooth' || raw.mode === 'long_loop') this.bedMode = raw.mode;
      if (typeof raw.introDelaySec === 'number' && Number.isFinite(raw.introDelaySec)) {
        this.bedIntroDelaySec = Math.max(0, Math.min(8, raw.introDelaySec));
      }
      if (typeof raw.rotateOnEach === 'boolean') this.bedRotateOnEach = raw.rotateOnEach;
      if (Array.isArray(raw.items)) {
        this.bedItems = raw.items.slice(0, 25);
      }
      this.bedActiveId = typeof raw.activeId === 'string' ? raw.activeId : this.bedItems[0]?.id ?? null;
      const active = this.bedItems.find((i) => i.id === this.bedActiveId) || this.bedItems[0] || null;
      if (active) {
        this.bedActiveId = active.id;
        this.bedLabel = active.label;
        this.bedSourceUrl = active.sourceUrl || '';
        const pcmPath = path.join(this.getBedsDir(), active.pcmFileName);
        if (fs.existsSync(pcmPath)) {
          this.bedPcmBuffer = fs.readFileSync(pcmPath);
          this.bedReadOffset = 0;
        }
      }
    } catch {
      this.bedItems = [];
    }
  }

  private persistBeds(): void {
    try {
      const fp = this.getBedsFilePath();
      fs.writeFileSync(
        fp,
        JSON.stringify(
          {
            enabled: this.bedEnabled,
            activeId: this.bedActiveId,
            volume: this.bedVolume,
            mode: this.bedMode,
            introDelaySec: this.bedIntroDelaySec,
            rotateOnEach: this.bedRotateOnEach,
            items: this.bedItems,
          },
          null,
          2
        ),
        'utf8'
      );
    } catch (err) {
      console.warn('[broadcaster] Failed saving beds:', err);
    }
  }

  private rotateNextBedInternal(): void {
    if (this.bedItems.length < 2) return;
    const curIdx = this.bedItems.findIndex((i) => i.id === this.bedActiveId);
    const nextItem = this.bedItems[(curIdx + 1) % this.bedItems.length];
    if (!nextItem) return;
    const pcmPath = path.join(this.getBedsDir(), nextItem.pcmFileName);
    if (fs.existsSync(pcmPath)) {
      this.bedActiveId = nextItem.id;
      this.bedLabel = nextItem.label;
      this.bedSourceUrl = nextItem.sourceUrl || '';
      this.bedPcmBuffer = fs.readFileSync(pcmPath);
      this.bedReadOffset = 0;
      this.persistBeds();
    }
  }

  public getBedStatus(): BroadcastBedStatus {
    this.ensureBedsLoaded();
    const pcmLen = this.bedPcmBuffer?.length || 0;
    const bytesPerSec = SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE;
    return {
      enabled: this.bedEnabled,
      hasAudio: pcmLen > CHUNK_BYTES,
      activeId: this.bedActiveId,
      label: this.bedLabel,
      sourceUrl: this.bedSourceUrl,
      volume: Math.round(this.bedVolume * 100),
      mode: this.bedMode,
      introDelaySec: this.bedIntroDelaySec,
      rotateOnEach: this.bedRotateOnEach,
      durationSec: pcmLen > 0 ? Math.round((pcmLen / bytesPerSec) * 10) / 10 : 0,
      items: this.bedItems.map(({ pcmFileName: _ignore, ...rest }) => rest),
    };
  }

  public getActiveBedWavBuffer(): Buffer | null {
    this.ensureBedsLoaded();
    if (!this.bedPcmBuffer || this.bedPcmBuffer.length < 4) return null;
    const pcm = this.bedPcmBuffer;
    const header = Buffer.alloc(44);
    const byteRate = SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE;
    const blockAlign = CHANNELS * BYTES_PER_SAMPLE;
    header.write('RIFF', 0);
    header.writeUInt32LE(36 + pcm.length, 4);
    header.write('WAVE', 8);
    header.write('fmt ', 12);
    header.writeUInt32LE(16, 16); // PCM fmt chunk size
    header.writeUInt16LE(1, 20); // PCM format
    header.writeUInt16LE(CHANNELS, 22);
    header.writeUInt32LE(SAMPLE_RATE, 24);
    header.writeUInt32LE(byteRate, 28);
    header.writeUInt16LE(blockAlign, 32);
    header.writeUInt16LE(BYTES_PER_SAMPLE * 8, 34);
    header.write('data', 36);
    header.writeUInt32LE(pcm.length, 40);
    return Buffer.concat([header, pcm]);
  }

  public getRecordingStatus(): BroadcastRecordingStatus {
    const recording = Boolean(this.recordingProc && !this.recordingProc.killed);
    const hasFile = Boolean(this.recordingFilePath && fs.existsSync(this.recordingFilePath));
    return {
      recording,
      mode: this.recordingMode,
      startedAt: this.recordingStartedAt ? new Date(this.recordingStartedAt).toISOString() : null,
      durationSeconds:
        recording && this.recordingStartedAt
          ? Math.max(0, Math.floor((Date.now() - this.recordingStartedAt) / 1000))
          : 0,
      bytesRecorded: this.recordingBytes,
      fileName: this.recordingFileName,
      hasDownloadableFile: hasFile,
    };
  }

  public getStatus(): BroadcastStatusSnapshot {
    this.ensureServersLoaded();
    let audioSourceStatus: BroadcastStatusSnapshot['audioSourceStatus'] = 'silence';
    if (this.voiceQueue.length > 0) {
      audioSourceStatus = 'announcing';
    } else if (this.musicQueue.length > 0) {
      audioSourceStatus = 'music';
    } else if (this.decoderProc) {
      audioSourceStatus = 'buffering';
    }

    const activeEp = this.getEndpoint(this.activeTarget);
    const failoverElapsedSec =
      this.primaryUnresponsiveSince && this.activeTarget === 'primary'
        ? Math.max(0, Math.floor((Date.now() - this.primaryUnresponsiveSince) / 1000))
        : 0;

    return {
      state: this.state,
      activeTarget: this.activeTarget,
      serverType: activeEp.serverType,
      host: activeEp.host,
      port: activeEp.port,
      sourcePort: this.resolveTargetSourcePort(this.activeTarget),
      mountpoint: activeEp.mountpoint,
      streamId: activeEp.streamId,
      stationName: this.config.stationName,
      bitrate: this.config.bitrate,
      dspProfile: this.config.dspProfile || 'radio_warm',
      publicStreamUrl: activeEp.publicStreamUrl || this.config.publicStreamUrl || '',
      startedAt: this.startedAt ? new Date(this.startedAt).toISOString() : null,
      uptimeSeconds: this.startedAt ? Math.floor((Date.now() - this.startedAt) / 1000) : 0,
      bytesSent: this.bytesSent,
      currentSong: this.currentSong,
      musicSourceLabel: this.musicSourceLabel || undefined,
      audioSourceStatus,
      reconnectAttempts: this.reconnectAttempts,
      lastError: this.lastError,
      hasSourcePassword: Boolean(this.config.sourcePassword),
      hasAdminPassword: Boolean(this.config.adminPassword),
      hasSonicApiKey: Boolean(this.config.sonicApiKey),
      backupConfigured: Boolean(this.config.backup.host.trim()),
      hasBackupSourcePassword: Boolean(this.config.backup.sourcePassword),
      hasBackupAdminPassword: Boolean(this.config.backup.adminPassword),
      failoverElapsedSec,
      failoverTimeoutSec: this.config.backup.failoverTimeoutSec || 30,
      failoverCount: this.failoverCount,
      lastFailoverAt: this.lastFailoverAt,
      localMonitorListeners: this.monitorClients.size,
      bed: this.getBedStatus(),
      recording: this.getRecordingStatus(),
      activeServerId: this.activeServerId,
      stats: this.latestStats,
      events: this.events.slice(0, 25),
    };
  }

  public addMonitorClient(req: express.Request, res: express.Response): void {
    res.status(200);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('icy-name', sanitizeHeaderValue(this.config.stationName, 'Okeysin Radyo'));
    res.setHeader('icy-br', String(this.config.bitrate || 128));
    res.flushHeaders?.();

    this.monitorClients.add(res);
    this.ensureEncoderRunning();

    req.on('close', () => {
      this.monitorClients.delete(res);
      if (this.monitorClients.size === 0 && this.state === 'idle') {
        this.teardownAudioPipeline();
      }
    });
  }

  public updateConfigOnly(raw: Partial<BroadcastConfigInput>): BroadcastConfigInput {
    const serverType: BroadcastServerType =
      raw.serverType === 'shoutcast_v1' ||
      raw.serverType === 'shoutcast_v2' ||
      raw.serverType === 'icecast2' ||
      raw.serverType === 'radiosonic'
        ? raw.serverType
        : this.config.serverType;

    const host = raw.host !== undefined ? (raw.host.trim() ? validateHost(raw.host) : '') : this.config.host;
    const port = raw.port !== undefined ? validatePort(raw.port, 8000) : this.config.port;
    const sourcePort =
      raw.sourcePort !== undefined && raw.sourcePort > 0
        ? validatePort(raw.sourcePort, port)
        : raw.sourcePort === 0 || (raw.host !== undefined && raw.sourcePort === undefined)
        ? undefined
        : this.config.sourcePort;
    const mountpoint =
      raw.mountpoint !== undefined ? validateMountpoint(raw.mountpoint) : this.config.mountpoint;
    const streamId =
      typeof raw.streamId === 'string' && /^[0-9]{1,4}$/.test(raw.streamId.trim())
        ? raw.streamId.trim()
        : this.config.streamId || '1';
    const bitrateNum = Number(raw.bitrate ?? this.config.bitrate ?? 128);
    const bitrate = [64, 96, 128, 192, 256, 320].includes(bitrateNum) ? bitrateNum : 128;

    const publicStreamUrl =
      raw.publicStreamUrl !== undefined
        ? validateOptionalHttpUrl(raw.publicStreamUrl)
        : this.config.publicStreamUrl;
    const sonicApiUrl =
      raw.sonicApiUrl !== undefined ? validateOptionalHttpUrl(raw.sonicApiUrl) : this.config.sonicApiUrl;
    const stationUrl =
      raw.stationUrl !== undefined ? validateOptionalHttpUrl(raw.stationUrl) : this.config.stationUrl;

    let nextBackup = this.config.backup;
    if (raw.backup && typeof raw.backup === 'object') {
      const rb = raw.backup;
      const bServerType: BroadcastServerType =
        rb.serverType === 'shoutcast_v1' ||
        rb.serverType === 'shoutcast_v2' ||
        rb.serverType === 'icecast2' ||
        rb.serverType === 'radiosonic'
          ? rb.serverType
          : this.config.backup.serverType;
      const bHost =
        rb.host !== undefined ? (rb.host.trim() ? validateHost(rb.host) : '') : this.config.backup.host;
      const bPort = rb.port !== undefined ? validatePort(rb.port, 8000) : this.config.backup.port;
      const bSourcePort =
        rb.sourcePort !== undefined && rb.sourcePort > 0
          ? validatePort(rb.sourcePort, bPort)
          : rb.sourcePort === 0
          ? undefined
          : this.config.backup.sourcePort;
      const bMount =
        rb.mountpoint !== undefined ? validateMountpoint(rb.mountpoint) : this.config.backup.mountpoint;
      const bSid =
        typeof rb.streamId === 'string' && /^[0-9]{1,4}$/.test(rb.streamId.trim())
          ? rb.streamId.trim()
          : this.config.backup.streamId || '1';
      const rawTimeout = Number(rb.failoverTimeoutSec ?? this.config.backup.failoverTimeoutSec ?? 30);
      const failoverTimeoutSec = Number.isFinite(rawTimeout)
        ? Math.max(5, Math.min(300, Math.round(rawTimeout)))
        : 30;
      const bPublicUrl =
        rb.publicStreamUrl !== undefined
          ? validateOptionalHttpUrl(rb.publicStreamUrl)
          : this.config.backup.publicStreamUrl;

      nextBackup = {
        enabled: rb.enabled !== undefined ? Boolean(rb.enabled) : this.config.backup.enabled,
        failoverTimeoutSec,
        autoReturnToPrimary:
          rb.autoReturnToPrimary !== undefined
            ? Boolean(rb.autoReturnToPrimary)
            : this.config.backup.autoReturnToPrimary,
        serverType: bServerType,
        subProtocol:
          rb.subProtocol === 'icecast' || rb.subProtocol === 'shoutcast'
            ? rb.subProtocol
            : this.config.backup.subProtocol,
        host: bHost,
        port: bPort,
        sourcePort: bSourcePort,
        mountpoint: bMount,
        streamId: bSid,
        sourceUser:
          typeof rb.sourceUser === 'string' && rb.sourceUser.trim()
            ? rb.sourceUser.trim().slice(0, 64)
            : this.config.backup.sourceUser || 'source',
        sourcePassword:
          typeof rb.sourcePassword === 'string' && rb.sourcePassword.length > 0
            ? rb.sourcePassword
            : this.config.backup.sourcePassword,
        adminPassword:
          typeof rb.adminPassword === 'string' && rb.adminPassword.length > 0
            ? rb.adminPassword
            : this.config.backup.adminPassword,
        publicStreamUrl: bPublicUrl,
      };
    }

    const nextDspProfile: BroadcastDspProfile =
      raw.dspProfile === 'clean' ||
      raw.dspProfile === 'club_punch' ||
      raw.dspProfile === 'voice_clarity' ||
      raw.dspProfile === 'radio_warm'
        ? raw.dspProfile
        : this.config.dspProfile || 'radio_warm';

    const encoderSettingsChanged =
      nextDspProfile !== (this.config.dspProfile || 'radio_warm') ||
      bitrate !== this.config.bitrate;

    this.config = {
      ...this.config,
      serverType,
      subProtocol:
        raw.subProtocol === 'icecast' || raw.subProtocol === 'shoutcast'
          ? raw.subProtocol
          : this.config.subProtocol,
      host,
      port,
      sourcePort,
      mountpoint,
      streamId,
      sourceUser:
        typeof raw.sourceUser === 'string' && raw.sourceUser.trim()
          ? raw.sourceUser.trim().slice(0, 64)
          : this.config.sourceUser || 'source',
      sourcePassword:
        typeof raw.sourcePassword === 'string' && raw.sourcePassword.length > 0
          ? raw.sourcePassword
          : this.config.sourcePassword,
      adminPassword:
        typeof raw.adminPassword === 'string' && raw.adminPassword.length > 0
          ? raw.adminPassword
          : this.config.adminPassword,
      stationName: sanitizeHeaderValue(
        raw.stationName ?? this.config.stationName,
        'Okeysin.com Radyo DJ'
      ),
      genre: sanitizeHeaderValue(raw.genre ?? this.config.genre, 'Turkish Pop'),
      bitrate,
      dspProfile: nextDspProfile,
      stationUrl,
      publicStreamUrl,
      sonicApiUrl,
      sonicApiKey:
        typeof raw.sonicApiKey === 'string' && raw.sonicApiKey.length > 0
          ? raw.sonicApiKey
          : this.config.sonicApiKey,
      autoDuckOnBroadcast:
        raw.autoDuckOnBroadcast !== undefined
          ? Boolean(raw.autoDuckOnBroadcast)
          : this.config.autoDuckOnBroadcast,
      autoReconnect:
        raw.autoReconnect !== undefined ? Boolean(raw.autoReconnect) : this.config.autoReconnect,
      backup: nextBackup,
    };

    if (encoderSettingsChanged && this.encoderProc) {
      this.restartEncoderProcess();
      this.pushEvent(
        'info',
        `Ses işlemcisi (DSP: ${nextDspProfile}, ${bitrate} kbps) canlı güncellendi.`
      );
    }

    return this.config;
  }

  public async start(rawConfig: Partial<BroadcastConfigInput>): Promise<BroadcastStatusSnapshot> {
    this.updateConfigOnly(rawConfig);

    if (!this.config.host) {
      throw new Error('Yayın başlatmak için Sunucu IP / Host adresini giriniz.');
    }
    if (!this.config.sourcePassword) {
      throw new Error('Yayın başlatmak için DJ / Source şifresini giriniz.');
    }

    this.manualStop = false;
    this.activeTarget = 'primary';
    this.primaryUnresponsiveSince = null;
    this.lastSocketHealthyAt = Date.now();
    this.primaryRecoveryHits = 0;
    this.lastError = null;
    this.reconnectAttempts = 0;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.ensureEncoderRunning();
    this.startFailoverWatchdog();
    try {
      await this.connectRemoteSocket('primary');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Ana sunucu bağlantısı kurulamadı.';
      if (this.isBackupReady()) {
        this.primaryUnresponsiveSince = Date.now();
        this.handleUnexpectedDrop(msg);
      } else {
        this.stopFailoverWatchdog();
        throw err;
      }
    }
    this.startStatsPolling();
    return this.getStatus();
  }

  public stop(): BroadcastStatusSnapshot {
    this.manualStop = true;
    this.stopFailoverWatchdog();
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.statsTimer) {
      clearInterval(this.statsTimer);
      this.statsTimer = null;
    }
    this.closeSocket();
    if (this.monitorClients.size === 0) {
      this.teardownAudioPipeline();
    }
    this.state = 'idle';
    this.activeTarget = 'primary';
    this.primaryUnresponsiveSince = null;
    this.startedAt = null;
    this.reconnectAttempts = 0;
    this.pushEvent('info', 'Canlı yayın vericisi durduruldu.');
    return this.getStatus();
  }

  private restartEncoderProcess(): void {
    if (this.encoderProc) {
      const old = this.encoderProc;
      this.encoderProc = null;
      try {
        old.stdin.end();
        old.kill('SIGTERM');
      } catch {
        // ignore
      }
    }
    if (this.state !== 'idle' || this.monitorClients.size > 0) {
      this.ensureEncoderRunning();
    }
  }

  private ensureEncoderRunning(): void {
    if (this.encoderProc && !this.encoderProc.killed) return;

    const br = `${this.config.bitrate || 128}k`;
    const dspFilter = resolveEncoderDspFilter(this.config.dspProfile);
    const ff = spawn(FFMPEG_BIN, [
      '-hide_banner',
      '-loglevel',
      'error',
      '-f',
      's16le',
      '-ar',
      String(SAMPLE_RATE),
      '-ac',
      String(CHANNELS),
      '-i',
      'pipe:0',
      '-af',
      dspFilter,
      '-c:a',
      'libmp3lame',
      '-b:a',
      br,
      '-ar',
      String(SAMPLE_RATE),
      '-ac',
      String(CHANNELS),
      '-f',
      'mp3',
      '-write_xing',
      '0',
      'pipe:1',
    ]);

    this.encoderProc = ff;

    const scheduleEncoderAutoRestart = () => {
      if (this.manualStop || this.encoderRestartTimer) return;
      const needsEncoder =
        this.state === 'live' ||
        this.state === 'connecting' ||
        this.state === 'reconnecting' ||
        this.monitorClients.size > 0 ||
        Boolean(this.recordingProc && !this.recordingProc.killed);
      if (!needsEncoder) return;
      this.encoderRestartTimer = setTimeout(() => {
        this.encoderRestartTimer = null;
        if (!this.manualStop) {
          this.ensureEncoderRunning();
        }
      }, 250);
    };

    ff.on('error', (err) => {
      const msg = `MP3 kodlayıcı (ffmpeg) başlatılamadı: ${err.message}`;
      this.lastError = msg;
      this.pushEvent('error', msg);
      if (this.encoderProc === ff) {
        this.encoderProc = null;
        scheduleEncoderAutoRestart();
      }
    });

    ff.stdout.on('data', (mp3Chunk: Buffer) => {
      if (this.state === 'live' && this.socket && !this.socket.destroyed && this.socket.writable) {
        if (this.socket.writableLength < 131072) {
          this.lastSocketHealthyAt = Date.now();
        }
        if (this.socket.writableLength < 262144) {
          this.socket.write(mp3Chunk);
          this.bytesSent += mp3Chunk.length;
        }
      }
      for (const client of this.monitorClients) {
        if (!client.writableEnded) {
          client.write(mp3Chunk);
        } else {
          this.monitorClients.delete(client);
        }
      }
    });

    ff.stderr.on('data', (errBuf: Buffer) => {
      const msg = errBuf.toString().trim();
      if (msg) {
        console.error('[broadcaster encoder stderr]', msg);
      }
    });

    ff.on('exit', () => {
      if (this.encoderProc === ff) {
        this.encoderProc = null;
        scheduleEncoderAutoRestart();
      }
    });

    if (!this.pumpTimer) {
      this.nextTickAt = Date.now() + TICK_MS;
      this.pumpTimer = setInterval(() => this.pumpMixerTick(), TICK_MS);
    }
  }

  private readBedChunk(bytesNeeded: number): Buffer | null {
    if (!this.bedPcmBuffer || this.bedPcmBuffer.length < 4) return null;
    const pcm = this.bedPcmBuffer;
    const out = Buffer.allocUnsafe(bytesNeeded);
    let offset = 0;
    while (offset < bytesNeeded) {
      if (this.bedReadOffset >= pcm.length) {
        this.bedReadOffset = 0;
      }
      const copyLen = Math.min(bytesNeeded - offset, pcm.length - this.bedReadOffset);
      pcm.copy(out, offset, this.bedReadOffset, this.bedReadOffset + copyLen);
      offset += copyLen;
      this.bedReadOffset += copyLen;
      if (this.bedReadOffset >= pcm.length) {
        this.bedReadOffset = 0;
      }
    }
    return out;
  }

  private pumpMixerTick(): void {
    const encoderReady = Boolean(
      this.encoderProc && !this.encoderProc.killed && this.encoderProc.stdin.writable
    );
    if (
      !encoderReady &&
      !this.manualStop &&
      (this.state === 'live' || this.state === 'reconnecting' || this.monitorClients.size > 0)
    ) {
      this.ensureEncoderRunning();
    }
    const recordingReady = Boolean(
      this.recordingProc && !this.recordingProc.killed && this.recordingProc.stdin.writable
    );
    if (!encoderReady && !recordingReady) return;

    const now = Date.now();
    let ticks = 1;
    if (now - this.nextTickAt > TICK_MS * 2) {
      ticks = Math.min(3, Math.floor((now - this.nextTickAt) / TICK_MS) + 1);
      this.nextTickAt = now;
    } else {
      this.nextTickAt += TICK_MS;
    }

    for (let t = 0; t < ticks; t++) {
      // Live Studio direct PCM mix pass-through (Music + Mic + Gemini Live Partner)
      if (this.liveMixActive) {
        if (now - this.lastLiveMixAt > 2500) {
          this.liveMixActive = false;
          this.liveMixQueue.clear();
          this.pushEvent('info', 'Canlı Ortak Yayın miks akışı sona erdi; stüdyo mikserine dönüldü.');
        } else {
          const liveBuf =
            this.liveMixQueue.length >= CHUNK_BYTES
              ? this.liveMixQueue.shiftExact(CHUNK_BYTES)
              : SILENCE_CHUNK;
          if (encoderReady && this.encoderProc?.stdin.writable) {
            this.encoderProc.stdin.write(liveBuf);
          }
          if (recordingReady && this.recordingProc?.stdin.writable) {
            this.recordingProc.stdin.write(liveBuf);
          }
          continue;
        }
      }

      if (!this.musicBufferingStarted && this.musicQueue.length > 0) {
        if (
          this.musicQueue.length >= MIN_MUSIC_PREROLL_BYTES ||
          !this.decoderProc ||
          this.decoderProc.killed
        ) {
          this.musicBufferingStarted = true;
        }
      } else if (this.musicQueue.length === 0) {
        this.musicBufferingStarted = false;
      }

      const hasMusic =
        this.musicQueue.length > 0 &&
        (this.musicBufferingStarted || !this.decoderProc || this.decoderProc.killed);
      const bedActive =
        this.bedEnabled && Boolean(this.bedPcmBuffer && this.bedPcmBuffer.length >= 4);

      let shouldPlayVoice = false;
      if (this.voiceDelayTicks > 0) {
        this.voiceDelayTicks -= 1;
        shouldPlayVoice = false;
      } else if (this.voiceQueue.length > 0) {
        shouldPlayVoice = true;
        if (bedActive && this.bedSessionActive) {
          this.bedPostFadeTicks = Math.round(1.6 * (1000 / TICK_MS));
          this.bedTailWaitTicks = Math.round(8.0 * (1000 / TICK_MS));
        }
      }

      const hasVoice = shouldPlayVoice;
      let targetBedGain = 0;

      if (this.bedHoldTicks > 0) {
        this.bedHoldTicks -= 1;
      }
      if (this.manualDuckHoldTicks > 0) {
        this.manualDuckHoldTicks -= 1;
      }

      if (bedActive && (this.bedHoldTicks > 0 || this.voiceDelayTicks > 0 || hasVoice)) {
        targetBedGain = this.bedVolume;
      } else if (this.bedSessionActive) {
        if (bedActive && this.bedPostFadeTicks > 0) {
          this.bedPostFadeTicks -= 1;
          targetBedGain = hasMusic ? 0 : Math.min(this.bedVolume * 0.45, 0.14);
        } else if (bedActive && !hasMusic && this.bedTailWaitTicks > 0) {
          this.bedTailWaitTicks -= 1;
          targetBedGain = Math.min(this.bedVolume * 0.32, 0.1);
        } else {
          this.bedSessionActive = false;
          this.bedHoldTicks = 0;
          this.bedPostFadeTicks = 0;
          this.bedTailWaitTicks = 0;
          targetBedGain = 0;
          if (this.bedRotateOnEach && this.bedItems.length > 1) {
            this.rotateNextBedInternal();
          }
        }
      }

      if (targetBedGain > this.bedGain) {
        this.bedGain += (targetBedGain - this.bedGain) * 0.24;
      } else {
        this.bedGain += (targetBedGain - this.bedGain) * 0.085;
      }
      if (this.bedGain < 0.004 && !this.bedSessionActive && !hasVoice) {
        this.bedGain = 0;
        this.bedReadOffset = 0;
      }

      const hasBedChunk = this.bedGain > 0.004 && bedActive;
      let outBuf: Buffer;
      let musicOnlyBuf: Buffer = SILENCE_CHUNK;
      let voiceOnlyBuf: Buffer = SILENCE_CHUNK;

      if (!hasMusic && !hasVoice && !hasBedChunk) {
        outBuf = SILENCE_CHUNK;
        this.duckGain = 1.0;
      } else {
        const musicBuf = hasMusic ? this.musicQueue.shiftExact(CHUNK_BYTES) : null;
        const voiceBuf = hasVoice ? this.voiceQueue.shiftExact(CHUNK_BYTES) : null;
        const bedBuf = hasBedChunk ? this.readBedChunk(CHUNK_BYTES) : null;

        const speechOrHoldActive =
          this.bedHoldTicks > 0 ||
          this.manualDuckHoldTicks > 0 ||
          hasVoice ||
          this.voiceDelayTicks > 0;
        const crossfadingBedToMusic = !speechOrHoldActive && this.bedSessionActive && hasMusic;
        const targetDuck = speechOrHoldActive
          ? bedActive
            ? 0.0
            : this.config.autoDuckOnBroadcast !== false
            ? 0.22
            : 1.0
          : crossfadingBedToMusic
          ? 1.0
          : 1.0;
        this.duckGain += (targetDuck - this.duckGain) * (targetDuck === 0 ? 0.35 : 0.14);
        if (bedActive && speechOrHoldActive && this.duckGain < 0.005) {
          this.duckGain = 0;
        }

        outBuf = Buffer.allocUnsafe(CHUNK_BYTES);
        if (this.recordingMode === 'music_only' && recordingReady) {
          musicOnlyBuf = Buffer.allocUnsafe(CHUNK_BYTES);
        } else if (this.recordingMode === 'voice_only' && recordingReady) {
          voiceOnlyBuf = Buffer.allocUnsafe(CHUNK_BYTES);
        }

        const samples = CHUNK_BYTES / 2;
        for (let i = 0; i < samples; i++) {
          const byteIdx = i * 2;
          const m = musicBuf && byteIdx + 1 < musicBuf.length ? musicBuf.readInt16LE(byteIdx) : 0;
          const v = voiceBuf && byteIdx + 1 < voiceBuf.length ? voiceBuf.readInt16LE(byteIdx) : 0;
          const b = bedBuf && byteIdx + 1 < bedBuf.length ? bedBuf.readInt16LE(byteIdx) : 0;
          const rawMixed = m * this.duckGain + b * this.bedGain + v;
          outBuf.writeInt16LE(softLimitInt16(rawMixed), byteIdx);

          if (this.recordingMode === 'music_only' && recordingReady) {
            musicOnlyBuf.writeInt16LE(softLimitInt16(m), byteIdx);
          } else if (this.recordingMode === 'voice_only' && recordingReady) {
            voiceOnlyBuf.writeInt16LE(softLimitInt16(v + b * this.bedGain), byteIdx);
          }
        }
      }

      if (encoderReady && this.encoderProc?.stdin.writable) {
        this.encoderProc.stdin.write(outBuf);
      }

      if (recordingReady && this.recordingProc?.stdin.writable) {
        const recChunk =
          this.recordingMode === 'music_only'
            ? musicOnlyBuf
            : this.recordingMode === 'voice_only'
            ? voiceOnlyBuf
            : outBuf;
        this.recordingProc.stdin.write(recChunk);
      }
    }

    if (
      this.decoderPaused &&
      this.decoderProc &&
      !this.decoderProc.killed &&
      this.musicQueue.length < RESUME_MUSIC_BUFFER_BYTES
    ) {
      this.decoderPaused = false;
      this.decoderProc.stdout.resume();
    }
  }

  private teardownAudioPipeline(): void {
    const isRecording = Boolean(this.recordingProc && !this.recordingProc.killed);
    if (!isRecording && this.pumpTimer) {
      clearInterval(this.pumpTimer);
      this.pumpTimer = null;
    }
    if (this.encoderRestartTimer) {
      clearTimeout(this.encoderRestartTimer);
      this.encoderRestartTimer = null;
    }
    this.stopMusicDecoder();
    this.voiceQueue.clear();
    if (this.encoderProc) {
      try {
        this.encoderProc.stdin.end();
        this.encoderProc.kill('SIGTERM');
      } catch {
        // ignore
      }
      this.encoderProc = null;
    }
  }

  private stopMusicDecoder(): void {
    this.decoderSession += 1;
    this.decoderPaused = false;
    this.musicBufferingStarted = false;
    if (this.decoderStallTimer) {
      clearInterval(this.decoderStallTimer);
      this.decoderStallTimer = null;
    }
    if (this.decoderProc) {
      try {
        this.decoderProc.kill('SIGKILL');
      } catch {
        // ignore
      }
      this.decoderProc = null;
    }
    this.musicQueue.clear();
    this.musicSourceLabel = '';
  }

  private closeSocket(): void {
    if (this.socket) {
      try {
        this.socket.removeAllListeners();
        this.socket.destroy();
      } catch {
        // ignore
      }
      this.socket = null;
    }
  }

  private isIcecastMode(target: 'primary' | 'backup' = this.activeTarget): boolean {
    const ep = this.getEndpoint(target);
    if (ep.serverType === 'icecast2') return true;
    if (ep.serverType === 'radiosonic' && ep.subProtocol === 'icecast') return true;
    return false;
  }

  private resolveTargetSourcePort(target: 'primary' | 'backup' = this.activeTarget): number {
    const ep = this.getEndpoint(target);
    if (ep.sourcePort && ep.sourcePort > 0) {
      return ep.sourcePort;
    }
    if (ep.serverType === 'shoutcast_v1') {
      return Math.min(65535, ep.port + 1);
    }
    return ep.port;
  }

  private buildShoutcastPassLine(ep: NormalizedEndpoint): string {
    const sid = (ep.streamId || '1').trim();
    const customUser =
      ep.sourceUser && ep.sourceUser.trim() && ep.sourceUser.trim().toLowerCase() !== 'source'
        ? ep.sourceUser.trim()
        : '';
    const baseCred = customUser ? `${customUser}:${ep.sourcePassword || ''}` : `${ep.sourcePassword || ''}`;
    return ep.serverType === 'shoutcast_v2' && sid && sid !== '1' ? `${baseCred}:#${sid}` : baseCred;
  }

  private buildHandshakePayload(target: 'primary' | 'backup'): string {
    const ep = this.getEndpoint(target);
    const host = ep.host;
    const port = this.resolveTargetSourcePort(target);
    const useIcecast = this.isIcecastMode(target);
    const stationName = sanitizeHeaderValue(this.config.stationName, 'Okeysin Radyo');
    const genre = sanitizeHeaderValue(this.config.genre, 'Turkish Pop');
    const stationUrl = sanitizeHeaderValue(
      this.config.stationUrl || 'https://okeysin.com',
      'https://okeysin.com'
    );
    const br = String(this.config.bitrate || 128);

    if (useIcecast) {
      const user = sanitizeHeaderValue(ep.sourceUser || 'source', 'source');
      const auth = Buffer.from(`${user}:${ep.sourcePassword || ''}`).toString('base64');
      return [
        `PUT ${ep.mountpoint} HTTP/1.1`,
        `Host: ${host}:${port}`,
        `Authorization: Basic ${auth}`,
        'User-Agent: OkeysinRadioStudio/2.0',
        'Content-Type: audio/mpeg',
        `Ice-Name: ${stationName}`,
        `Ice-Genre: ${genre}`,
        `Ice-URL: ${stationUrl}`,
        'Ice-Public: 1',
        `Ice-Bitrate: ${br}`,
        `Ice-Audio-Info: samplerate=${SAMPLE_RATE};channels=${CHANNELS};bitrate=${br}`,
        '',
        '',
      ].join('\r\n');
    }

    return [
      this.buildShoutcastPassLine(ep),
      `icy-name:${stationName}`,
      `icy-genre:${genre}`,
      `icy-url:${stationUrl}`,
      'icy-pub:1',
      `icy-br:${br}`,
      'icy-reset:1',
      'content-type:audio/mpeg',
      '',
      '',
    ].join('\r\n');
  }

  private parseHandshakeChunk(
    responseBuffer: string,
    useIcecast: boolean
  ): { status: 'pending' } | { status: 'ok' } | { status: 'rejected'; reason: string } {
    if (useIcecast) {
      if (!responseBuffer.includes('\r\n\r\n') && !responseBuffer.includes('\n\n')) {
        return { status: 'pending' };
      }
      const firstLine = responseBuffer.split(/\r?\n/)[0] || '';
      if (
        /\s(100|200)\s/.test(firstLine) ||
        firstLine.startsWith('HTTP/1.0 200') ||
        firstLine.startsWith('HTTP/1.1 200') ||
        firstLine.startsWith('HTTP/1.1 100')
      ) {
        return { status: 'ok' };
      }
      return {
        status: 'rejected',
        reason: `Icecast reddetti (${firstLine.trim()}). Kullanıcı adı, şifre veya mountpoint'i kontrol edin.`,
      };
    }

    const lower = responseBuffer.toLowerCase();
    if (
      lower.includes('invalid password') ||
      lower.includes('bad password') ||
      lower.includes('nak') ||
      lower.includes('401') ||
      lower.includes('403')
    ) {
      return {
        status: 'rejected',
        reason:
          'Shoutcast DJ şifresi hatalı, Stream ID (SID) uyumsuz veya AutoDJ / başka bir DJ şu anda yayında.',
      };
    }
    if (lower.includes('already') || lower.includes('in use')) {
      return {
        status: 'rejected',
        reason: 'Sunucuda başka bir DJ veya AutoDJ bağlı. Panelden AutoDJ’yi durdurup tekrar deneyin.',
      };
    }
    if (/(?:^|\r?\n)ok2?(?:\r?\n|$)/i.test(responseBuffer) || lower.includes('icy-caps')) {
      return { status: 'ok' };
    }
    if (lower.startsWith('http/1.') && responseBuffer.includes('\r\n\r\n')) {
      return {
        status: 'rejected',
        reason:
          'Bu port HTTP dinleyici yanıtı döndürdü (DJ kaynak portu değil). Shoutcast v1 kullanıyorsanız Port+1 deneyin.',
      };
    }
    return { status: 'pending' };
  }

  private async connectRemoteSocket(
    target: 'primary' | 'backup' = this.activeTarget
  ): Promise<void> {
    this.closeSocket();
    this.activeTarget = target;
    this.state = this.reconnectAttempts > 0 ? 'reconnecting' : 'connecting';

    const ep = this.getEndpoint(target);
    const host = ep.host;
    const port = this.resolveTargetSourcePort(target);
    const useIcecast = this.isIcecastMode(target);

    if (!host) {
      throw new Error(
        target === 'backup'
          ? 'Yedek sunucu IP / Host adresi tanımlanmamış.'
          : 'Sunucu IP / Host adresi tanımlanmamış.'
      );
    }

    this.pushEvent('info', `Sunucuya bağlanılıyor (${host}:${port})...`);

    await new Promise<void>((resolve, reject) => {
      let settled = false;
      const sock = net.createConnection({ host, port });
      this.socket = sock;
      sock.setTimeout(10_000);

      const fail = (errMsg: string) => {
        if (settled) return;
        settled = true;
        this.lastError = errMsg;
        this.state = 'error';
        this.pushEvent('error', errMsg);
        this.closeSocket();
        reject(new Error(errMsg));
      };

      sock.on('timeout', () => {
        fail(`${host}:${port} bağlantısı zaman aşımına uğradı.`);
      });

      sock.on('error', (err) => {
        const msg = err?.message || 'Sunucu bağlantı hatası';
        if (!settled) {
          fail(`Sunucuya bağlanılamadı (${host}:${port}): ${msg}`);
        } else {
          this.handleUnexpectedDrop(`Bağlantı kesildi: ${msg}`);
        }
      });

      sock.on('close', () => {
        if (!settled) {
          fail(`${host}:${port} bağlantıyı el sıkışma tamamlanmadan kapattı (port/şifre uyumsuz olabilir).`);
        } else if (!this.manualStop && this.state === 'live') {
          this.handleUnexpectedDrop('Uzak sunucu bağlantıyı kapattı.');
        }
      });

      let responseBuffer = '';
      const onHandshakeData = (chunk: Buffer) => {
        responseBuffer += chunk.toString('utf8');
        const outcome = this.parseHandshakeChunk(responseBuffer, useIcecast);
        if (outcome.status === 'rejected') {
          sock.off('data', onHandshakeData);
          fail(outcome.reason);
          return;
        }
        if (outcome.status === 'ok') {
          sock.off('data', onHandshakeData);
          sock.setTimeout(0);
          settled = true;
          this.onLiveConnected(target);
          resolve();
        }
      };

      sock.on('data', onHandshakeData);

      sock.on('connect', () => {
        sock.setNoDelay(true);
        sock.setKeepAlive(true, 10_000);
        sock.write(this.buildHandshakePayload(target));
      });

      sock.on('drain', () => {
        this.lastSocketHealthyAt = Date.now();
      });
    });
  }

  private onLiveConnected(target: 'primary' | 'backup'): void {
    this.activeTarget = target;
    this.state = 'live';
    this.startedAt = this.startedAt || Date.now();
    this.lastSocketHealthyAt = Date.now();
    this.reconnectAttempts = 0;
    this.ensureEncoderRunning();
    const ep = this.getEndpoint(target);
    const port = this.resolveTargetSourcePort(target);
    if (target === 'primary') {
      this.primaryUnresponsiveSince = null;
      this.primaryRecoveryHits = 0;
      this.lastError = null;
      this.pushEvent('success', `Ana sunucuda canlı yayın başladı (${ep.host}:${port}).`);
    } else {
      this.lastError = 'Ana sunucu yanıt vermediği için Yedek Sunucu (Failover) üzerinden yayın yapılıyor.';
      this.pushEvent('warn', `Yedek sunucuda canlı yayın başladı (${ep.host}:${port}).`);
    }
    this.updateRemoteMetadata(this.currentSong).catch(() => {});
    // Restore active music source if broadcaster connected or reconnected while music buffer is empty
    if (!this.decoderProc && this.musicQueue.length === 0 && this.lastPushedTrackParams) {
      const savedParams = { ...this.lastPushedTrackParams };
      setTimeout(() => {
        if (this.state === 'live' && !this.decoderProc && this.musicQueue.length === 0) {
          this.pushTrack(savedParams).catch(() => {});
        }
      }, 250);
    }
  }

  private startFailoverWatchdog(): void {
    if (this.failoverWatchTimer) clearInterval(this.failoverWatchTimer);
    this.failoverWatchTimer = setInterval(() => {
      if (this.manualStop || this.state === 'idle' || this.failoverSwitching) return;

      const timeoutMs = (this.config.backup.failoverTimeoutSec || 30) * 1000;

      if (this.activeTarget === 'primary') {
        // 1. Detect silent TCP freeze while state === 'live'
        if (
          this.state === 'live' &&
          this.socket &&
          !this.socket.destroyed &&
          this.socket.writableLength >= 131072 &&
          this.lastSocketHealthyAt > 0
        ) {
          const stalledFor = Date.now() - this.lastSocketHealthyAt;
          if (!this.primaryUnresponsiveSince && stalledFor >= 3000) {
            this.primaryUnresponsiveSince = this.lastSocketHealthyAt;
          }
          if (stalledFor >= timeoutMs) {
            this.closeSocket();
            if (this.isBackupReady()) {
              this.promoteToBackup(
                `Ana sunucu ${this.config.backup.failoverTimeoutSec || 30} sn boyunca yanıt vermedi (akış donması); yedek sunucuya geçildi.`
              );
            } else {
              this.handleUnexpectedDrop('Ana sunucu akışı dondu ve yanıt vermiyor.');
            }
            return;
          }
        }

        // 2. Detect reconnect timeout reaching failoverTimeoutSec (30s)
        if (
          (this.state === 'reconnecting' || this.state === 'error') &&
          this.primaryUnresponsiveSince &&
          this.isBackupReady() &&
          Date.now() - this.primaryUnresponsiveSince >= timeoutMs
        ) {
          this.promoteToBackup(
            `Ana sunucu ${this.config.backup.failoverTimeoutSec || 30} sn boyunca yanıt vermedi; yedek sunucuya otomatik geçildi.`
          );
          return;
        }
      } else if (
        this.activeTarget === 'backup' &&
        this.state === 'live' &&
        this.config.backup.autoReturnToPrimary &&
        Date.now() - this.lastPrimaryProbeAt >= 20_000
      ) {
        this.lastPrimaryProbeAt = Date.now();
        this.checkTcpReachable(this.config.host, this.resolveTargetSourcePort('primary')).then(
          (ok) => {
            if (ok) {
              this.primaryRecoveryHits += 1;
              if (this.primaryRecoveryHits >= 2 && !this.manualStop && this.activeTarget === 'backup') {
                this.switchTarget('primary').catch(() => {});
              }
            } else {
              this.primaryRecoveryHits = 0;
            }
          }
        );
      }
    }, 1000);
  }

  private stopFailoverWatchdog(): void {
    if (this.failoverWatchTimer) {
      clearInterval(this.failoverWatchTimer);
      this.failoverWatchTimer = null;
    }
  }

  private async promoteToBackup(reason: string): Promise<void> {
    if (this.failoverSwitching || !this.isBackupReady()) return;
    this.failoverSwitching = true;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.reconnectAttempts = 0;
    try {
      await this.connectRemoteSocket('backup');
      this.failoverCount += 1;
      this.lastFailoverAt = new Date().toISOString();
      this.lastError = reason;
      this.fetchLiveServerStats().catch(() => {});
    } catch (err) {
      const bErr = err instanceof Error ? err.message : 'Yedek sunucuya bağlanılamadı.';
      this.lastError = `Failover başarısız (${bErr}). Tekrar deneniyor...`;
      this.handleUnexpectedDrop(this.lastError);
    } finally {
      this.failoverSwitching = false;
    }
  }

  public async switchTarget(target: 'primary' | 'backup'): Promise<BroadcastStatusSnapshot> {
    if (target === 'backup') {
      if (!this.config.backup.host.trim() || !this.config.backup.sourcePassword) {
        throw new Error('Yedek sunucuya geçmek için Yedek Host ve Yedek DJ şifresini giriniz.');
      }
    } else if (!this.config.host.trim() || !this.config.sourcePassword) {
      throw new Error('Ana sunucu bilgileri eksik.');
    }

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    this.manualStop = false;
    this.reconnectAttempts = 0;
    this.ensureEncoderRunning();
    this.startFailoverWatchdog();
    await this.connectRemoteSocket(target);
    if (target === 'backup') {
      this.failoverCount += 1;
      this.lastFailoverAt = new Date().toISOString();
    } else {
      this.primaryUnresponsiveSince = null;
    }
    this.startStatsPolling();
    return this.getStatus();
  }

  private handleUnexpectedDrop(reason: string): void {
    this.closeSocket();
    if (this.manualStop) {
      this.state = 'idle';
      return;
    }
    this.lastError = reason;

    if (this.activeTarget === 'primary' && !this.primaryUnresponsiveSince) {
      this.primaryUnresponsiveSince = Date.now();
    }

    const timeoutMs = (this.config.backup.failoverTimeoutSec || 30) * 1000;
    if (
      this.activeTarget === 'primary' &&
      this.isBackupReady() &&
      this.primaryUnresponsiveSince &&
      Date.now() - this.primaryUnresponsiveSince >= timeoutMs
    ) {
      this.promoteToBackup(
        `Ana sunucu ${this.config.backup.failoverTimeoutSec || 30} sn boyunca yanıt vermedi; yedek sunucuya geçildi.`
      );
      return;
    }

    if (this.config.autoReconnect === false) {
      this.state = 'error';
      return;
    }

    this.state = 'reconnecting';
    this.reconnectAttempts += 1;
    const delayMs = Math.min(12_000, 1500 * Math.min(8, this.reconnectAttempts));
    this.reconnectTimer = setTimeout(() => {
      if (!this.manualStop && !this.failoverSwitching) {
        this.connectRemoteSocket(this.activeTarget).catch((err) => {
          this.handleUnexpectedDrop(
            err instanceof Error ? err.message : 'Yeniden bağlanma başarısız.'
          );
        });
      }
    }, delayMs);
  }

  private startDecoderFromUrl(
    audioUrl: string,
    resolvedTitle: string,
    isHlsHint = false,
    sourceLabel = 'Ses Akışı',
    onZeroBytesFallback?: () => Promise<void>
  ): void {
    this.ensureEncoderRunning();
    this.stopMusicDecoder();
    const mySession = this.decoderSession;
    this.musicSourceLabel = sourceLabel;

    const looksLikeHls =
      isHlsHint ||
      /\.m3u8(\?|$)/i.test(audioUrl) ||
      audioUrl.includes('/playlist/') ||
      audioUrl.includes('cf-hls-media');

    const ua =
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36';
    const isLocalLoopback =
      audioUrl.startsWith('http://127.0.0.1:') || audioUrl.startsWith('http://localhost:');

    const inputFlags = looksLikeHls
      ? [...(isLocalLoopback ? [] : ['-user_agent', ua]), '-rw_timeout', '12000000']
      : [
          ...(isLocalLoopback ? [] : ['-user_agent', ua]),
          '-reconnect',
          '1',
          '-reconnect_streamed',
          '1',
          '-reconnect_delay_max',
          '5',
          '-rw_timeout',
          '12000000',
        ];

    const dec = spawn(FFMPEG_BIN, [
      '-hide_banner',
      '-loglevel',
      'error',
      ...inputFlags,
      '-i',
      audioUrl,
      '-vn',
      '-af',
      'aresample=async=1:first_pts=0,highpass=f=28,alimiter=limit=0.92',
      '-f',
      's16le',
      '-ar',
      String(SAMPLE_RATE),
      '-ac',
      String(CHANNELS),
      'pipe:1',
    ]);

    this.decoderProc = dec;
    let decoderBytes = 0;
    const startedAt = Date.now();
    let lastByteAt = Date.now();
    let fallbackInvoked = false;
    const errChunks: string[] = [];
    this.pushEvent('info', `Akış vericisi çalıyor (${sourceLabel}): ${resolvedTitle}`);

    const triggerFallback = (reason: string) => {
      if (fallbackInvoked || this.decoderSession !== mySession) return;
      fallbackInvoked = true;
      if (this.decoderStallTimer) {
        clearInterval(this.decoderStallTimer);
        this.decoderStallTimer = null;
      }
      if (this.decoderProc === dec) {
        this.decoderProc = null;
        this.decoderPaused = false;
        try {
          dec.kill('SIGKILL');
        } catch {
          // ignore
        }
      }
      if (reason) {
        this.pushEvent('warn', reason);
      }
      if (onZeroBytesFallback) {
        void onZeroBytesFallback();
      }
    };

    this.decoderStallTimer = setInterval(() => {
      if (this.decoderSession !== mySession || this.decoderProc !== dec) {
        if (this.decoderStallTimer) {
          clearInterval(this.decoderStallTimer);
          this.decoderStallTimer = null;
        }
        return;
      }
      if (this.decoderPaused) {
        lastByteAt = Date.now();
        return;
      }
      const now = Date.now();
      if (decoderBytes === 0 && now - startedAt > 9500) {
        triggerFallback(`Ses kaynağı yanıt vermedi (${sourceLabel}): ${resolvedTitle}`);
      } else if (decoderBytes > 0 && now - lastByteAt > 16000) {
        triggerFallback(`Ses akışı duraksadı (${sourceLabel}), yedek kaynağa geçiliyor: ${resolvedTitle}`);
      }
    }, 2000);

    dec.on('error', (err) => {
      this.pushEvent('error', `Ses çözücü hatası: ${err.message}`);
      if (this.decoderProc === dec) {
        this.decoderProc = null;
        this.decoderPaused = false;
      }
      if (this.decoderSession === mySession && (decoderBytes === 0 || Date.now() - startedAt < 25000)) {
        triggerFallback('');
      }
    });

    dec.stdout.on('data', (pcm: Buffer) => {
      if (this.decoderSession !== mySession) return;
      decoderBytes += pcm.length;
      lastByteAt = Date.now();
      this.musicQueue.push(pcm);
      if (!this.decoderPaused && this.musicQueue.length >= MAX_MUSIC_BUFFER_BYTES) {
        this.decoderPaused = true;
        dec.stdout.pause();
      }
    });

    dec.stderr.on('data', (buf: Buffer) => {
      const msg = buf.toString().trim();
      if (msg) {
        console.warn('[broadcaster track decoder]', msg);
        if (errChunks.length < 4) errChunks.push(msg.slice(0, 140));
      }
    });

    dec.on('exit', (code) => {
      if (this.decoderStallTimer) {
        clearInterval(this.decoderStallTimer);
        this.decoderStallTimer = null;
      }
      if (this.decoderProc === dec) {
        this.decoderProc = null;
        this.decoderPaused = false;
      }
      if (this.decoderSession === mySession && !fallbackInvoked) {
        if (decoderBytes === 0 || (code !== 0 && code !== null)) {
          const errDetail = errChunks.join(' | ');
          triggerFallback(
            `Ses kaynağı kesildi (${sourceLabel}, kod ${code ?? '?'}): ${errDetail || resolvedTitle}`
          );
        }
      }
    });
  }

  public async pushTrack(params: {
    query?: string;
    artist?: string;
    song?: string;
    title?: string;
    directAudioUrl?: string;
    audioPreviewUrl?: string;
    liveStreamUrl?: string;
  }): Promise<{ ok: boolean; resolvedTitle?: string; error?: string }> {
    this.lastPushedTrackParams = { ...params };
    if (this.voiceQueue.length === 0 && this.voiceDelayTicks === 0) {
      this.bedHoldTicks = 0;
      this.bedTailWaitTicks = 0;
      this.manualDuckHoldTicks = 0;
    }
    const label =
      params.title?.trim() ||
      (params.artist && params.song ? `${params.artist} - ${params.song}` : params.query?.trim()) ||
      'Okeysin Radyo';

    this.currentSong = label;
    if (this.state === 'live') {
      this.updateRemoteMetadata(label).catch(() => {});
    }

    // 0. External Live Radio Stream URL (e.g. URL playlist / external Shoutcast/Icecast relay)
    let resolvedLiveUrl = params.liveStreamUrl?.trim() || '';
    if (!resolvedLiveUrl && params.directAudioUrl?.includes('/api/stream/proxy')) {
      try {
        const parsed = new URL(params.directAudioUrl, 'http://127.0.0.1');
        resolvedLiveUrl = parsed.searchParams.get('url') || '';
      } catch {
        resolvedLiveUrl = '';
      }
    }

    if (resolvedLiveUrl) {
      try {
        const safeLiveUrl = validateExternalStreamUrl(resolvedLiveUrl);
        if (safeLiveUrl) {
          const isHlsLive = /\.m3u8(\?|$)/i.test(safeLiveUrl);
          let liveRetries = 0;
          const reconnectLive = async () => {
            if (liveRetries >= 3) return;
            liveRetries += 1;
            await new Promise((r) => setTimeout(r, 1200 * liveRetries));
            if (this.currentSong !== label) return;
            this.startDecoderFromUrl(
              safeLiveUrl,
              label,
              isHlsLive,
              `Canlı Radyo URL (Yeniden Bağlantı ${liveRetries})`,
              reconnectLive
            );
          };
          this.startDecoderFromUrl(safeLiveUrl, label, isHlsLive, 'Canlı Radyo URL', reconnectLive);
          return { ok: true, resolvedTitle: label };
        }
      } catch (err) {
        this.pushEvent(
          'warn',
          err instanceof Error ? err.message : 'Canlı radyo URL adresi doğrulanamadı.'
        );
      }
    }

    const searchQuery = params.query?.trim() || label;
    let streamSourceUrl = '';
    let resolvedLabel = label;
    let isHlsHint = false;
    let sourceLabel = 'SoundCloud Akışı';
    let proxyQueryFallback = '';
    const triedTrackIds: string[] = [];

    // 1. Reuse exact cached trackId if the client already resolved a clean audio stream
    if (params.directAudioUrl && params.directAudioUrl.includes('trackId=')) {
      try {
        const parsed = new URL(params.directAudioUrl, 'http://127.0.0.1');
        const trackId = parsed.searchParams.get('trackId') || '';
        proxyQueryFallback = parsed.searchParams.get('q') || '';
        if (trackId) {
          triedTrackIds.push(trackId);
          const cached = await findDirectAudioByTrackId(trackId);
          if (cached) {
            streamSourceUrl = cached.url;
            resolvedLabel = `${cached.artist} - ${cached.title}`;
            isHlsHint = cached.isHls;
            sourceLabel =
              cached.source === 'deezer' ? 'Deezer Önizleme' : 'SoundCloud Akışı';
          }
        }
      } catch {
        // fall through to fresh search
      }
    }

    // 2. Otherwise search SoundCloud / Deezer cleanly with multi-variant query support
    if (!streamSourceUrl) {
      const effectiveSearch = proxyQueryFallback || searchQuery;
      const audio = await resolvePlayableAudioSource(
        effectiveSearch,
        params.artist,
        params.song,
        triedTrackIds
      );
      if (audio) {
        triedTrackIds.push(audio.trackId);
        streamSourceUrl = audio.url;
        resolvedLabel = `${audio.artist} - ${audio.title}`;
        isHlsHint = audio.isHls;
        sourceLabel = audio.source === 'deezer' ? 'Deezer Önizleme' : 'SoundCloud Akışı';
      } else if (params.audioPreviewUrl) {
        try {
          streamSourceUrl = validateExternalStreamUrl(params.audioPreviewUrl);
          sourceLabel = 'Ses Önizleme';
        } catch {
          streamSourceUrl = '';
        }
      } else if (params.directAudioUrl && params.directAudioUrl.startsWith('/api/audio/proxy')) {
        const port = Number(process.env.PORT || 3000);
        streamSourceUrl = `http://127.0.0.1:${port}${params.directAudioUrl}`;
        sourceLabel = 'Stüdyo Ses Vekili';
      }
    }

    if (!streamSourceUrl) {
      this.musicSourceLabel = '';
      this.pushEvent('warn', `Başlık aktarıldı (${label}) ancak harici ses akışı bulunamadı.`);
      return { ok: false, error: 'Şarkı başlığı gönderildi ancak doğrudan ses akışı çözülemedi.' };
    }

    let fallbackAttempts = 0;
    const previewFallback = async () => {
      if (fallbackAttempts >= 3 || this.currentSong !== label) return;
      fallbackAttempts += 1;

      const alt = await resolvePlayableAudioSource(
        proxyQueryFallback || searchQuery,
        params.artist,
        params.song,
        triedTrackIds
      );
      if (alt && alt.url) {
        triedTrackIds.push(alt.trackId);
        this.startDecoderFromUrl(
          alt.url,
          `${alt.artist} - ${alt.title}`,
          alt.isHls,
          alt.source === 'deezer' ? 'Deezer Önizleme (Yedek)' : 'SoundCloud Yedek',
          previewFallback
        );
        return;
      }

      if (params.audioPreviewUrl) {
        try {
          const safePreview = validateExternalStreamUrl(params.audioPreviewUrl);
          if (safePreview && safePreview !== streamSourceUrl) {
            this.startDecoderFromUrl(safePreview, resolvedLabel, false, 'Deezer Önizleme (Yedek)');
          }
        } catch {
          // ignore
        }
      }
    };

    this.startDecoderFromUrl(
      streamSourceUrl,
      resolvedLabel,
      isHlsHint,
      sourceLabel,
      previewFallback
    );
    return { ok: true, resolvedTitle: resolvedLabel };
  }

  public async pushAudioBuffer(params: {
    buffer: Buffer;
    formatHint?: string;
    kind: 'music' | 'voice';
    title?: string;
  }): Promise<{ ok: boolean; error?: string }> {
    const { buffer, formatHint = 'auto', kind, title } = params;
    if (!buffer || buffer.length === 0) {
      return { ok: false, error: 'Boş ses verisi gönderildi.' };
    }
    if (buffer.length > 25 * 1024 * 1024) {
      return { ok: false, error: 'Ses dosyası 25 MB sınırını aşıyor.' };
    }

    if (kind === 'music' && title?.trim()) {
      this.currentSong = title.trim();
      if (this.state === 'live') {
        this.updateRemoteMetadata(this.currentSong).catch(() => {});
      }
    }

    // Only pin container format for raw/wav/mp3/ogg when unambiguous; let ffmpeg auto-probe webm/mp4/aac blobs cleanly
    const cleanFmt = formatHint.toLowerCase().trim();
    const args: string[] = ['-hide_banner', '-loglevel', 'error'];
    if (cleanFmt === 'wav' || cleanFmt === 'mp3' || cleanFmt === 'ogg' || cleanFmt === 'flac') {
      args.push('-f', cleanFmt);
    }
    args.push(
      '-i',
      'pipe:0',
      '-vn',
      '-af',
      kind === 'voice'
        ? 'aresample=async=1:first_pts=0,highpass=f=85,acompressor=threshold=-18dB:ratio=2.5:attack=10:release=140:makeup=2dB,alimiter=limit=0.92'
        : 'aresample=async=1:first_pts=0,highpass=f=28,alimiter=limit=0.92',
      '-f',
      's16le',
      '-ar',
      String(SAMPLE_RATE),
      '-ac',
      String(CHANNELS),
      'pipe:1'
    );

    this.ensureEncoderRunning();

    return new Promise((resolve) => {
      const ff = spawn(FFMPEG_BIN, args);
      const chunks: Buffer[] = [];
      let total = 0;
      const limit = kind === 'voice' ? MAX_VOICE_BUFFER_BYTES : SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE * 600;

      ff.stdout.on('data', (c: Buffer) => {
        if (total < limit) {
          chunks.push(c);
          total += c.length;
        }
      });

      ff.stderr.on('data', () => {
        // drain stderr
      });

      ff.on('error', (err) => {
        resolve({ ok: false, error: `Ses dönüştürme hatası: ${err.message}` });
      });

      ff.on('exit', (code) => {
        if (code === 0 && chunks.length > 0) {
          const pcm = Buffer.concat(chunks);
          if (kind === 'music') {
            this.stopMusicDecoder();
            this.musicSourceLabel = 'Yerel MP3';
            this.musicQueue.push(pcm);
            this.pushEvent('success', `Yerel ses vericiye aktarıldı: ${title || this.currentSong}`);
          } else {
            this.enqueueVoiceWithBed(pcm, false);
            this.pushEvent('info', title ? `Canlı ses/mikrofon yayında: ${title}` : 'Canlı ses miksere eklendi.');
          }
          resolve({ ok: true });
        } else {
          resolve({ ok: false, error: 'Ses dosyası çözümlenemedi.' });
        }
      });

      ff.stdin.on('error', () => {});
      ff.stdin.write(buffer);
      ff.stdin.end();
    });
  }

  private buildEffectPcm(
    effect: 'jingle' | 'applause' | 'chime' | 'dedication' | 'drum' | 'laugh'
  ): Buffer {
    const makeHarmonicPcm = (
      notes: Array<{ freqs: number[]; dur: number; gap: number }>,
      amp = 0.24
    ): Buffer => {
      const segments: Buffer[] = [];
      for (const n of notes) {
        const frameCount = Math.floor(SAMPLE_RATE * n.dur);
        const gapFrames = Math.floor(SAMPLE_RATE * n.gap);
        const buf = Buffer.alloc(frameCount * 4);
        const denom = Math.max(1, n.freqs.length);
        for (let i = 0; i < frameCount; i++) {
          const attack = Math.min(1, i / (SAMPLE_RATE * 0.014));
          const release = Math.min(1, (frameCount - i) / (SAMPLE_RATE * 0.03));
          const decay = Math.exp((-2.8 * i) / Math.max(1, frameCount));
          const env = attack * release * decay;
          let sumL = 0;
          let sumR = 0;
          for (let fIdx = 0; fIdx < n.freqs.length; fIdx++) {
            const freq = n.freqs[fIdx];
            const fundamental = Math.sin((2 * Math.PI * freq * i) / SAMPLE_RATE);
            const warmth = Math.sin((2 * Math.PI * freq * 2 * i) / SAMPLE_RATE) * 0.22;
            const stereoPhase = fIdx % 2 === 0 ? 1 : 0.92;
            sumL += (fundamental + warmth) * stereoPhase;
            sumR += (fundamental + warmth) * (2 - stereoPhase);
          }
          const valL = softLimitInt16((sumL / denom) * 32767 * amp * env);
          const valR = softLimitInt16((sumR / denom) * 32767 * amp * env);
          buf.writeInt16LE(valL, i * 4);
          buf.writeInt16LE(valR, i * 4 + 2);
        }
        segments.push(buf);
        if (gapFrames > 0) {
          segments.push(Buffer.alloc(gapFrames * 4));
        }
      }
      return Buffer.concat(segments);
    };

    if (effect === 'laugh') {
      // Rhythmic warm studio laugh/chuckle crowd bursts ("ha-ha-ha-ha")
      const bursts = [
        { pitch: 295, dur: 0.14, gap: 0.055, amp: 0.34 },
        { pitch: 330, dur: 0.14, gap: 0.055, amp: 0.36 },
        { pitch: 278, dur: 0.15, gap: 0.06, amp: 0.32 },
        { pitch: 250, dur: 0.17, gap: 0.06, amp: 0.27 },
        { pitch: 230, dur: 0.18, gap: 0.0, amp: 0.21 },
      ];
      const segments: Buffer[] = [];
      for (const b of bursts) {
        const frames = Math.floor(SAMPLE_RATE * b.dur);
        const gapFrames = Math.floor(SAMPLE_RATE * b.gap);
        const buf = Buffer.alloc(frames * 4);
        let lp = 0;
        for (let i = 0; i < frames; i++) {
          const p = i / frames;
          const env = Math.sin(Math.PI * p) * Math.exp(-1.5 * p);
          const vibrato = Math.sin((2 * Math.PI * 16 * i) / SAMPLE_RATE) * 14;
          const f = b.pitch + vibrato;
          const f1 = Math.sin((2 * Math.PI * f * i) / SAMPLE_RATE) * 0.55;
          const f2 = Math.sin((2 * Math.PI * f * 2.1 * i) / SAMPLE_RATE) * 0.28;
          const breathNoise = Math.random() * 2 - 1;
          lp = lp * 0.72 + breathNoise * 0.28;
          const sample = (f1 + f2 + lp * 0.35) * b.amp * env * 32767;
          const lVal = softLimitInt16(sample * 0.98);
          const rVal = softLimitInt16(sample * 0.94);
          buf.writeInt16LE(lVal, i * 4);
          buf.writeInt16LE(rVal, i * 4 + 2);
        }
        segments.push(buf);
        if (gapFrames > 0) segments.push(Buffer.alloc(gapFrames * 4));
      }
      return Buffer.concat(segments);
    }

    if (effect === 'chime') {
      return makeHarmonicPcm([
        { freqs: [880, 1760], dur: 0.14, gap: 0.12 },
        { freqs: [880, 1760], dur: 0.14, gap: 0.12 },
        { freqs: [1318.5, 659.25], dur: 0.58, gap: 0 },
      ], 0.22);
    }

    if (effect === 'dedication') {
      return makeHarmonicPcm([
        { freqs: [349.23, 523.25], dur: 0.22, gap: 0.02 },
        { freqs: [440.0, 659.25], dur: 0.22, gap: 0.02 },
        { freqs: [523.25, 783.99], dur: 0.24, gap: 0.02 },
        { freqs: [659.25, 1046.5], dur: 0.55, gap: 0 },
      ], 0.23);
    }

    if (effect === 'drum') {
      // Broadcast transition punch (kick + snare snap + tom roll)
      const hits = [
        { startFreq: 165, endFreq: 52, dur: 0.14, gap: 0.02, click: 0.18 },
        { startFreq: 140, endFreq: 55, dur: 0.14, gap: 0.02, click: 0.22 },
        { startFreq: 190, endFreq: 48, dur: 0.24, gap: 0, click: 0.3 },
      ];
      const segments: Buffer[] = [];
      for (const h of hits) {
        const frames = Math.floor(SAMPLE_RATE * h.dur);
        const gapFrames = Math.floor(SAMPLE_RATE * h.gap);
        const buf = Buffer.alloc(frames * 4);
        let phase = 0;
        for (let i = 0; i < frames; i++) {
          const p = i / frames;
          const freq = h.endFreq + (h.startFreq - h.endFreq) * Math.exp(-8 * p);
          phase += (2 * Math.PI * freq) / SAMPLE_RATE;
          const body = Math.sin(phase) * Math.exp(-6 * p) * 0.45;
          const transient =
            i < SAMPLE_RATE * 0.025 ? (Math.random() * 2 - 1) * h.click * (1 - i / (SAMPLE_RATE * 0.025)) : 0;
          const val = softLimitInt16((body + transient) * 32767 * 0.65);
          buf.writeInt16LE(val, i * 4);
          buf.writeInt16LE(val, i * 4 + 2);
        }
        segments.push(buf);
        if (gapFrames > 0) segments.push(Buffer.alloc(gapFrames * 4));
      }
      return Buffer.concat(segments);
    }

    if (effect === 'applause') {
      // Layered individual hand-clap envelope bursts + warm bandpass crowd bed
      const totalFrames = Math.floor(SAMPLE_RATE * 1.6);
      const outL = new Float32Array(totalFrames);
      const outR = new Float32Array(totalFrames);

      const clapCount = 72;
      for (let c = 0; c < clapCount; c++) {
        const startFrame = Math.floor(Math.random() * (totalFrames - SAMPLE_RATE * 0.18));
        const clapLen = Math.floor(SAMPLE_RATE * (0.028 + Math.random() * 0.045));
        const pan = Math.random();
        const gainL = Math.cos(pan * Math.PI * 0.5);
        const gainR = Math.sin(pan * Math.PI * 0.5);
        const amp = 0.16 + Math.random() * 0.18;
        let lp = 0;
        let hpPrev = 0;
        let xPrev = 0;
        for (let j = 0; j < clapLen && startFrame + j < totalFrames; j++) {
          const white = Math.random() * 2 - 1;
          const hp = 0.72 * (hpPrev + white - xPrev);
          hpPrev = hp;
          xPrev = white;
          lp = lp * 0.45 + hp * 0.55;
          const env = Math.min(1, j / 45) * Math.exp((-8.5 * j) / clapLen);
          const sample = lp * amp * env;
          outL[startFrame + j] += sample * gainL;
          outR[startFrame + j] += sample * gainR;
        }
      }

      const pcm = Buffer.alloc(totalFrames * 4);
      for (let i = 0; i < totalFrames; i++) {
        const masterEnv =
          Math.min(1, i / (SAMPLE_RATE * 0.15)) *
          Math.min(1, (totalFrames - i) / (SAMPLE_RATE * 0.28));
        pcm.writeInt16LE(softLimitInt16(outL[i] * 32767 * masterEnv), i * 4);
        pcm.writeInt16LE(softLimitInt16(outR[i] * 32767 * masterEnv), i * 4 + 2);
      }
      return pcm;
    }

    return makeHarmonicPcm([
      { freqs: [523.25, 261.63], dur: 0.14, gap: 0.02 },
      { freqs: [659.25, 329.63], dur: 0.14, gap: 0.02 },
      { freqs: [783.99, 392.0], dur: 0.16, gap: 0.02 },
      { freqs: [1046.5, 523.25], dur: 0.42, gap: 0 },
    ], 0.24);
  }

  public pushSoundEffect(
    effect: 'jingle' | 'applause' | 'chime' | 'dedication' | 'drum' | 'laugh'
  ): boolean {
    if (this.state !== 'live' && this.monitorClients.size === 0 && !this.recordingProc) {
      return false;
    }
    this.ensureEncoderRunning();

    const labelMap: Record<typeof effect, string> = {
      jingle: 'Giriş Jingle',
      chime: 'Saat Başı Çanı',
      dedication: 'Armağan Sinyali',
      applause: 'Alkış Efekti',
      drum: 'Geçiş Vuruşu',
      laugh: 'Stüdyo Gülme Efekti',
    };

    const pcm = this.buildEffectPcm(effect);
    this.voiceQueue.push(pcm);
    this.pushEvent('info', `Vericiye efekt gönderildi: ${labelMap[effect]}`);
    return true;
  }

  public holdMusicForAnnouncement(): void {
    this.ensureBedsLoaded();
    if (this.bedEnabled && Boolean(this.bedPcmBuffer && this.bedPcmBuffer.length >= 4)) {
      this.stopMusicDecoder();
      this.manualDuckHoldTicks = 0;
      this.bedSessionActive = true;
      // Hold bed music smoothly for up to 25 seconds while TTS/podcast dialogue prepares/speaks
      this.bedHoldTicks = Math.round(25.0 * (1000 / TICK_MS));
      this.bedPostFadeTicks = Math.round(1.6 * (1000 / TICK_MS));
      this.bedTailWaitTicks = Math.round(8.0 * (1000 / TICK_MS));
    } else {
      // Without bed music, smoothly duck any running music instead of killing the decoder into silence
      this.manualDuckHoldTicks = Math.round(20.0 * (1000 / TICK_MS));
    }
  }

  private enqueueVoiceWithBed(pcm: Buffer, withJingle = false, introDelayOverrideSec?: number): void {
    this.manualDuckHoldTicks = 0;
    this.ensureBedsLoaded();
    const bedActive =
      this.bedEnabled && Boolean(this.bedPcmBuffer && this.bedPcmBuffer.length >= 4);
    if (bedActive) {
      const wasPreHeld = this.bedHoldTicks > 0 && this.bedSessionActive;
      this.bedHoldTicks = 0;
      if ((!this.bedSessionActive && this.voiceQueue.length === 0) || wasPreHeld) {
        const delaySec =
          typeof introDelayOverrideSec === 'number' && Number.isFinite(introDelayOverrideSec)
            ? Math.max(0, Math.min(8, introDelayOverrideSec))
            : this.bedIntroDelaySec;
        this.bedSessionActive = true;
        // If bed was already pre-rolled, keep only a minimal 0.35s breath before speech enters
        this.voiceDelayTicks = wasPreHeld
          ? Math.min(Math.round(0.35 * (1000 / TICK_MS)), Math.round(delaySec * (1000 / TICK_MS)))
          : Math.round(delaySec * (1000 / TICK_MS));
        this.bedPostFadeTicks = Math.round(1.6 * (1000 / TICK_MS));
        this.bedTailWaitTicks = Math.round(8.0 * (1000 / TICK_MS));
      }
      // Pause/stop any lingering music immediately when bed announcement starts
      this.stopMusicDecoder();
    } else {
      this.bedHoldTicks = 0;
      this.bedPostFadeTicks = 0;
      this.bedTailWaitTicks = 0;
      this.voiceDelayTicks = 0;
    }
    if (withJingle) {
      this.voiceQueue.push(this.buildEffectPcm('jingle'));
    }
    this.voiceQueue.push(pcm);
  }

  public async setBedSettings(params: {
    enabled?: boolean;
    volume?: number;
    mode?: 'long_loop' | 'duck_smooth';
    introDelaySec?: number;
    rotateOnEach?: boolean;
    activeId?: string;
    url?: string;
    label?: string;
  }): Promise<BroadcastBedStatus> {
    this.ensureBedsLoaded();
    if (typeof params.enabled === 'boolean') {
      this.bedEnabled = params.enabled;
    }
    if (typeof params.volume === 'number' && Number.isFinite(params.volume)) {
      this.bedVolume = Math.max(0.05, Math.min(1, params.volume / 100));
    }
    if (params.mode === 'duck_smooth' || params.mode === 'long_loop') {
      this.bedMode = params.mode;
    }
    if (typeof params.introDelaySec === 'number' && Number.isFinite(params.introDelaySec)) {
      this.bedIntroDelaySec = Math.max(0, Math.min(8, Math.round(params.introDelaySec * 10) / 10));
    }
    if (typeof params.rotateOnEach === 'boolean') {
      this.bedRotateOnEach = params.rotateOnEach;
    }
    if (typeof params.activeId === 'string' && params.activeId.trim()) {
      await this.selectBedById(params.activeId.trim());
    }
    if (typeof params.label === 'string' && params.label.trim() && !params.url) {
      this.bedLabel = params.label.trim().slice(0, 80);
    }

    if (typeof params.url === 'string') {
      const trimmedUrl = params.url.trim();
      if (trimmedUrl) {
        const validUrl = validateExternalStreamUrl(trimmedUrl);
        if (validUrl && validUrl !== this.bedSourceUrl) {
          const existing = this.bedItems.find((i) => i.sourceUrl === validUrl);
          if (existing) {
            await this.selectBedById(existing.id);
          } else {
            await this.decodeUrlIntoBed(validUrl, params.label || 'URL Fon Müziği');
          }
        }
      }
    }

    this.persistBeds();
    return this.getBedStatus();
  }

  private saveBedItem(pcm: Buffer, sourceType: 'upload' | 'url', label: string, sourceUrl: string): void {
    const id = `bed-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const pcmFileName = `${id}.pcm`;
    const pcmPath = path.join(this.getBedsDir(), pcmFileName);
    fs.writeFileSync(pcmPath, pcm);
    const bytesPerSec = SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE;
    const durationSec = Math.round((pcm.length / bytesPerSec) * 10) / 10;
    const entry = {
      id,
      label: label.slice(0, 80),
      sourceType,
      sourceUrl,
      durationSec,
      createdAt: new Date().toISOString(),
      pcmFileName,
    };
    this.bedItems = [entry, ...this.bedItems.filter((i) => i.id !== id)].slice(0, 25);
    this.bedActiveId = id;
    this.bedPcmBuffer = pcm;
    this.bedReadOffset = 0;
    this.bedSourceUrl = sourceUrl;
    this.bedLabel = entry.label;
    this.bedEnabled = true;
    this.persistBeds();
  }

  public async selectBedById(id: string): Promise<BroadcastBedStatus> {
    this.ensureBedsLoaded();
    const target = this.bedItems.find((i) => i.id === id);
    if (!target) {
      return this.getBedStatus();
    }
    const pcmPath = path.join(this.getBedsDir(), target.pcmFileName);
    if (fs.existsSync(pcmPath)) {
      this.bedPcmBuffer = fs.readFileSync(pcmPath);
    } else if (target.sourceUrl) {
      await this.decodeUrlIntoBed(target.sourceUrl, target.label, target.id);
      return this.getBedStatus();
    }
    this.bedActiveId = target.id;
    this.bedLabel = target.label;
    this.bedSourceUrl = target.sourceUrl || '';
    this.bedReadOffset = 0;
    this.persistBeds();
    this.pushEvent('info', `Aktif fon müziği seçildi: ${target.label}`);
    return this.getBedStatus();
  }

  public deleteBedById(id: string): BroadcastBedStatus {
    this.ensureBedsLoaded();
    const target = this.bedItems.find((i) => i.id === id);
    if (target) {
      try {
        const fp = path.join(this.getBedsDir(), target.pcmFileName);
        if (fs.existsSync(fp)) fs.unlinkSync(fp);
      } catch {
        // ignore
      }
      this.bedItems = this.bedItems.filter((i) => i.id !== id);
      if (this.bedActiveId === id) {
        const next = this.bedItems[0] || null;
        if (next) {
          this.bedActiveId = next.id;
          this.bedLabel = next.label;
          this.bedSourceUrl = next.sourceUrl || '';
          const nextFp = path.join(this.getBedsDir(), next.pcmFileName);
          this.bedPcmBuffer = fs.existsSync(nextFp) ? fs.readFileSync(nextFp) : null;
          this.bedReadOffset = 0;
        } else {
          this.bedActiveId = null;
          this.bedPcmBuffer = null;
          this.bedReadOffset = 0;
          this.bedSourceUrl = '';
          this.bedLabel = 'Fon Müziği Seçilmedi';
          this.bedEnabled = false;
        }
      }
      this.persistBeds();
    }
    return this.getBedStatus();
  }

  private async decodeUrlIntoBed(url: string, label: string, existingId?: string): Promise<void> {
    const maxBytes = SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE * 90; // up to 90s bed loop
    const pcm = await new Promise<Buffer>((resolve, reject) => {
      const ff = spawn(FFMPEG_BIN, [
        '-hide_banner',
        '-loglevel',
        'error',
        '-rw_timeout',
        '10000000',
        '-i',
        url,
        '-t',
        '90',
        '-vn',
        '-af',
        'aresample=async=1:first_pts=0,alimiter=limit=0.90',
        '-f',
        's16le',
        '-ar',
        String(SAMPLE_RATE),
        '-ac',
        String(CHANNELS),
        'pipe:1',
      ]);
      const chunks: Buffer[] = [];
      let total = 0;
      ff.stdout.on('data', (c: Buffer) => {
        if (total < maxBytes) {
          chunks.push(c);
          total += c.length;
        }
      });
      ff.on('error', (err) => reject(err));
      ff.on('exit', (code) => {
        if (code === 0 && chunks.length > 0) {
          resolve(Buffer.concat(chunks));
        } else {
          reject(new Error('Fon müziği URL kaynağından çözümlenemedi.'));
        }
      });
    });

    if (existingId) {
      const item = this.bedItems.find((i) => i.id === existingId);
      if (item) {
        fs.writeFileSync(path.join(this.getBedsDir(), item.pcmFileName), pcm);
        this.bedActiveId = item.id;
        this.bedPcmBuffer = pcm;
        this.bedReadOffset = 0;
        this.bedSourceUrl = url;
        this.bedLabel = item.label;
        this.persistBeds();
        return;
      }
    }

    this.saveBedItem(pcm, 'url', label || 'URL Fon Müziği', url);
    this.pushEvent('success', `Anons fon müziği eklendi: ${this.bedLabel}`);
  }

  public async setBedAudioBuffer(
    buffer: Buffer,
    formatHint = 'auto',
    label = 'Yüklenen Fon Müziği'
  ): Promise<BroadcastBedStatus> {
    this.ensureBedsLoaded();
    if (!buffer || buffer.length === 0) {
      throw new Error('Fon müziği dosyası boş.');
    }
    if (buffer.length > 20 * 1024 * 1024) {
      throw new Error('Fon müziği dosyası 20 MB sınırını aşıyor.');
    }

    const cleanFmt = formatHint.toLowerCase().trim();
    const args: string[] = ['-hide_banner', '-loglevel', 'error'];
    if (cleanFmt === 'wav' || cleanFmt === 'mp3' || cleanFmt === 'ogg' || cleanFmt === 'flac') {
      args.push('-f', cleanFmt);
    }
    args.push(
      '-i',
      'pipe:0',
      '-t',
      '120',
      '-vn',
      '-af',
      'aresample=async=1:first_pts=0,alimiter=limit=0.90',
      '-f',
      's16le',
      '-ar',
      String(SAMPLE_RATE),
      '-ac',
      String(CHANNELS),
      'pipe:1'
    );

    const maxBytes = SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE * 120;
    const pcm = await new Promise<Buffer>((resolve, reject) => {
      const ff = spawn(FFMPEG_BIN, args);
      const chunks: Buffer[] = [];
      let total = 0;
      ff.stdout.on('data', (c: Buffer) => {
        if (total < maxBytes) {
          chunks.push(c);
          total += c.length;
        }
      });
      ff.on('error', (err) => reject(err));
      ff.on('exit', (code) => {
        if (code === 0 && chunks.length > 0) {
          resolve(Buffer.concat(chunks));
        } else {
          reject(new Error('Fon müziği dosyası çözümlenemedi.'));
        }
      });
      ff.stdin.on('error', () => {});
      ff.stdin.write(buffer);
      ff.stdin.end();
    });

    this.saveBedItem(pcm, 'upload', label, '');
    this.pushEvent('success', `Fon müziği dosyadan eklendi ve aktif edildi: ${this.bedLabel}`);
    return this.getBedStatus();
  }

  public clearBedAudio(): BroadcastBedStatus {
    this.ensureBedsLoaded();
    this.bedEnabled = false;
    this.bedActiveId = null;
    this.bedPcmBuffer = null;
    this.bedReadOffset = 0;
    this.bedSourceUrl = '';
    this.bedLabel = 'Fon Müziği Seçilmedi';
    this.persistBeds();
    return this.getBedStatus();
  }

  public startRecording(mode: BroadcastRecordingMode = 'full'): BroadcastRecordingStatus {
    if (this.recordingProc && !this.recordingProc.killed) {
      return this.getRecordingStatus();
    }

    const validMode: BroadcastRecordingMode =
      mode === 'music_only' || mode === 'voice_only' ? mode : 'full';
    const recDir = this.getRecordingsDir();
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const modeTag =
      validMode === 'music_only' ? 'anonssuz' : validMode === 'voice_only' ? 'sade-anons' : 'yayin';
    const fileName = `imajfm-${modeTag}-${stamp}.mp3`;
    const filePath = path.join(recDir, fileName);

    this.recordingMode = validMode;
    this.recordingStartedAt = Date.now();
    this.recordingBytes = 0;
    this.recordingFilePath = filePath;
    this.recordingFileName = fileName;

    this.ensureEncoderRunning();

    const ff = spawn(FFMPEG_BIN, [
      '-hide_banner',
      '-loglevel',
      'error',
      '-f',
      's16le',
      '-ar',
      String(SAMPLE_RATE),
      '-ac',
      String(CHANNELS),
      '-i',
      'pipe:0',
      '-c:a',
      'libmp3lame',
      '-b:a',
      '128k',
      '-f',
      'mp3',
      '-y',
      filePath,
    ]);

    this.recordingProc = ff;
    const statTimer = setInterval(() => {
      if (this.recordingProc !== ff) {
        clearInterval(statTimer);
        return;
      }
      try {
        if (fs.existsSync(filePath)) {
          this.recordingBytes = fs.statSync(filePath).size;
        }
      } catch {
        // ignore
      }
    }, 1000);

    ff.on('error', (err) => {
      clearInterval(statTimer);
      this.pushEvent('error', `Yayın kaydı başlatılamadı: ${err.message}`);
      if (this.recordingProc === ff) this.recordingProc = null;
    });

    ff.on('exit', () => {
      clearInterval(statTimer);
      try {
        if (fs.existsSync(filePath)) {
          this.recordingBytes = fs.statSync(filePath).size;
        }
      } catch {
        // ignore
      }
      if (this.recordingProc === ff) this.recordingProc = null;
    });

    const modeDesc =
      validMode === 'music_only'
        ? 'Anonssuz (Sadece Müzik)'
        : validMode === 'voice_only'
        ? 'Sade Anons (Sadece Ses)'
        : 'Tam Yayın (Müzikli + Anonslu)';
    this.pushEvent('success', `Yayın kaydı başladı (${modeDesc}): ${fileName}`);
    return this.getRecordingStatus();
  }

  public async stopRecording(): Promise<BroadcastRecordingStatus> {
    const proc = this.recordingProc;
    if (!proc) {
      return this.getRecordingStatus();
    }
    this.recordingProc = null;
    await new Promise<void>((resolve) => {
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve();
      };
      const timer = setTimeout(() => {
        try {
          proc.kill('SIGTERM');
        } catch {
          // ignore
        }
        done();
      }, 2500);

      proc.once('exit', () => {
        clearTimeout(timer);
        done();
      });
      try {
        proc.stdin.end();
      } catch {
        clearTimeout(timer);
        done();
      }
    });

    if (this.recordingFilePath && fs.existsSync(this.recordingFilePath)) {
      this.recordingBytes = fs.statSync(this.recordingFilePath).size;
    }
    if (this.state === 'idle' && this.monitorClients.size === 0) {
      this.teardownAudioPipeline();
    }
    this.pushEvent('info', `Yayın kaydı tamamlandı (${this.recordingFileName || 'kayit.mp3'}).`);
    return this.getRecordingStatus();
  }

  public getRecordingFile(): { filePath: string; fileName: string } | null {
    if (!this.recordingFilePath || !this.recordingFileName || !fs.existsSync(this.recordingFilePath)) {
      return null;
    }
    return { filePath: this.recordingFilePath, fileName: this.recordingFileName };
  }

  public async pushAnnouncementAudio(
    audioBase64: string,
    mimeType = 'audio/wav',
    withJingle = false,
    introDelayOverrideSec?: number
  ): Promise<boolean> {
    if (!audioBase64 || (this.state !== 'live' && this.monitorClients.size === 0)) {
      return false;
    }

    const rawBytes = Buffer.from(audioBase64, 'base64');
    if (rawBytes.length === 0 || rawBytes.length > 14 * 1024 * 1024) {
      return false;
    }

    const formatHint = mimeType.includes('mp3') || mimeType.includes('mpeg') ? 'mp3' : 'wav';
    this.ensureEncoderRunning();

    return new Promise((resolve) => {
      const ff = spawn(FFMPEG_BIN, [
        '-hide_banner',
        '-loglevel',
        'error',
        '-f',
        formatHint,
        '-i',
        'pipe:0',
        '-af',
        'aresample=async=1:first_pts=0,highpass=f=85,acompressor=threshold=-18dB:ratio=2.4:attack=10:release=140:makeup=1.5dB,alimiter=limit=0.92',
        '-f',
        's16le',
        '-ar',
        String(SAMPLE_RATE),
        '-ac',
        String(CHANNELS),
        'pipe:1',
      ]);

      const chunks: Buffer[] = [];
      let total = 0;

      ff.stdout.on('data', (c: Buffer) => {
        if (total < MAX_VOICE_BUFFER_BYTES) {
          chunks.push(c);
          total += c.length;
        }
      });

      ff.stderr.on('data', () => {
        // drain stderr
      });

      ff.on('exit', (code) => {
        if (code === 0 && chunks.length > 0) {
          this.enqueueVoiceWithBed(Buffer.concat(chunks), withJingle, introDelayOverrideSec);
          this.pushEvent('info', 'Sesli DJ anonsu / podcast miksere eklendi (fon müzikli geçiş).');
          resolve(true);
        } else {
          resolve(false);
        }
      });

      ff.on('error', () => resolve(false));
      ff.stdin.on('error', () => {});
      ff.stdin.write(rawBytes);
      ff.stdin.end();
    });
  }

  public isLiveMixActive(): boolean {
    return this.liveMixActive && Date.now() - this.lastLiveMixAt <= 2500;
  }

  public setLiveMixActive(active: boolean, sourceLabel?: string): void {
    if (active) {
      const wasActive = this.liveMixActive;
      this.liveMixActive = true;
      this.lastLiveMixAt = Date.now();
      this.ensureEncoderRunning();
      if (!wasActive) {
        this.liveMixQueue.clear();
        this.musicSourceLabel = sourceLabel || 'Canlı Ortak Yayın (Müzik + Mikrofon + Gemini Live)';
        this.pushEvent('success', 'Canlı Ortak Yayın miksi SHOUTcast çıkışına bağlandı.');
      }
    } else if (this.liveMixActive) {
      this.liveMixActive = false;
      this.liveMixQueue.clear();
      this.pushEvent('info', 'Canlı Ortak Yayın miksi vericiden ayrıldı.');
    }
  }

  public pushLiveMixPcm(pcm44kStereoS16le: Buffer): boolean {
    if (!pcm44kStereoS16le || pcm44kStereoS16le.length === 0) return false;
    const evenLen = pcm44kStereoS16le.length - (pcm44kStereoS16le.length % 4);
    if (evenLen <= 0) return false;
    const slice =
      evenLen === pcm44kStereoS16le.length
        ? pcm44kStereoS16le
        : pcm44kStereoS16le.subarray(0, evenLen);

    if (!this.liveMixActive) {
      this.setLiveMixActive(true);
    }
    this.lastLiveMixAt = Date.now();

    // Keep latency tight (~1.2s max buffered PCM)
    const maxLiveBytes = SAMPLE_RATE * CHANNELS * BYTES_PER_SAMPLE * 1.2;
    if (this.liveMixQueue.length > maxLiveBytes) {
      const drop = this.liveMixQueue.length - Math.floor(maxLiveBytes * 0.5);
      const alignedDrop = drop - (drop % 4);
      if (alignedDrop > 0) {
        this.liveMixQueue.shiftExact(alignedDrop);
      }
    }
    this.liveMixQueue.push(slice);
    return true;
  }

  private checkTcpReachable(host: string, port: number): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      const s = net.createConnection({ host, port });
      s.setTimeout(4000);
      s.on('connect', () => {
        s.destroy();
        resolve(true);
      });
      s.on('timeout', () => {
        s.destroy();
        resolve(false);
      });
      s.on('error', () => {
        s.destroy();
        resolve(false);
      });
    });
  }

  private probeSourceHandshake(
    target: 'primary' | 'backup',
    portOverride?: number
  ): Promise<{
    accepted: boolean;
    message: string;
  }> {
    const ep = this.getEndpoint(target);
    const host = ep.host;
    const port = portOverride ?? this.resolveTargetSourcePort(target);
    const useIcecast = this.isIcecastMode(target);

    return new Promise((resolve) => {
      let done = false;
      let buf = '';
      const sock = net.createConnection({ host, port });
      sock.setTimeout(3500);

      const finish = (accepted: boolean, message: string) => {
        if (done) return;
        done = true;
        try {
          sock.destroy();
        } catch {
          // ignore
        }
        resolve({ accepted, message });
      };

      sock.on('timeout', () => finish(false, 'Kimlik doğrulama el sıkışması zaman aşımına uğradı.'));
      sock.on('error', (err) => finish(false, `El sıkışma hatası: ${err.message}`));
      sock.on('close', () => {
        if (!done) {
          finish(false, 'Sunucu şifre doğrulaması sırasında bağlantıyı kapattı (şifre veya port uyumsuz).');
        }
      });
      sock.on('data', (chunk) => {
        buf += chunk.toString('utf8');
        const outcome = this.parseHandshakeChunk(buf, useIcecast);
        if (outcome.status === 'ok') {
          finish(true, 'DJ/Source şifresi ve protokol sunucu tarafından kabul edildi.');
        } else if (outcome.status === 'rejected') {
          finish(false, outcome.reason);
        }
      });
      sock.on('connect', () => {
        sock.write(this.buildHandshakePayload(target));
      });
    });
  }

  public async updateRemoteMetadata(
    songTitle: string,
    target: 'primary' | 'backup' = this.activeTarget
  ): Promise<boolean> {
    const cleaned = songTitle.trim();
    if (!cleaned) return false;
    this.currentSong = cleaned;

    const ep = this.getEndpoint(target);
    if (!ep.host) return false;
    const host = ep.host;
    const port = ep.port;
    const encodedSong = encodeURIComponent(cleaned);

    try {
      if (this.isIcecastMode(target)) {
        const user = ep.adminPassword ? 'admin' : ep.sourceUser || 'source';
        const pass = ep.adminPassword || ep.sourcePassword || '';
        const url = `http://${host}:${port}/admin/metadata?mount=${encodeURIComponent(
          ep.mountpoint
        )}&mode=updinfo&song=${encodedSong}`;
        const resp = await fetch(url, {
          headers: {
            Authorization: `Basic ${Buffer.from(`${user}:${pass}`).toString('base64')}`,
            'User-Agent': 'OkeysinRadioStudio/2.0',
          },
          signal: AbortSignal.timeout(4000),
        });
        if (resp.ok) {
          this.pushEvent('info', `Icecast başlığı güncellendi: ${cleaned}`);
        }
        return resp.ok;
      } else {
        const pass = ep.adminPassword || ep.sourcePassword || '';
        const sid = encodeURIComponent(ep.streamId || '1');
        const url = `http://${host}:${port}/admin.cgi?pass=${encodeURIComponent(
          pass
        )}&mode=updinfo&sid=${sid}&song=${encodedSong}`;
        const resp = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0',
            ...(pass
              ? { Authorization: `Basic ${Buffer.from(`admin:${pass}`).toString('base64')}` }
              : {}),
          },
          signal: AbortSignal.timeout(4000),
        });
        if (resp.ok) {
          this.pushEvent('info', `Shoutcast başlığı güncellendi: ${cleaned}`);
        }
        return resp.ok;
      }
    } catch {
      return false;
    }
  }

  public async testAndFetchStats(
    rawOverride?: Partial<BroadcastConfigInput>,
    target: 'primary' | 'backup' = 'primary'
  ): Promise<{
    tcpReachable: boolean;
    authAccepted?: boolean;
    sourcePort: number;
    suggestedSourcePort?: number;
    stats: ServerListenerStats | null;
    message: string;
  }> {
    if (rawOverride) {
      this.updateConfigOnly(rawOverride);
    }
    const ep = this.getEndpoint(target);
    if (!ep.host) {
      throw new Error(
        target === 'backup'
          ? 'Test için yedek sunucu IP veya alan adı giriniz.'
          : 'Test için sunucu IP veya alan adı giriniz.'
      );
    }

    const host = ep.host;
    const sourcePort = this.resolveTargetSourcePort(target);
    const tcpReachable = await this.checkTcpReachable(host, sourcePort);
    const stats = await this.fetchLiveServerStats(target);
    const label = target === 'backup' ? 'Yedek sunucu' : 'Sunucu';

    if (!tcpReachable) {
      let suggestedSourcePort: number | undefined;
      if (!this.isIcecastMode(target)) {
        const altPort = sourcePort === ep.port ? Math.min(65535, ep.port + 1) : ep.port;
        const altOk = await this.checkTcpReachable(host, altPort);
        if (altOk) {
          suggestedSourcePort = altPort;
        }
      }
      const message = suggestedSourcePort
        ? `${label} (${host}:${sourcePort}) yanıt vermedi, ancak ${suggestedSourcePort} portu açık görünüyor. Shoutcast v1/DJ portu olarak ${suggestedSourcePort} kullanmayı deneyin.`
        : `${label} (${host}:${sourcePort}) yanıt vermedi. IP, Port ve sunucu güvenlik duvarını kontrol edin.`;
      this.pushEvent('error', message);
      return { tcpReachable: false, sourcePort, suggestedSourcePort, stats, message };
    }

    let authAccepted: boolean | undefined;
    let authDetail = '';
    let suggestedSourcePort: number | undefined;
    if (ep.sourcePassword && this.state === 'idle') {
      const probe = await this.probeSourceHandshake(target);
      authAccepted = probe.accepted;
      authDetail = ` ${probe.message}`;

      if (!probe.accepted && !this.isIcecastMode(target) && sourcePort === ep.port) {
        const altPort = Math.min(65535, ep.port + 1);
        if (altPort !== sourcePort && (await this.checkTcpReachable(host, altPort))) {
          const altProbe = await this.probeSourceHandshake(target, altPort);
          if (altProbe.accepted) {
            suggestedSourcePort = altPort;
            authDetail = ` ${ep.port} portu dinleyici/HTTP portu gibi görünüyor; yayıncı (DJ) bağlantısı ${altPort} portundan kabul edildi!`;
          }
        }
      }
    }

    const statsPart = stats?.online ? ` · ${stats.listeners} aktif dinleyici` : '';
    const message = `${label} (${host}:${sourcePort}) erişilebilir${statsPart}.${authDetail}`.trim();
    this.pushEvent(authAccepted === false && !suggestedSourcePort ? 'warn' : 'success', message);
    return { tcpReachable: true, authAccepted, sourcePort, suggestedSourcePort, stats, message };
  }

  public async fetchLiveServerStats(
    target: 'primary' | 'backup' = this.activeTarget
  ): Promise<ServerListenerStats | null> {
    const ep = this.getEndpoint(target);
    if (!ep.host && (target === 'backup' || !this.config.sonicApiUrl)) return null;
    const checkedAt = new Date().toISOString();

    // 1. Try RadioSonic / SonicPanel API if configured (primary)
    if (target === 'primary' && this.config.sonicApiUrl) {
      try {
        const apiUrl = new URL(this.config.sonicApiUrl);
        if (this.config.sonicApiKey && !apiUrl.searchParams.has('key')) {
          apiUrl.searchParams.set('key', this.config.sonicApiKey);
        }
        if (!apiUrl.searchParams.has('action') && !apiUrl.searchParams.has('api')) {
          apiUrl.searchParams.set('action', 'status');
        }
        const resp = await fetch(apiUrl.toString(), { signal: AbortSignal.timeout(4500) });
        if (resp.ok) {
          const text = await resp.text();
          try {
            const json = JSON.parse(text) as Record<string, unknown>;
            const parsed: ServerListenerStats = {
              online:
                json.status === 'online' ||
                json.online === true ||
                json.streamstatus === 1 ||
                Number(json.listeners ?? json.uniquelisteners ?? 0) >= 0,
              listeners: Number(json.listeners ?? json.currentlisteners ?? json.oy ?? 0) || 0,
              peakListeners: Number(json.peaklisteners ?? json.peak ?? 0) || 0,
              maxListeners: Number(json.maxlisteners ?? json.max ?? 0) || 0,
              bitrate: Number(json.bitrate ?? this.config.bitrate ?? 128) || 128,
              serverTitle: String(json.title ?? json.radioname ?? this.config.stationName),
              currentSong: String(json.song ?? json.songtitle ?? json.track ?? this.currentSong),
              autodjActive:
                typeof json.autodj === 'boolean'
                  ? json.autodj
                  : json.autodj === 'on' || json.autodj === '1'
                  ? true
                  : json.autodj === 'off' || json.autodj === '0'
                  ? false
                  : null,
              rawSource: 'RadioSonic API',
              checkedAt,
            };
            this.latestStats = parsed;
            return parsed;
          } catch {
            // fall through to standard Shoutcast/Icecast stats
          }
        }
      } catch {
        // fall through
      }
    }

    if (!ep.host) return null;
    const host = ep.host;
    const port = ep.port;

    // 2. Icecast JSON stats
    if (this.isIcecastMode(target)) {
      try {
        const resp = await fetch(`http://${host}:${port}/status-json.xsl`, {
          signal: AbortSignal.timeout(4000),
        });
        if (resp.ok) {
          const data = (await resp.json()) as {
            icestats?: {
              source?: Record<string, unknown> | Array<Record<string, unknown>>;
            };
          };
          const sources = data.icestats?.source;
          const src = Array.isArray(sources)
            ? sources.find((s) => String(s.listenurl || '').endsWith(ep.mountpoint)) ||
              sources[0]
            : sources;
          if (src) {
            const parsed: ServerListenerStats = {
              online: true,
              listeners: Number(src.listeners ?? 0) || 0,
              peakListeners: Number(src.listener_peak ?? 0) || 0,
              maxListeners: Number(src.max_listeners ?? 0) || 0,
              bitrate: Number(src.bitrate ?? this.config.bitrate ?? 128) || 128,
              serverTitle: String(src.server_name ?? this.config.stationName),
              currentSong: String(src.title ?? src.yp_currently_playing ?? this.currentSong),
              autodjActive: null,
              rawSource: 'Icecast status-json.xsl',
              checkedAt,
            };
            this.latestStats = parsed;
            return parsed;
          }
        }
      } catch {
        // ignore
      }
    }

    // 3. Shoutcast v2 /stats?json=1 & Shoutcast v1 /7.html
    try {
      const sid = encodeURIComponent(ep.streamId || '1');
      const resp = await fetch(`http://${host}:${port}/stats?sid=${sid}&json=1`, {
        signal: AbortSignal.timeout(4000),
      });
      if (resp.ok) {
        const j = (await resp.json()) as Record<string, unknown>;
        const parsed: ServerListenerStats = {
          online: Number(j.streamstatus ?? 0) === 1,
          listeners: Number(j.currentlisteners ?? 0) || 0,
          peakListeners: Number(j.peaklisteners ?? 0) || 0,
          maxListeners: Number(j.maxlisteners ?? 0) || 0,
          bitrate: Number(j.bitrate ?? this.config.bitrate ?? 128) || 128,
          serverTitle: String(j.servertitle ?? this.config.stationName),
          currentSong: String(j.songtitle ?? this.currentSong),
          autodjActive: null,
          rawSource: 'Shoutcast stats?json=1',
          checkedAt,
        };
        this.latestStats = parsed;
        return parsed;
      }
    } catch {
      // try 7.html
    }

    try {
      const resp = await fetch(`http://${host}:${port}/7.html`, {
        headers: { 'User-Agent': 'Mozilla/5.0' },
        signal: AbortSignal.timeout(4000),
      });
      if (resp.ok) {
        const html = await resp.text();
        const bodyMatch = html.match(/<body>([^<]+)<\/body>/i);
        const parts = (bodyMatch ? bodyMatch[1] : html).split(',');
        if (parts.length >= 7) {
          const parsed: ServerListenerStats = {
            online: parts[1]?.trim() === '1',
            listeners: Number(parts[0]) || 0,
            peakListeners: Number(parts[2]) || 0,
            maxListeners: Number(parts[3]) || 0,
            bitrate: Number(parts[5]) || this.config.bitrate || 128,
            serverTitle: this.config.stationName,
            currentSong: parts.slice(6).join(',').trim() || this.currentSong,
            autodjActive: null,
            rawSource: 'Shoutcast 7.html',
            checkedAt,
          };
          this.latestStats = parsed;
          return parsed;
        }
      }
    } catch {
      // ignore
    }

    return null;
  }

  public async controlSonicAutoDj(
    command: 'stop' | 'start' | 'next',
    overrideUrl?: string,
    overrideKey?: string
  ): Promise<{ ok: boolean; message: string; data?: unknown }> {
    const rawUrl = overrideUrl ? validateOptionalHttpUrl(overrideUrl) : this.config.sonicApiUrl;
    const apiKey = overrideKey || this.config.sonicApiKey;

    if (!rawUrl) {
      throw new Error('RadioSonic / SonicPanel API URL adresini giriniz.');
    }
    if (!apiKey) {
      throw new Error('RadioSonic / SonicPanel API anahtarını (Key) giriniz.');
    }

    const url = new URL(rawUrl);
    url.searchParams.set('key', apiKey);
    url.searchParams.set('action', 'autodj');
    url.searchParams.set('cmd', command);

    const resp = await fetch(url.toString(), { signal: AbortSignal.timeout(6000) });
    const text = await resp.text();
    let parsed: unknown = text;
    try {
      parsed = JSON.parse(text);
    } catch {
      // plain text response
    }

    if (!resp.ok) {
      return {
        ok: false,
        message: `RadioSonic API hata döndürdü (HTTP ${resp.status}).`,
        data: parsed,
      };
    }

    await this.fetchLiveServerStats();
    const actionLabel =
      command === 'stop'
        ? 'AutoDJ durdurma komutu gönderildi'
        : command === 'start'
        ? 'AutoDJ başlatma komutu gönderildi'
        : 'AutoDJ şarkı atlama komutu gönderildi';

    return { ok: true, message: actionLabel, data: parsed };
  }

  private startStatsPolling(): void {
    if (this.statsTimer) clearInterval(this.statsTimer);
    this.fetchLiveServerStats().catch(() => {});
    this.statsTimer = setInterval(() => {
      this.fetchLiveServerStats().catch(() => {});
    }, 15_000);
  }
}

export const broadcaster = new RadioBroadcaster();
