import { useState } from 'react';
import { RotateCcw, Volume2 } from 'lucide-react';
import {
  ANONS_LABELS,
  DEFAULT_ANONS,
  EDGE_NEURAL_VOICES,
  GEMINI_TTS_MODELS,
  GEMINI_VOICES,
} from '../constants/defaults';
import {
  AnonsKey,
  AnonsTemplates,
  BotSettings,
  EdgeNeuralVoiceId,
  PendingVoiceIntro,
  VoiceClipCategory,
  VoiceClipItem,
} from '../types/radio';
import { formatAnons } from '../utils/botHelpers';
import { LiveVoiceDeck } from './LiveVoiceDeck';

interface AnnouncementsViewProps {
  anons: AnonsTemplates;
  settings: BotSettings;
  voiceClips: VoiceClipItem[];
  pendingVoiceIntro: PendingVoiceIntro | null;
  isAnnouncing: boolean;
  transmitterLive: boolean;
  onUpdateAnons: (key: AnonsKey, value: string) => void;
  onResetAnons: () => void;
  onUpdateSettings: (patch: Partial<BotSettings>) => void;
  onTestVoice: (text: string) => Promise<void>;
  onSaveVoiceClip: (params: {
    blob: Blob;
    name: string;
    category: VoiceClipCategory;
    source: 'recording' | 'upload';
  }) => Promise<VoiceClipItem | null>;
  onPlayVoiceClipNow: (clip: VoiceClipItem) => Promise<void>;
  onQueueVoiceClipForStart: (clip: VoiceClipItem) => void;
  onCancelPendingVoiceIntro: () => void;
  onDeleteVoiceClip: (id: string) => Promise<void>;
  onTranscribeVoiceToGem?: (blob: Blob) => Promise<void>;
  onLiveMicDuckChange?: (ducking: boolean) => void;
}

