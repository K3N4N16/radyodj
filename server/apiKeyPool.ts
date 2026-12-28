import { GoogleGenAI } from '@google/genai';

export type KeySlotStatus = 'ready' | 'cooldown' | 'invalid';

interface InternalSlot {
  index: number;
  label: string;
  apiKey: string;
  status: KeySlotStatus;
  cooldownUntil: number;
  successCount: number;
  errorCount: number;
  textCount: number;
  ttsCount: number;
  lastError?: string;
  lastUsedAt?: string;
}

export interface PublicSlotStatus {
  index: number;
  label: string;
  status: KeySlotStatus;
  cooldownRemainingSec: number;
  successCount: number;
  errorCount: number;
  textCount: number;
  ttsCount: number;
  ttsLimit: number;
  ttsRemaining: number;
  lastError?: string;
  lastUsedAt?: string;
}

export interface PoolStatusSnapshot {
  maxSlots: number;
  configuredCount: number;
  readyCount: number;
  cooldownCount: number;
  invalidCount: number;
  activeSlotIndex: number | null;
  activeTtsSlotIndex: number | null;
  cycleCount: number;
  ttsCycleCount: number;
  ttsLimitPerKey: number;
  totalTextCount: number;
  totalTtsCount: number;
  totalTtsRemaining: number;
  slots: PublicSlotStatus[];
}

const MAX_POOL_SLOTS = 30;
const DEFAULT_COOLDOWN_MS = 10 * 60 * 1000; // 10 minutes
const DEFAULT_TTS_LIMIT_PER_KEY = Math.max(
  1,
  Number(process.env.GEMINI_TTS_LIMIT_PER_KEY || 10) || 10
);

class ApiKeyPoolManager {
  private slots: InternalSlot[] = [];
  private cursor = 0;
  private ttsCursor = 0;
  private cycleCount = 0;
  private ttsCycleCount = 0;
  private lastSignature = '';

  constructor() {
    this.reloadFromEnv();
  }

  private advanceTextCursor(fromIdx: number, total: number): void {
    if (total <= 0) return;
    const next = (fromIdx + 1) % total;
    if (next <= fromIdx) {
      this.cycleCount += 1;
    }
    this.cursor = next;
  }

  private advanceTtsCursor(fromIdx: number, total: number, forceStep: boolean): void {
    if (total <= 0) return;
    if (!forceStep) {
      this.ttsCursor = fromIdx;
      return;
    }
    const next = (fromIdx + 1) % total;
    if (next <= fromIdx) {
      this.ttsCycleCount += 1;
    }
    this.ttsCursor = next;
  }

