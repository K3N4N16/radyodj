import type http from 'node:http';
import { GoogleGenAI, Modality } from '@google/genai';
import WebSocket, { WebSocketServer } from 'ws';
import { apiKeyPool } from './apiKeyPool';
import { getAuthStatusSnapshot, verifyShortSseTicket } from './auth';
import { featuresFor } from './modules';
import { broadcaster } from './broadcaster';
import { GEM_DIALECT_OPTIONS, GEM_EMOTION_OPTIONS, GEMINI_VOICES } from '../src/constants/defaults';

const LIVE_MODEL = 'gemini-4-live';
const MAX_JSON_MESSAGE_BYTES = 256 * 1024;
const MAX_BINARY_MIX_BYTES = 256 * 1024;
const MAX_RECENT_TURNS = 24;
const MAX_SHOW_TOPICS = 16;
const MAX_FAILOVER_RETRIES = 20;

export interface LivePersonaPayload {
  gemId?: string;
  name?: string;
  role?: string;
  voiceName?: string;
  emotionTone?: string;
  dialectStyle?: string;
  ttsStyle?: string;
  systemInstruction?: string;
  customRules?: string;
  stationName?: string;
  hostName?: string;
  // Autonomous 2-hour radio show context
  showMode?: 'solo' | 'duo';
  showStyle?: string;
  showTheme?: string;
  durationMinutes?: number;
  remainingMinutes?: number;
  closingScript?: string;
  activePlaylistName?: string;
  activeGenre?: string;
  activeTrackTitle?: string;
  activeTrackArtist?: string;
  activeTrackRequester?: string;
  activeTrackDedication?: string;
  nextTrackTitle?: string;
  nextTrackArtist?: string;
  nextTrackRequester?: string;
  nextTrackDedication?: string;
  upcomingQueue?: Array<{ title: string; requester: string; dedication?: string }>;
  recentLobbyMessages?: Array<{ user: string; text: string }>;
  usedSegments?: string[];
  customTopics?: string[];
  continuityNotes?: string;
  autoReconnect?: boolean;
}

interface ClientLiveMessage {
  type: 'start' | 'audio' | 'context' | 'text' | 'stop' | 'ping';
  persona?: LivePersonaPayload;
  data?: string;
  text?: string;
  speaker?: string;
  segmentTag?: string;
}

interface LiveSessionLike {
  sendRealtimeInput: (params: {
    audio?: { data: string; mimeType: string };
    text?: string;
  }) => void;
  sendClientContent?: (params: {
    turns?: Array<{ role: string; parts: Array<{ text: string }> }>;
    turnComplete?: boolean;
  }) => void;
  sendContextUpdate?: (params: { systemInstruction?: string }) => void;
  close?: () => void;
}

const VALID_VOICE_NAMES = new Set<string>(GEMINI_VOICES.map((v) => v.id));

const SHOW_STYLE_DIRECTIVES: Record<string, string> = {
  otomatik_karma:
    'Dinamik Karma Yayın Modu: Çalan şarkının türüne, saate ve lobinin enerjisine göre doğal şekil al. Bazen esprili fıkra ve muziplik yap, bazen kısa bilge hikaye veya ders verici anekdot anlat, slow/duygusal parçalarda şiir mısrası dokuyup şarkıya hafif eşlik et, lobideki sohbete tatlı tatlı sataş.',
  espri_fikra:
    'Espri & Fıkra Modu: Hazırcevap, neşeli, zekice espriler ve kısa temiz Türkçe fıkralar anlatarak dinleyicileri ve lobiyi gülümset. Uzun uzadıya değil, vurucu ve ritmik anlat.',
  hikaye_anlatici:
    'Hikaye & Bilgelik Modu: Sıcak bir anlatıcı gibi kısa, etkileyici hikayeler, hayat dersleri, insanlık anekdotları ve bilgece sözler paylaş; sonunda dinleyiciyi düşündüren yumuşak bir bağla şarkıya geç.',
  siir_romantik:
    'Şiir & Duygulu Gece Modu: Yumuşak, içten ve dokunaklı bir sesle kısa şiir mısraları oku, aşk ve nostalji üzerine kalbe dokunan cümleler kur, şarkı sözlerine duygusal eşlik et.',
  muzip_simarik:
    'Muzip, Şımarık & Sataşmalı Mod: Sohbet modundaki gibi enerjik, tatlı şımarık, lobideki dinleyicilere adlarıyla hafif takılan, hazırcevap ve kıpır kıpır bir radyo yıldızı gibi konuş.',
  sarki_eslik:
    'Şarkıya Eşlik & Mırıldanma Modu: Çalan şarkının ruhuna ve nakarat atmosferine uyum sağla; şarkı girişlerinde ve geçişlerinde hafif tempo tutup sözlerden ilham alarak ritmik eşlik et ve parça hakkında keyifli yorum yap.',
  bilge_sohbet:
    'Bilge Anlatıcı & Derin Sohbet Modu: Tok, dingin, gönlü bol ve tecrübeli bir dost gibi konuş; atasözleri, düşündüren öğütler ve ruhu dinlendiren sohbetler sun.',
};

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/\0/g, '').trim().slice(0, maxLen);
}