export function AnnouncementsView({
  anons,
  settings,
  voiceClips,
  pendingVoiceIntro,
  isAnnouncing,
  transmitterLive,
  onUpdateAnons,
  onResetAnons,
  onUpdateSettings,
  onTestVoice,
  onSaveVoiceClip,
  onPlayVoiceClipNow,
  onQueueVoiceClipForStart,
  onCancelPendingVoiceIntro,
  onDeleteVoiceClip,
  onTranscribeVoiceToGem,
  onLiveMicDuckChange,
}: AnnouncementsViewProps) {
  const [testingKey, setTestingKey] = useState<AnonsKey | null>(null);
  const [isSampleTesting, setIsSampleTesting] = useState(false);

  const handleSampleVoiceTest = async () => {
    setIsSampleTesting(true);
    try {
      const station = settings.radyoAdi?.trim() || 'İmaj FM';
      const voiceLabel =
        settings.voiceEngine === 'edge_neural'
          ? settings.edgeVoice === 'tr-TR-AhmetNeural'
            ? 'Ahmet'
            : 'Emel'
          : settings.voiceEngine === 'gemini'
          ? settings.geminiVoice
          : 'Tarayıcı';
      await onTestVoice(
        `Merhaba sevgili dinleyiciler! ${station} canlı yayını tüm hızıyla devam ediyor. Şu an ${voiceLabel} sesiyle yayındayız, okey masalarındaki herkese bol şans ve keyifli dinlemeler dileriz.`
      );
    } finally {
      setIsSampleTesting(false);
    }
  };

  const handleTest = async (key: AnonsKey) => {
    setTestingKey(key);
    const preview = formatAnons(anons[key], {
      sanatci: 'Sezen Aksu',
      sarki: 'Aşktan Ne Haber',
      kullanici: 'Elif',
      sira: 2,
      burc: 'Aslan',
      yorum: 'Bugün enerjiniz yüksek ve yaratıcılığınız zirvede.',
      sayi: 7,
      renk: 'Kehribar',
      oneri: 'Sezen Aksu - Gülümse',
      baslik: 'Fincanda Kanatlı At',
      tavsiye: 'Bugün sevdiğin birine mesaj at.',
      gonderen: 'Ali',
      alici: 'Ayşe',
      mesaj: 'Doğum günün kutlu olsun, iyi ki varsın!',
      kimden: 'Murat',
      kime: 'Tüm Dinleyiciler',
      liste: 'Çok Dinlenen Türküler',
      tarz: 'Türkü & Halk Müziği',
    });
    await onTestVoice(preview);
    setTestingKey(null);
  };

  const keys = Object.keys(ANONS_LABELS) as AnonsKey[];

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-6 py-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-50">
            Anons Metinleri ve Ses Motoru
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Şarkı geçişleri, burç yorumları ve fal köşesi için anons şablonlarını düzenleyin; ücretsiz doğal Türkçe ses veya Gemini 3.8 TTS motorunu seçin.
          </p>
        </div>

        <button
          type="button"
          onClick={onResetAnons}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#131A26] px-4 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-slate-600 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Varsayılan Şablonlara Dön
        </button>
      </div>

      {/* Voice Settings Panel */}
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Sesli Anons ve Doğal Türkçe Ses Motoru
            </h2>
            <p className="mt-0.5 text-xs text-slate-400">
              Ücretsiz Doğal (Emel · Bayan / Ahmet · Erkek) kotasız akıcı Türkçe konuşur; Gemini TTS kotası dolunca da otomatik yedek olarak devreye girer.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSampleVoiceTest}
            disabled={isSampleTesting || testingKey !== null}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Volume2 className="h-3.5 w-3.5" />
            {isSampleTesting ? 'Seslendiriliyor...' : 'Örnek Sesi Dinle'}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-12">
          <div className="space-y-2 md:col-span-4">
            <span className="block text-xs font-medium text-slate-400">Sesli Anons Durumu</span>
            <div className="flex rounded-lg border border-slate-800 bg-[#0B0F17] p-1">
              <button
                type="button"
                onClick={() => onUpdateSettings({ sesAnonsDurumu: true })}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  settings.sesAnonsDurumu
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sesli Açık
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ sesAnonsDurumu: false })}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  !settings.sesAnonsDurumu
                    ? 'bg-slate-800 text-slate-100'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Sadece Metin
              </button>
            </div>
          </div>

          <div className="space-y-2 md:col-span-8">
            <span className="block text-xs font-medium text-slate-400">Seslendirme Motoru</span>
            <div className="grid grid-cols-1 gap-1 rounded-lg border border-slate-800 bg-[#0B0F17] p-1 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => onUpdateSettings({ voiceEngine: 'gemini' })}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  settings.voiceEngine === 'gemini'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Gemini AI Studio TTS
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ voiceEngine: 'edge_neural' })}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  settings.voiceEngine === 'edge_neural'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Ücretsiz Doğal (Emel/Ahmet)
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ voiceEngine: 'browser' })}
                className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  settings.voiceEngine === 'browser'
                    ? 'bg-slate-800 text-slate-100'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Tarayıcı (tr-TR)
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 border-t border-slate-800/80 pt-5 md:grid-cols-2 lg:grid-cols-4">
          <label className="block space-y-2 lg:col-span-2">
            <span className="block text-xs font-medium text-slate-400">
              {settings.voiceEngine === 'edge_neural'
                ? 'Ücretsiz Doğal Türkçe Ses (Bayan / Erkek)'
                : 'Ücretsiz Doğal Ses (Kota Yedeği · Bayan / Erkek)'}
            </span>
            <select
              value={settings.edgeVoice || 'tr-TR-EmelNeural'}
              onChange={(e) =>
                onUpdateSettings({ edgeVoice: e.target.value as EdgeNeuralVoiceId })
              }
              className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            >
              {EDGE_NEURAL_VOICES.map((voice) => (
                <option key={voice.id} value={voice.id}>
                  {voice.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="block text-xs font-medium text-slate-400">
              Konuşma Hızı:{' '}
              <strong className="font-mono tabular-nums text-slate-200">
                {(settings.edgeRate ?? 4) >= 0 ? `+${settings.edgeRate ?? 4}%` : `${settings.edgeRate ?? 4}%`}
              </strong>
            </span>
            <input
              type="range"
              min={-20}
              max={20}
              step={2}
              value={settings.edgeRate ?? 4}
              onChange={(e) => onUpdateSettings({ edgeRate: Number(e.target.value) })}
              className="mt-2.5 h-1.5 w-full accent-amber-500 cursor-pointer"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="block text-xs font-medium text-slate-400">
              Ses Tonu (Perde):{' '}
              <strong className="font-mono tabular-nums text-slate-200">
                {(settings.edgePitch ?? 0) >= 0 ? `+${settings.edgePitch ?? 0} Hz` : `${settings.edgePitch ?? 0} Hz`}
              </strong>
            </span>
            <input
              type="range"
              min={-10}
              max={10}
              step={1}
              value={settings.edgePitch ?? 0}
              onChange={(e) => onUpdateSettings({ edgePitch: Number(e.target.value) })}
              className="mt-2.5 h-1.5 w-full accent-amber-500 cursor-pointer"
            />
          </label>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
          <label className="block space-y-2">
            <span className="block text-xs font-medium text-slate-400">Gemini TTS Modeli</span>
            <select
              value={settings.ttsModel}
              onChange={(e) =>
                onUpdateSettings({ ttsModel: e.target.value as BotSettings['ttsModel'] })
              }
              disabled={settings.voiceEngine !== 'gemini'}
              className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none disabled:opacity-50"
            >
              {GEMINI_TTS_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-2">
            <span className="block text-xs font-medium text-slate-400">Gemini DJ Ses Karakteri</span>
            <select
              value={settings.geminiVoice}
              onChange={(e) =>
                onUpdateSettings({ geminiVoice: e.target.value as BotSettings['geminiVoice'] })
              }
              disabled={settings.voiceEngine !== 'gemini'}
              className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none disabled:opacity-50"
            >
              {GEMINI_VOICES.map((voice) => (
                <option key={voice.id} value={voice.id}>
                  {voice.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <p className="mt-4 text-xs text-slate-400">
          Kendi gerçek sesinizle özel jingle veya açılış anonsu hazırlamak için aşağıdaki <strong className="font-medium text-slate-200">Canlı Mikrofon & Ses Kütüphanesi</strong> panelinden kayıt alabilirsiniz.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-5 md:grid-cols-3">
          <label className="block space-y-1.5">
            <span className="block text-xs font-medium text-slate-400">
              DJ Konuşma Üslubu (Gemini TTS Yönergesi)
            </span>
            <input
              type="text"
              value={settings.djStyle}
              onChange={(e) => onUpdateSettings({ djStyle: e.target.value })}
              className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="block text-xs font-medium text-slate-400">
              Anons Ön Süresi (ANONS_SURESI):{' '}
              <strong className="font-mono tabular-nums text-slate-200">
                {settings.anonsSuresi} sn
              </strong>
            </span>
            <input
              type="range"
              min={0}
              max={10}
              value={settings.anonsSuresi}
              onChange={(e) => onUpdateSettings({ anonsSuresi: Number(e.target.value) })}
              className="mt-2.5 h-1.5 w-full accent-amber-500 cursor-pointer"
            />
          </label>

          <div className="flex flex-col justify-end gap-2">
            <label className="block space-y-1">
              <span className="block text-xs font-medium text-slate-400">Anons Konumu &amp; Zamanlaması</span>
              <select
                value={
                  settings.announcementBedEnabled && settings.anonsTimingMode === 'overlay'
                    ? 'before'
                    : settings.anonsTimingMode
                }
                onChange={(e) =>
                  onUpdateSettings({
                    anonsTimingMode: e.target.value as BotSettings['anonsTimingMode'],
                  })
                }
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              >
                <option value="before">Şarkı Başında (Geçişte Sıradakini Sunar)</option>
                <option value="after">Şarkı Sonunda (Biten Şarkı Üstüne Tam Anons)</option>
                <option value="both">Şarkı Sonunda &amp; Başında (İki Bölümlü Geçiş)</option>
                <option value="overlay" disabled={Boolean(settings.announcementBedEnabled)}>
                  {settings.announcementBedEnabled
                    ? 'Üstten · Şarkı İçi (Fon Açıkken Devre Dışı)'
                    : 'Üstten · Şarkı İçinde (Müzik Kısılır)'}
                </option>
              </select>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(settings.announcementBedEnabled)}
                onChange={(e) => onUpdateSettings({ announcementBedEnabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-amber-500"
              />
              Anonsları fon müziği içine al (Çalan şarkıda anons olmaz)
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.introBedRewindEnabled !== false}
                onChange={(e) => onUpdateSettings({ introBedRewindEnabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-emerald-500"
              />
              Fon yoksa yeni şarkı başını fon yap, anons bitince başa al
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="block text-[11px] text-slate-400">
                  Fon Giriş Süresi:{' '}
                  <strong className="font-mono tabular-nums text-amber-300">
                    {settings.announcementBedIntroDelaySec ?? 2} sn
                  </strong>
                </span>
                <input
                  type="range"
                  min={0}
                  max={8}
                  step={1}
                  value={settings.announcementBedIntroDelaySec ?? 2}
                  onChange={(e) =>
                    onUpdateSettings({ announcementBedIntroDelaySec: Number(e.target.value) })
                  }
                  className="h-1.5 w-full accent-amber-500 cursor-pointer"
                />
              </label>
              <label className="block space-y-1">
                <span className="block text-[11px] text-slate-400">
                  Fon Seviyesi:{' '}
                  <strong className="font-mono tabular-nums text-slate-200">
                    {settings.announcementBedVolume ?? 28}%
                  </strong>
                </span>
                <input
                  type="range"
                  min={5}
                  max={80}
                  value={settings.announcementBedVolume ?? 28}
                  onChange={(e) =>
                    onUpdateSettings({ announcementBedVolume: Number(e.target.value) })
                  }
                  className="h-1.5 w-full accent-amber-500 cursor-pointer"
                />
              </label>
            </div>
            <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoDucking}
                onChange={(e) => onUpdateSettings({ autoDucking: e.target.checked })}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-amber-500"
              />
              Anons sırasında müziği kıs (Auto-Ducking)
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.jingleEnabled}
                onChange={(e) => onUpdateSettings({ jingleEnabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-amber-500"
              />
              Anons öncesi radyo jingle sinyali çal
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.smartSongAnnouncement}
                onChange={(e) => onUpdateSettings({ smartSongAnnouncement: e.target.checked })}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-amber-500"
              />
              Şarkıya ve müzik tarzına göre akıllı anons cümlesi ekle
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.aiSongAnonsEnabled}
                onChange={(e) => onUpdateSettings({ aiSongAnonsEnabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-amber-500"
              />
              Gemini AI ile her şarkıya özel kısa DJ anonsu üret
            </label>
          </div>
        </div>

        {/* Broadcast Scheduler */}
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-5 md:grid-cols-2">
          <div className="space-y-2.5">
            <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.hourlyChimeEnabled}
                onChange={(e) => onUpdateSettings({ hourlyChimeEnabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-amber-500"
              />
              Saat başlarında saat sinyali ve sesli saat anonsu yap (:00)
            </label>
            <label className="flex items-center gap-2.5 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={Boolean(settings.hourlyAgendaEnabled)}
                onChange={(e) => onUpdateSettings({ hourlyAgendaEnabled: e.target.checked })}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-amber-500"
              />
              Saat başlarında canlı gündem ve son dakika özeti oku
            </label>
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-between gap-3 text-xs text-slate-300">
              <span>Periyodik İstek Hatırlatma Anonsu:</span>
              <select
                value={settings.periodicReminderMinutes}
                onChange={(e) =>
                  onUpdateSettings({ periodicReminderMinutes: Number(e.target.value) })
                }
                className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              >
                <option value={0}>Kapalı</option>
                <option value={15}>Her 15 Dakikada Bir</option>
                <option value={30}>Her 30 Dakikada Bir</option>
                <option value={45}>Her 45 Dakikada Bir</option>
              </select>
            </label>

            <label className="flex items-center justify-between gap-3 text-xs text-slate-300">
              <span>Oto-Jingle / Reklam Spotu Döngüsü:</span>
              <select
                value={settings.autoJingleEveryNSongs ?? 0}
                onChange={(e) =>
                  onUpdateSettings({ autoJingleEveryNSongs: Number(e.target.value) })
                }
                className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              >
                <option value={0}>Kapalı</option>
                <option value={2}>Her 2 Şarkıda Bir</option>
                <option value={3}>Her 3 Şarkıda Bir</option>
                <option value={5}>Her 5 Şarkıda Bir</option>
              </select>
            </label>
          </div>
        </div>
      </section>

      {/* Live Microphone Recorder & Audio File Announcement Library */}
      <LiveVoiceDeck
        clips={voiceClips}
        pendingIntro={pendingVoiceIntro}
        isAnnouncing={isAnnouncing}
        transmitterLive={transmitterLive}
        onSaveClip={onSaveVoiceClip}
        onPlayClipNow={onPlayVoiceClipNow}
        onQueueClipForStart={onQueueVoiceClipForStart}
        onCancelPendingIntro={onCancelPendingVoiceIntro}
        onDeleteClip={onDeleteVoiceClip}
        onTranscribeVoiceToGem={onTranscribeVoiceToGem}
        onLiveMicDuckChange={onLiveMicDuckChange}
      />

      {/* Template Editors */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {keys.map((key) => {
          const meta = ANONS_LABELS[key];
          return (
            <section
              key={key}
              className="flex flex-col rounded-xl border border-slate-800 bg-[#131A26] p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-display text-base font-semibold text-slate-100">
                    {meta.title}
                  </h3>
                  <span className="font-mono text-xs text-slate-500">{key}</span>
                </div>

                <button
                  type="button"
                  onClick={() => handleTest(key)}
                  disabled={testingKey !== null}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-amber-400 transition-colors hover:border-amber-500/60 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Volume2 className="h-3.5 w-3.5" />
                  {testingKey === key ? 'Okunuyor...' : 'Test Dinle'}
                </button>
              </div>

              <textarea
                rows={
                  key === 'sarki_basliyor' ||
                  key === 'ilk_sarki' ||
                  key === 'otomatik_playlist' ||
                  key === 'burc_yorumu'
                    ? 6
                    : 4
                }
                value={anons[key]}
                onChange={(e) => onUpdateAnons(key, e.target.value)}
                className="mt-4 w-full flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] p-3 font-sans text-sm leading-relaxed text-slate-100 focus:border-amber-500 focus:outline-none"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  {meta.vars.length > 0 ? (
                    <>
                      <span className="text-slate-400">Değişkenler:</span>
                      {meta.vars.map((variable) => (
                        <button
                          key={variable}
                          type="button"
                          onClick={() => onUpdateAnons(key, `${anons[key]} ${variable}`)}
                          className="rounded border border-slate-700 bg-[#0B0F17] px-2 py-0.5 font-mono text-xs text-slate-300 hover:border-amber-500/50 hover:text-amber-300 cursor-pointer"
                        >
                          {variable}
                        </button>
                      ))}
                    </>
                  ) : (
                    <span className="text-slate-500">Sabit bildirim metni</span>
                  )}
                </div>

                {anons[key] !== DEFAULT_ANONS[key] && (
                  <button
                    type="button"
                    onClick={() => onUpdateAnons(key, DEFAULT_ANONS[key])}
                    className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    Sıfırla
                  </button>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
