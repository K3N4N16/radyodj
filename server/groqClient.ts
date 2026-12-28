export type GroqSlotState = 'ready' | 'cooldown' | 'invalid';

export interface PublicGroqSlotStatus {
  index: number;
  label: string;
  status: GroqSlotState;
  cooldownRemainingSec: number;
  successCount: number;
  errorCount: number;
  totalRequests: number;
  lastError?: string;
  lastUsedAt?: string;
}

export interface GroqStatusSnapshot {
  maxSlots: number;
  configuredCount: number;
  readyCount: number;
  cooldownCount: number;
  invalidCount: number;
  activeSlotIndex: number | null;
  model: string;
  fallbackModels: string[];
  cycleCount: number;
  successCount: number;
  errorCount: number;
  totalRequests: number;
  lastError?: string;
  slots: PublicGroqSlotStatus[];
}

interface GroqKeySlot {
  index: number;
  label: string;
  apiKey: string;
  status: GroqSlotState;
  cooldownUntil: number;
  successCount: number;
  errorCount: number;
  totalRequests: number;
  lastError?: string;
  lastUsedAt?: string;
}

export interface GroqChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

const MAX_GROQ_SLOTS = 30;
const DEFAULT_GROQ_MODEL = 'llama-3.3-70b-versatile';
const FREE_GROQ_FALLBACK_MODELS = [
  'llama-3.1-8b-instant',
  'meta-llama/llama-4-scout-17b-16e-instruct',
] as const;
const GROQ_COOLDOWN_MS = 90_000;

class GroqClientManager {
  private slots: GroqKeySlot[] = [];
  private cursor = 0;
  private cycleCount = 0;
  private lastSignature = '';
  private slotModelCooldownUntil = new Map<string, number>();

  constructor() {
    this.reloadFromEnv();
  }

  private getConfiguredModel(): string {
    const raw = (process.env.GROQ_MODEL || '').trim();
    return raw || DEFAULT_GROQ_MODEL;
  }

  private getOrderedModels(): string[] {
    const primary = this.getConfiguredModel();
    const list = [primary, ...FREE_GROQ_FALLBACK_MODELS];
    return Array.from(new Set(list.filter(Boolean)));
  }

  private advanceCursor(fromIdx: number, total: number): void {
    if (total <= 0) return;
    const next = (fromIdx + 1) % total;
    if (next <= fromIdx) {
      this.cycleCount += 1;
    }
    this.cursor = next;
  }