function sanitizeVoiceName(raw?: string): string {
  const cleaned = sanitizeText(raw, 40);
  if (VALID_VOICE_NAMES.has(cleaned)) return cleaned;
  return 'Kore';
}

function buildLiveSystemInstruction(
  persona: LivePersonaPayload,
  recentTurns: Array<{ speaker: string; text: string }>,
  usedSegments: string[],
  greetedUsers: string[]
): string {
  const station = sanitizeText(persona.stationName, 80) || 'Okeysin Radyo';
  const hostName = sanitizeText(persona.hostName, 60) || 'Patron';
  const name = sanitizeText(persona.name, 60) || 'Canlı Sunucu';
  const role = sanitizeText(persona.role, 120) || 'Profesyonel radyo programcısı ve canlı sunucu';
  const ttsStyle = sanitizeText(persona.ttsStyle, 220);
  const baseInstruction = sanitizeText(persona.systemInstruction, 2600);
  const customRules = sanitizeText(persona.customRules, 1400);
  const showTheme = sanitizeText(persona.showTheme, 200);
  const showMode = persona.showMode === 'duo' ? 'duo' : 'solo';
  const showStyleKey = sanitizeText(persona.showStyle, 40) || 'otomatik_karma';
  const styleDirective =
    SHOW_STYLE_DIRECTIVES[showStyleKey] || SHOW_STYLE_DIRECTIVES.otomatik_karma;

  const emotionOpt = GEM_EMOTION_OPTIONS.find((e) => e.id === persona.emotionTone);
  const dialectOpt = GEM_DIALECT_OPTIONS.find((d) => d.id === persona.dialectStyle);

  const sections: string[] = [
    `Sen "${station}" radyosunun canlı yayın programcısı ve sunucusu "${name}" karakterisin.`,
    `Rolün: ${role}.`,
    showMode === 'duo'
      ? `AKTİF YAYIN DURUMU: İKİLİ CANLI YAYIN! Mikrofondaki patronun (${hostName}) şu an canlı yayında seninle birlikte. Patron konuşurken sözünü kesme, paslaş, sorularına veya esprilerine anında sıcak tepki ver, topu gerektiğinde ${hostName} ve lobiye pasla.`
      : `AKTİF YAYIN DURUMU: SOLO OTONOM YAYIN! Şu an mikrofon ${hostName} tarafından kapalı; tüm programı tek başına profesyonel bir radyo DJ'i ve podcast sunucusu gibi akıcı, sürükleyici ve enerjik biçimde yönetiyorsun. Şarkıları, istekleri, armağanları ve lobi sohbetini harmanlayarak yayını canlı tut.`,
    `YAYIN STİLİ & FORMATI:\n${styleDirective}`,
  ];

  if (showTheme) {
    sections.push(`Bugünkü Programın Konsepti / Ana Konusu: ${showTheme}`);
  }

  if (typeof persona.durationMinutes === 'number' && persona.durationMinutes > 0) {
    const rem =
      typeof persona.remainingMinutes === 'number'
        ? Math.max(0, Math.round(persona.remainingMinutes))
        : persona.durationMinutes;
    const phaseNote =
      rem <= 5
        ? 'Yayın son 5 dakikasında! Dinleyicilere teşekkür edip duygulu ve sıcak bir kapanış havasına gir.'
        : rem <= 15
        ? 'Yayının final bölümüne yaklaşıyoruz; keyifli bir özet yapıp son istekleri selamlayabilirsin.'
        : 'Program akışı tam gaz sürüyor; tempoyu dengeli ve canlı tut.';
    sections.push(
      `Program Süresi: Toplam ${persona.durationMinutes} dk · Kalan süre: yaklaşık ${rem} dk. ${phaseNote}`
    );
  }

  if (emotionOpt) {
    sections.push(`Duygu & Tonlama: ${emotionOpt.label} — ${emotionOpt.ttsDirective}.`);
  }
  if (dialectOpt && dialectOpt.id !== 'istanbul') {
    sections.push(
      `Şive / Ağız Özelliği: ${dialectOpt.label} (${dialectOpt.shortDesc}). Doğal ve samimi şekilde bu ağız tadıyla konuş.`
    );
  } else if (dialectOpt) {
    sections.push(`Şive / Diksiyon: ${dialectOpt.label} (${dialectOpt.shortDesc}).`);
  }
  if (ttsStyle) {
    sections.push(`Ses Stili Notu: ${ttsStyle}`);
  }
  if (baseInstruction) {
    sections.push(`Seçili Gem Karakter Talimatı:\n${baseInstruction}`);
  }
  if (customRules) {
    sections.push(`Özel Canlı Yayın Kuralları:\n${customRules}`);
  }
  if (Array.isArray(persona.customTopics) && persona.customTopics.length > 0) {
    const cleanTopics = persona.customTopics
      .map((t) => sanitizeText(t, 140))
      .filter(Boolean)
      .slice(0, 12);
    if (cleanTopics.length > 0) {
      sections.push(
        `ŞARKI ARALARINDA DEĞİNİLECEK ÖZEL KONULAR (sırayla, doğal ve tekrarsız şekilde işle):\n${cleanTopics
          .map((t, i) => `  ${i + 1}. ${t}`)
          .join('\n')}`
      );
    }
  }

  // Real studio playback & queue context
  const studioLines: string[] = [];
  if (persona.activePlaylistName) {
    studioLines.push(
      `Aktif Çalma Listesi: ${sanitizeText(persona.activePlaylistName, 120)}${
        persona.activeGenre ? ` (${sanitizeText(persona.activeGenre, 40)})` : ''
      }`
    );
  }
  if (persona.activeTrackTitle) {
    const artistPart = persona.activeTrackArtist
      ? `${sanitizeText(persona.activeTrackArtist, 80)} - `
      : '';
    studioLines.push(`Şu An Çalan Şarkı: ${artistPart}${sanitizeText(persona.activeTrackTitle, 140)}`);
  }
  if (persona.activeTrackRequester) {
    studioLines.push(`İsteyen Dinleyici: ${sanitizeText(persona.activeTrackRequester, 60)}`);
  }
  if (persona.activeTrackDedication) {
    studioLines.push(`Armağan / Not: ${sanitizeText(persona.activeTrackDedication, 220)}`);
  }
  if (persona.nextTrackTitle) {
    const nextArtistPart = persona.nextTrackArtist
      ? `${sanitizeText(persona.nextTrackArtist, 80)} - `
      : '';
    const nextReqPart = persona.nextTrackRequester
      ? ` (İsteyen: ${sanitizeText(persona.nextTrackRequester, 60)})`
      : '';
    const nextDedPart = persona.nextTrackDedication
      ? ` [Armağan: ${sanitizeText(persona.nextTrackDedication, 120)}]`
      : '';
    studioLines.push(
      `Bir Sonraki Çalacak Şarkı / İstek: ${nextArtistPart}${sanitizeText(persona.nextTrackTitle, 140)}${nextReqPart}${nextDedPart}`
    );
  }
  if (Array.isArray(persona.upcomingQueue) && persona.upcomingQueue.length > 0) {
    const qLines = persona.upcomingQueue.slice(0, 5).map((q, idx) => {
      const ded = q.dedication ? ` [Armağan: ${sanitizeText(q.dedication, 80)}]` : '';
      return `  ${idx + 1}. ${sanitizeText(q.title, 110)} (İsteyen: ${sanitizeText(q.requester, 40)})${ded}`;
    });
    studioLines.push(`Sıradaki İstekler:\n${qLines.join('\n')}`);
  }
  if (studioLines.length > 0) {
    sections.push(`STÜDYO CANLI YAYIN AKIŞI:\n${studioLines.join('\n')}`);
  }

  if (Array.isArray(persona.recentLobbyMessages) && persona.recentLobbyMessages.length > 0) {
    const lobbyLines = persona.recentLobbyMessages
      .slice(-10)
      .map((m) => `- ${sanitizeText(m.user, 40)}: ${sanitizeText(m.text, 220)}`)
      .filter((line) => line.length > 4);
    if (lobbyLines.length > 0) {
      sections.push(`LOBİDEN SON MESAJLAR:\n${lobbyLines.join('\n')}`);
    }
  }

  if (greetedUsers.length > 0) {
    sections.push(
      `Az önce zaten selam verdiğin dinleyiciler (tekrar hoş geldin deme, sohbeti geliştir): ${greetedUsers
        .slice(-12)
        .join(', ')}`
    );
  }

  if (usedSegments.length > 0) {
    sections.push(
      `Bu yayında az önce kullandığın segmentler / konular (tekrar etme, yeni içerik üret):\n- ${usedSegments
        .slice(-MAX_SHOW_TOPICS)
        .join('\n- ')}`
    );
  }

  if (recentTurns.length > 0) {
    const historyLines = recentTurns
      .slice(-14)
      .map((t) => `${t.speaker}: ${t.text}`)
      .join('\n');
    sections.push(
      `YAYIN HAFIZASI (Bağlantı yenilense bile tekrar selamlamadan akışı kaldığı yerden sürdür):\n${historyLines}`
    );
  }

  const continuityNotes = sanitizeText(persona.continuityNotes, 1400);
  if (continuityNotes) {
    sections.push(
      `ÖNCEKİ YAYIN NOTLARI (Az önce konuştukların — tekrar selamlamadan, aynı ses ve aynı samimi enerjiyle kaldığın yerden devam et):\n${continuityNotes}`
    );
  }

  sections.push(
    [
      'PROFESYONEL CANLI RADYO KURALLARI:',
      '- Daima Türkçe konuş; akıcı, sıcak, samimi ve canlı radyo temposuna uygun ol.',
      '- KİŞİLİK VE SES TUTARLILIĞI: Seçili isim, şive, duygu ve konuşma tarzını yayın boyunca ASLA bozma; her anonsunda ve sohbetinde birebir aynı radyo karakteri ol.',
      '- ŞARKI & SÖZ RUHU: Çalan şarkının türünü, hikayesini, duygusal temasını ve nakarat atmosferini doğal anlatımla harmanla; bildiğin şarkılarda temaya uygun duygulu yorumlar yap ve bir sonraki şarkıyı/isteği de merak uyandırarak duyur.',
      '- LOBİ HARMANLAMA: Birden fazla lobi mesajı özet halinde geldiğinde hepsini tek tek papağan gibi okuma; ilginç olanları harmanlayıp sıcak esprilerle tek akıcı sohbete dönüştür.',
      '- İkili yayında 1–3 cümlelik seri paslaşmalar yap; solo şov anonslarında 3–6 cümlelik keyifli mini segmentler sun ve müziğin akışını boğma.',
      '- Asla yıldız (*), köşeli parantez ([...]), markdown, emoji adı veya sahne direktifi okuma.',
      '- Kendini asla yapay zeka, bot veya dil modeli olarak tanıtma; gerçek bir canlı radyo programcısı gibi davran.',
      '- Bağlantı yenilemesi olduğunda "tekrar bağlandım" ya da "selamlar baştan" DEME; yayını hiç kesilmemiş gibi aynı ses ve enerjiyle sürdür.',
    ].join('\n')
  );

  return sections.join('\n\n');
}