  public reloadFromEnv(): void {
    const candidates: Array<{ label: string; key: string }> = [];
    const seen = new Set<string>();

    const addCandidate = (label: string, raw?: string) => {
      const cleaned = (raw || '').trim().replace(/^["']|["']$/g, '').trim();
      if (!cleaned || cleaned === 'MY_GEMINI_API_KEY' || seen.has(cleaned)) return;
      seen.add(cleaned);
      candidates.push({ label, key: cleaned });
    };

    // 1. Primary AI Studio / default key
    addCandidate('GEMINI_API_KEY', process.env.GEMINI_API_KEY);

    // 2. Indexed keys GEMINI_API_KEY_1 .. GEMINI_API_KEY_30 (and any higher numbered keys)
    for (let i = 1; i <= MAX_POOL_SLOTS; i++) {
      addCandidate(`GEMINI_API_KEY_${i}`, process.env[`GEMINI_API_KEY_${i}`]);
    }
    const extraIndexedKeys = Object.keys(process.env)
      .map((name) => {
        const m = name.match(/^GEMINI_API_KEY_(\d+)$/);
        return m ? { name, num: Number(m[1]) } : null;
      })
      .filter((x): x is { name: string; num: number } => Boolean(x && x.num > MAX_POOL_SLOTS))
      .sort((a, b) => a.num - b.num);
    for (const item of extraIndexedKeys) {
      addCandidate(item.name, process.env[item.name]);
    }

    // 3. Comma or newline separated GEMINI_API_KEYS
    const listRaw = process.env.GEMINI_API_KEYS || '';
    if (listRaw.trim()) {
      const parts = listRaw.split(/[\n,;]+/);
      parts.forEach((part, idx) => {
        addCandidate(`GEMINI_API_KEYS[${idx + 1}]`, part);
      });
    }

    const finalList = candidates.slice(0, MAX_POOL_SLOTS);
    const sig = finalList.map((c) => `${c.label}:${c.key.length}`).join('|');
    if (sig === this.lastSignature && this.slots.length === finalList.length) {
      return;
    }

    const oldStats = new Map(this.slots.map((s) => [s.apiKey, s]));
    this.slots = finalList.map((item, idx) => {
      const prev = oldStats.get(item.key);
      const isAsciiPrintable = /^[\x21-\x7E]+$/.test(item.key);
      return {
        index: idx + 1,
        label: item.label,
        apiKey: item.key,
        status: !isAsciiPrintable ? 'invalid' : prev?.status || 'ready',
        cooldownUntil: !isAsciiPrintable ? 0 : prev?.cooldownUntil || 0,
        successCount: prev?.successCount || 0,
        errorCount: prev?.errorCount || 0,
        textCount: prev?.textCount || 0,
        ttsCount: prev?.ttsCount || 0,
        lastError: !isAsciiPrintable
          ? 'Geçersiz karakter (ASCII dışı karakter veya boşluk içeriyor)'
          : prev?.lastError,
        lastUsedAt: prev?.lastUsedAt,
      };
    });
    this.lastSignature = sig;
    if (this.cursor >= this.slots.length) {
      this.cursor = 0;
    }
    if (this.ttsCursor >= this.slots.length) {
      this.ttsCursor = 0;
    }
  }

  private refreshExpiredCooldowns(): void {
    const now = Date.now();
    for (const slot of this.slots) {
      if (slot.status === 'cooldown' && now >= slot.cooldownUntil) {
        slot.status = 'ready';
        slot.cooldownUntil = 0;
        slot.lastError = undefined;
      }
    }
  }

  public resetAllCooldowns(resetCounters = false): void {
    for (const slot of this.slots) {
      if (resetCounters) {
        slot.successCount = 0;
        slot.errorCount = 0;
        slot.textCount = 0;
        slot.ttsCount = 0;
      }
      if (!/^[\x21-\x7E]+$/.test(slot.apiKey)) {
        slot.status = 'invalid';
        slot.cooldownUntil = 0;
        continue;
      }
      slot.status = 'ready';
      slot.cooldownUntil = 0;
      slot.lastError = undefined;
    }
    if (resetCounters) {
      this.cursor = 0;
      this.ttsCursor = 0;
      this.cycleCount = 0;
      this.ttsCycleCount = 0;
    }
  }

  public getStatus(): PoolStatusSnapshot {
    this.reloadFromEnv();
    this.refreshExpiredCooldowns();
    const now = Date.now();

    const publicSlots: PublicSlotStatus[] = this.slots.map((s) => ({
      index: s.index,
      label: s.label,
      status: s.status,
      cooldownRemainingSec:
        s.status === 'cooldown' ? Math.max(0, Math.ceil((s.cooldownUntil - now) / 1000)) : 0,
      successCount: s.successCount,
      errorCount: s.errorCount,
      textCount: s.textCount,
      ttsCount: s.ttsCount,
      ttsLimit: DEFAULT_TTS_LIMIT_PER_KEY,
      ttsRemaining: Math.max(0, DEFAULT_TTS_LIMIT_PER_KEY - s.ttsCount),
      lastError: s.lastError,
      lastUsedAt: s.lastUsedAt,
    }));

    const pickFromCursor = (startRaw: number, requireTtsRemaining = false): number | null => {
      if (publicSlots.length === 0) return null;
      const start = startRaw % publicSlots.length;
      for (let offset = 0; offset < publicSlots.length; offset++) {
        const cand = publicSlots[(start + offset) % publicSlots.length];
        if (cand.status !== 'ready') continue;
        if (requireTtsRemaining && cand.ttsCount >= cand.ttsLimit) continue;
        return cand.index;
      }
      return null;
    };

    const activeSlotIndex = pickFromCursor(this.cursor, false);
    const activeTtsSlotIndex = pickFromCursor(this.ttsCursor, true);
    const totalTextCount = publicSlots.reduce((acc, s) => acc + s.textCount, 0);
    const totalTtsCount = publicSlots.reduce((acc, s) => acc + s.ttsCount, 0);
    const totalTtsRemaining = publicSlots
      .filter((s) => s.status === 'ready')
      .reduce((acc, s) => acc + s.ttsRemaining, 0);

    return {
      maxSlots: MAX_POOL_SLOTS,
      configuredCount: publicSlots.length,
      readyCount: publicSlots.filter((s) => s.status === 'ready').length,
      cooldownCount: publicSlots.filter((s) => s.status === 'cooldown').length,
      invalidCount: publicSlots.filter((s) => s.status === 'invalid').length,
      activeSlotIndex,
      activeTtsSlotIndex,
      cycleCount: this.cycleCount,
      ttsCycleCount: this.ttsCycleCount,
      ttsLimitPerKey: DEFAULT_TTS_LIMIT_PER_KEY,
      totalTextCount,
      totalTtsCount,
      totalTtsRemaining,
      slots: publicSlots,
    };
  }

  private parseRetryDelayMs(errMsg: string): number {
    const match =
      errMsg.match(/retryDelay["']?\s*:\s*["']?(\d+(?:\.\d+)?)s/i) ||
      errMsg.match(/retry\s+in\s+(\d+(?:\.\d+)?)s/i);
    if (match) {
      const sec = Number(match[1]);
      if (Number.isFinite(sec) && sec > 0) {
        return Math.min(Math.max(Math.ceil(sec * 1000), 15_000), 60 * 60 * 1000);
      }
    }
    return DEFAULT_COOLDOWN_MS;
  }

  private classifyError(err: unknown): 'quota' | 'invalid_key' | 'other' {
    const msg = err instanceof Error ? err.message : String(err);
    if (
      msg.includes('429') ||
      msg.includes('RESOURCE_EXHAUSTED') ||
      msg.toLowerCase().includes('quota')
    ) {
      return 'quota';
    }
    if (
      msg.includes('ByteString') ||
      msg.includes('greater than 255') ||
      msg.includes('API_KEY_INVALID') ||
      msg.includes('API key not valid') ||
      msg.includes('PERMISSION_DENIED') ||
      msg.includes('403')
    ) {
      return 'invalid_key';
    }
    return 'other';
  }

  public async execute<T>(
    apiVersion: 'v1' | 'v1beta',
    runner: (ai: GoogleGenAI, slotInfo: { index: number; label: string }) => Promise<T>,
    options?: { purpose?: 'text' | 'tts' }
  ): Promise<T> {
    this.reloadFromEnv();
    this.refreshExpiredCooldowns();

    if (this.slots.length === 0) {
      throw new Error('NO_API_KEY_CONFIGURED');
    }

    const purpose = options?.purpose === 'tts' ? 'tts' : 'text';
    const total = this.slots.length;
    const startIdx = (purpose === 'tts' ? this.ttsCursor : this.cursor) % total;
    let lastError: unknown;
    let attemptedAny = false;

    const candidateIndices: number[] = [];
    const cappedReadyIndices: number[] = [];

    for (let offset = 0; offset < total; offset++) {
      const idx = (startIdx + offset) % total;
      const slot = this.slots[idx];
      if (slot.status !== 'ready') {
        continue;
      }
      if (purpose === 'tts' && slot.ttsCount >= DEFAULT_TTS_LIMIT_PER_KEY) {
        cappedReadyIndices.push(idx);
      } else {
        candidateIndices.push(idx);
      }
    }

    // Rotate evenly up to 10 TTS calls per key while under-cap keys remain;
    // if all ready keys reached 10 (e.g. 3.8 quota), still allow attempting them so
    // separate-quota models (gemini-2.5-flash-preview-tts) work without artificial lockout.
    const indicesToTry =
      purpose === 'tts' && candidateIndices.length === 0
        ? cappedReadyIndices
        : [...candidateIndices, ...cappedReadyIndices];

    for (const idx of indicesToTry) {
      const slot = this.slots[idx];
      if (slot.status !== 'ready') {
        continue;
      }

      attemptedAny = true;
      const ai = new GoogleGenAI({
        apiKey: slot.apiKey,
        apiVersion,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      try {
        slot.lastUsedAt = new Date().toLocaleTimeString('tr-TR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        });
        const result = await runner(ai, { index: slot.index, label: slot.label });
        slot.successCount += 1;
        if (purpose === 'tts') {
          slot.ttsCount += 1;
          // Rotate active TTS cursor every 10 calls (or every call once all slots exceeded 10)
          const shouldRotate =
            slot.ttsCount >= DEFAULT_TTS_LIMIT_PER_KEY || candidateIndices.length === 0;
          this.advanceTtsCursor(idx, total, shouldRotate);
        } else {
          slot.textCount += 1;
          // Advance round-robin cursor to balance text load across healthy keys
          this.advanceTextCursor(idx, total);
        }
        return result;
      } catch (err) {
        lastError = err;
        const kind = this.classifyError(err);
        const msg = err instanceof Error ? err.message : String(err);

        if (kind === 'quota') {
          slot.status = 'cooldown';
          slot.cooldownUntil = Date.now() + this.parseRetryDelayMs(msg);
          slot.errorCount += 1;
          slot.lastError = 'Kota doldu (429) — sıradaki anahtara geçildi';
          if (purpose === 'tts') {
            this.advanceTtsCursor(idx, total, true);
          } else {
            this.advanceTextCursor(idx, total);
          }
          console.warn(
            `[API Havuzu] Slot #${slot.index} (${slot.label}) kotası doldu, sıradaki anahtar deneniyor...`
          );
          continue;
        }

        if (kind === 'invalid_key') {
          slot.status = 'invalid';
          slot.errorCount += 1;
          slot.lastError = 'Geçersiz veya yetkisiz anahtar';
          if (purpose === 'tts') {
            this.advanceTtsCursor(idx, total, true);
          } else {
            this.advanceTextCursor(idx, total);
          }
          console.warn(
            `[API Havuzu] Slot #${slot.index} (${slot.label}) geçersiz, sıradaki anahtar deneniyor...`
          );
          continue;
        }

        // For non-key errors (e.g. bad prompt, model 400), do not burn other keys
        throw err;
      }
    }

    if (!attemptedAny) {
      throw new Error('ALL_POOL_KEYS_EXHAUSTED');
    }
    throw lastError || new Error('ALL_POOL_KEYS_EXHAUSTED');
  }

  public pickLiveSlot(
    excludeIndices?: Set<number>
  ): { index: number; label: string; apiKey: string; readyCount: number; totalCount: number } | null {
    this.reloadFromEnv();
    this.refreshExpiredCooldowns();
    const total = this.slots.length;
    if (total === 0) return null;

    const readyCount = this.slots.filter((s) => s.status === 'ready').length;
    const startIdx = this.cursor % total;

    for (let offset = 0; offset < total; offset++) {
      const idx = (startIdx + offset) % total;
      const slot = this.slots[idx];
      if (slot.status !== 'ready') continue;
      if (excludeIndices?.has(slot.index)) continue;
      slot.lastUsedAt = new Date().toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });
      return {
        index: slot.index,
        label: slot.label,
        apiKey: slot.apiKey,
        readyCount,
        totalCount: total,
      };
    }
    return null;
  }

  public markLiveSlotSuccess(slotIndex: number): void {
    const slot = this.slots.find((s) => s.index === slotIndex);
    if (!slot) return;
    slot.successCount += 1;
    slot.textCount += 1;
    slot.lastError = undefined;
    slot.lastUsedAt = new Date().toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
  }

  public markLiveSlotQuota(slotIndex: number, errMsg: string): void {
    const total = this.slots.length;
    const arrIdx = this.slots.findIndex((s) => s.index === slotIndex);
    if (arrIdx < 0) return;
    const slot = this.slots[arrIdx];
    slot.status = 'cooldown';
    slot.cooldownUntil = Date.now() + this.parseRetryDelayMs(errMsg);
    slot.errorCount += 1;
    slot.lastError = 'Canlı kota doldu (429) — sıradaki anahtara geçildi';
    this.advanceTextCursor(arrIdx, total);
    console.warn(
      `[API Havuzu · Live] Slot #${slot.index} (${slot.label}) kotası doldu, sıradaki anahtara geçiliyor...`
    );
  }

  public markLiveSlotInvalid(slotIndex: number): void {
    const total = this.slots.length;
    const arrIdx = this.slots.findIndex((s) => s.index === slotIndex);
    if (arrIdx < 0) return;
    const slot = this.slots[arrIdx];
    slot.status = 'invalid';
    slot.errorCount += 1;
    slot.lastError = 'Geçersiz veya yetkisiz canlı yayın anahtarı';
    this.advanceTextCursor(arrIdx, total);
    console.warn(
      `[API Havuzu · Live] Slot #${slot.index} (${slot.label}) geçersiz, sıradaki anahtara geçiliyor...`
    );
  }

  public classifyLiveError(err: unknown): 'quota' | 'invalid_key' | 'other' {
    return this.classifyError(err);
  }
}

export const apiKeyPool = new ApiKeyPoolManager();