  public reloadFromEnv(): void {
    const candidates: Array<{ label: string; key: string }> = [];
    const seen = new Set<string>();

    const addCandidate = (label: string, raw?: string) => {
      const cleaned = (raw || '').trim().replace(/^["']|["']$/g, '').trim();
      if (!cleaned || seen.has(cleaned)) return;
      seen.add(cleaned);
      candidates.push({ label, key: cleaned });
    };

    addCandidate('GROQ_API_KEY', process.env.GROQ_API_KEY);
    for (let i = 1; i <= MAX_GROQ_SLOTS; i++) {
      addCandidate(`GROQ_API_KEY_${i}`, process.env[`GROQ_API_KEY_${i}`]);
    }
    const extraIndexed = Object.keys(process.env)
      .map((name) => {
        const m = name.match(/^GROQ_API_KEY_(\d+)$/);
        return m ? { name, num: Number(m[1]) } : null;
      })
      .filter((x): x is { name: string; num: number } => Boolean(x && x.num > MAX_GROQ_SLOTS))
      .sort((a, b) => a.num - b.num);
    for (const item of extraIndexed) {
      addCandidate(item.name, process.env[item.name]);
    }

    const listRaw = process.env.GROQ_API_KEYS || '';
    if (listRaw.trim()) {
      listRaw.split(/[\n,;]+/).forEach((part, idx) => {
        addCandidate(`GROQ_API_KEYS[${idx + 1}]`, part);
      });
    }

    const finalList = candidates.slice(0, MAX_GROQ_SLOTS);
    const sig = finalList.map((c) => `${c.label}:${c.key.length}`).join('|');
    if (sig === this.lastSignature && this.slots.length === finalList.length) {
      return;
    }

    const prevMap = new Map(this.slots.map((s) => [s.apiKey, s]));
    this.slots = finalList.map((c, idx) => {
      const prev = prevMap.get(c.key);
      const isAsciiPrintable = /^[\x21-\x7E]+$/.test(c.key);
      return {
        index: idx + 1,
        label: c.label,
        apiKey: c.key,
        status: !isAsciiPrintable ? 'invalid' : prev?.status || 'ready',
        cooldownUntil: !isAsciiPrintable ? 0 : prev?.cooldownUntil || 0,
        successCount: prev?.successCount || 0,
        errorCount: prev?.errorCount || 0,
        totalRequests: prev?.totalRequests || 0,
        lastError: !isAsciiPrintable ? 'Geçersiz karakter içeriyor' : prev?.lastError,
        lastUsedAt: prev?.lastUsedAt,
      };
    });
    this.lastSignature = sig;
    if (this.cursor >= this.slots.length) {
      this.cursor = 0;
    }
  }

  private refreshExpiredCooldowns(): void {
    const now = Date.now();
    for (const s of this.slots) {
      if (s.status === 'cooldown' && now >= s.cooldownUntil) {
        s.status = 'ready';
        s.cooldownUntil = 0;
        s.lastError = undefined;
      }
    }
  }

  public resetCooldowns(resetCounters = false): void {
    for (const s of this.slots) {
      if (resetCounters) {
        s.successCount = 0;
        s.errorCount = 0;
        s.totalRequests = 0;
      }
      if (!/^[\x21-\x7E]+$/.test(s.apiKey)) {
        s.status = 'invalid';
        s.cooldownUntil = 0;
        continue;
      }
      s.status = 'ready';
      s.cooldownUntil = 0;
      s.lastError = undefined;
    }
    if (resetCounters) {
      this.cursor = 0;
      this.cycleCount = 0;
    }
    this.slotModelCooldownUntil.clear();
  }

  public getStatus(): GroqStatusSnapshot {
    this.reloadFromEnv();
    this.refreshExpiredCooldowns();
    const now = Date.now();

    const publicSlots: PublicGroqSlotStatus[] = this.slots.map((s) => ({
      index: s.index,
      label: s.label,
      status: s.status,
      cooldownRemainingSec:
        s.status === 'cooldown' ? Math.max(0, Math.ceil((s.cooldownUntil - now) / 1000)) : 0,
      successCount: s.successCount,
      errorCount: s.errorCount,
      totalRequests: s.totalRequests,
      lastError: s.lastError,
      lastUsedAt: s.lastUsedAt,
    }));

    let activeSlotIndex: number | null = null;
    if (publicSlots.length > 0) {
      const start = this.cursor % publicSlots.length;
      for (let offset = 0; offset < publicSlots.length; offset++) {
        const candidate = publicSlots[(start + offset) % publicSlots.length];
        if (candidate.status === 'ready') {
          activeSlotIndex = candidate.index;
          break;
        }
      }
    }

    let successCount = 0;
    let errorCount = 0;
    let totalRequests = 0;
    let lastError: string | undefined;
    for (const s of publicSlots) {
      successCount += s.successCount;
      errorCount += s.errorCount;
      totalRequests += s.totalRequests;
      if (s.lastError) lastError = s.lastError;
    }

    const orderedModels = this.getOrderedModels();

    return {
      maxSlots: MAX_GROQ_SLOTS,
      configuredCount: publicSlots.length,
      readyCount: publicSlots.filter((s) => s.status === 'ready').length,
      cooldownCount: publicSlots.filter((s) => s.status === 'cooldown').length,
      invalidCount: publicSlots.filter((s) => s.status === 'invalid').length,
      activeSlotIndex,
      model: orderedModels[0],
      fallbackModels: orderedModels.slice(1),
      cycleCount: this.cycleCount,
      successCount,
      errorCount,
      totalRequests,
      lastError,
      slots: publicSlots,
    };
  }

  public hasReadyKey(): boolean {
    this.reloadFromEnv();
    this.refreshExpiredCooldowns();
    return this.slots.some((s) => s.status !== 'invalid');
  }

  private parseRetryDelayMs(retryAfterHeader: string | null, errBody: string): number {
    if (retryAfterHeader) {
      const sec = Number(retryAfterHeader.trim());
      if (Number.isFinite(sec) && sec > 0) {
        return Math.min(Math.max(sec * 1000, 15_000), 15 * 60_000);
      }
    }
    const match = errBody.match(/try again in\s+(\d+(?:\.\d+)?)\s*(ms|s|m)/i);
    if (match) {
      const num = Number(match[1]);
      const unit = match[2].toLowerCase();
      if (Number.isFinite(num) && num > 0) {
        const ms = unit === 'ms' ? num : unit === 'm' ? num * 60_000 : num * 1000;
        return Math.min(Math.max(ms, 15_000), 15 * 60_000);
      }
    }
    return GROQ_COOLDOWN_MS;
  }

  private async executeLoop(params: {
    messages: GroqChatMessage[];
    jsonMode: boolean;
    timeoutMs?: number;
    maxTokens?: number;
    temperature?: number;
  }): Promise<{ content: string; modelUsed: string }> {
    this.reloadFromEnv();
    this.refreshExpiredCooldowns();

    if (this.slots.length === 0) {
      throw new Error('NO_GROQ_API_KEY_CONFIGURED');
    }

    const models = this.getOrderedModels();
    const total = this.slots.length;
    const startIdx = this.cursor % total;
    let lastErr: unknown = new Error('GROQ_UNAVAILABLE');
    let attemptedAny = false;

    const callModelOnSlot = async (
      slot: GroqKeySlot,
      idx: number,
      model: string
    ): Promise<{ content: string; rateLimited: boolean; authInvalid: boolean }> => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), params.timeoutMs ?? 7000);
      try {
        slot.totalRequests += 1;
        slot.lastUsedAt = new Date().toLocaleTimeString('tr-TR', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
          hour12: false,
        });
        const bodyPayload: Record<string, unknown> = {
          model,
          temperature: params.temperature ?? 0.85,
          max_tokens: params.maxTokens ?? 480,
          messages: params.messages,
        };
        if (params.jsonMode) {
          bodyPayload.response_format = { type: 'json_object' };
        }

        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${slot.apiKey}`,
          },
          signal: controller.signal,
          body: JSON.stringify(bodyPayload),
        });

        if (!response.ok) {
          const errText = await response.text().catch(() => '');
          if (response.status === 429) {
            const delayMs = this.parseRetryDelayMs(response.headers.get('retry-after'), errText);
            const smKey = `${slot.index}:${model}`;
            this.slotModelCooldownUntil.set(smKey, Date.now() + delayMs);
            const allModelsCooling = models.every(
              (m) => (this.slotModelCooldownUntil.get(`${slot.index}:${m}`) || 0) > Date.now()
            );
            if (allModelsCooling) {
              slot.status = 'cooldown';
              slot.cooldownUntil = Date.now() + Math.min(delayMs, 90_000);
            }
            slot.errorCount += 1;
            slot.lastError = `Kota doldu (429 · ${model}) — sıradaki model/anahtara geçildi`;
            this.advanceCursor(idx, total);
            console.warn(
              `[Groq Havuzu] Slot #${slot.index} (${slot.label}) ${model} kotası doldu, sıradaki ücretsiz model/anahtara geçiliyor...`
            );
            lastErr = new Error(`GROQ_429: ${errText.slice(0, 140)}`);
            return { content: '', rateLimited: true, authInvalid: false };
          }
          if (response.status === 401 || response.status === 403) {
            slot.status = 'invalid';
            slot.errorCount += 1;
            slot.lastError = `Geçersiz veya yetkisiz anahtar (${response.status})`;
            this.advanceCursor(idx, total);
            lastErr = new Error(`GROQ_AUTH_${response.status}`);
            return { content: '', rateLimited: false, authInvalid: true };
          }
          slot.errorCount += 1;
          slot.lastError = `HTTP ${response.status} (${model})`;
          lastErr = new Error(`GROQ_HTTP_${response.status}: ${errText.slice(0, 140)}`);
          return { content: '', rateLimited: false, authInvalid: false };
        }

        const payload = (await response.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const rawContent = payload?.choices?.[0]?.message?.content?.trim() || '';
        if (!rawContent) {
          throw new Error('GROQ_EMPTY_RESPONSE');
        }
        slot.successCount += 1;
        slot.status = 'ready';
        slot.cooldownUntil = 0;
        slot.lastError = undefined;
        this.slotModelCooldownUntil.delete(`${slot.index}:${model}`);
        this.advanceCursor(idx, total);
        return { content: rawContent, rateLimited: false, authInvalid: false };
      } catch (err) {
        slot.errorCount += 1;
        slot.lastError = err instanceof Error ? err.message : String(err);
        lastErr = err;
        return { content: '', rateLimited: false, authInvalid: false };
      } finally {
        clearTimeout(timer);
      }
    };

    const nowMs = Date.now();
    // Pass 1: Continuous key rotation across all non-invalid slots per free model (skipping only cooled-down (slot,model) pairs)
    for (const model of models) {
      for (let offset = 0; offset < total; offset++) {
        const idx = (startIdx + offset) % total;
        const slot = this.slots[idx];
        if (slot.status === 'invalid') continue;
        if ((this.slotModelCooldownUntil.get(`${slot.index}:${model}`) || 0) > nowMs) continue;
        attemptedAny = true;

        const res = await callModelOnSlot(slot, idx, model);
        if (res.content) {
          return { content: res.content, modelUsed: model };
        }
      }
    }

    if (!attemptedAny) {
      throw new Error('ALL_GROQ_KEYS_EXHAUSTED');
    }
    throw lastErr;
  }

  public async generateJsonCompletion<T>(params: {
    systemPrompt: string;
    userPrompt: string;
    timeoutMs?: number;
    maxTokens?: number;
  }): Promise<T> {
    const { content } = await this.executeLoop({
      messages: [
        { role: 'system', content: params.systemPrompt },
        { role: 'user', content: params.userPrompt },
      ],
      jsonMode: true,
      timeoutMs: params.timeoutMs ?? 6500,
      maxTokens: params.maxTokens ?? 420,
      temperature: 0.9,
    });
    return JSON.parse(content || '{}') as T;
  }

  public async generateTextCompletion(params: {
    systemInstruction: string;
    history?: Array<{ role: 'user' | 'model'; text: string }>;
    message: string;
    timeoutMs?: number;
    maxTokens?: number;
  }): Promise<{ reply: string; modelUsed: string }> {
    const messages: GroqChatMessage[] = [
      { role: 'system', content: params.systemInstruction },
      ...(params.history || [])
        .filter((h) => h && h.text?.trim())
        .slice(-20)
        .map((h) => ({
          role: (h.role === 'model' ? 'assistant' : 'user') as 'assistant' | 'user',
          content: h.text.trim(),
        })),
      { role: 'user', content: params.message },
    ];

    const { content, modelUsed } = await this.executeLoop({
      messages,
      jsonMode: false,
      timeoutMs: params.timeoutMs ?? 12_000,
      maxTokens: params.maxTokens ?? 900,
      temperature: 0.8,
    });
    return { reply: content, modelUsed };
  }
}

export const groqClient = new GroqClientManager();