function safeSendJson(ws: WebSocket, payload: Record<string, unknown>): void {
  if (ws.readyState === WebSocket.OPEN) {
    try {
      ws.send(JSON.stringify(payload));
    } catch {
      // ignore send errors on closing socket
    }
  }
}

export function getLiveVoicesCatalog() {
  const pool = apiKeyPool.getStatus();
  return {
    model: LIVE_MODEL,
    voices: GEMINI_VOICES.map((v) => ({
      id: v.id,
      label: v.label,
    })),
    pool: {
      configuredCount: pool.configuredCount,
      readyCount: pool.readyCount,
      cooldownCount: pool.cooldownCount,
      invalidCount: pool.invalidCount,
      activeSlotIndex: pool.activeSlotIndex,
    },
  };
}

function extractTicketFromUrl(rawUrl: string | undefined): string {
  if (!rawUrl) return '';
  try {
    const parsed = new URL(rawUrl, 'http://localhost');
    return parsed.searchParams.get('ticket') || '';
  } catch {
    return '';
  }
}

function writeUnauthorizedAndDestroy(socket: import('node:stream').Duplex): void {
  try {
    socket.write('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
  } catch {
    // ignore
  }
  socket.destroy();
}

export function attachGeminiLiveRelay(server: http.Server): void {
  const liveWss = new WebSocketServer({
    noServer: true,
    maxPayload: MAX_JSON_MESSAGE_BYTES,
  });

  const mixWss = new WebSocketServer({
    noServer: true,
    maxPayload: MAX_BINARY_MIX_BYTES,
  });

  server.on('upgrade', (req, socket, head) => {
    const urlPath = (req.url || '').split('?')[0];
    if (urlPath !== '/api/live/ws' && urlPath !== '/api/live/mix-ws') {
      return;
    }

    const ticket = extractTicketFromUrl(req.url);
    const verified = verifyShortSseTicket(ticket);
    if (!verified || !featuresFor(verified.sub, getAuthStatusSnapshot().configuredUsernameHint || '').includes('broadcast')) {
      writeUnauthorizedAndDestroy(socket);
      return;
    }

    if (urlPath === '/api/live/ws') {
      liveWss.handleUpgrade(req, socket, head, (ws) => {
        liveWss.emit('connection', ws, req);
      });
    } else {
      mixWss.handleUpgrade(req, socket, head, (ws) => {
        mixWss.emit('connection', ws, req);
      });
    }
  });

  // 1) Browser mixed 44.1kHz stereo s16le PCM -> SHOUTcast broadcaster
  mixWss.on('connection', (ws) => {
    broadcaster.setLiveMixActive(true, 'Canlı Otonom Yayın (Müzik + Patron + Gemini Live)');
    safeSendJson(ws, { type: 'mixReady', active: true });

    ws.on('message', (raw, isBinary) => {
      if (!isBinary) return;
      const buf = Buffer.isBuffer(raw)
        ? raw
        : Array.isArray(raw)
        ? Buffer.concat(raw)
        : Buffer.from(raw);
      if (buf.length > 0 && buf.length <= MAX_BINARY_MIX_BYTES) {
        broadcaster.pushLiveMixPcm(buf);
      }
    });

    ws.on('close', () => {
      broadcaster.setLiveMixActive(false);
    });

    ws.on('error', () => {
      broadcaster.setLiveMixActive(false);
    });
  });

  // 2) Browser <-> Server <-> Gemini Live (gemini-4-live) with 2-hour continuity & pool failover
  liveWss.on('connection', (clientWs) => {
    let closedByClient = false;
    let activeSession: LiveSessionLike | null = null;
    let activeSlotIndex: number | null = null;
    let activeSlotLabel = '';
    let activePersona: LivePersonaPayload = {};
    let currentVoice = 'Kore';
    let sessionGeneration = 0;
    let isReconnecting = false;
    let reconnectCount = 0;
    const recentTurns: Array<{ speaker: string; text: string }> = [];
    const usedSegments: string[] = [];
    const greetedUsers: string[] = [];
    let pendingInputText = '';
    let pendingOutputText = '';
    const triedSlotsInBurst = new Set<number>();

    const recordTurn = (speaker: string, text: string) => {
      const cleaned = sanitizeText(text, 420);
      if (!cleaned) return;
      recentTurns.push({ speaker, text: cleaned });
      while (recentTurns.length > MAX_RECENT_TURNS) {
        recentTurns.shift();
      }
    };

    const recordSegmentTag = (tag?: string) => {
      const cleaned = sanitizeText(tag, 120);
      if (!cleaned) return;
      usedSegments.push(cleaned);
      while (usedSegments.length > MAX_SHOW_TOPICS) {
        usedSegments.shift();
      }
    };

    const recordGreetedUsersFromPersona = (persona: LivePersonaPayload) => {
      if (!Array.isArray(persona.recentLobbyMessages)) return;
      for (const m of persona.recentLobbyMessages) {
        const u = sanitizeText(m.user, 40);
        if (u && !greetedUsers.includes(u)) {
          greetedUsers.push(u);
          if (greetedUsers.length > 30) greetedUsers.shift();
        }
      }
    };

    const closeActiveSession = () => {
      const old = activeSession;
      activeSession = null;
      if (old?.close) {
        try {
          old.close();
        } catch {
          // ignore close errors
        }
      }
    };

    const rotateAndReconnect = async (
      gen: number,
      reason: 'quota' | 'invalid_key' | 'session_renew' | 'error',
      errMsg: string
    ) => {
      if (closedByClient || gen !== sessionGeneration || isReconnecting) return;
      isReconnecting = true;
      closeActiveSession();

      if (activeSlotIndex !== null) {
        if (reason === 'quota') {
          apiKeyPool.markLiveSlotQuota(activeSlotIndex, errMsg);
          triedSlotsInBurst.add(activeSlotIndex);
        } else if (reason === 'invalid_key') {
          apiKeyPool.markLiveSlotInvalid(activeSlotIndex);
          triedSlotsInBurst.add(activeSlotIndex);
        }
      }

      if (triedSlotsInBurst.size >= MAX_FAILOVER_RETRIES) {
        isReconnecting = false;
        safeSendJson(clientWs, {
          type: 'error',
          fatal: true,
          message:
            'Havuzdaki tüm Gemini API anahtarları denendi ve kota/erişim hatası verdi. Bir süre sonra tekrar deneyin.',
        });
        return;
      }

      // On session_renew (e.g. Gemini 10-15 min live session window), prefer rotating to another healthy key
      const excludeForNext =
        reason === 'session_renew' && activeSlotIndex !== null
          ? new Set<number>([activeSlotIndex])
          : triedSlotsInBurst;
      let nextSlot = apiKeyPool.pickLiveSlot(excludeForNext);
      if (!nextSlot && reason === 'session_renew') {
        nextSlot = apiKeyPool.pickLiveSlot();
      }
      if (!nextSlot) {
        isReconnecting = false;
        safeSendJson(clientWs, {
          type: 'error',
          fatal: true,
          message:
            'Canlı yayın için hazır başka Gemini API anahtarı kalmadı (tüm anahtarlar kotada).',
        });
        return;
      }

      reconnectCount += 1;
      const msgText =
        reason === 'quota'
          ? `Anahtar #${activeSlotIndex ?? '?'} kotası doldu — yayın hafızası korunarak Anahtar #${nextSlot.index} (${nextSlot.label}) ile kesintisiz devam ediliyor...`
          : reason === 'invalid_key'
          ? `Anahtar #${activeSlotIndex ?? '?'} geçersiz — Anahtar #${nextSlot.index} (${nextSlot.label}) ile bağlanılıyor...`
          : `Oturum yenileniyor (2 saatlik kesintisiz akış) → Anahtar #${nextSlot.index} (${nextSlot.label})`;

      safeSendJson(clientWs, {
        type: 'keyRotated',
        previousSlotIndex: activeSlotIndex,
        slotIndex: nextSlot.index,
        slotLabel: nextSlot.label,
        readyCount: nextSlot.readyCount,
        totalCount: nextSlot.totalCount,
        reconnectCount,
        reason,
        message: msgText,
      });

      await new Promise((r) => setTimeout(r, reason === 'session_renew' ? 350 : 250));
      isReconnecting = false;
      if (!closedByClient && gen === sessionGeneration) {
        await connectToGeminiLive(gen, true, nextSlot);
      }
    };

    const connectToGeminiLive = async (
      gen: number,
      isFailover = false,
      preferredSlot?: {
        index: number;
        label: string;
        apiKey: string;
        readyCount: number;
        totalCount: number;
      }
    ): Promise<void> => {
      if (closedByClient || gen !== sessionGeneration) return;

      const slot =
        preferredSlot || apiKeyPool.pickLiveSlot(isFailover ? triedSlotsInBurst : undefined);
      if (!slot) {
        safeSendJson(clientWs, {
          type: 'error',
          fatal: true,
          message:
            'Sunucuda canlı yayın için hazır Gemini API anahtarı bulunamadı. Ayarlar panelinden anahtar havuzunu kontrol edin.',
        });
        return;
      }

      activeSlotIndex = slot.index;
      activeSlotLabel = slot.label;
      triedSlotsInBurst.add(slot.index);

      safeSendJson(clientWs, {
        type: 'status',
        state: isFailover ? 'rotating' : 'connecting',
        slotIndex: slot.index,
        slotLabel: slot.label,
        readyCount: slot.readyCount,
        totalCount: slot.totalCount,
        reconnectCount,
      });

      const ai = new GoogleGenAI({
        apiKey: slot.apiKey,
        apiVersion: 'v1beta',
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const systemInstruction = buildLiveSystemInstruction(
        activePersona,
        recentTurns,
        usedSegments,
        greetedUsers
      );
      let opened = false;
      let handledFatalCallback = false;

      try {
        const session = (await ai.live.connect({
          model: LIVE_MODEL,
          config: {
            responseModalities: [Modality.AUDIO],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: {
                  voiceName: currentVoice,
                },
              },
            },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            systemInstruction,
          },
          callbacks: {
            onopen: () => {
              opened = true;
              if (closedByClient || gen !== sessionGeneration) return;
              apiKeyPool.markLiveSlotSuccess(slot.index);
              triedSlotsInBurst.clear();
              const poolStatus = apiKeyPool.getStatus();
              safeSendJson(clientWs, {
                type: 'ready',
                slotIndex: slot.index,
                slotLabel: slot.label,
                readyCount: poolStatus.readyCount,
                totalCount: poolStatus.configuredCount,
                reconnectCount,
                voiceName: currentVoice,
                model: LIVE_MODEL,
                reconnected: isFailover,
              });
            },
            onmessage: (message: unknown) => {
              if (closedByClient || gen !== sessionGeneration) return;
              const msg = message as {
                goAway?: { timeLeft?: string };
                serverContent?: {
                  modelTurn?: {
                    parts?: Array<{ inlineData?: { data?: string; mimeType?: string } }>;
                  };
                  inputTranscription?: { text?: string };
                  outputTranscription?: { text?: string };
                  interrupted?: boolean;
                  turnComplete?: boolean;
                };
                error?: { message?: string; code?: number };
              };

              // Proactive rotation when server sends GoAway before live session expires
              if (msg?.goAway && activePersona.autoReconnect !== false) {
                handledFatalCallback = true;
                void rotateAndReconnect(gen, 'session_renew', 'goAway');
                return;
              }

              if (msg?.error?.message) {
                const kind = apiKeyPool.classifyLiveError(msg.error.message);
                if (kind === 'quota' || kind === 'invalid_key') {
                  handledFatalCallback = true;
                  void rotateAndReconnect(gen, kind, msg.error.message);
                  return;
                }
                safeSendJson(clientWs, {
                  type: 'error',
                  fatal: false,
                  message: msg.error.message,
                });
                return;
              }

              const sc = msg?.serverContent;
              if (!sc) return;

              const parts = sc.modelTurn?.parts;
              if (Array.isArray(parts)) {
                for (const part of parts) {
                  if (part?.inlineData?.data) {
                    safeSendJson(clientWs, {
                      type: 'audio',
                      data: part.inlineData.data,
                      mimeType: part.inlineData.mimeType || 'audio/pcm;rate=24000',
                    });
                  }
                }
              }

              if (sc.inputTranscription?.text) {
                pendingInputText += sc.inputTranscription.text;
                safeSendJson(clientWs, {
                  type: 'inputTranscript',
                  text: sc.inputTranscription.text,
                });
              }

              if (sc.outputTranscription?.text) {
                pendingOutputText += sc.outputTranscription.text;
                safeSendJson(clientWs, {
                  type: 'outputTranscript',
                  text: sc.outputTranscription.text,
                });
              }

              if (sc.interrupted) {
                if (pendingOutputText.trim()) {
                  recordTurn(activePersona.name || 'Sunucu', pendingOutputText);
                  pendingOutputText = '';
                }
                safeSendJson(clientWs, { type: 'interrupted' });
              }

              if (sc.turnComplete) {
                if (pendingInputText.trim()) {
                  recordTurn(activePersona.hostName || 'Patron', pendingInputText);
                  pendingInputText = '';
                }
                if (pendingOutputText.trim()) {
                  recordTurn(activePersona.name || 'Sunucu', pendingOutputText);
                  pendingOutputText = '';
                }
                safeSendJson(clientWs, { type: 'turnComplete' });
              }
            },
            onerror: (err: unknown) => {
              if (closedByClient || gen !== sessionGeneration || handledFatalCallback) return;
              const errMsg = err instanceof Error ? err.message : String(err);
              const kind = apiKeyPool.classifyLiveError(errMsg);
              if (kind === 'quota' || kind === 'invalid_key') {
                handledFatalCallback = true;
                void rotateAndReconnect(gen, kind, errMsg);
                return;
              }
              safeSendJson(clientWs, {
                type: 'error',
                fatal: false,
                message: `Canlı bağlantı uyarısı (${activeSlotLabel}): ${errMsg.slice(0, 180)}`,
              });
            },
            onclose: (evt: unknown) => {
              if (closedByClient || gen !== sessionGeneration || handledFatalCallback) return;
              const closeEvt = evt as { code?: number; reason?: string } | undefined;
              const reasonText = String(closeEvt?.reason || '');
              const code = Number(closeEvt?.code || 0);
              const kind = apiKeyPool.classifyLiveError(`${code} ${reasonText}`);
              if (
                kind === 'quota' ||
                kind === 'invalid_key' ||
                code === 1011 ||
                reasonText.toLowerCase().includes('resource') ||
                reasonText.toLowerCase().includes('quota')
              ) {
                handledFatalCallback = true;
                void rotateAndReconnect(
                  gen,
                  kind === 'invalid_key' ? 'invalid_key' : 'quota',
                  reasonText || `WS close ${code}`
                );
                return;
              }

              // Graceful live renewal for 2-hour continuous shows when server drops idle/max-duration WS
              if (opened && activePersona.autoReconnect !== false && reconnectCount < 60) {
                handledFatalCallback = true;
                void rotateAndReconnect(
                  gen,
                  'session_renew',
                  reasonText || `Oturum süresi yenilendi (${code})`
                );
                return;
              }

              activeSession = null;
              safeSendJson(clientWs, {
                type: 'status',
                state: 'closed',
                code,
                reason: reasonText || (opened ? 'Canlı oturum kapatıldı.' : 'Bağlantı kurulamadı.'),
              });
            },
          },
        })) as LiveSessionLike;

        if (closedByClient || gen !== sessionGeneration) {
          session.close?.();
          return;
        }
        activeSession = session;
      } catch (err) {
        if (closedByClient || gen !== sessionGeneration) return;
        const errMsg = err instanceof Error ? err.message : String(err);
        const kind = apiKeyPool.classifyLiveError(errMsg);
        if (kind === 'quota' || kind === 'invalid_key') {
          await rotateAndReconnect(gen, kind, errMsg);
          return;
        }
        safeSendJson(clientWs, {
          type: 'error',
          fatal: true,
          message: `Gemini Live başlatılamadı: ${errMsg.slice(0, 220)}`,
        });
      }
    };

    clientWs.on('message', (raw, isBinary) => {
      if (isBinary) return;
      let msg: ClientLiveMessage;
      try {
        msg = JSON.parse(raw.toString('utf8')) as ClientLiveMessage;
      } catch {
        return;
      }
      if (!msg || typeof msg.type !== 'string') return;

      if (msg.type === 'start') {
        sessionGeneration += 1;
        triedSlotsInBurst.clear();
        recentTurns.length = 0;
        usedSegments.length = 0;
        greetedUsers.length = 0;
        pendingInputText = '';
        pendingOutputText = '';
        reconnectCount = 0;
        activePersona = { autoReconnect: true, ...(msg.persona || {}) };
        currentVoice = sanitizeVoiceName(msg.persona?.voiceName);
        recordGreetedUsersFromPersona(activePersona);
        closeActiveSession();
        void connectToGeminiLive(sessionGeneration, false);
        return;
      }

      if (msg.type === 'ping') {
        safeSendJson(clientWs, { type: 'pong', ts: Date.now() });
        return;
      }

      if (msg.type === 'stop') {
        sessionGeneration += 1;
        activePersona = { ...activePersona, autoReconnect: false };
        closeActiveSession();
        safeSendJson(clientWs, { type: 'status', state: 'closed', reason: 'Kullanıcı durdurdu.' });
        return;
      }

      if (!activeSession) return;

      if (msg.type === 'audio' && typeof msg.data === 'string' && msg.data.length > 0) {
        try {
          activeSession.sendRealtimeInput({
            audio: {
              data: msg.data,
              mimeType: 'audio/pcm;rate=16000',
            },
          });
        } catch (err) {
          const errMsg = err instanceof Error ? err.message : String(err);
          const kind = apiKeyPool.classifyLiveError(errMsg);
          if (kind === 'quota' || kind === 'invalid_key') {
            void rotateAndReconnect(sessionGeneration, kind, errMsg);
          }
        }
        return;
      }

      if (msg.type === 'context' && msg.persona) {
        // Keep the originally locked voice and persona identity consistent across context updates
        const preservedVoice = activePersona.voiceName || currentVoice;
        activePersona = {
          ...activePersona,
          ...msg.persona,
          voiceName: preservedVoice,
        };
        currentVoice = sanitizeVoiceName(preservedVoice);
        recordGreetedUsersFromPersona(activePersona);
        const updatedInstruction = buildLiveSystemInstruction(
          activePersona,
          recentTurns,
          usedSegments,
          greetedUsers
        );
        try {
          if (typeof activeSession.sendContextUpdate === 'function') {
            activeSession.sendContextUpdate({ systemInstruction: updatedInstruction });
            safeSendJson(clientWs, { type: 'contextUpdated', ok: true });
          }
        } catch (err) {
          const errMsg = err instanceof Error ? err.message : String(err);
          const kind = apiKeyPool.classifyLiveError(errMsg);
          if (kind === 'quota' || kind === 'invalid_key') {
            void rotateAndReconnect(sessionGeneration, kind, errMsg);
          }
        }
        return;
      }

      if (msg.type === 'text' && typeof msg.text === 'string' && msg.text.trim()) {
        const speaker = sanitizeText(msg.speaker, 40) || activePersona.hostName || 'Yönetmen';
        const cleaned = sanitizeText(msg.text, 700);
        if (msg.segmentTag) {
          recordSegmentTag(msg.segmentTag);
        }
        recordTurn(speaker, cleaned);
        const promptText = `[CANLI YAYIN ANONS EMRİ — Şimdi doğrudan dinleyicilere sesli olarak konuş]: ${cleaned}`;
        try {
          if (typeof activeSession.sendClientContent === 'function') {
            activeSession.sendClientContent({
              turns: [{ role: 'user', parts: [{ text: promptText }] }],
              turnComplete: true,
            });
          } else {
            activeSession.sendRealtimeInput({ text: promptText });
          }
        } catch (err) {
          // Fallback to sendRealtimeInput if sendClientContent throws on a model variant
          const errMsg = err instanceof Error ? err.message : String(err);
          const kind = apiKeyPool.classifyLiveError(errMsg);
          if (kind === 'quota' || kind === 'invalid_key') {
            void rotateAndReconnect(sessionGeneration, kind, errMsg);
            return;
          }
          try {
            activeSession.sendRealtimeInput({ text: promptText });
          } catch (fallbackErr) {
            const fbMsg = fallbackErr instanceof Error ? fallbackErr.message : String(fallbackErr);
            const fbKind = apiKeyPool.classifyLiveError(fbMsg);
            if (fbKind === 'quota' || fbKind === 'invalid_key') {
              void rotateAndReconnect(sessionGeneration, fbKind, fbMsg);
            }
          }
        }
      }
    });

    clientWs.on('close', () => {
      closedByClient = true;
      sessionGeneration += 1;
      closeActiveSession();
    });

    clientWs.on('error', () => {
      closedByClient = true;
      sessionGeneration += 1;
      closeActiveSession();
    });
  });
}
