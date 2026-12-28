import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Mic,
  Music2,
  Play,
  Radio,
  RefreshCw,
  Sliders,
  Sparkles,
  Square,
  Users,
  Volume2,
  Wand2,
} from 'lucide-react';
import {
  DEFAULT_PODCAST_CONFIG,
  GEMINI_TTS_MODELS,
  GEMINI_VOICES,
  PODCAST_ALLOWED_TAGS,
  PODCAST_SEGMENT_OPTIONS,
} from '../constants/defaults';
import {
  BotSettings,
  ListenerMessage,
  PodcastGenerationResult,
  PodcastHostConfig,
  PodcastLengthPreset,
  PodcastValidationResult,
  TrackItem,
} from '../types/radio';

interface PodcastStudioViewProps {
  config: PodcastHostConfig;
  settings: BotSettings;
  onUpdateSettings: (patch: Partial<BotSettings>) => void;
  currentTrack: TrackItem | null;
  nextTrack: TrackItem | null;
  listenerMessages: ListenerMessage[];
  transmitterLive: boolean;
  isGenerating: boolean;
  isSynthesizing: boolean;
  isPlayingOnAir: boolean;
  latestGeneration: PodcastGenerationResult | null;
  latestAudioBase64: string | null;
  latestAudioMime: string;
  statusBanner: { ok: boolean; text: string } | null;
  onUpdateConfig: (patch: Partial<PodcastHostConfig>) => void;
  onGenerateScript: (params: {
    topic: string;
    customNotes: string;
    selectedMessageIds: string[];
    manualNextSong?: string;
    manualRequester?: string;
  }) => Promise<void>;
  onValidateScript: (rawScript: string) => Promise<{
    scriptText: string;
    validation: PodcastValidationResult;
  } | null>;
  onUpdateScriptText: (newScript: string) => void;
  onSynthesizeAudio: (scriptText: string, playInStudio: boolean) => Promise<void>;
  onStopOnAir: () => void;
  onSkipToNextTrack: () => void;
}

