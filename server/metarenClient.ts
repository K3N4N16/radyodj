import WebSocket from 'ws';
import net from 'node:net';
import fs from 'node:fs';
import path from 'node:path';
import type {
  MetarenConnectionState,
  MetarenEventEntry,
  MetarenIntelRecord,
  MetarenModuleConfig,
  MetarenMultiSiteState,
  MetarenOnlineUser,
  MetarenPresenceMode,
  MetarenPrivateMessage,
  MetarenSiteSummary,
  MetarenStatusSnapshot,
  MetarenTableInfo,
  MetarenTableSeat,
  MetarenTournamentEvent,
  MetarenUserRank,
  MetarenWelcomeConfig,
} from '../src/types/radio';

export interface MetarenConnectInput {
  wssUrl: string;
  botNick: string;
  userHash?: string;
  finger?: string;
  autoReconnect?: boolean;
  autoConnectOnBoot?: boolean;
  welcomeConfig?: Partial<MetarenWelcomeConfig>;
}

export interface PersistedMetarenSiteRecord {
  siteId: string;
  label: string;
  syncOutbound: boolean;
  wssUrl: string;
  botNick: string;
  userHash?: string;
  finger: string;
  autoReconnect: boolean;
  autoConnectOnBoot?: boolean;
  welcomeConfig: MetarenWelcomeConfig;
  modules: MetarenModuleConfig;
}

interface PersistedMetarenStore {
  version: 1;
  activeSiteId: string;
  seq: number;
  updatedAt: string;
  sites: PersistedMetarenSiteRecord[];
}

export interface MetarenLobbyHooks {
  onLobbyMessage: (payload: {
    user: string;
    message: string;
    source: string;
    eventType: 'command' | 'chat';
    rank: MetarenUserRank;
  }) => void;
  onPrivateMessage?: (payload: { user: string; message: string; rank: MetarenUserRank }) => void;
  onTableMessage?: (payload: { tableNo: string; user: string; message: string; rank: MetarenUserRank }) => void;
  onScoreEvent?: (payload: { tableNo: string; summary: string; isDuel: boolean }) => void;
  onTournamentEvent?: (event: MetarenTournamentEvent) => void;
  onStatusChange?: (snapshot: MetarenStatusSnapshot) => void;
}

interface MtrPacketItem {
  kmt?: string;
  altkmt?: string;
  param?: Array<Record<string, unknown>>;
}

interface MtrEnvelope {
  proto?: string;
  veri?: MtrPacketItem[];
}

const DEFAULT_WELCOME_CONFIG: MetarenWelcomeConfig = {
  enabled: false,
  adminEnabled: true,
  premEnabled: true,
  memberEnabled: false,
  guestEnabled: false,
  template: 'Hoş geldin @{kullanici}! {radyo} yayınına keyifli oyunlar dileriz. 🎧',
  cooldownMinutes: 15,
  announceScores: false,
};

const DEFAULT_MODULES_CONFIG: MetarenModuleConfig = {
  privateSongRequestEnabled: true,
  privateAiReplyEnabled: false,
  tableChatListenEnabled: false,
  tournamentAnnounceEnabled: false,
  autoFloodGuardEnabled: false,
  floodMaxMessages: 6,
  floodWindowSec: 10,
  autoMuteMinutes: 5,
  botPresenceMode: 'online',
  botPresenceNote: '',
  autoPrivateWelcomeEnabled: false,
  privateWelcomeTemplate: 'Merhaba {kullanici}! {radyo} yayınına hoş geldin. Şarkı isteği için !çal şarkı adı yazabilirsin.',
  autoPresenceSyncEnabled: false,
  autoPrivateRequestAckEnabled: true,
};

function normalizeNickKey(nick: string): string {
  return String(nick || '')
    .trim()
    .toLocaleLowerCase('tr-TR')
    .replace(/\u0307/g, '');
}