function formatSecondsMMSS(sec: number): string {
  const safe = Math.max(0, Math.round(sec || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function PodcastStudioView({
  config,
  settings,
  onUpdateSettings,
  currentTrack,
  nextTrack,
  listenerMessages,
  transmitterLive,
  isGenerating,
  isSynthesizing,
  isPlayingOnAir,
  latestGeneration,
  latestAudioBase64,
  latestAudioMime,
  statusBanner,
  onUpdateConfig,
  onGenerateScript,
  onValidateScript,
  onUpdateScriptText,
  onSynthesizeAudio,
  onStopOnAir,
  onSkipToNextTrack,
}: PodcastStudioViewProps) {
  const [topic, setTopic] = useState('');
  const [customNotes, setCustomNotes] = useState('');
  const [manualNextSong, setManualNextSong] = useState('');
  const [manualRequester, setManualRequester] = useState('');
  const [selectedMessageIds, setSelectedMessageIds] = useState<string[]>(() =>
    listenerMessages.slice(0, 3).map((m) => m.id)
  );
  const [scriptText, setScriptText] = useState(latestGeneration?.scriptText || '');
  const [validation, setValidation] = useState<PodcastValidationResult | null>(
    latestGeneration?.validation || null
  );
  const [viewMode, setViewMode] = useState<'editor' | 'preview'>('editor');
  const [copiedScript, setCopiedScript] = useState(false);
  const [showTagGuide, setShowTagGuide] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (latestGeneration?.scriptText !== undefined) {
      setScriptText(latestGeneration.scriptText);
      setValidation(latestGeneration.validation);
    }
  }, [latestGeneration]);

  // Keep selected messages synced if new messages arrive
  useEffect(() => {
    setSelectedMessageIds((prev) => {
      const existing = new Set(listenerMessages.map((m) => m.id));
      const kept = prev.filter((id) => existing.has(id));
      if (kept.length > 0) return kept;
      return listenerMessages.slice(0, 3).map((m) => m.id);
    });
  }, [listenerMessages]);

  const activeSegment = useMemo(
    () =>
      PODCAST_SEGMENT_OPTIONS.find((s) => s.id === config.segmentType) || PODCAST_SEGMENT_OPTIONS[0],
    [config.segmentType]
  );

  const audioDataUrl = useMemo(() => {
    if (!latestAudioBase64) return '';
    return `data:${latestAudioMime || 'audio/wav'};base64,${latestAudioBase64}`;
  }, [latestAudioBase64, latestAudioMime]);

  const previewLines = useMemo(() => {
    return scriptText
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean)
      .map((line, idx) => {
        const m = line.match(/^([^:]+):\s*\[([^\]]+)\]\s*(.*)$/);
        if (m) {
          return { id: idx, speaker: m[1].trim(), tag: m[2].trim(), text: m[3].trim() };
        }
        return { id: idx, speaker: config.host1Name.toLowerCase(), tag: 'warmly', text: line };
      });
  }, [config.host1Name, scriptText]);

  const toggleMessageId = (id: string) => {
    setSelectedMessageIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id].slice(0, 5)
    );
  };

  const handleCopyScript = () => {
    if (!scriptText.trim()) return;
    navigator.clipboard?.writeText(scriptText).then(() => {
      setCopiedScript(true);
      window.setTimeout(() => setCopiedScript(false), 1800);
    });
  };

  const handleDownloadTxt = () => {
    if (!scriptText.trim()) return;
    const blob = new Blob([scriptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const prefix = config.mode === 'duo' ? `${config.host1Name}_${config.host2Name}` : 'tekli';
    link.download = `radyo_podcast_${prefix.toLowerCase()}_${Date.now()}.txt`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const handleDownloadWav = () => {
    if (!audioDataUrl) return;
    const link = document.createElement('a');
    link.href = audioDataUrl;
    link.download = `radyo_podcast_${config.mode}_${Date.now()}.wav`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleValidateClick = async () => {
    if (!scriptText.trim()) return;
    const res = await onValidateScript(scriptText);
    if (res) {
      setScriptText(res.scriptText);
      setValidation(res.validation);
      onUpdateScriptText(res.scriptText);
    }
  };

  const insertTagAtCursor = (tag: string) => {
    const el = textareaRef.current;
    const snippet = `[${tag}] `;
    if (!el) {
      const next = `${scriptText}${scriptText.endsWith('\n') || !scriptText ? '' : '\n'}${snippet}`;
      setScriptText(next);
      onUpdateScriptText(next);
      return;
    }
    const start = el.selectionStart ?? scriptText.length;
    const end = el.selectionEnd ?? scriptText.length;
    const next = `${scriptText.slice(0, start)}${snippet}${scriptText.slice(end)}`;
    setScriptText(next);
    onUpdateScriptText(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + snippet.length, start + snippet.length);
    });
  };

  const host1Lower = (config.host1Name || 'Dilay').trim().toLowerCase();
  const host2Lower = (config.host2Name || 'Mert').trim().toLowerCase();

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-6 py-6">
      {/* Top Bar: Mode & Host Identity Setup */}
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div>
            <div className="flex items-center gap-2.5">
              <Users className="h-5 w-5 text-amber-400" />
              <h1 className="font-display text-lg font-bold text-slate-50">
                İkili &amp; Tekli Podcast Yayın Stüdyosu
              </h1>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              {config.mode === 'duo'
                ? `${config.host1Name} & ${config.host2Name} ile organik podcast diyaloğu üretir, sıradaki şarkıyı ve dinleyici istek/mesajlarını harmanlayıp Gemini TTS ile seslendirir.`
                : 'Tek sunuculu podcast / radyo anonsu üretir, sıradaki şarkıyı ve dinleyici isteklerini harmanlayarak Gemini TTS ile yayına verir.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-slate-800 bg-[#0B0F17] p-1">
              <button
                type="button"
                onClick={() => onUpdateConfig({ mode: 'duo' })}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  config.mode === 'duo'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                <Users className="h-3.5 w-3.5" />
                İkili Podcast
              </button>
              <button
                type="button"
                onClick={() => onUpdateConfig({ mode: 'solo' })}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                  config.mode === 'solo'
                    ? 'bg-amber-500 text-slate-950'
                    : 'text-slate-300 hover:text-slate-100'
                }`}
              >
                <Mic className="h-3.5 w-3.5" />
                Tekli Yayıncı
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                onUpdateConfig({
                  stationLabel: DEFAULT_PODCAST_CONFIG.stationLabel,
                  host1Name: DEFAULT_PODCAST_CONFIG.host1Name,
                  host1Voice: DEFAULT_PODCAST_CONFIG.host1Voice,
                  host1Persona: DEFAULT_PODCAST_CONFIG.host1Persona,
                  host2Name: DEFAULT_PODCAST_CONFIG.host2Name,
                  host2Voice: DEFAULT_PODCAST_CONFIG.host2Voice,
                  host2Persona: DEFAULT_PODCAST_CONFIG.host2Persona,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-300 hover:border-slate-500 whitespace-nowrap cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Dilay &amp; Mert Varsayılanı
            </button>
          </div>
        </div>

        {/* Host Name, Voice & Persona Cards */}
        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="lg:col-span-3 space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
            <label className="block">
              <span className="block text-xs font-medium text-slate-400 mb-1">
                Radyo / Program Adı
              </span>
              <input
                type="text"
                value={config.stationLabel}
                onChange={(e) => onUpdateConfig({ stationLabel: e.target.value })}
                placeholder="İmaj FM"
                className="w-full rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>

            {config.mode === 'solo' && (
              <div>
                <span className="block text-xs font-medium text-slate-400 mb-1.5">
                  Aktif Tekli Yayıncı
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onUpdateConfig({ soloSpeakerTarget: 'host1' })}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-medium cursor-pointer ${
                      config.soloSpeakerTarget === 'host1'
                        ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                        : 'border-slate-800 bg-[#131A26] text-slate-300'
                    }`}
                  >
                    1) {config.host1Name || 'Dilay'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateConfig({ soloSpeakerTarget: 'host2' })}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-medium cursor-pointer ${
                      config.soloSpeakerTarget === 'host2'
                        ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                        : 'border-slate-800 bg-[#131A26] text-slate-300'
                    }`}
                  >
                    2) {config.host2Name || 'Mert'}
                  </button>
                </div>
              </div>
            )}

            <div className="rounded-lg border border-slate-800 bg-[#131A26] p-2.5 space-y-2">
              <label className="flex items-center justify-between gap-2 text-xs font-semibold text-amber-300 cursor-pointer">
                <span>Podcast Yayını Aktif</span>
                <input
                  type="checkbox"
                  checked={Boolean(settings.podcastOnDeskEnabled)}
                  onChange={(e) =>
                    onUpdateSettings({ podcastOnDeskEnabled: e.target.checked })
                  }
                  className="h-4 w-4 accent-amber-500"
                />
              </label>
              <p className="text-[11px] leading-snug text-slate-400">
                Açıkken harici DJ/Gem sesi girmez; 1. şarkı sessiz başlar, sonraki geçişler Podcast ile sunulur.
              </p>

              <label className="block">
                <span className="block text-[11px] text-slate-400 mb-1">
                  Podcast Anons Sıklığı
                </span>
                <select
                  value={settings.podcastAnnounceEveryNSongs || 1}
                  onChange={(e) => {
                    const n = Number(e.target.value) || 1;
                    onUpdateSettings({ podcastAnnounceEveryNSongs: n });
                    onUpdateConfig({ autoPodcastEveryNSongs: n });
                  }}
                  className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  <option value={1}>Her Şarkıda Anons Yap</option>
                  <option value={2}>2 Şarkıda Bir Anons Yap</option>
                  <option value={3}>3 Şarkıda Bir Anons Yap</option>
                  <option value={5}>5 Şarkıda Bir Anons Yap</option>
                </select>
              </label>

              <label className="block">
                <span className="block text-[11px] text-slate-400 mb-1">
                  Anons Konumu / Zamanlaması
                </span>
                <select
                  value={
                    settings.announcementBedEnabled && settings.anonsTimingMode === 'overlay'
                      ? 'before'
                      : settings.anonsTimingMode || 'before'
                  }
                  onChange={(e) =>
                    onUpdateSettings({
                      anonsTimingMode: e.target.value as BotSettings['anonsTimingMode'],
                    })
                  }
                  className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  <option value="before">Şarkı Başında (Geçişte Sıradakini Sunar)</option>
                  <option value="after">Şarkı Sonunda (Biten Şarkı Üstüne Tam Anons)</option>
                  <option value="both">Şarkı Sonunda &amp; Başında (İki Bölümlü)</option>
                  <option value="overlay" disabled={Boolean(settings.announcementBedEnabled)}>
                    {settings.announcementBedEnabled
                      ? 'Üstten · Şarkı İçi (Fon Açıkken Kapalı)'
                      : 'Üstten · Şarkı İçinde (Müzik Kısılır)'}
                  </option>
                </select>
              </label>

              <div className="space-y-1.5 pt-0.5 text-[11px]">
                <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(settings.announcementBedEnabled)}
                    onChange={(e) =>
                      onUpdateSettings({ announcementBedEnabled: e.target.checked })
                    }
                    className="h-3.5 w-3.5 accent-amber-500"
                  />
                  <span>Anons Fon Müziğini Kullan (Tam Anons)</span>
                </label>

                <label className="flex items-center gap-2 text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.podcastAnnounceNextSongs !== false}
                    onChange={(e) =>
                      onUpdateSettings({ podcastAnnounceNextSongs: e.target.checked })
                    }
                    className="h-3.5 w-3.5 accent-amber-500"
                  />
                  <span>Sıradaki Şarkıları da Anonsa Ekle</span>
                </label>
              </div>
            </div>
          </div>

          {/* Host 1 */}
          <div className="lg:col-span-4 space-y-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-400">
                1. Yayıncı {config.mode === 'solo' && config.soloSpeakerTarget === 'host1' ? '(Aktif)' : ''}
              </span>
              <span className="font-mono text-[11px] text-slate-500">prefix: {host1Lower}:</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <label>
                <span className="block text-[11px] text-slate-400 mb-1">Yayıncı Adı</span>
                <input
                  type="text"
                  value={config.host1Name}
                  onChange={(e) => onUpdateConfig({ host1Name: e.target.value })}
                  placeholder="Dilay"
                  className="w-full rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-sm font-medium text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </label>
              <label>
                <span className="block text-[11px] text-slate-400 mb-1">Gemini Sesi</span>
                <select
                  value={config.host1Voice}
                  onChange={(e) =>
                    onUpdateConfig({ host1Voice: e.target.value as PodcastHostConfig['host1Voice'] })
                  }
                  className="w-full rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  {GEMINI_VOICES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block">
              <span className="block text-[11px] text-slate-400 mb-1">Karakter &amp; Tonlama Tarzı</span>
              <textarea
                rows={2}
                value={config.host1Persona}
                onChange={(e) => onUpdateConfig({ host1Persona: e.target.value })}
                className="w-full rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none resize-none"
              />
            </label>
          </div>

          {/* Host 2 */}
          <div
            className={`lg:col-span-5 space-y-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] p-4 ${
              config.mode === 'solo' && config.soloSpeakerTarget === 'host1' ? 'opacity-65' : ''
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-sky-400">
                2. Yayıncı {config.mode === 'solo' && config.soloSpeakerTarget === 'host2' ? '(Aktif)' : ''}
              </span>
              <span className="font-mono text-[11px] text-slate-500">prefix: {host2Lower}:</span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <label>
                <span className="block text-[11px] text-slate-400 mb-1">Yayıncı Adı</span>
                <input
                  type="text"
                  value={config.host2Name}
                  onChange={(e) => onUpdateConfig({ host2Name: e.target.value })}
                  placeholder="Mert"
                  className="w-full rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-sm font-medium text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </label>
              <label>
                <span className="block text-[11px] text-slate-400 mb-1">Gemini Sesi</span>
                <select
                  value={config.host2Voice}
                  onChange={(e) =>
                    onUpdateConfig({ host2Voice: e.target.value as PodcastHostConfig['host2Voice'] })
                  }
                  className="w-full rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  {GEMINI_VOICES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block">
              <span className="block text-[11px] text-slate-400 mb-1">Karakter &amp; Tonlama Tarzı</span>
              <textarea
                rows={2}
                value={config.host2Persona}
                onChange={(e) => onUpdateConfig({ host2Persona: e.target.value })}
                className="w-full rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none resize-none"
              />
            </label>
          </div>
        </div>

        {statusBanner && (
          <div
            className={`mt-4 rounded-lg border px-4 py-2.5 text-xs ${
              statusBanner.ok
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                : 'border-red-500/40 bg-red-500/10 text-red-300'
            }`}
          >
            {statusBanner.text}
          </div>
        )}
      </section>

      {/* Main Split Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Topic, Format & Live Studio Context Blending */}
        <section className="lg:col-span-5 rounded-xl border border-slate-800 bg-[#131A26] p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Sliders className="h-4 w-4 text-amber-400" />
              <h2 className="font-display text-base font-semibold text-slate-100">
                Konu, İstek &amp; Mesaj Harmanlama
              </h2>
            </div>
            <span className="text-xs text-slate-400">Canlı Reji Bağlantılı</span>
          </div>

          {/* Segment Type Grid */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-2">
              Program Segment Türü
            </label>
            <div className="grid grid-cols-2 gap-2">
              {PODCAST_SEGMENT_OPTIONS.map((seg) => {
                const active = config.segmentType === seg.id;
                return (
                  <button
                    key={seg.id}
                    type="button"
                    onClick={() => onUpdateConfig({ segmentType: seg.id })}
                    className={`rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                        : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-semibold">{seg.label}</div>
                    <div className="mt-0.5 line-clamp-2 text-[11px] text-slate-400">
                      {seg.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Topic Input + Quick Sample Topics */}
          <div className="space-y-2">
            <label className="block text-xs font-medium text-slate-400">
              Yayın Konusu / Gündem Başlığı
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={activeSegment.sampleTopics[0]}
              className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {activeSegment.sampleTopics.map((sample) => (
                <button
                  key={sample}
                  type="button"
                  onClick={() => setTopic(sample)}
                  className="rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1 text-[11px] text-slate-300 hover:border-amber-500/50 hover:text-amber-300 cursor-pointer text-left"
                >
                  {sample}
                </button>
              ))}
            </div>
          </div>

          {/* Length Preset */}
          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">
              Konuşma Uzunluğu
            </label>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'short', title: 'Kısa Geçiş', desc: '10-14 satır' },
                  { id: 'standard', title: 'Standart (~2 dk)', desc: '18-26 satır' },
                  { id: 'long', title: 'Uzun (~2.5 dk)', desc: '26-32 satır' },
                ] as Array<{ id: PodcastLengthPreset; title: string; desc: string }>
              ).map((len) => (
                <button
                  key={len.id}
                  type="button"
                  onClick={() => onUpdateConfig({ lengthPreset: len.id })}
                  className={`rounded-lg border px-2.5 py-2 text-left cursor-pointer ${
                    config.lengthPreset === len.id
                      ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                      : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold">{len.title}</div>
                  <div className="text-[11px] text-slate-400">{len.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Live Studio Queue + Messages Blending */}
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <Music2 className="h-3.5 w-3.5 text-amber-400" />
                <span>Sıradaki Şarkı &amp; İstek Harmanlama</span>
              </div>
              <label className="flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.autoBlendQueue}
                  onChange={(e) => onUpdateConfig({ autoBlendQueue: e.target.checked })}
                  className="accent-amber-500"
                />
                <span>Otomatik Dahil Et</span>
              </label>
            </div>

            {nextTrack ? (
              <div className="rounded-md border border-slate-800 bg-[#131A26] p-2.5 text-xs space-y-1">
                <div className="flex items-center justify-between text-slate-400">
                  <span>Kuyruktaki Sıradaki Parça:</span>
                  <span className="text-amber-400 font-medium">
                    {nextTrack.armagan
                      ? 'Armağan İstek'
                      : nextTrack.isPlaylistTrack
                      ? 'Oto-Playlist'
                      : 'Dinleyici İsteği'}
                  </span>
                </div>
                <div className="font-semibold text-slate-100">
                  {nextTrack.sanatci} - {nextTrack.sarkiAdi}
                </div>
                <div className="text-slate-400">
                  İsteyen: <span className="text-slate-200">{nextTrack.kullanici}</span>
                </div>
                {nextTrack.armagan && (
                  <div className="text-amber-200/90">
                    Armağan: {nextTrack.armagan.gonderen} → {nextTrack.armagan.alici}: “
                    {nextTrack.armagan.mesaj}”
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2 text-xs">
                <div className="text-slate-400">
                  {currentTrack
                    ? `Şu an çalan: ${currentTrack.sanatci} - ${currentTrack.sarkiAdi}. Sıra boş; dilerseniz aşağıdan manuel sıradaki şarkı belirtebilirsiniz:`
                    : 'Kuyrukta bekleyen şarkı yok. Boş bırakırsanız genel armağan kalıbıyla bitirilir; ya da sıradaki şarkıyı yazın:'}
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={manualNextSong}
                    onChange={(e) => setManualNextSong(e.target.value)}
                    placeholder="Sıradaki Şarkı (Ops.)"
                    className="rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={manualRequester}
                    onChange={(e) => setManualRequester(e.target.value)}
                    placeholder="İsteyen Kişi (Ops.)"
                    className="rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Listener Messages Selection */}
            <div className="pt-1 border-t border-slate-800/80">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                <span>Harmanlanacak Dinleyici Mesajları ({selectedMessageIds.length}/5)</span>
                {listenerMessages.length > 0 && (
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedMessageIds(
                        selectedMessageIds.length > 0
                          ? []
                          : listenerMessages.slice(0, 3).map((m) => m.id)
                      )
                    }
                    className="text-[11px] text-amber-400 hover:text-amber-300 cursor-pointer"
                  >
                    {selectedMessageIds.length > 0 ? 'Seçimi Temizle' : 'Son 3 Mesajı Seç'}
                  </button>
                )}
              </div>

              {listenerMessages.length === 0 ? (
                <p className="text-[11px] text-slate-500">
                  Henüz bekleyen dinleyici mesajı yok. Lobi veya Yayın Masasından gelen mesajlar
                  burada listelenir.
                </p>
              ) : (
                <div className="max-h-36 space-y-1.5 overflow-y-auto pr-1">
                  {listenerMessages.slice(0, 8).map((msg) => {
                    const checked = selectedMessageIds.includes(msg.id);
                    return (
                      <label
                        key={msg.id}
                        className={`flex items-start gap-2 rounded-md border px-2.5 py-1.5 text-[11px] cursor-pointer ${
                          checked
                            ? 'border-amber-500/50 bg-amber-500/10 text-slate-100'
                            : 'border-slate-800 bg-[#131A26] text-slate-400'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleMessageId(msg.id)}
                          className="mt-0.5 accent-amber-500"
                        />
                        <span className="min-w-0 flex-1">
                          <strong className="text-slate-200">{msg.from}</strong> → {msg.to}: “
                          {msg.message}”
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>

            <label className="block pt-1">
              <span className="block text-[11px] text-slate-400 mb-1">
                Reji Özel Notu (İsteğe Bağlı)
              </span>
              <input
                type="text"
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                placeholder="Örn: 4. masadaki Ali beye geçmiş olsun dileği iletilsin..."
                className="w-full rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </label>
          </div>

          <button
            type="button"
            disabled={isGenerating}
            onClick={() =>
              onGenerateScript({
                topic,
                customNotes,
                selectedMessageIds,
                manualNextSong: manualNextSong.trim() || undefined,
                manualRequester: manualRequester.trim() || undefined,
              })
            }
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
          >
            <Sparkles className="h-4 w-4" />
            {isGenerating
              ? 'Yayın Metni Hazırlanıyor...'
              : config.mode === 'duo'
              ? `${config.host1Name} & ${config.host2Name} Diyalog Metni Üret`
              : 'Tekli Yayıncı Metni Üret'}
          </button>
        </section>

        {/* Right: Manual Output Editor, Validator & Gemini TTS Audio Synthesis */}
        <section className="lg:col-span-7 rounded-xl border border-slate-800 bg-[#131A26] p-6 space-y-4 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-amber-400" />
              <h2 className="font-display text-base font-semibold text-slate-100">
                Gemini TTS Çıktısı &amp; Manuel Yayın Editörü
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-md border border-slate-800 bg-[#0B0F17] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setViewMode('editor')}
                  className={`rounded px-2.5 py-1 font-medium cursor-pointer ${
                    viewMode === 'editor' ? 'bg-slate-800 text-slate-100' : 'text-slate-400'
                  }`}
                >
                  Ham Çıktı (Düzenle)
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('preview')}
                  className={`rounded px-2.5 py-1 font-medium cursor-pointer ${
                    viewMode === 'preview' ? 'bg-slate-800 text-slate-100' : 'text-slate-400'
                  }`}
                >
                  Diyalog Önizleme
                </button>
              </div>

              <button
                type="button"
                onClick={() => setShowTagGuide((v) => !v)}
                className="rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-300 hover:border-amber-500/50 cursor-pointer"
              >
                16 Etiket Havuzu
              </button>
            </div>
          </div>

          {/* Metrics & Validation Bar */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2">
              <div className="text-[11px] text-slate-400">Satır Sayısı</div>
              <div className="mt-0.5 font-mono tabular-nums text-sm font-semibold text-slate-100">
                {validation?.lineCount ?? previewLines.length} satır
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2">
              <div className="text-[11px] text-slate-400">Kelime / Süre</div>
              <div className="mt-0.5 font-mono tabular-nums text-sm font-semibold text-slate-100">
                {validation?.wordCount ??
                  scriptText.split(/\s+/).filter(Boolean).length}{' '}
                · ~{formatSecondsMMSS(validation?.estimatedSeconds ?? 0)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2">
              <div className="text-[11px] text-slate-400">Format Durumu</div>
              <div
                className={`mt-0.5 text-xs font-semibold ${
                  validation?.valid ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {validation ? (validation.valid ? 'TTS Uyumlu' : 'Kontrol / Düzeltildi') : 'Hazır'}
              </div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 flex items-center justify-center">
              <button
                type="button"
                disabled={!scriptText.trim()}
                onClick={handleValidateClick}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 hover:text-amber-300 disabled:opacity-40 cursor-pointer"
              >
                <Wand2 className="h-3.5 w-3.5" />
                Formatı Doğrula
              </button>
            </div>
          </div>

          {showTagGuide && (
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3 space-y-2">
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>
                  Tıklayarak imleç konumuna ekleyin (Köşeli parantez sonrası virgül koymayın):
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PODCAST_ALLOWED_TAGS.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => insertTagAtCursor(tag)}
                    className="rounded border border-slate-700 bg-[#131A26] px-2 py-0.5 font-mono text-[11px] text-amber-300 hover:border-amber-500 cursor-pointer"
                  >
                    [{tag}]
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Script Editor or Speaker Preview */}
          {viewMode === 'editor' ? (
            <textarea
              ref={textareaRef}
              rows={13}
              value={scriptText}
              onChange={(e) => {
                setScriptText(e.target.value);
                onUpdateScriptText(e.target.value);
              }}
              placeholder={`${host1Lower}: [excitedly] ${config.stationLabel || 'İmaj FM'}'e hoş geldiniz! Ben ${config.host1Name || 'Dilay'}, yanımda ${config.host2Name || 'Mert'} var!\n${host2Lower}: [soft laugh] Hoş bulduk güzelim, bugün harika istekler var...`}
              className="w-full flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 font-mono text-xs leading-relaxed text-slate-100 placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
            />
          ) : (
            <div className="h-[310px] overflow-y-auto rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 space-y-2">
              {previewLines.length === 0 ? (
                <div className="text-xs text-slate-500">
                  Henüz üretilmiş diyalog metni yok. Soldan konu seçip metin üretin veya ham çıktı
                  alanına yapıştırın.
                </div>
              ) : (
                previewLines.map((line) => {
                  const isHost2 = line.speaker === host2Lower;
                  return (
                    <div
                      key={line.id}
                      className="rounded-lg border border-slate-800/80 bg-[#131A26] px-3 py-2 text-xs"
                    >
                      <div className="flex items-center gap-2 mb-1">
                        <span
                          className={`font-semibold capitalize ${
                            isHost2 ? 'text-sky-400' : 'text-amber-400'
                          }`}
                        >
                          {line.speaker}
                        </span>
                        <span className="font-mono text-[11px] text-slate-400">[{line.tag}]</span>
                      </div>
                      <p className="text-slate-200 leading-relaxed">{line.text}</p>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {validation && validation.issues.length > 0 && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3 py-2 text-[11px] text-amber-200 space-y-0.5">
              {validation.issues.map((issue, idx) => (
                <div key={idx}>• {issue}</div>
              ))}
            </div>
          )}

          {/* Export & Manual Output Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={!scriptText.trim()}
                onClick={handleCopyScript}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-500/60 disabled:opacity-40 cursor-pointer"
              >
                {copiedScript ? (
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5 text-amber-400" />
                )}
                {copiedScript ? 'Kopyalandı' : 'Manuel Çıktıyı Kopyala'}
              </button>

              <button
                type="button"
                disabled={!scriptText.trim()}
                onClick={handleDownloadTxt}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-500/60 disabled:opacity-40 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5 text-amber-400" />
                .TXT İndir
              </button>
            </div>

            {latestGeneration?.blendedTrackTitle && (
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Harmanlandı: {latestGeneration.blendedTrackTitle}
              </span>
            )}
          </div>

          {/* Gemini TTS Synthesis & Live Broadcast Controls */}
          <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <Volume2 className="h-4 w-4 text-amber-400" />
                <span>Gemini TTS Seslendirme &amp; Canlı Yayın Çıkışı</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  value={config.ttsModel}
                  onChange={(e) =>
                    onUpdateConfig({
                      ttsModel: e.target.value as PodcastHostConfig['ttsModel'],
                    })
                  }
                  className="rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-1 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                >
                  {GEMINI_TTS_MODELS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label}
                    </option>
                  ))}
                </select>
                {config.mode === 'duo' && (
                  <span className="text-[11px] text-slate-400">
                    ({config.host1Voice} + {config.host2Voice} · Turbo Hibrit / Kota dolumunda paralel Edge Neural ~1 sn)
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 text-xs">
              <label className="flex items-center gap-2 rounded-md border border-slate-800 bg-[#131A26] px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.duckStudioMusic}
                  onChange={(e) => onUpdateConfig({ duckStudioMusic: e.target.checked })}
                  className="accent-amber-500"
                />
                <span className="text-slate-200">Stüdyo müziğini kısarak (Ducking) yayınla</span>
              </label>

              <label className="flex items-center gap-2 rounded-md border border-slate-800 bg-[#131A26] px-3 py-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.forwardToTransmitter}
                  onChange={(e) => onUpdateConfig({ forwardToTransmitter: e.target.checked })}
                  className="accent-amber-500"
                />
                <span className="text-slate-200">
                  Shoutcast/Icecast vericisine aktar{' '}
                  {transmitterLive ? '(Verici Açık)' : '(Verici Kapalı)'}
                </span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isSynthesizing || !scriptText.trim()}
                onClick={() => onSynthesizeAudio(scriptText, false)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/60 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 disabled:opacity-40 cursor-pointer"
              >
                <Volume2 className="h-3.5 w-3.5" />
                {isSynthesizing ? 'Gemini Ses Üretiyor...' : 'Sadece Sesi Üret (Önizle)'}
              </button>

              {isPlayingOnAir ? (
                <button
                  type="button"
                  onClick={onStopOnAir}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 cursor-pointer"
                >
                  <Square className="h-3.5 w-3.5" />
                  Podcast Sesini Durdur
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isSynthesizing || !scriptText.trim()}
                  onClick={() => onSynthesizeAudio(scriptText, true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-40 cursor-pointer"
                >
                  <Radio className="h-3.5 w-3.5" />
                  {isSynthesizing ? 'Hazırlanıyor...' : 'Gemini TTS ile Canlı Yayına Ver'}
                </button>
              )}

              <button
                type="button"
                onClick={onSkipToNextTrack}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 text-amber-400" />
                Sıradaki Şarkıya Geç
              </button>
            </div>

            {audioDataUrl && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <audio controls src={audioDataUrl} className="h-9 flex-1 min-w-[220px]" />
                <button
                  type="button"
                  onClick={handleDownloadWav}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-amber-500/60 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5 text-amber-400" />
                  .WAV İndir
                </button>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