function decodeHtmlEntities(input: string): string {
  return String(input || '')
    .replace(/&quot;/gi, '"')
    .replace(/&#0*39;|&apos;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&amp;/gi, '&')
    .replace(/&nbsp;/gi, ' ')
    .replace(/<[^>]{1,120}>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function encodeMtrText(input: string): string {
  return String(input || '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
    .slice(0, 420)
    .replace(/&/g, '&amp;')
    .replace(/>/g, '&gt;')
    .replace(/</g, '&lt;')
    .replace(/"/g, '&quot;');
}

function nowTimeLabel(): string {
  return new Date().toLocaleTimeString('tr-TR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

function isBlockedPrivateHost(rawHost: string): boolean {
  const host = rawHost.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!host) return true;
  if (
    host === 'localhost' ||
    host.endsWith('.localhost') ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    host === 'metadata.google.internal'
  ) {
    return true;
  }

  const ipType = net.isIP(host);
  if (ipType === 4) {
    const parts = host.split('.').map((n) => Number(n));
    const [a, b] = parts;
    if (a === 127 || a === 10 || a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  } else if (ipType === 6) {
    if (
      host === '::1' ||
      host === '::' ||
      host.startsWith('fe80:') ||
      host.startsWith('fc') ||
      host.startsWith('fd')
    ) {
      return true;
    }
  }
  return false;
}

export function validateMetarenWssUrl(rawUrl: string): { ok: true; normalized: string } | { ok: false; error: string } {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) {
    return { ok: false, error: 'WebSocket sunucu adresi (wss://...) zorunludur.' };
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: 'Geçersiz WebSocket adresi. Örn: wss://okeysin.mtroyun.com:19052' };
  }
  if (parsed.protocol !== 'wss:' && parsed.protocol !== 'ws:') {
    return { ok: false, error: 'Yalnızca wss:// veya ws:// protokolü desteklenir.' };
  }
  if (isBlockedPrivateHost(parsed.hostname)) {
    return { ok: false, error: 'Yerel veya özel ağ adreslerine bağlanılamaz.' };
  }
  const portNum = parsed.port ? Number(parsed.port) : parsed.protocol === 'wss:' ? 443 : 80;
  if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
    return { ok: false, error: 'Geçersiz port numarası.' };
  }
  return { ok: true, normalized: parsed.toString().replace(/\/$/, '') };
}

function classifyRank(nick: string, yetkiRaw: unknown, premRaw: unknown): MetarenUserRank {
  const yetki = Number(yetkiRaw) || 0;
  const prem = Number(premRaw) || 0;
  if (yetki > 0) return 'admin';
  if (prem > 0) return 'prem';
  if (String(nick || '').startsWith('Misafir-')) return 'guest';
  return 'member';
}

function parseSeat(nickRaw: unknown, nmRaw: unknown): MetarenTableSeat {
  const nm = String(nmRaw ?? '0');
  const nick = decodeHtmlEntities(String(nickRaw ?? ''));
  if (nm === '0' || !nick || nick === '?') {
    return { nick: '', seatType: 'empty' };
  }
  if (nm === '2' || nm === '3') {
    return { nick: nick || 'Bot', seatType: 'robot' };
  }
  return { nick, seatType: 'player' };
}

function parseTableItem(item: Record<string, unknown>): MetarenTableInfo | null {
  const no = String(item?.no ?? '').trim();
  if (!no) return null;
  const displayNo = String(item?.masano ?? no).trim() || no;
  const due = String(item?.due ?? '0').trim();
  const isDuel = Boolean(due && due !== '0');
  return {
    no,
    displayNo,
    points: String(item?.puan ?? '0'),
    isDuel,
    duelPoints: isDuel ? due : '0',
    isPaired: String(item?.esli ?? '0') === '1',
    isPrivate: String(item?.ozel ?? '0') === '1',
    chatLocked: String(item?.shbt ?? '1') === '0',
    spectatorsLocked: String(item?.izle ?? '1') === '0',
    spectatorCount: Number(item?.izlesayi ?? 0) || 0,
    status: String(item?.oynuyor ?? item?.basladi ?? '0') === '1' ? 'playing' : 'waiting',
    seats: [
      parseSeat(item?.n1, item?.nm1),
      parseSeat(item?.n2, item?.nm2),
      parseSeat(item?.n3, item?.nm3),
      parseSeat(item?.n4, item?.nm4),
    ],
  };
}

export class MetarenWsClient {
  private siteId: string;
  private siteLabel: string;
  private syncOutbound: boolean;
  private ws: WebSocket | null = null;
  private state: MetarenConnectionState = 'disconnected';
  private wssUrl = 'wss://okeysin.mtroyun.com:19052';
  private botNick = '';
  private userHash = '';
  private finger = '0';
  private autoReconnect = true;
  private autoConnectOnBoot = false;
  private reconnectAttempts = 0;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private pingTimer: NodeJS.Timeout | null = null;
  private manualDisconnect = false;
  private everAcceptedInSession = false;
  private openedInAttempt = false;
  private lastFailureHint: string | null = null;
  private pingMs: number | null = null;
  private connectedAt: string | null = null;
  private lastMessageAt: string | null = null;
  private lastError: string | null = null;
  private sentCount = 0;
  private receivedCount = 0;

  private roomTopic = '';
  private isDj = false;
  private adminLevel = 0;
  private radioUrl = '';
  private lobbyChatLocked = false;

  private initialRosterReady = false;
  private onlineUsers = new Map<string, MetarenOnlineUser>();
  private tables = new Map<string, MetarenTableInfo>();
  private privateMessages: MetarenPrivateMessage[] = [];
  private intelLogs: MetarenIntelRecord[] = [];
  private tournamentEvents: MetarenTournamentEvent[] = [];
  private floodTracker = new Map<string, number[]>();
  private recentFloodActed = new Map<string, number>();

  private welcomeConfig: MetarenWelcomeConfig = { ...DEFAULT_WELCOME_CONFIG };
  private modules: MetarenModuleConfig = { ...DEFAULT_MODULES_CONFIG };
  private recentWelcomeMap = new Map<string, number>();
  private recentOutboundSignatures = new Map<string, number>();
  private events: MetarenEventEntry[] = [];
  private hooks: MetarenLobbyHooks | null = null;
  private persistCb: (() => void) | null = null;

  constructor(opts?: {
    siteId?: string;
    siteLabel?: string;
    syncOutbound?: boolean;
    wssUrl?: string;
    botNick?: string;
    userHash?: string;
    finger?: string;
    autoReconnect?: boolean;
    autoConnectOnBoot?: boolean;
    welcomeConfig?: Partial<MetarenWelcomeConfig>;
    modules?: Partial<MetarenModuleConfig>;
  }) {
    this.siteId = opts?.siteId || 'site-1';
    this.siteLabel = opts?.siteLabel || 'Ana Site';
    this.syncOutbound = opts?.syncOutbound !== false;
    if (opts?.wssUrl) this.wssUrl = opts.wssUrl;
    if (opts?.botNick) this.botNick = opts.botNick;
    if (opts?.userHash) this.userHash = opts.userHash;
    if (opts?.finger) this.finger = opts.finger;
    if (typeof opts?.autoReconnect === 'boolean') this.autoReconnect = opts.autoReconnect;
    if (typeof opts?.autoConnectOnBoot === 'boolean') {
      this.autoConnectOnBoot = opts.autoConnectOnBoot;
    }
    if (opts?.welcomeConfig) {
      this.welcomeConfig = { ...DEFAULT_WELCOME_CONFIG, ...opts.welcomeConfig };
    }
    if (opts?.modules) {
      this.modules = { ...DEFAULT_MODULES_CONFIG, ...opts.modules };
    }
  }

  public setOnPersistChange(cb: () => void): void {
    this.persistCb = cb;
  }

  private triggerPersist(): void {
    this.persistCb?.();
  }

  public getSiteId(): string {
    return this.siteId;
  }

  public getSiteLabel(): string {
    return this.siteLabel;
  }

  public isSyncOutboundEnabled(): boolean {
    return this.syncOutbound;
  }

  public isAutoConnectOnBoot(): boolean {
    return this.autoConnectOnBoot;
  }

  public updateSiteMeta(patch: {
    label?: string;
    syncOutbound?: boolean;
    wssUrl?: string;
    botNick?: string;
    userHash?: string;
    finger?: string;
    autoReconnect?: boolean;
    autoConnectOnBoot?: boolean;
  }): { ok: true } | { ok: false; error: string } {
    if (typeof patch.wssUrl === 'string' && patch.wssUrl.trim()) {
      const validated = validateMetarenWssUrl(patch.wssUrl);
      if (!validated.ok) return { ok: false, error: validated.error };
      this.wssUrl = validated.normalized;
    }
    if (typeof patch.label === 'string' && patch.label.trim()) {
      this.siteLabel = patch.label.trim().slice(0, 48);
    }
    if (typeof patch.syncOutbound === 'boolean') {
      this.syncOutbound = patch.syncOutbound;
    }
    if (typeof patch.botNick === 'string') {
      this.botNick = patch.botNick.trim().slice(0, 40);
    }
    if (typeof patch.userHash === 'string' && patch.userHash.trim()) {
      this.userHash = patch.userHash.trim().slice(0, 128);
    }
    if (typeof patch.finger === 'string' && patch.finger.trim()) {
      this.finger = patch.finger.trim().slice(0, 128);
    }
    if (typeof patch.autoReconnect === 'boolean') {
      this.autoReconnect = patch.autoReconnect;
    }
    if (typeof patch.autoConnectOnBoot === 'boolean') {
      this.autoConnectOnBoot = patch.autoConnectOnBoot;
    }
    this.triggerPersist();
    this.notifyStatus();
    return { ok: true };
  }

  public exportPersistedRecord(includeUserHash = true): PersistedMetarenSiteRecord {
    return {
      siteId: this.siteId,
      label: this.siteLabel,
      syncOutbound: this.syncOutbound,
      wssUrl: this.wssUrl,
      botNick: this.botNick,
      ...(includeUserHash ? { userHash: this.userHash } : {}),
      finger: this.finger,
      autoReconnect: this.autoReconnect,
      autoConnectOnBoot: this.autoConnectOnBoot,
      welcomeConfig: { ...this.welcomeConfig },
      modules: { ...this.modules },
    };
  }

  public exportCloneTemplate() {
    return {
      wssUrl: this.wssUrl,
      botNick: this.botNick,
      userHash: this.userHash,
      finger: this.finger,
      welcomeConfig: { ...this.welcomeConfig },
      modules: { ...this.modules },
      syncOutbound: this.syncOutbound,
    };
  }

  public setHooks(hooks: MetarenLobbyHooks): void {
    this.hooks = hooks;
  }

  public isConnected(): boolean {
    return this.state === 'connected' && Boolean(this.ws && this.ws.readyState === WebSocket.OPEN);
  }

  public hasStoredHash(): boolean {
    return Boolean(this.userHash.trim());
  }

  public updateWelcomeConfig(patch: Partial<MetarenWelcomeConfig>): MetarenWelcomeConfig {
    this.welcomeConfig = {
      ...this.welcomeConfig,
      ...(typeof patch.enabled === 'boolean' ? { enabled: patch.enabled } : {}),
      ...(typeof patch.adminEnabled === 'boolean' ? { adminEnabled: patch.adminEnabled } : {}),
      ...(typeof patch.premEnabled === 'boolean' ? { premEnabled: patch.premEnabled } : {}),
      ...(typeof patch.memberEnabled === 'boolean' ? { memberEnabled: patch.memberEnabled } : {}),
      ...(typeof patch.guestEnabled === 'boolean' ? { guestEnabled: patch.guestEnabled } : {}),
      ...(typeof patch.announceScores === 'boolean'
        ? { announceScores: patch.announceScores }
        : {}),
      ...(typeof patch.template === 'string'
        ? { template: patch.template.slice(0, 300) }
        : {}),
      ...(typeof patch.cooldownMinutes === 'number' && Number.isFinite(patch.cooldownMinutes)
        ? { cooldownMinutes: Math.max(1, Math.min(240, Math.round(patch.cooldownMinutes))) }
        : {}),
    };
    this.triggerPersist();
    this.notifyStatus();
    return { ...this.welcomeConfig };
  }

  public updateModuleConfig(patch: Partial<MetarenModuleConfig>): MetarenModuleConfig {
    this.modules = {
      ...this.modules,
      ...(typeof patch.privateSongRequestEnabled === 'boolean'
        ? { privateSongRequestEnabled: patch.privateSongRequestEnabled }
        : {}),
      ...(typeof patch.privateAiReplyEnabled === 'boolean'
        ? { privateAiReplyEnabled: patch.privateAiReplyEnabled }
        : {}),
      ...(typeof patch.tableChatListenEnabled === 'boolean'
        ? { tableChatListenEnabled: patch.tableChatListenEnabled }
        : {}),
      ...(typeof patch.tournamentAnnounceEnabled === 'boolean'
        ? { tournamentAnnounceEnabled: patch.tournamentAnnounceEnabled }
        : {}),
      ...(typeof patch.autoFloodGuardEnabled === 'boolean'
        ? { autoFloodGuardEnabled: patch.autoFloodGuardEnabled }
        : {}),
      ...(typeof patch.floodMaxMessages === 'number' && Number.isFinite(patch.floodMaxMessages)
        ? { floodMaxMessages: Math.max(3, Math.min(20, Math.round(patch.floodMaxMessages))) }
        : {}),
      ...(typeof patch.floodWindowSec === 'number' && Number.isFinite(patch.floodWindowSec)
        ? { floodWindowSec: Math.max(3, Math.min(60, Math.round(patch.floodWindowSec))) }
        : {}),
      ...(typeof patch.autoMuteMinutes === 'number' && Number.isFinite(patch.autoMuteMinutes)
        ? { autoMuteMinutes: Math.max(1, Math.min(120, Math.round(patch.autoMuteMinutes))) }
        : {}),
      ...(patch.botPresenceMode === 'online' ||
      patch.botPresenceMode === 'busy' ||
      patch.botPresenceMode === 'away'
        ? { botPresenceMode: patch.botPresenceMode }
        : {}),
      ...(typeof patch.botPresenceNote === 'string'
        ? { botPresenceNote: patch.botPresenceNote.slice(0, 120) }
        : {}),
      ...(typeof patch.autoPrivateWelcomeEnabled === 'boolean'
        ? { autoPrivateWelcomeEnabled: patch.autoPrivateWelcomeEnabled }
        : {}),
      ...(typeof patch.privateWelcomeTemplate === 'string'
        ? { privateWelcomeTemplate: patch.privateWelcomeTemplate.slice(0, 300) }
        : {}),
      ...(typeof patch.autoPresenceSyncEnabled === 'boolean'
        ? { autoPresenceSyncEnabled: patch.autoPresenceSyncEnabled }
        : {}),
      ...(typeof patch.autoPrivateRequestAckEnabled === 'boolean'
        ? { autoPrivateRequestAckEnabled: patch.autoPrivateRequestAckEnabled }
        : {}),
    };
    this.triggerPersist();
    this.notifyStatus();
    return { ...this.modules };
  }

  public connect(input: MetarenConnectInput): { ok: true; status: MetarenStatusSnapshot } | { ok: false; error: string } {
    const validatedUrl = validateMetarenWssUrl(input.wssUrl);
    if (!validatedUrl.ok) {
      return { ok: false, error: validatedUrl.error };
    }

    const cleanNick = String(input.botNick || '').trim().slice(0, 40);
    if (!cleanNick) {
      return { ok: false, error: 'Bot Nicki boş bırakılamaz.' };
    }

    const nextHash =
      typeof input.userHash === 'string' && input.userHash.trim()
        ? input.userHash.trim().slice(0, 128)
        : this.userHash;

    if (!nextHash) {
      return { ok: false, error: 'UserHash değeri gereklidir.' };
    }

    this.wssUrl = validatedUrl.normalized;
    this.botNick = cleanNick;
    this.userHash = nextHash;
    this.finger =
      typeof input.finger === 'string' && input.finger.trim()
        ? input.finger.trim().slice(0, 128)
        : this.finger || '0';
    this.autoReconnect = input.autoReconnect !== false;
    if (typeof input.autoConnectOnBoot === 'boolean') {
      this.autoConnectOnBoot = input.autoConnectOnBoot;
    }
    if (input.welcomeConfig) {
      this.updateWelcomeConfig(input.welcomeConfig);
    }

    this.manualDisconnect = false;
    this.everAcceptedInSession = false;
    this.openedInAttempt = false;
    this.lastFailureHint = null;
    this.reconnectAttempts = 0;
    this.lastError = null;
    this.clearTimers();
    this.closeSocketOnly();

    this.triggerPersist();
    this.openSocket(false);
    return { ok: true, status: this.getStatus() };
  }

  public disconnect(): MetarenStatusSnapshot {
    this.manualDisconnect = true;
    this.autoReconnect = false;
    this.clearTimers();
    this.closeSocketOnly();
    this.state = 'disconnected';
    this.connectedAt = null;
    this.pingMs = null;
    this.initialRosterReady = false;
    this.onlineUsers.clear();
    this.tables.clear();
    this.pushEvent('system', 'Metaren sunucu bağlantısı manuel olarak kapatıldı.');
    this.notifyStatus();
    return this.getStatus();
  }

  public getStatus(): MetarenStatusSnapshot {
    const users = Array.from(this.onlineUsers.values()).sort((a, b) => {
      if (a.yetki !== b.yetki) return b.yetki - a.yetki;
      if (a.prem !== b.prem) return b.prem - a.prem;
      return a.nick.localeCompare(b.nick, 'tr-TR');
    });

    const tableList = Array.from(this.tables.values()).sort((a, b) => {
      const na = Number(a.displayNo) || 0;
      const nb = Number(b.displayNo) || 0;
      if (na !== nb) return na - nb;
      return a.no.localeCompare(b.no, 'tr-TR');
    });

    let admins = 0;
    let premiums = 0;
    let members = 0;
    let guests = 0;
    for (const u of users) {
      if (u.rank === 'admin') admins++;
      else if (u.rank === 'prem') premiums++;
      else if (u.rank === 'guest') guests++;
      else members++;
    }

    return {
      siteId: this.siteId,
      siteLabel: this.siteLabel,
      syncOutbound: this.syncOutbound,
      state: this.state,
      connected: this.isConnected(),
      wssUrl: this.wssUrl,
      botNick: this.botNick,
      finger: this.finger,
      hasUserHash: this.hasStoredHash(),
      autoReconnect: this.autoReconnect,
      autoConnectOnBoot: this.autoConnectOnBoot,
      reconnectAttempts: this.reconnectAttempts,
      pingMs: this.pingMs,
      connectedAt: this.connectedAt,
      lastMessageAt: this.lastMessageAt,
      lastError: this.lastError,
      sentCount: this.sentCount,
      receivedCount: this.receivedCount,
      roomTopic: this.roomTopic,
      isDj: this.isDj,
      adminLevel: this.adminLevel,
      radioUrl: this.radioUrl,
      lobbyChatLocked: this.lobbyChatLocked,
      onlineCounts: {
        total: users.length,
        admins,
        premiums,
        members,
        guests,
      },
      onlineUsers: users.slice(0, 120),
      tables: tableList.slice(0, 80),
      privateMessages: this.privateMessages.slice(0, 60),
      intelLogs: this.intelLogs.slice(0, 40),
      tournamentEvents: this.tournamentEvents.slice(0, 25),
      welcomeConfig: { ...this.welcomeConfig },
      modules: { ...this.modules },
      events: this.events.slice(0, 50),
    };
  }

  public sendLobbyMessage(text: string): boolean {
    const clean = String(text || '').replace(/[\r\n]+/g, ' ').trim();
    if (!clean) return false;
    if (!this.isConnected()) return false;

    const encoded = encodeMtrText(clean);
    if (!encoded) return false;

    this.rememberOutbound(clean);
    const ok = this.sendRaw([
      { prm: 'USER' },
      { prm: 'LMESAJ' },
      { prm: encoded },
    ]);
    if (ok) {
      this.sentCount++;
      this.lastMessageAt = new Date().toISOString();
      this.pushEvent('lobby_out', clean.slice(0, 220), this.botNick);
      this.notifyStatus();
    }
    return ok;
  }

  public sendPrivateMessage(targetNick: string, text: string): boolean {
    const nick = String(targetNick || '').trim().slice(0, 40);
    const clean = String(text || '').replace(/[\r\n]+/g, ' ').trim();
    if (!nick || !clean || !this.isConnected()) {
      if (nick && clean) {
        this.pushEvent('error', `[Özel -> ${nick}] Gönderilemedi: WebSocket bağlantısı aktif değil.`);
        this.notifyStatus();
      }
      return false;
    }

    const encoded = encodeMtrText(clean);
    if (!encoded) return false;
    const ok = this.sendRaw([
      { prm: 'USER' },
      { prm: 'OMESAJ' },
      { prm: nick },
      { prm: encoded },
    ]);
    if (ok) {
      this.sentCount++;
      this.lastMessageAt = new Date().toISOString();
      this.pushPrivateMessage('out', nick, clean);
      this.pushEvent('lobby_out', `[Özel -> ${nick}] ${clean.slice(0, 200)}`, this.botNick);
      this.notifyStatus();
    } else {
      this.pushEvent('error', `[Özel -> ${nick}] Soket paket gönderimi başarısız.`);
      this.notifyStatus();
    }
    return ok;
  }

  public sendAllTablesMessage(text: string): number {
    const clean = String(text || '').replace(/[\r\n]+/g, ' ').trim();
    if (!clean || !this.isConnected()) return 0;
    let sent = 0;
    const list = Array.from(this.tables.values()).slice(0, 30);
    for (const tbl of list) {
      if (this.sendTableMessage(tbl.no, clean)) {
        sent += 1;
      }
    }
    if (sent > 0) {
      this.pushEvent('system', `Tüm açık masalara duyuru iletildi (${sent} masa).`);
      this.notifyStatus();
    }
    return sent;
  }

  public sendTableMessage(tableNo: string | number, text: string): boolean {
    const no = String(tableNo || '').trim();
    const clean = String(text || '').replace(/[\r\n]+/g, ' ').trim();
    if (!no || !clean || !this.isConnected()) return false;

    const encoded = encodeMtrText(clean);
    // oyun.js line 3847: lobby ready/direct message to any table uses USER/MMESAJ
    const ok = this.sendRaw([
      { prm: 'USER' },
      { prm: 'MMESAJ' },
      { prm: no },
      { prm: encoded },
    ]);
    if (ok) {
      this.sentCount++;
      this.lastMessageAt = new Date().toISOString();
      this.pushEvent('lobby_out', `[Masa #${no}] ${clean.slice(0, 200)}`, this.botNick);
      this.notifyStatus();
    }
    return ok;
  }

  public sendGlobalMessage(text: string, showSender = true): boolean {
    const clean = String(text || '').replace(/[\r\n]+/g, ' ').trim();
    if (!clean || !this.isConnected()) return false;

    // oyun.js line 511: "0" = show sender nick, "1" = hide sender nick
    const ok = this.sendRaw([
      { prm: 'YETKI' },
      { prm: 'GENELMESAJ' },
      { prm: encodeMtrText(clean) },
      { prm: showSender ? '0' : '1' },
    ]);
    if (ok) {
      this.sentCount++;
      this.pushEvent(
        'global',
        `[Genel ${showSender ? 'İmzalı' : 'Gizli'}] ${clean.slice(0, 200)}`,
        this.botNick
      );
      this.notifyStatus();
    }
    return ok;
  }

  public setBotPresence(mode: MetarenPresenceMode, note = ''): boolean {
    const cleanNote = String(note || '').replace(/[\r\n]+/g, ' ').trim().slice(0, 120);
    this.modules.botPresenceMode = mode;
    this.modules.botPresenceNote = cleanNote;

    if (!this.isConnected()) {
      this.notifyStatus();
      return false;
    }

    const code = mode === 'busy' ? 1 : mode === 'away' ? 2 : 0;
    const ok = this.sendRaw([
      { prm: 'USER' },
      { prm: 'DURUM' },
      { prm: code },
      { prm: code === 0 ? '' : encodeMtrText(cleanNote) },
    ]);
    if (ok) {
      this.sentCount++;
      const label = mode === 'busy' ? 'Meşgul' : mode === 'away' ? 'Uzakta' : 'Çevrimiçi';
      this.pushEvent('system', `Bot durumu güncellendi: ${label}${cleanNote ? ` (${cleanNote})` : ''}`);
      this.notifyStatus();
    }
    return ok;
  }

  public toggleLobbyChatLock(): boolean {
    if (!this.isConnected()) return false;
    const ok = this.sendRaw([
      { prm: 'YETKI' },
      { prm: 'GENELACKAPAT' },
      { prm: '1' },
    ]);
    if (ok) {
      this.sentCount++;
      this.pushIntel('moderation', 'Lobi Sohbet Kilidi', 'Lobi sohbeti aç/kapat komutu sunucuya iletildi.');
      this.notifyStatus();
    }
    return ok;
  }

  public clearLobbyChat(): boolean {
    if (!this.isConnected()) return false;
    const ok = this.sendRaw([
      { prm: 'YETKI' },
      { prm: 'GENELTEMIZLE' },
      { prm: '1' },
    ]);
    if (ok) {
      this.sentCount++;
      this.pushIntel('moderation', 'Lobi Sohbeti Temizlendi', 'GENELTEMIZLE paketi gönderildi.');
      this.notifyStatus();
    }
    return ok;
  }

  public kickUser(targetNick: string, reason = 'Yönetici tarafından odadan uzaklaştırıldı'): boolean {
    const nick = String(targetNick || '').trim().slice(0, 40);
    if (!nick || !this.isConnected()) return false;
    const cleanReason = encodeMtrText(reason || 'Kurallara uyulmadı');
    const ok = this.sendRaw([
      { prm: 'YETKI' },
      { prm: 'KILLAT' },
      { prm: nick },
      { prm: cleanReason },
    ]);
    if (ok) {
      this.sentCount++;
      this.pushIntel('moderation', `Kill Gönderildi: ${nick}`, decodeHtmlEntities(cleanReason), nick);
      this.notifyStatus();
    }
    return ok;
  }

  public sendMuteCommand(targetNick: string, mode: 'EKLE' | 'SIL', reason = 'Otomatik Moderasyon', minutes = 0): boolean {
    const nick = String(targetNick || '').trim().slice(0, 40);
    if (!nick || !this.isConnected()) return false;
    let ok = false;
    if (mode === 'SIL') {
      ok = this.sendRaw([
        { prm: 'YETKI' },
        { prm: 'SUSTURXISLEM' },
        { prm: 'SIL' },
        { prm: nick },
      ]);
      if (ok) {
        this.pushIntel('moderation', `Sustur Kaldırıldı: ${nick}`, 'Kullanıcının susturma cezası açıldı.', nick);
      }
    } else {
      const dur = minutes > 0 ? String(Math.round(minutes)) : '0';
      ok = this.sendRaw([
        { prm: 'YETKI' },
        { prm: 'SUSTURXISLEM' },
        { prm: 'EKLE' },
        { prm: nick },
        { prm: reason.slice(0, 80) },
        { prm: dur },
      ]);
      if (ok) {
        this.pushIntel(
          'moderation',
          `Sustur Uygulandı: ${nick}`,
          `Sebep: ${reason.slice(0, 80)} · Süre: ${minutes > 0 ? `${minutes} dk` : 'Kalıcı'}`,
          nick
        );
      }
    }
    if (ok) {
      this.sentCount++;
      this.notifyStatus();
    }
    return ok;
  }

  public sendPremiumCommand(
    targetNick: string,
    mode: 'EKLE' | 'SIL',
    reason = 'DJ / Yönetici ikramı',
    duration = '0'
  ): boolean {
    const nick = String(targetNick || '').trim().slice(0, 40);
    if (!nick || !this.isConnected()) return false;
    const ok =
      mode === 'SIL'
        ? this.sendRaw([{ prm: 'YETKI' }, { prm: 'PREMXISLEM' }, { prm: 'SIL' }, { prm: nick }])
        : this.sendRaw([
            { prm: 'YETKI' },
            { prm: 'PREMXISLEM' },
            { prm: 'EKLE' },
            { prm: nick },
            { prm: reason.slice(0, 80) },
            { prm: '1' },
            { prm: '0' },
            { prm: '0' },
            { prm: String(duration || '0') },
            { prm: '1' },
            { prm: '0' },
            { prm: '0' },
            { prm: '0' },
            { prm: '0' },
            { prm: '0' },
          ]);
    if (ok) {
      this.sentCount++;
      this.pushIntel(
        'moderation',
        mode === 'SIL' ? `Gold Silindi: ${nick}` : `Gold Verildi: ${nick}`,
        reason,
        nick
      );
      this.notifyStatus();
    }
    return ok;
  }

  public inspectUser(
    targetNick: string,
    action: 'ip' | 'same_ip' | 'same_ip_deep' | 'browser' | 'login_time' | 'idle_time' | 'table_state' | 'clone_scan'
  ): boolean {
    if (!this.isConnected()) return false;
    const nick = String(targetNick || '').trim().slice(0, 40);
    if (action !== 'clone_scan' && !nick) return false;

    let veri: Array<{ prm: string | number }> | null = null;
    if (action === 'ip') veri = [{ prm: 'YETKI' }, { prm: 'IPGOSTER' }, { prm: nick }];
    else if (action === 'same_ip') veri = [{ prm: 'YETKI' }, { prm: 'AYNIIPGOSTER' }, { prm: nick }, { prm: '0' }];
    else if (action === 'same_ip_deep') veri = [{ prm: 'YETKI' }, { prm: 'AYNIIPGOSTER' }, { prm: nick }, { prm: '1' }];
    else if (action === 'browser') veri = [{ prm: 'YETKI' }, { prm: 'TARAYICIBILGIGOSTER' }, { prm: nick }];
    else if (action === 'login_time') veri = [{ prm: 'YETKI' }, { prm: 'GIRISZAMANI' }, { prm: nick }];
    else if (action === 'idle_time') veri = [{ prm: 'YETKI' }, { prm: 'ISLEMYAPMAMASURESI' }, { prm: nick }];
    else if (action === 'table_state') veri = [{ prm: 'YETKI' }, { prm: 'MASADURUMUGOSTER' }, { prm: nick }];
    else if (action === 'clone_scan') veri = [{ prm: 'YETKI' }, { prm: 'CLONETARA' }, { prm: 'oyun' }];

    if (!veri) return false;
    const ok = this.sendRaw(veri);
    if (ok) {
      this.sentCount++;
      this.notifyStatus();
    }
    return ok;
  }

  public controlTable(
    tableNo: string | number,
    action: 'toggle_chat' | 'toggle_spectators' | 'clear_chat' | 'disband' | 'add_bot' | 'remove_bot',
    seat: 'sag' | 'ust' | 'sol' = 'sag'
  ): boolean {
    const no = String(tableNo || '').trim();
    if (!no || !this.isConnected()) return false;

    let veri: Array<{ prm: string | number }> | null = null;
    if (action === 'toggle_chat') veri = [{ prm: 'YETKI' }, { prm: 'MASASOHBETACKAPAT' }, { prm: no }];
    else if (action === 'toggle_spectators') veri = [{ prm: 'YETKI' }, { prm: 'MASAIZLEYICIACKAPAT' }, { prm: no }];
    else if (action === 'clear_chat') veri = [{ prm: 'YETKI' }, { prm: 'MASASOHBETTEMIZLE' }, { prm: no }];
    else if (action === 'disband') veri = [{ prm: 'YETKI' }, { prm: 'MASAYIDAGIT' }, { prm: no }];
    else if (action === 'add_bot') veri = [{ prm: 'OKEY' }, { prm: 'BOTEKLE' }, { prm: no }, { prm: seat }];
    else if (action === 'remove_bot') veri = [{ prm: 'OKEY' }, { prm: 'BOTCIKART' }, { prm: no }, { prm: seat }];

    if (!veri) return false;
    const ok = this.sendRaw(veri);
    if (ok) {
      this.sentCount++;
      this.pushIntel('table_state', `Masa #${no} Müdahalesi`, `Komut: ${action}${action.includes('bot') ? ` (${seat})` : ''}`);
      this.notifyStatus();
    }
    return ok;
  }

  public sendTreat(scope: 'lobby' | 'user' | 'table', itemIndex: number, target = ''): boolean {
    if (!this.isConnected()) return false;
    const idxStr = String(Math.max(0, Math.min(24, Math.floor(itemIndex || 0))));
    let ok = false;
    if (scope === 'lobby') {
      ok = this.sendRaw([
        { prm: 'USER' },
        { prm: 'ISMARLA' },
        { prm: '0' },
        { prm: idxStr },
        { prm: 'lobi' },
      ]);
      if (ok) this.pushEvent('lobby_out', `Lobiye ikram gönderildi (Ürün #${Number(idxStr) + 1})`, this.botNick);
    } else if (scope === 'user') {
      const nick = String(target || '').trim().slice(0, 40);
      if (!nick) return false;
      ok = this.sendRaw([
        { prm: 'USER' },
        { prm: 'ISMARLA' },
        { prm: '1' },
        { prm: idxStr },
        { prm: nick },
      ]);
      if (ok) this.pushEvent('lobby_out', `${nick} kullanıcısına ikram gönderildi (Ürün #${Number(idxStr) + 1})`, this.botNick);
    } else {
      const no = String(target || '').trim();
      if (!no) return false;
      ok = this.sendRaw([
        { prm: 'MASA' },
        { prm: 'ISMARLA' },
        { prm: no },
        { prm: '2' },
        { prm: idxStr },
        { prm: 'masa' },
      ]);
      if (ok) this.pushEvent('lobby_out', `Masa #${no} masasına ikram gönderildi (Ürün #${Number(idxStr) + 1})`, this.botNick);
    }
    if (ok) {
      this.sentCount++;
      this.notifyStatus();
    }
    return ok;
  }

  /** Exposed for deterministic unit tests as well as socket frame ingestion */
  public ingestRawFrameForTest(rawText: string): void {
    this.handleRawFrame(rawText);
  }

  private openSocket(isRetry: boolean): void {
    this.state = isRetry ? 'reconnecting' : 'connecting';
    this.notifyStatus();

    let parsedOrigin = 'https://okeysin.com';
    try {
      const u = new URL(this.wssUrl);
      const hostLower = u.hostname.toLowerCase();
      if (hostLower.endsWith('.mtroyun.com')) {
        const siteSub = hostLower
          .slice(0, -'.mtroyun.com'.length)
          .split('.')
          .filter(Boolean)[0];
        if (siteSub) parsedOrigin = `https://${siteSub}.com`;
      } else {
        const rootDomain = hostLower.split('.').slice(-2).join('.');
        if (rootDomain) parsedOrigin = `https://${rootDomain}`;
      }
    } catch {
      // fallback
    }

    this.openedInAttempt = false;
    const socket = new WebSocket(this.wssUrl, {
      handshakeTimeout: 10000,
      headers: {
        Origin: parsedOrigin,
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
      },
    });
    this.ws = socket;

    socket.on('open', () => {
      if (this.ws !== socket) return;
      this.openedInAttempt = true;
      this.state = 'authenticating';
      this.pushEvent('system', `${this.wssUrl} soketine bağlanıldı, kimlik doğrulanıyor (${this.botNick})...`);
      this.notifyStatus();

      // Mtr697 login handshake matching oyun.js wss.onopen
      this.sendRaw([
        { prm: 'USER' },
        { prm: 'GIRIS' },
        { prm: this.botNick },
        { prm: this.userHash },
        { prm: '0' },
        { prm: '0' },
        { prm: '0' },
        { prm: '1920' },
        { prm: '1080' },
        { prm: '1280' },
        { prm: '800' },
        { prm: this.finger || '0' },
        { prm: '0' },
      ]);

      this.startPingLoop();
    });

    socket.on('unexpected-response', (_req, res) => {
      if (this.ws !== socket) return;
      const hint = `Sunucu WebSocket yükseltmesini reddetti (HTTP ${res?.statusCode ?? '?'})`;
      this.lastFailureHint = hint;
      this.lastError = hint;
      this.pushEvent('error', hint);
      this.notifyStatus();
    });

    socket.on('message', (data: WebSocket.RawData) => {
      if (this.ws !== socket) return;
      const rawText = typeof data === 'string' ? data : data.toString('utf8');
      this.handleRawFrame(rawText);
    });

    socket.on('error', (err: Error) => {
      if (this.ws !== socket) return;
      const msg = err?.message || 'WebSocket bağlantı hatası';
      this.lastFailureHint = `Soket hatası: ${msg}`;
      this.lastError = this.lastFailureHint;
      this.pushEvent('error', this.lastFailureHint);
      this.notifyStatus();
    });

    socket.on('close', (code: number, reasonBuf: Buffer) => {
      if (this.ws !== socket) return;
      this.ws = null;
      this.clearTimers();
      this.connectedAt = null;
      this.initialRosterReady = false;
      const reasonText = reasonBuf?.toString('utf8')?.trim();

      if (this.manualDisconnect) {
        this.state = 'disconnected';
        this.notifyStatus();
        return;
      }

      this.pushEvent(
        'error',
        `Bağlantı kapandı (kod: ${code}${reasonText ? `, ${reasonText}` : ''}).`
      );

      if (!this.everAcceptedInSession) {
        if (this.reconnectAttempts >= 2) {
          this.autoReconnect = false;
          this.state = 'error';
          const stageHint = this.lastFailureHint
            ? `Neden: ${this.lastFailureHint}`
            : this.openedInAttempt
            ? 'Soket açıldı ancak sunucu BAGKABUL göndermeden bağlantıyı kesti (aynı nick başka sekmede/botta açık olabilir veya bulut IP koruması devrede olabilir).'
            : 'WebSocket el sıkışması sunucuya ulaşamadan kesildi (adres/port veya ağ erişimini kontrol edin).';
          this.lastError = `Sunucu kimlik doğrulamayı tamamlamadan bağlantıyı kapattı (kod: ${code}). ${stageHint}`;
          this.pushEvent('error', this.lastError);
          this.notifyStatus();
          return;
        }
        if (this.autoReconnect) {
          this.scheduleReconnect(3000);
          return;
        }
      }

      if (this.autoReconnect) {
        this.scheduleReconnect();
      } else {
        this.state = 'error';
        this.notifyStatus();
      }
    });
  }

  private startPingLoop(): void {
    if (this.pingTimer) clearInterval(this.pingTimer);
    this.pingTimer = setInterval(() => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return;
      this.sendRaw([
        { prm: 'USER' },
        { prm: 'OTOPING' },
        { prm: Date.now() },
      ]);
      try {
        this.ws.ping();
      } catch {
        // ignore ws control frame error
      }
    }, 15000);
  }

  private scheduleReconnect(customDelayMs?: number): void {
    if (this.manualDisconnect || !this.autoReconnect) return;
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    this.reconnectAttempts++;
    const delayMs =
      typeof customDelayMs === 'number'
        ? customDelayMs
        : Math.min(30000, Math.round(2000 * Math.pow(1.6, Math.min(this.reconnectAttempts - 1, 5))));
    this.state = 'reconnecting';
    this.pushEvent(
      'system',
      `${Math.round(delayMs / 1000)} saniye içinde otomatik yeniden bağlanılacak (deneme #${this.reconnectAttempts})...`
    );
    this.notifyStatus();

    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (!this.manualDisconnect && this.autoReconnect) {
        this.openSocket(true);
      }
    }, delayMs);
  }

  private clearTimers(): void {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private closeSocketOnly(): void {
    if (!this.ws) return;
    const old = this.ws;
    this.ws = null;
    try {
      old.removeAllListeners();
      old.close();
    } catch {
      try {
        old.terminate();
      } catch {
        // ignore
      }
    }
  }

  private sendRaw(veri: Array<{ prm: string | number }>): boolean {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) return false;
    try {
      this.ws.send(JSON.stringify({ proto: 'Mtr697', veri }));
      return true;
    } catch {
      return false;
    }
  }

  private handleRawFrame(rawText: string): void {
    let parsed: MtrEnvelope;
    try {
      parsed = JSON.parse(rawText) as MtrEnvelope;
    } catch {
      return;
    }
    if (!Array.isArray(parsed?.veri)) return;

    this.receivedCount++;
    this.lastMessageAt = new Date().toISOString();

    for (const item of parsed.veri) {
      const kmt = String(item?.kmt || '').toUpperCase();
      const altkmt = String(item?.altkmt || '').toUpperCase();
      const param = Array.isArray(item?.param) ? item.param : [];

      if (kmt === 'USER') {
        this.handleUserPacket(altkmt, param);
      } else if (kmt === 'MASA') {
        this.handleTablePacket(altkmt, param);
      } else if (kmt === 'OKEY') {
        this.handleOkeyPacket(altkmt, param);
      } else if (kmt === 'SUNUCU') {
        this.handleServerPacket(altkmt, param);
      } else if (!this.everAcceptedInSession) {
        const preview = JSON.stringify(param[0] || {}).slice(0, 140);
        this.pushEvent('system', `Sunucu paketi (${kmt}/${altkmt}): ${preview}`);
        this.notifyStatus();
      }
    }
  }

  private handleUserPacket(altkmt: string, param: Array<Record<string, unknown>>): void {
    if (altkmt === 'BAGKABUL') {
      const info = param[0] || {};
      this.everAcceptedInSession = true;
      this.lastFailureHint = null;
      this.state = 'connected';
      this.reconnectAttempts = 0;
      this.lastError = null;
      this.connectedAt = new Date().toISOString();
      this.roomTopic = decodeHtmlEntities(String(info.tpc || ''));
      this.isDj = String(info.isdj || '0') === '1';
      this.adminLevel = Number(info.yetkis) || 0;
      this.radioUrl = String(info.rdyurl || '');
      this.pushEvent(
        'system',
        `Odaya giriş onaylandı (${this.botNick}) · Yetki: ${this.adminLevel} · DJ: ${this.isDj ? 'Evet' : 'Hayır'}`
      );
      if (this.modules.botPresenceMode !== 'online') {
        this.setBotPresence(this.modules.botPresenceMode, this.modules.botPresenceNote);
      }
      this.notifyStatus();
      return;
    }

    if (altkmt === 'OTOPING') {
      const p0 = param[0];
      const sentAt = Number(p0?.sure);
      if (Number.isFinite(sentAt) && sentAt > 0) {
        const diff = Math.max(1, Date.now() - sentAt);
        this.pingMs = Math.min(9999, diff);
      }
      this.notifyStatus();
      return;
    }

    if (altkmt === 'SIFREYANLIS') {
      const hashLen = this.userHash.length;
      const serverPayload = param[0] && Object.keys(param[0]).length > 0 ? JSON.stringify(param[0]) : '';
      this.userHash = '';
      if (hashLen !== 32) {
        this.lastError = `Sunucu kimliği reddetti (SIFREYANLIS · gönderilen değer ${hashLen} karakter). Normal şifre değil, 32 haneli UserHash girilmelidir.`;
      } else {
        this.lastError = `Bot Nick (${this.botNick}) veya 32 haneli UserHash sunucu tarafından reddedildi (SIFREYANLIS${serverPayload ? ` · ${serverPayload}` : ''}). Okeysin, tarayıcı oturum hash'ini giriş yapılan IP'ye kilitlediği ve Google Cloud bulut IP'sini VPN/Proxy saydığı için bu bulut önizlemesinden girişi reddediyor olabilir; kendi PC'nizde veya Türkiye VDS sunucunuzda deneyin.`;
      }
      this.autoReconnect = false;
      this.state = 'error';
      this.pushEvent('error', this.lastError);
      this.closeSocketOnly();
      this.clearTimers();
      this.notifyStatus();
      return;
    }

    if (altkmt === 'BANLIODA') {
      const reason = decodeHtmlEntities(String(param[0]?.sbp || 'Odadan yasaklı'));
      this.lastError = `Bot hesabı odadan yasaklı: ${reason}`;
      this.autoReconnect = false;
      this.state = 'error';
      this.pushEvent('error', this.lastError);
      this.closeSocketOnly();
      this.clearTimers();
      this.notifyStatus();
      return;
    }

    if (altkmt === 'KILL') {
      const reason = decodeHtmlEntities(String(param[0]?.msj || 'Bağlantı sunucu tarafından sonlandırıldı.'));
      this.lastFailureHint = `KILL: ${reason}`;
      this.lastError = this.lastFailureHint;
      this.pushEvent('error', this.lastError);
      this.notifyStatus();
      return;
    }

    if (altkmt === 'HATA') {
      const reason = decodeHtmlEntities(String(param[0]?.hata || param[0]?.msj || 'Sunucu hata bildirdi.'));
      this.lastFailureHint = `HATA: ${reason}`;
      this.lastError = this.lastFailureHint;
      this.pushEvent('error', this.lastError);
      this.notifyStatus();
      return;
    }

    if (altkmt === 'SIFREYOK') {
      this.lastFailureHint = 'Hesap için şifre/hash tanımlı değil (SIFREYOK).';
      this.lastError = this.lastFailureHint;
      this.pushEvent('error', this.lastError);
      this.notifyStatus();
      return;
    }

    if (altkmt === 'BANLISINIZ') {
      this.lastFailureHint = 'Hesabınız odadan veya masadan yasaklı (BANLISINIZ).';
      this.lastError = this.lastFailureHint;
      this.pushEvent('error', this.lastError);
      this.notifyStatus();
      return;
    }

    if (altkmt === 'RADYOGUNCELLENDI') {
      const url = String(param[0]?.url || '');
      if (url) {
        this.radioUrl = url;
        this.pushEvent('system', `Oda radyo akış URL güncellendi: ${url}`);
        this.notifyStatus();
      }
      return;
    }

    if (altkmt === 'GENELMSGDURUMU') {
      const p0 = param[0];
      const opened = String(p0?.durum ?? '1') === '1';
      this.lobbyChatLocked = !opened;
      const actor = String(p0?.kim || 'Yönetici').trim();
      this.pushIntel(
        'moderation',
        `Lobi Sohbeti ${opened ? 'Açıldı' : 'Kapatıldı'}`,
        `İşlemi yapan: ${actor}`,
        actor
      );
      this.notifyStatus();
      return;
    }

    if (altkmt === 'GENELTEMIZLE') {
      const actor = String(param[0]?.kim || 'Yönetici').trim();
      this.pushIntel('moderation', 'Lobi Sohbeti Temizlendi', `Temizleyen: ${actor}`, actor);
      this.notifyStatus();
      return;
    }

    if (altkmt === 'KULLIPADRESI') {
      const p0 = param[0] || {};
      const nick = String(p0.kull || '?');
      const ip = String(p0.ip || '?');
      this.pushIntel('ip', `IP Bilgisi: ${nick}`, `IP Adresi: ${ip}`, nick);
      this.notifyStatus();
      return;
    }

    if (altkmt === 'AYNIIPGOSTER') {
      const nicks = param.map((x) => String(x?.nick || '')).filter(Boolean);
      const total = param.find((x) => x?.toplam != null)?.toplam;
      const detail = nicks.length > 0
        ? `Eşleşenler (${total || nicks.length}): ${nicks.join(', ')}`
        : 'Aynı IP adresinde başka kayıtlı kullanıcı bulunamadı.';
      this.pushIntel('same_ip', 'Aynı IP Taraması', detail);
      this.notifyStatus();
      return;
    }

    if (altkmt === 'KULLTARAYICIBILGI') {
      const p0 = param[0] || {};
      const nick = String(p0.kull || '?');
      const touch = String(p0.dkn || '0') !== '0' ? 'Dokunmatik' : 'Masaüstü/Fare';
      const detail = `${touch} · Ekran ${p0.sw || '?'}x${p0.sh || '?'} (Alan ${p0.w || '?'}x${p0.h || '?'}) · ${String(p0.ua || '').slice(0, 120)}`;
      this.pushIntel('browser', `Tarayıcı Bilgisi: ${nick}`, detail, nick);
      this.notifyStatus();
      return;
    }

    if (altkmt === 'GIRISZAMANI') {
      const p0 = param[0] || {};
      const nick = String(p0.kull || '?');
      this.pushIntel('login_time', `Giriş Zamanı: ${nick}`, `Süre/Zaman: ${String(p0.sure || '?')}`, nick);
      this.notifyStatus();
      return;
    }

    if (altkmt === 'ISLEMYAPMAMASURESI') {
      const p0 = param[0] || {};
      const nick = String(p0.kull || '?');
      this.pushIntel('idle_time', `Boşta Kalma: ${nick}`, `Son işlemden bu yana: ${String(p0.sure || '?')}`, nick);
      this.notifyStatus();
      return;
    }

    if (altkmt === 'CLONETARA') {
      const clones = param
        .map((x) => String(x?.kull || x?.nick || x?.ip || '').trim())
        .filter(Boolean);
      this.pushIntel(
        'clone_scan',
        'Klon IP Taraması',
        clones.length > 0 ? clones.slice(0, 15).join(', ') : 'Şüpheli klon kaydı dönmedi.'
      );
      this.notifyStatus();
      return;
    }

    if (altkmt === 'NICKSUSDURUM') {
      const p0 = param[0] || {};
      const nick = String(p0.kull || '').trim();
      const muted = String(p0.susmus || '0') === '1';
      if (nick) {
        const u = this.onlineUsers.get(normalizeNickKey(nick));
        if (u) u.susmus = muted;
        this.pushIntel('moderation', `${nick} ${muted ? 'Susturuldu' : 'Susturu Kaldırıldı'}`, `Sustur durumu güncellendi.`, nick);
        this.notifyStatus();
      }
      return;
    }

    if (altkmt === 'KULLSUSTUREKLENDI' || altkmt === 'KULLPREMEKLENDI' || altkmt === 'KULLPREMSILINDI') {
      const nick = String(param[0]?.kull || '?');
      const mapLabel: Record<string, string> = {
        KULLSUSTUREKLENDI: `Sustur onaylandı: ${nick}`,
        KULLPREMEKLENDI: `Gold üyelik eklendi: ${nick}`,
        KULLPREMSILINDI: `Gold üyelik silindi: ${nick}`,
      };
      this.pushIntel('moderation', mapLabel[altkmt], 'Sunucu tarafından doğrulandı.', nick);
      this.notifyStatus();
      return;
    }

    if (altkmt === 'GIRIS1') {
      this.onlineUsers.clear();
      for (const u of param) {
        const nick = String(u?.kull || '').trim();
        if (!nick) continue;
        this.onlineUsers.set(normalizeNickKey(nick), {
          nick,
          rank: classifyRank(nick, u.yetki, u.prem),
          yetki: Number(u.yetki) || 0,
          prem: Number(u.prem) || 0,
          tip: Number(u.tip) || 0,
          cins: String(u.cins || ''),
          masa: String(u.masa || ''),
          susmus: String(u.susmus || '0') === '1',
        });
      }
      this.initialRosterReady = true;
      this.pushEvent('system', `Oda kullanıcı listesi yüklendi (${this.onlineUsers.size} kişi çevrimiçi).`);
      this.notifyStatus();
      return;
    }

    if (altkmt === 'GIRIS') {
      for (const u of param) {
        const nick = String(u?.kull || '').trim();
        if (!nick) continue;
        const userObj: MetarenOnlineUser = {
          nick,
          rank: classifyRank(nick, u.yetki, u.prem),
          yetki: Number(u.yetki) || 0,
          prem: Number(u.prem) || 0,
          tip: Number(u.tip) || 0,
          cins: String(u.cins || ''),
          masa: String(u.masa || ''),
          susmus: String(u.susmus || '0') === '1',
        };
        const key = normalizeNickKey(nick);
        const alreadyPresent = this.onlineUsers.has(key);
        this.onlineUsers.set(key, userObj);

        if (this.initialRosterReady && !alreadyPresent && key !== normalizeNickKey(this.botNick)) {
          this.pushEvent('join', `${nick} (${userObj.rank}) odaya giriş yaptı.`, nick);
          this.maybeSendRankWelcome(userObj);
        }
      }
      this.notifyStatus();
      return;
    }

    if (altkmt === 'CIKIS') {
      for (const u of param) {
        const nick = String(u?.kull || '').trim();
        if (!nick) continue;
        this.onlineUsers.delete(normalizeNickKey(nick));
        this.pushEvent('leave', `${nick} odadan çıkış yaptı.`, nick);
      }
      this.notifyStatus();
      return;
    }

    if (altkmt === 'NICKMASAGUNCELLE') {
      const p0 = param[0];
      const nick = String(p0?.kull || '').trim();
      const u = nick ? this.onlineUsers.get(normalizeNickKey(nick)) : undefined;
      if (u) {
        u.masa = String(p0?.no || '');
        this.notifyStatus();
      }
      return;
    }

    if (altkmt === 'GENELMSG' || altkmt === 'GENELODAMSG') {
      const p0 = param[0];
      const text = decodeHtmlEntities(String(p0?.mesaj || ''));
      const sender = String(p0?.kim || 'Sistem').trim();
      if (text) {
        this.pushEvent('global', `[Genel] ${sender}: ${text}`, sender);
        this.notifyStatus();
      }
      return;
    }

    if (altkmt === 'LMESAJ') {
      const p0 = param[0];
      const sender = String(p0?.kull || '').trim();
      const rawMsg = String(p0?.msj || '');
      const cleanMsg = decodeHtmlEntities(rawMsg);
      if (!sender || !cleanMsg) return;

      if (normalizeNickKey(sender) === normalizeNickKey(this.botNick)) return;
      if (this.wasRecentlySentByUs(cleanMsg)) return;

      const rank = classifyRank(sender, p0?.yetki, p0?.prem);
      this.pushEvent('lobby_in', cleanMsg, sender);
      this.evaluateFloodGuard(sender, rank);
      this.notifyStatus();

      const lower = cleanMsg.toLocaleLowerCase('tr-TR');
      const isCmd =
        lower.startsWith('!') ||
        lower.startsWith('.') ||
        lower.startsWith('/') ||
        lower.startsWith('çal ') ||
        lower.startsWith('cal ') ||
        lower.startsWith('armagan ') ||
        lower.startsWith('armağan ');

      this.hooks?.onLobbyMessage({
        user: sender,
        message: cleanMsg,
        source: 'Metaren WS',
        eventType: isCmd ? 'command' : 'chat',
        rank,
      });
      return;
    }

    if (altkmt === 'OMESAJ') {
      const p0 = param[0] || {};
      const sender = String(p0.kull || p0.kim || p0.nick || p0.from || '').trim();
      const rawPriv = p0.msj ?? p0.mesaj ?? p0.text ?? '';
      const cleanMsg = decodeHtmlEntities(String(rawPriv));
      if (!sender || !cleanMsg) return;
      if (normalizeNickKey(sender) === normalizeNickKey(this.botNick)) return;

      const rank = classifyRank(sender, p0.yetki, p0.prem);
      this.pushPrivateMessage('in', sender, cleanMsg, rank);
      this.pushEvent('private_in', `[Özel] ${cleanMsg}`, sender);
      this.notifyStatus();
      this.hooks?.onPrivateMessage?.({ user: sender, message: cleanMsg, rank });
    }
  }

  private handleTablePacket(altkmt: string, param: Array<Record<string, unknown>>): void {
    if (altkmt === 'MASAAC1') {
      this.tables.clear();
      for (const item of param) {
        const parsed = parseTableItem(item);
        if (parsed) this.tables.set(parsed.no, parsed);
      }
      this.pushEvent('system', `Oda masa listesi yüklendi (${this.tables.size} masa açık).`);
      this.notifyStatus();
      return;
    }

    if (altkmt === 'MASAAC') {
      for (const item of param) {
        const parsed = parseTableItem(item);
        if (parsed) this.tables.set(parsed.no, parsed);
      }
      this.notifyStatus();
      return;
    }

    if (altkmt === 'MASAKAPAT') {
      for (const item of param) {
        const no = String(item?.no ?? '').trim();
        if (no) this.tables.delete(no);
      }
      this.notifyStatus();
      return;
    }

    if (altkmt === 'MASAOTUR') {
      for (const item of param) {
        const no = String(item?.no ?? '').trim();
        const nick = String(item?.kull ?? '').trim();
        const yerIdx = Number(item?.yer);
        const table = no ? this.tables.get(no) : undefined;
        if (table && nick && yerIdx >= 0 && yerIdx <= 3) {
          table.seats[yerIdx] = { nick, seatType: 'player' };
        }
        const u = nick ? this.onlineUsers.get(normalizeNickKey(nick)) : undefined;
        if (u) u.masa = no;
      }
      this.notifyStatus();
      return;
    }

    if (altkmt === 'NICKCIKART' || altkmt === 'NICKCIKARTK') {
      for (const item of param) {
        const no = String(item?.no ?? '').trim();
        const nick = String(item?.kull ?? '').trim();
        const table = no ? this.tables.get(no) : undefined;
        if (table && nick) {
          for (let i = 0; i < table.seats.length; i++) {
            if (normalizeNickKey(table.seats[i].nick) === normalizeNickKey(nick)) {
              table.seats[i] = { nick: '', seatType: 'empty' };
            }
          }
        }
        const u = nick ? this.onlineUsers.get(normalizeNickKey(nick)) : undefined;
        if (u && u.masa === no) u.masa = '';
      }
      this.notifyStatus();
      return;
    }

    if (altkmt === 'RBOTEKLE' || altkmt === 'BOTEKLE') {
      for (const item of param) {
        const no = String(item?.no ?? '').trim();
        const yerIdx = Number(item?.yer);
        const botName = String(item?.kull ?? 'Okey Bot').trim();
        const table = no ? this.tables.get(no) : undefined;
        if (table && yerIdx >= 0 && yerIdx <= 3) {
          table.seats[yerIdx] = { nick: botName, seatType: 'robot' };
        }
      }
      this.notifyStatus();
      return;
    }

    if (altkmt === 'BOTCIKART') {
      for (const item of param) {
        const no = String(item?.no ?? '').trim();
        const yerIdx = Number(item?.yer);
        const table = no ? this.tables.get(no) : undefined;
        if (table && yerIdx >= 0 && yerIdx <= 3) {
          table.seats[yerIdx] = { nick: '', seatType: 'empty' };
        }
      }
      this.notifyStatus();
      return;
    }

    if (altkmt === 'BASLATILDI' || altkmt === 'DURDURULDU' || altkmt === 'OYUNBITTI') {
      for (const item of param) {
        const no = String(item?.no ?? '').trim();
        const table = no ? this.tables.get(no) : undefined;
        if (table) {
          table.status = altkmt === 'BASLATILDI' ? 'playing' : 'waiting';
        }
      }
      this.notifyStatus();
      return;
    }

    if (altkmt === 'MASAIZLESAYI') {
      const p0 = param[0];
      const no = String(p0?.no ?? '').trim();
      const table = no ? this.tables.get(no) : undefined;
      if (table) {
        table.spectatorCount = Number(p0?.sayi ?? table.spectatorCount) || 0;
        this.notifyStatus();
      }
      return;
    }

    if (altkmt === 'MMESAJ') {
      const p0 = param[0];
      const sender = String(p0?.kull || '').trim();
      const tableNo = String(p0?.no || '').trim();
      const cleanMsg = decodeHtmlEntities(String(p0?.msj || ''));
      if (!sender || !cleanMsg || normalizeNickKey(sender) === normalizeNickKey(this.botNick)) return;
      if (this.wasRecentlySentByUs(cleanMsg)) return;

      const rank = classifyRank(sender, p0?.yetki, p0?.prem);
      this.pushEvent('table_in', `[Masa #${tableNo}] ${cleanMsg}`, sender);
      this.notifyStatus();
      if (this.modules.tableChatListenEnabled) {
        this.hooks?.onTableMessage?.({ tableNo, user: sender, message: cleanMsg, rank });
      }
    }
  }

  private handleOkeyPacket(altkmt: string, param: Array<Record<string, unknown>>): void {
    if (altkmt === 'ALINANPUANLAR') {
      for (const p of param) {
        const tableNo = String(p?.no || '?');
        const isDuel = String(p?.due || '0') === '1';
        const parts: string[] = [];
        for (const idx of [1, 2, 3, 4]) {
          const n = p?.[`n${idx}`];
          const pts = p?.[`p${idx}`];
          if (typeof n === 'string' && n.trim()) {
            parts.push(`${n.trim()} (${Number(pts) > 0 ? `+${pts}` : String(pts ?? 0)})`);
          }
        }
        if (parts.length > 0) {
          const summary = `${isDuel ? 'Düello' : 'Masa #' + tableNo}: ${parts.join(', ')}`;
          this.pushEvent('score', summary);
          this.hooks?.onScoreEvent?.({ tableNo, summary, isDuel });
        }
      }
      this.notifyStatus();
    }
  }

  private handleServerPacket(altkmt: string, param: Array<Record<string, unknown>>): void {
    if (altkmt === 'TURNUVAMSG') {
      const msg = decodeHtmlEntities(String(param[0]?.mesaj || ''));
      if (msg) {
        const ev = this.pushTournament('message', 'Turnuva Duyurusu', msg);
        this.notifyStatus();
        this.hooks?.onTournamentEvent?.(ev);
      }
      return;
    }

    if (altkmt === 'TURNUVABILDIRIM') {
      for (const item of param) {
        const msg = decodeHtmlEntities(String(item?.mesaj || ''));
        if (msg) {
          const ev = this.pushTournament('notice', 'Turnuva Bildirimi', msg);
          this.hooks?.onTournamentEvent?.(ev);
        }
      }
      this.notifyStatus();
      return;
    }

    if (altkmt === 'TURNUVADURUM') {
      for (const t of param) {
        const name = String(t?.ad || 'Turnuva').trim();
        const status = String(t?.durum || 'aktif').trim();
        const ev = this.pushTournament('status', `Turnuva: ${name}`, `Durum: ${status}`);
        this.hooks?.onTournamentEvent?.(ev);
      }
      this.notifyStatus();
      return;
    }

    if (altkmt === 'TURNUVAESLESMEHAZIRLIK') {
      for (const m of param) {
        const tur = String(m?.tur || '?');
        const masa = m?.masa_no ? `Masa #${m.masa_no}` : 'Masa hazırlanıyor';
        const detail = `${tur}. Tur · ${masa} · ${String(m?.a || '?')} vs ${String(m?.b || 'BAY')}`;
        const ev = this.pushTournament('match', 'Turnuva Eşleşmesi', detail);
        this.hooks?.onTournamentEvent?.(ev);
      }
      this.notifyStatus();
    }
  }

  private evaluateFloodGuard(nick: string, rank: MetarenUserRank): void {
    if (!this.modules.autoFloodGuardEnabled) return;
    if (rank === 'admin') return;

    const key = normalizeNickKey(nick);
    const now = Date.now();
    const windowMs = Math.max(3, this.modules.floodWindowSec) * 1000;
    const prev = (this.floodTracker.get(key) || []).filter((ts) => now - ts <= windowMs);
    prev.push(now);
    this.floodTracker.set(key, prev);

    if (this.floodTracker.size > 300) {
      for (const [k, arr] of this.floodTracker.entries()) {
        const fresh = arr.filter((ts) => now - ts <= windowMs);
        if (fresh.length === 0) this.floodTracker.delete(k);
        else this.floodTracker.set(k, fresh);
      }
    }

    if (prev.length >= this.modules.floodMaxMessages) {
      const lastActed = this.recentFloodActed.get(key) || 0;
      if (now - lastActed < 30_000) return;
      this.recentFloodActed.set(key, now);
      this.floodTracker.set(key, []);

      if (this.adminLevel >= 1 && this.isConnected()) {
        this.sendMuteCommand(
          nick,
          'EKLE',
          'Kale Anti-Flood Kalkanı',
          this.modules.autoMuteMinutes
        );
        this.sendLobbyMessage(
          `🛡️ @${nick}, ardışık flood nedeniyle Kale Kalkanı tarafından ${this.modules.autoMuteMinutes} dk susturuldu.`
        );
      } else {
        this.pushIntel(
          'moderation',
          `Flood Tespiti: ${nick}`,
          `${this.modules.floodWindowSec} sn içinde ${this.modules.floodMaxMessages}+ mesaj gönderdi (bot yetkisi olmadığı için sadece kaydedildi).`,
          nick
        );
      }
    }
  }

  private maybeSendRankWelcome(user: MetarenOnlineUser): void {
    const cfg = this.welcomeConfig;
    const privEnabled = Boolean(this.modules.autoPrivateWelcomeEnabled);
    if ((!cfg.enabled && !privEnabled) || !this.isConnected()) return;

    const allow =
      (user.rank === 'admin' && cfg.adminEnabled) ||
      (user.rank === 'prem' && cfg.premEnabled) ||
      (user.rank === 'member' && cfg.memberEnabled) ||
      (user.rank === 'guest' && cfg.guestEnabled);
    if (cfg.enabled && !allow && !privEnabled) return;

    const key = normalizeNickKey(user.nick);
    const now = Date.now();
    const cooldownMs = Math.max(1, cfg.cooldownMinutes) * 60_000;
    const lastAt = this.recentWelcomeMap.get(key) || 0;
    if (now - lastAt < cooldownMs) return;
    this.recentWelcomeMap.set(key, now);
    if (this.recentWelcomeMap.size > 400) {
      for (const [k, t] of this.recentWelcomeMap.entries()) {
        if (now - t > cooldownMs) this.recentWelcomeMap.delete(k);
      }
    }

    const rankLabel =
      user.rank === 'admin' ? 'Yetkili' : user.rank === 'prem' ? 'Gold Üye' : 'Oyuncu';

    if (cfg.enabled && allow) {
      const msg = (cfg.template || DEFAULT_WELCOME_CONFIG.template)
        .replace(/\{kullanici\}/gi, user.nick)
        .replace(/\{radyo\}/gi, 'Okeysin Radyo')
        .replace(/\{rutbe\}/gi, rankLabel);

      setTimeout(() => {
        if (this.isConnected()) {
          this.sendLobbyMessage(msg);
        }
      }, 1200);
    }

    if (privEnabled) {
      const tpl =
        this.modules.privateWelcomeTemplate ||
        DEFAULT_MODULES_CONFIG.privateWelcomeTemplate ||
        'Merhaba {kullanici}! {radyo} yayınına hoş geldin.';
      const privMsg = tpl
        .replace(/\{kullanici\}/gi, user.nick)
        .replace(/\{radyo\}/gi, 'Okeysin Radyo')
        .replace(/\{rutbe\}/gi, rankLabel);
      setTimeout(() => {
        if (this.isConnected()) {
          this.sendPrivateMessage(user.nick, privMsg);
        }
      }, 1800);
    }
  }

  private rememberOutbound(text: string): void {
    const fp = normalizeNickKey(text).slice(0, 120);
    if (!fp) return;
    const now = Date.now();
    this.recentOutboundSignatures.set(fp, now);
    if (this.recentOutboundSignatures.size > 60) {
      for (const [k, t] of this.recentOutboundSignatures.entries()) {
        if (now - t > 20_000) this.recentOutboundSignatures.delete(k);
      }
    }
  }

  private wasRecentlySentByUs(text: string): boolean {
    const fp = normalizeNickKey(text).slice(0, 120);
    if (!fp) return false;
    const ts = this.recentOutboundSignatures.get(fp);
    return Boolean(ts && Date.now() - ts < 15_000);
  }

  private pushPrivateMessage(
    direction: 'in' | 'out',
    peerNick: string,
    text: string,
    rank?: MetarenUserRank
  ): void {
    const entry: MetarenPrivateMessage = {
      id: `pm-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      direction,
      peerNick,
      rank,
      text: text.slice(0, 360),
      time: nowTimeLabel(),
      timestamp: new Date().toISOString(),
    };
    this.privateMessages.unshift(entry);
    if (this.privateMessages.length > 80) {
      this.privateMessages.length = 80;
    }
  }

  private pushIntel(
    kind: MetarenIntelRecord['kind'],
    title: string,
    detail: string,
    targetNick?: string
  ): void {
    const rec: MetarenIntelRecord = {
      id: `intel-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind,
      targetNick,
      title,
      detail: String(detail || '').slice(0, 320),
      time: nowTimeLabel(),
    };
    this.intelLogs.unshift(rec);
    if (this.intelLogs.length > 50) {
      this.intelLogs.length = 50;
    }
    this.pushEvent('intel', `${title}: ${rec.detail}`, targetNick);
  }

  private pushTournament(
    kind: MetarenTournamentEvent['kind'],
    title: string,
    detail: string
  ): MetarenTournamentEvent {
    const ev: MetarenTournamentEvent = {
      id: `trn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      kind,
      title,
      detail: String(detail || '').slice(0, 260),
      time: nowTimeLabel(),
    };
    this.tournamentEvents.unshift(ev);
    if (this.tournamentEvents.length > 30) {
      this.tournamentEvents.length = 30;
    }
    this.pushEvent('tournament', `${title} — ${ev.detail}`);
    return ev;
  }

  private pushEvent(kind: MetarenEventEntry['kind'], text: string, user?: string): void {
    const entry: MetarenEventEntry = {
      id: `mtr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      time: nowTimeLabel(),
      kind,
      user,
      text: String(text || '').slice(0, 260),
    };
    this.events.unshift(entry);
    if (this.events.length > 60) {
      this.events.length = 60;
    }
  }

  private notifyStatus(): void {
    this.hooks?.onStatusChange?.(this.getStatus());
  }
}

export const metarenClient = new MetarenWsClient({
  siteId: 'site-1',
  siteLabel: 'Ana Site',
  syncOutbound: true,
});

const METAREN_STORE_DIR = path.resolve(process.cwd(), 'data');
const METAREN_STORE_PATH = path.join(METAREN_STORE_DIR, 'metaren-sites.json');

export class MetarenSiteManager {
  private slots = new Map<string, MetarenWsClient>();
  private activeSiteId = 'site-1';
  private seq = 1;
  private onSiteCreatedCb: ((client: MetarenWsClient) => void) | null = null;
  private bootConnected = false;

  constructor(primaryClient: MetarenWsClient) {
    primaryClient.setOnPersistChange(() => this.saveToDisk());
    this.slots.set(primaryClient.getSiteId(), primaryClient);
    this.loadFromDisk();
  }

  public saveToDisk(): void {
    try {
      fs.mkdirSync(METAREN_STORE_DIR, { recursive: true });
      const payload: PersistedMetarenStore = {
        version: 1,
        activeSiteId: this.getActiveSiteId(),
        seq: this.seq,
        updatedAt: new Date().toISOString(),
        sites: Array.from(this.slots.values()).map((c) => c.exportPersistedRecord(true)),
      };
      const tmpPath = `${METAREN_STORE_PATH}.tmp`;
      fs.writeFileSync(tmpPath, JSON.stringify(payload, null, 2), 'utf8');
      fs.renameSync(tmpPath, METAREN_STORE_PATH);
    } catch (err) {
      console.warn('[metaren store] JSON dosyasına kaydedilemedi:', err);
    }
  }

  private loadFromDisk(): void {
    try {
      if (!fs.existsSync(METAREN_STORE_PATH)) {
        this.saveToDisk();
        return;
      }
      const raw = fs.readFileSync(METAREN_STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<PersistedMetarenStore>;
      if (!parsed || !Array.isArray(parsed.sites) || parsed.sites.length === 0) return;

      this.slots.clear();
      let maxNum = 1;
      for (const rec of parsed.sites.slice(0, 12)) {
        if (!rec || typeof rec !== 'object') continue;
        const siteId =
          typeof rec.siteId === 'string' && rec.siteId.trim()
            ? rec.siteId.trim().slice(0, 32)
            : `site-${this.slots.size + 1}`;
        const m = siteId.match(/^site-(\d+)$/);
        if (m) maxNum = Math.max(maxNum, Number(m[1]) || 1);

        const rawLabel = typeof rec.label === 'string' ? rec.label.trim() : '';
        const label =
          rawLabel === 'Ana Site (Okeysin)'
            ? 'Ana Site'
            : rawLabel || (siteId === 'site-1' ? 'Ana Site' : `Site #${maxNum}`);

        const urlCheck = rec.wssUrl ? validateMetarenWssUrl(rec.wssUrl) : { ok: false as const };
        const client = new MetarenWsClient({
          siteId,
          siteLabel: label.slice(0, 48),
          syncOutbound: rec.syncOutbound !== false,
          wssUrl: urlCheck.ok ? urlCheck.normalized : 'wss://okeysin.mtroyun.com:19052',
          botNick: typeof rec.botNick === 'string' ? rec.botNick.trim().slice(0, 40) : '',
          userHash: typeof rec.userHash === 'string' ? rec.userHash.trim().slice(0, 128) : '',
          finger: typeof rec.finger === 'string' && rec.finger.trim() ? rec.finger.trim().slice(0, 128) : '0',
          autoReconnect: rec.autoReconnect !== false,
          autoConnectOnBoot: Boolean(rec.autoConnectOnBoot),
          welcomeConfig: rec.welcomeConfig,
          modules: rec.modules,
        });
        client.setOnPersistChange(() => this.saveToDisk());
        this.slots.set(siteId, client);
      }

      if (this.slots.size === 0) {
        metarenClient.setOnPersistChange(() => this.saveToDisk());
        this.slots.set(metarenClient.getSiteId(), metarenClient);
      }

      this.seq = Math.max(maxNum, Number(parsed.seq) || 1);
      if (typeof parsed.activeSiteId === 'string' && this.slots.has(parsed.activeSiteId)) {
        this.activeSiteId = parsed.activeSiteId;
      } else {
        this.activeSiteId = this.slots.keys().next().value || 'site-1';
      }
    } catch (err) {
      console.warn('[metaren store] JSON dosyasından yüklenemedi:', err);
    }
  }

  public autoConnectBootSites(): void {
    if (this.bootConnected) return;
    this.bootConnected = true;
    for (const client of this.slots.values()) {
      if (client.isAutoConnectOnBoot() && client.hasStoredHash()) {
        const st = client.getStatus();
        if (st.botNick && st.wssUrl) {
          client.connect({
            wssUrl: st.wssUrl,
            botNick: st.botNick,
            autoReconnect: true,
            autoConnectOnBoot: true,
          });
        }
      }
    }
  }

  public exportJsonSnapshot(includeUserHash = false): {
    version: number;
    activeSiteId: string;
    exportedAt: string;
    sites: PersistedMetarenSiteRecord[];
  } {
    return {
      version: 1,
      activeSiteId: this.getActiveSiteId(),
      exportedAt: new Date().toISOString(),
      sites: Array.from(this.slots.values()).map((c) => c.exportPersistedRecord(includeUserHash)),
    };
  }

  public importJsonConfig(
    rawPayload: unknown
  ):
    | { ok: true; importedCount: number; state: MetarenMultiSiteState; status: MetarenStatusSnapshot }
    | { ok: false; error: string } {
    if (!rawPayload || typeof rawPayload !== 'object') {
      return { ok: false, error: 'Geçersiz JSON formatı.' };
    }
    const obj = rawPayload as Record<string, unknown>;

    // Support OyunCast single-site JSON ({ botnick, userhash, url, finger })
    if (
      typeof obj.botnick === 'string' ||
      typeof obj.userhash === 'string' ||
      typeof obj.url === 'string'
    ) {
      const target = this.getClient();
      const patchRes = target.updateSiteMeta({
        label: typeof obj.label === 'string' && obj.label.trim() ? obj.label : undefined,
        wssUrl: typeof obj.url === 'string' ? obj.url : undefined,
        botNick: typeof obj.botnick === 'string' ? obj.botnick : undefined,
        userHash: typeof obj.userhash === 'string' ? obj.userhash : undefined,
        finger: typeof obj.finger === 'string' ? obj.finger : undefined,
      });
      if (!patchRes.ok) return patchRes;
      this.saveToDisk();
      return {
        ok: true,
        importedCount: 1,
        state: this.getMultiSiteState(true),
        status: target.getStatus(),
      };
    }

    // Support multi-site JSON store ({ sites: [...] })
    const sitesList = Array.isArray(obj.sites) ? obj.sites : null;
    if (!sitesList || sitesList.length === 0) {
      return { ok: false, error: 'JSON içinde geçerli site listesi bulunamadı.' };
    }

    let imported = 0;
    for (const item of sitesList.slice(0, 12)) {
      if (!item || typeof item !== 'object') continue;
      const rec = item as Partial<PersistedMetarenSiteRecord>;
      const targetId = typeof rec.siteId === 'string' ? rec.siteId.trim() : '';
      const existing = targetId ? this.slots.get(targetId) : undefined;
      if (existing) {
        const res = existing.updateSiteMeta({
          label: typeof rec.label === 'string' && rec.label.trim() ? rec.label : undefined,
          syncOutbound: typeof rec.syncOutbound === 'boolean' ? rec.syncOutbound : undefined,
          wssUrl: typeof rec.wssUrl === 'string' ? rec.wssUrl : undefined,
          botNick: typeof rec.botNick === 'string' ? rec.botNick : undefined,
          userHash: typeof rec.userHash === 'string' ? rec.userHash : undefined,
          finger: typeof rec.finger === 'string' ? rec.finger : undefined,
          autoReconnect: typeof rec.autoReconnect === 'boolean' ? rec.autoReconnect : undefined,
          autoConnectOnBoot:
            typeof rec.autoConnectOnBoot === 'boolean' ? rec.autoConnectOnBoot : undefined,
        });
        if (!res.ok) return res;
        if (rec.welcomeConfig) existing.updateWelcomeConfig(rec.welcomeConfig);
        if (rec.modules) existing.updateModuleConfig(rec.modules);
        imported += 1;
      } else {
        const addRes = this.addSite({
          label: typeof rec.label === 'string' ? rec.label : undefined,
          wssUrl: typeof rec.wssUrl === 'string' ? rec.wssUrl : undefined,
          botNick: typeof rec.botNick === 'string' ? rec.botNick : undefined,
          userHash: typeof rec.userHash === 'string' ? rec.userHash : undefined,
          finger: typeof rec.finger === 'string' ? rec.finger : undefined,
          syncOutbound: rec.syncOutbound !== false,
        });
        if (addRes.ok) {
          const addedClient = this.getClient(addRes.siteId);
          if (typeof rec.autoConnectOnBoot === 'boolean') {
            addedClient.updateSiteMeta({ autoConnectOnBoot: rec.autoConnectOnBoot });
          }
          if (rec.welcomeConfig) addedClient.updateWelcomeConfig(rec.welcomeConfig);
          if (rec.modules) addedClient.updateModuleConfig(rec.modules);
          imported += 1;
        }
      }
    }

    if (typeof obj.activeSiteId === 'string' && this.slots.has(obj.activeSiteId)) {
      this.activeSiteId = obj.activeSiteId;
    }
    this.saveToDisk();

    return {
      ok: true,
      importedCount: imported,
      state: this.getMultiSiteState(true),
      status: this.getClient().getStatus(),
    };
  }

  public setOnSiteCreated(cb: (client: MetarenWsClient) => void): void {
    this.onSiteCreatedCb = cb;
    for (const client of this.slots.values()) {
      cb(client);
    }
  }

  public getActiveSiteId(): string {
    if (!this.slots.has(this.activeSiteId)) {
      const first = this.slots.keys().next().value;
      if (first) this.activeSiteId = first;
    }
    return this.activeSiteId;
  }

  public setActiveSiteId(siteId: string): boolean {
    if (!this.slots.has(siteId)) return false;
    this.activeSiteId = siteId;
    this.saveToDisk();
    return true;
  }

  public getClient(siteId?: string): MetarenWsClient {
    if (siteId && this.slots.has(siteId)) {
      return this.slots.get(siteId)!;
    }
    return this.slots.get(this.getActiveSiteId()) || metarenClient;
  }

  public getPreferredConnectedClient(siteId?: string): MetarenWsClient {
    const requested = this.getClient(siteId);
    if (requested.isConnected()) return requested;
    for (const c of this.slots.values()) {
      if (c.isConnected()) return c;
    }
    return requested;
  }

  public listClients(): MetarenWsClient[] {
    return Array.from(this.slots.values());
  }

  public hasAnyConnected(): boolean {
    for (const c of this.slots.values()) {
      if (c.isConnected()) return true;
    }
    return false;
  }

  public getMultiSiteState(includeSnapshots = false): MetarenMultiSiteState {
    const activeId = this.getActiveSiteId();
    const sites: MetarenSiteSummary[] = [];
    const snapshots: Record<string, MetarenStatusSnapshot> = {};

    for (const [id, client] of this.slots.entries()) {
      const st = client.getStatus();
      sites.push({
        siteId: id,
        label: st.siteLabel || id,
        syncOutbound: st.syncOutbound !== false,
        state: st.state,
        connected: st.connected,
        wssUrl: st.wssUrl,
        botNick: st.botNick,
        hasUserHash: st.hasUserHash,
        autoConnectOnBoot: Boolean(st.autoConnectOnBoot),
        onlineTotal: st.onlineCounts.total,
        pingMs: st.pingMs,
        lastError: st.lastError,
      });
      if (includeSnapshots) {
        snapshots[id] = st;
      }
    }

    return includeSnapshots
      ? { activeSiteId: activeId, sites, snapshots }
      : { activeSiteId: activeId, sites };
  }

  public addSite(input?: {
    label?: string;
    wssUrl?: string;
    botNick?: string;
    userHash?: string;
    finger?: string;
    syncOutbound?: boolean;
  }):
    | { ok: true; siteId: string; status: MetarenStatusSnapshot; state: MetarenMultiSiteState }
    | { ok: false; error: string } {
    if (this.slots.size >= 12) {
      return { ok: false, error: 'En fazla 12 çoklu site slotu eklenebilir.' };
    }

    const rawUrl = (input?.wssUrl || '').trim();
    let normalizedUrl = 'wss://okeysin.mtroyun.com:19052';
    if (rawUrl) {
      const check = validateMetarenWssUrl(rawUrl);
      if (!check.ok) return { ok: false, error: check.error };
      normalizedUrl = check.normalized;
    }

    this.seq += 1;
    let siteId = `site-${this.seq}`;
    while (this.slots.has(siteId)) {
      this.seq += 1;
      siteId = `site-${this.seq}`;
    }

    const label = (input?.label || `Site #${this.seq}`).trim().slice(0, 48);
    const client = new MetarenWsClient({
      siteId,
      siteLabel: label,
      syncOutbound: input?.syncOutbound !== false,
      wssUrl: normalizedUrl,
      botNick: (input?.botNick || '').trim().slice(0, 40),
      userHash: (input?.userHash || '').trim().slice(0, 128),
      finger: (input?.finger || '0').trim().slice(0, 128),
    });
    client.setOnPersistChange(() => this.saveToDisk());

    this.slots.set(siteId, client);
    this.activeSiteId = siteId;
    this.onSiteCreatedCb?.(client);
    this.saveToDisk();

    return {
      ok: true,
      siteId,
      status: client.getStatus(),
      state: this.getMultiSiteState(true),
    };
  }

  public cloneSite(
    sourceSiteId?: string,
    newLabel?: string
  ):
    | { ok: true; siteId: string; status: MetarenStatusSnapshot; state: MetarenMultiSiteState }
    | { ok: false; error: string } {
    if (this.slots.size >= 12) {
      return { ok: false, error: 'En fazla 12 çoklu site slotu eklenebilir.' };
    }
    const source = this.getClient(sourceSiteId);
    const tpl = source.exportCloneTemplate();

    this.seq += 1;
    let siteId = `site-${this.seq}`;
    while (this.slots.has(siteId)) {
      this.seq += 1;
      siteId = `site-${this.seq}`;
    }

    const label = (newLabel || `${source.getSiteLabel()} (Kopya ${this.seq})`)
      .trim()
      .slice(0, 48);

    const client = new MetarenWsClient({
      siteId,
      siteLabel: label,
      syncOutbound: tpl.syncOutbound,
      wssUrl: tpl.wssUrl,
      botNick: tpl.botNick,
      userHash: tpl.userHash,
      finger: tpl.finger,
      welcomeConfig: tpl.welcomeConfig,
      modules: tpl.modules,
    });
    client.setOnPersistChange(() => this.saveToDisk());

    this.slots.set(siteId, client);
    this.activeSiteId = siteId;
    this.onSiteCreatedCb?.(client);
    this.saveToDisk();

    return {
      ok: true,
      siteId,
      status: client.getStatus(),
      state: this.getMultiSiteState(true),
    };
  }

  public updateSiteMeta(
    siteId: string,
    patch: {
      label?: string;
      syncOutbound?: boolean;
      wssUrl?: string;
      botNick?: string;
      userHash?: string;
      finger?: string;
      autoReconnect?: boolean;
      autoConnectOnBoot?: boolean;
    }
  ):
    | { ok: true; status: MetarenStatusSnapshot; state: MetarenMultiSiteState }
    | { ok: false; error: string } {
    const client = this.slots.get(siteId);
    if (!client) {
      return { ok: false, error: 'Belirtilen site slotu bulunamadı.' };
    }
    const res = client.updateSiteMeta(patch);
    if (!res.ok) return res;
    this.saveToDisk();
    return {
      ok: true,
      status: client.getStatus(),
      state: this.getMultiSiteState(true),
    };
  }

  public removeSite(
    siteId: string
  ): { ok: true; activeSiteId: string; state: MetarenMultiSiteState } | { ok: false; error: string } {
    if (this.slots.size <= 1) {
      return { ok: false, error: 'En az bir site slotu kalmalıdır.' };
    }
    const client = this.slots.get(siteId);
    if (!client) {
      return { ok: false, error: 'Silinecek site slotu bulunamadı.' };
    }
    client.disconnect();
    this.slots.delete(siteId);
    if (this.activeSiteId === siteId) {
      const next = this.slots.keys().next().value;
      if (next) this.activeSiteId = next;
    }
    this.saveToDisk();
    return {
      ok: true,
      activeSiteId: this.getActiveSiteId(),
      state: this.getMultiSiteState(true),
    };
  }

  public broadcastOutbound(
    text: string,
    kind: string,
    specificSiteId?: string
  ): { deliveredCount: number; siteIds: string[] } {
    const deliveredIds: string[] = [];
    if (specificSiteId && this.slots.has(specificSiteId)) {
      const target = this.slots.get(specificSiteId)!;
      if (target.isConnected()) {
        const sent =
          kind === 'global_announce' && target.getStatus().adminLevel >= 1
            ? target.sendGlobalMessage(text, true)
            : target.sendLobbyMessage(text);
        if (sent) deliveredIds.push(specificSiteId);
      }
      return { deliveredCount: deliveredIds.length, siteIds: deliveredIds };
    }

    for (const [id, client] of this.slots.entries()) {
      if (!client.isConnected() || !client.isSyncOutboundEnabled()) continue;
      const sent =
        kind === 'global_announce' && client.getStatus().adminLevel >= 1
          ? client.sendGlobalMessage(text, true)
          : client.sendLobbyMessage(text);
      if (sent) deliveredIds.push(id);
    }

    return { deliveredCount: deliveredIds.length, siteIds: deliveredIds };
  }
}

export const metarenManager = new MetarenSiteManager(metarenClient);

