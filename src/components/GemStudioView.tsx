import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bot,
  Check,
  Copy,
  FileText,
  Link2,
  ListPlus,
  Lock,
  MessageSquare,
  Mic,
  Plus,
  Radio,
  RotateCcw,
  Save,
  Send,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  Wand2,
} from 'lucide-react';
import {
  AUDIO_DIRECTOR_ALLOWED_TAGS,
  analyzeAudioDirectorScript,
  buildAudioGenerationSystemBlock,
  sanitizeAudioDirectorScript,
} from '../constants/audioDirector';
import {
  GEM_DIALECT_OPTIONS,
  GEM_EMOTION_OPTIONS,
  GEM_QUICK_PROMPTS,
  GEMINI_CHAT_MODELS,
  GEMINI_TTS_MODELS,
  GEMINI_VOICES,
} from '../constants/defaults';
import {
  AnonsEngineMode,
  BotSettings,
  GemChatMessage,
  GemDialectStyle,
  GemDurationMode,
  GemEmotionTone,
  GemHistoryEntry,
  GemInteractionResponse,
  GemPreset,
  GeminiChatModel,
  GeminiTtsModel,
  GeminiVoiceName,
  ListenerMessage,
  TrackItem,
} from '../types/radio';
import { apiFetch } from '../utils/authSession';

interface GemStudioViewProps {
  gems: GemPreset[];
  activeGemId: string;
  autoGemEveryNSongs: number;
  settings?: BotSettings;
  onUpdateSettings?: (patch: Partial<BotSettings>) => void;
  stationName: string;
  currentTrack: TrackItem | null;
  nextTrack: TrackItem | null;
  listenerMessages: ListenerMessage[];
  history: GemHistoryEntry[];
  isGenerating: boolean;
  isTranscribing: boolean;
  isAnnouncing: boolean;
  transmitterLive: boolean;
  externalVoiceTranscript?: string;
  onSelectGem: (id: string) => void;
  onSaveGem: (gem: GemPreset) => void;
  onDeleteGem: (id: string) => void;
  onChangeAutoGemInterval: (n: number) => void;
  onRunGem: (params: {
    gem: GemPreset;
    instruction: string;
    speakOnAir: boolean;
    queueRecommendedSong: boolean;
    durationMode?: GemDurationMode;
    withJingleIntro?: boolean;
  }) => Promise<GemInteractionResponse | null>;
  onSpeakScript: (
    text: string,
    gem: GemPreset,
    effectCue?: GemInteractionResponse['effectCue'],
    withJingleIntro?: boolean
  ) => Promise<void>;
  onSendToBroadcast?: (
    text: string,
    gem: GemPreset,
    withJingleIntro?: boolean
  ) => Promise<boolean>;
  onQueueRecommendedSong: (query: string) => void;
  onTranscribeVoiceBlob: (blob: Blob) => Promise<string | null>;
  onSendToLobby?: (text: string) => Promise<void>;
}

export function GemStudioView({
  gems,
  activeGemId,
  autoGemEveryNSongs,
  settings,
  onUpdateSettings,
  stationName,
  currentTrack,
  nextTrack,
  listenerMessages,
  history,
  isGenerating,
  isTranscribing,
  isAnnouncing,
  transmitterLive,
  externalVoiceTranscript,
  onSelectGem,
  onSaveGem,
  onDeleteGem,
  onChangeAutoGemInterval,
  onRunGem,
  onSpeakScript,
  onSendToBroadcast,
  onQueueRecommendedSong,
  onTranscribeVoiceBlob,
  onSendToLobby,
}: GemStudioViewProps) {
  const activeGem = gems.find((g) => g.id === activeGemId) || gems[0];

  const [consoleMode, setConsoleMode] = useState<'director' | 'chatbot'>('director');
  const [instruction, setInstruction] = useState('');
  const [editedScript, setEditedScript] = useState('');
  const [latestResult, setLatestResult] = useState<GemInteractionResponse | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [durationMode, setDurationMode] = useState<GemDurationMode>(
    () => activeGem?.defaultDurationMode || 'medium'
  );
  const [withJingleIntro, setWithJingleIntro] = useState<boolean>(true);
  const [isSendingBroadcast, setIsSendingBroadcast] = useState(false);
  const [copiedMode, setCopiedMode] = useState<'script' | 'full' | null>(null);
  const scriptTextareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Multi-turn Gemini Chatbot state
  const [chatModel, setChatModel] = useState<GeminiChatModel>('gemini-4-hydrogen');
  const [chatSystemInstruction, setChatSystemInstruction] = useState<string>(
    () =>
      activeGem?.systemInstruction ||
      'Sen Okeysin Radyo DJ stüdyosunun yapay zeka yayın yardımcısısın. Esprili, yaratıcı ve Türkçe radyo sohbetleri ile program fikirleri üretirsin.'
  );
  const [chatMessages, setChatMessages] = useState<GemChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [isChatSending, setIsChatSending] = useState(false);
  const chatThreadEndRef = useRef<HTMLDivElement | null>(null);

  // Gem Editor state
  const [isEditingGem, setIsEditingGem] = useState(false);
  const [draftId, setDraftId] = useState('');
  const [draftName, setDraftName] = useState('');
  const [draftRole, setDraftRole] = useState('');
  const [draftProgramName, setDraftProgramName] = useState('');
  const [draftSpeakerLabel, setDraftSpeakerLabel] = useState('');
  const [draftInstruction, setDraftInstruction] = useState('');
  const [draftVoice, setDraftVoice] = useState<GeminiVoiceName>('Kore');
  const [draftStyle, setDraftStyle] = useState('');
  const [draftEmotionTone, setDraftEmotionTone] = useState<GemEmotionTone>('sicak');
  const [draftDialectStyle, setDraftDialectStyle] = useState<GemDialectStyle>('istanbul');
  const [draftAllowSong, setDraftAllowSong] = useState(true);
  const [draftDefaultDuration, setDraftDefaultDuration] = useState<GemDurationMode>('medium');
  const [draftAllowAudioTags, setDraftAllowAudioTags] = useState(false);
  const [draftDisableListenerMessages, setDraftDisableListenerMessages] = useState(false);
  const [draftChainedTopics, setDraftChainedTopics] = useState(false);
  const [draftIncludeSystemHeader, setDraftIncludeSystemHeader] = useState(false);
  const [draftLockVoice, setDraftLockVoice] = useState(false);

  // Direct Voice Command Recorder inside Gem Console
  const [isMicRecording, setIsMicRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  useEffect(() => {
    if (activeGem?.defaultDurationMode) {
      setDurationMode(activeGem.defaultDurationMode);
    } else {
      setDurationMode('medium');
    }
  }, [activeGem?.id, activeGem?.defaultDurationMode]);

  useEffect(() => {
    if (externalVoiceTranscript) {
      setInstruction(externalVoiceTranscript);
      setStatusMsg({
        ok: true,
        text: 'Mikrofon ses kaydınız talimat kutusuna aktarıldı. İstediğiniz butona basarak yayına gönderebilirsiniz.',
      });
    }
  }, [externalVoiceTranscript]);

  useEffect(() => {
    chatThreadEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, isChatSending]);

  const activeGemHistoryCount = useMemo(
    () => history.filter((h) => h.gemId === activeGem?.id).length,
    [history, activeGem?.id]
  );

  const scriptMetrics = useMemo(
    () =>
      analyzeAudioDirectorScript(
        editedScript,
        activeGem?.allowedAudioTags || AUDIO_DIRECTOR_ALLOWED_TAGS
      ),
    [editedScript, activeGem?.allowedAudioTags]
  );

  useEffect(() => {
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const handleSendChatTurn = async (e?: FormEvent) => {
    e?.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || isChatSending) return;

    const nowLabel = new Date().toLocaleTimeString('tr-TR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    });
    const userMsg: GemChatMessage = {
      id: `chat-u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: nowLabel,
    };

    const historyPayload = chatMessages
      .filter((m) => !m.error && m.text.trim())
      .slice(-20)
      .map((m) => ({ role: m.role, text: m.text }));

    setChatMessages((prev) => [...prev, userMsg]);
    setChatInput('');
    setIsChatSending(true);

    try {
      const res = await apiFetch('/api/gem/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: chatModel,
          systemInstruction: chatSystemInstruction,
          history: historyPayload,
          message: trimmed,
          stationName,
          currentTrackTitle: currentTrack ? currentTrack.baslik : undefined,
        }),
      });
      const data = await res.json().catch(() => ({}));
      const replyTime = new Date().toLocaleTimeString('tr-TR', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      });

      if (!res.ok || !data?.reply) {
        setChatMessages((prev) => [
          ...prev,
          {
            id: `chat-err-${Date.now()}`,
            role: 'model',
            text: data?.error || `Gemini yanıtı alınamadı (HTTP ${res.status}).`,
            model: chatModel,
            timestamp: replyTime,
            error: true,
          },
        ]);
        return;
      }

      setChatMessages((prev) => [
        ...prev,
        {
          id: `chat-m-${Date.now()}`,
          role: 'model',
          text: String(data.reply),
          model: (data.model as GeminiChatModel) || chatModel,
          timestamp: replyTime,
        },
      ]);
    } catch (err) {
      setChatMessages((prev) => [
        ...prev,
        {
          id: `chat-err-${Date.now()}`,
          role: 'model',
          text: err instanceof Error ? err.message : 'Bağlantı hatası oluştu.',
          model: chatModel,
          timestamp: new Date().toLocaleTimeString('tr-TR', { hour12: false }),
          error: true,
        },
      ]);
    } finally {
      setIsChatSending(false);
    }
  };

  const openEditorForActive = () => {
    if (!activeGem) return;
    setDraftId(activeGem.id);
    setDraftName(activeGem.name);
    setDraftRole(activeGem.role);
    setDraftProgramName(activeGem.programName || '');
    setDraftSpeakerLabel(activeGem.speakerLabel || '');
    setDraftInstruction(activeGem.systemInstruction);
    setDraftVoice(activeGem.voiceName);
    setDraftStyle(activeGem.ttsStyle);
    setDraftEmotionTone(activeGem.emotionTone || 'sicak');
    setDraftDialectStyle(activeGem.dialectStyle || 'istanbul');
    setDraftAllowSong(activeGem.allowSongRecommendation);
    setDraftDefaultDuration(activeGem.defaultDurationMode || 'medium');
    setDraftAllowAudioTags(Boolean(activeGem.allowAudioDirectorTags));
    setDraftDisableListenerMessages(Boolean(activeGem.disableListenerMessagesByDefault));
    setDraftChainedTopics(Boolean(activeGem.chainedTopics));
    setDraftIncludeSystemHeader(Boolean(activeGem.includeSystemRulesHeader));
    setDraftLockVoice(Boolean(activeGem.lockVoiceProfile));
    setIsEditingGem(true);
  };

  const openCreatorForNew = () => {
    setDraftId(`gem-custom-${Date.now()}`);
    setDraftName('Yeni Radyo Gem Becerisi');
    setDraftRole('Özel Yayın Sunucusu');
    setDraftProgramName('');
    setDraftSpeakerLabel('');
    setDraftInstruction(
      'Sen canlı radyo stüdyomuzun özgün yapay zeka sunucususun. Verilen talimatları sıcak, esprili ve dinleyiciyle bağ kuran Türkçe bir radyo anonsuna dönüştür.'
    );
    setDraftVoice('Kore');
    setDraftStyle('Sıcak, akıcı ve enerjik Türkçe radyo sunucusu tonuyla oku');
    setDraftEmotionTone('sicak');
    setDraftDialectStyle('istanbul');
    setDraftAllowSong(true);
    setDraftDefaultDuration('medium');
    setDraftAllowAudioTags(false);
    setDraftDisableListenerMessages(false);
    setDraftChainedTopics(false);
    setDraftIncludeSystemHeader(false);
    setDraftLockVoice(false);
    setIsEditingGem(true);
  };

  const handleSaveDraftGem = (e: FormEvent) => {
    e.preventDefault();
    if (!draftName.trim() || !draftInstruction.trim()) {
      setStatusMsg({ ok: false, text: 'Gem adı ve sistem talimatı boş bırakılamaz.' });
      return;
    }
    const existing = gems.find((g) => g.id === draftId);
    const saved: GemPreset = {
      id: draftId,
      name: draftName.trim(),
      role: draftRole.trim() || 'Özel Yapay Zeka Sunucusu',
      programName: draftProgramName.trim() || undefined,
      speakerLabel: draftSpeakerLabel.trim() || undefined,
      systemInstruction: draftInstruction.trim(),
      voiceName: draftVoice,
      ttsStyle: draftStyle.trim() || 'Doğal Türkçe radyo sunucusu tonuyla oku',
      emotionTone: draftEmotionTone,
      dialectStyle: draftDialectStyle,
      allowSongRecommendation: draftAllowSong,
      defaultDurationMode: draftDefaultDuration,
      allowAudioDirectorTags: draftAllowAudioTags,
      allowedAudioTags: draftAllowAudioTags
        ? existing?.allowedAudioTags || [...AUDIO_DIRECTOR_ALLOWED_TAGS]
        : undefined,
      disableListenerMessagesByDefault: draftDisableListenerMessages,
      chainedTopics: draftChainedTopics,
      includeSystemRulesHeader: draftIncludeSystemHeader,
      lockVoiceProfile: draftLockVoice,
      isBuiltin: existing?.isBuiltin,
    };
    onSaveGem(saved);
    onSelectGem(saved.id);
    setIsEditingGem(false);
    setStatusMsg({ ok: true, text: `"${saved.name}" Gem becerisi kaydedildi.` });
  };

  const handleExecuteGem = async (
    speakOnAir: boolean,
    queueRecommendedSong: boolean,
    overridePrompt?: string
  ) => {
    if (!activeGem) return;
    const cleanPrompt = (overridePrompt ?? instruction).trim();
    if (!cleanPrompt) {
      setStatusMsg({ ok: false, text: 'Lütfen Gem sunucusuna bir talimat yazın veya sesli komut verin.' });
      return;
    }
    if (overridePrompt) {
      setInstruction(cleanPrompt);
    }
    setStatusMsg(null);
    const res = await onRunGem({
      gem: activeGem,
      instruction: cleanPrompt,
      speakOnAir,
      queueRecommendedSong,
      durationMode,
      withJingleIntro,
    });
    if (res) {
      setLatestResult(res);
      setEditedScript(res.broadcastScript);
      setStatusMsg({
        ok: true,
        text: speakOnAir
          ? `"${activeGem.name}" anonsu üretildi ve canlı yayında seslendiriliyor.`
          : `"${activeGem.name}" anons metni hazırlandı.`,
      });
    }
  };

  const handleInsertDirectorTag = (rawTag: string) => {
    const tag = `[${rawTag.replace(/^\[|\]$/g, '').trim()}]`;
    const el = scriptTextareaRef.current;
    if (!el) {
      setEditedScript((prev) => `${prev}${prev.endsWith(' ') || !prev ? '' : ' '}${tag} `);
      return;
    }
    const start = el.selectionStart ?? editedScript.length;
    const end = el.selectionEnd ?? editedScript.length;
    const before = editedScript.slice(0, start);
    const after = editedScript.slice(end).replace(/^\s*,\s*/, '');
    const needsLeadSpace = before.length > 0 && !/\s$/.test(before);
    const insertText = `${needsLeadSpace ? ' ' : ''}${tag} `;
    const nextValue = `${before}${insertText}${after}`;
    setEditedScript(nextValue);
    window.requestAnimationFrame(() => {
      el.focus();
      const cursor = before.length + insertText.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleCopyScript = async (mode: 'script' | 'full') => {
    if (!editedScript.trim()) return;
    const cleanScript = activeGem?.allowAudioDirectorTags
      ? sanitizeAudioDirectorScript(
          editedScript,
          activeGem.allowedAudioTags || AUDIO_DIRECTOR_ALLOWED_TAGS
        ).script
      : editedScript.trim();
    const payload =
      mode === 'full' && activeGem
        ? `${buildAudioGenerationSystemBlock(activeGem)}\n\n${cleanScript}`
        : cleanScript;
    try {
      await navigator.clipboard.writeText(payload);
      setCopiedMode(mode);
      window.setTimeout(() => setCopiedMode(null), 1800);
    } catch {
      // clipboard blocked
    }
  };

  const handleSendBroadcastClick = async (textToSend: string, targetGem?: GemPreset) => {
    const clean = textToSend.trim();
    if (!clean || !targetGem || !onSendToBroadcast) return;
    setIsSendingBroadcast(true);
    setStatusMsg(null);
    try {
      const ok = await onSendToBroadcast(clean, targetGem, withJingleIntro);
      setStatusMsg(
        ok
          ? { ok: true, text: 'Gem anonsu canlı yayın akışına (BroadcastDesk) gönderildi ✓' }
          : { ok: false, text: 'Anons canlı yayına gönderilemedi, lütfen ayarları kontrol edin.' }
      );
    } finally {
      setIsSendingBroadcast(false);
    }
  };

  const startVoiceInstruction = async () => {
    setStatusMsg(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setStatusMsg({ ok: false, text: 'Tarayıcı ses kaydını desteklemiyor.' });
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
        setIsMicRecording(false);
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 256) {
          setStatusMsg({ ok: false, text: 'Ses kaydı çok kısa veya boş.' });
          return;
        }
        const text = await onTranscribeVoiceBlob(blob);
        if (text) {
          setInstruction(text);
          setStatusMsg({
            ok: true,
            text: 'Sesli talimat çözümlendi! "Üret & Yayında Seslendir" ile anonsu başlatabilirsiniz.',
          });
        }
      };
      mediaRecorderRef.current = recorder;
      setIsMicRecording(true);
      recorder.start(250);
    } catch {
      setIsMicRecording(false);
      setStatusMsg({
        ok: false,
        text: 'Mikrofon izni alınamadı. Adres çubuğundan izin verin veya stüdyoyu yeni sekmede açın.',
      });
    }
  };

  const stopVoiceInstruction = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-6 py-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-50">
            Gemini Gem AI · Etkileşimli Yayın Yönetmeni &amp; Beceriler
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Özel kişilik ve kurallarla kendi AI Radyo Gem&apos;lerinizi oluşturun; yazılı veya sesli talimat verip anında şarkı üstü anons ve şarkı önerisi yaptırın.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#131A26] px-3 py-1.5 text-xs text-slate-300">
            <span>Oto-Gem Ara Anonsu:</span>
            <select
              value={autoGemEveryNSongs}
              onChange={(e) => onChangeAutoGemInterval(Number(e.target.value))}
              className="rounded bg-[#0B0F17] px-2 py-1 text-xs text-amber-300 focus:outline-none"
            >
              <option value={0}>Kapalı</option>
              <option value={1}>Her Şarkıda (Tüm Parçalar)</option>
              <option value={2}>Her 2 Şarkıda Bir</option>
              <option value={3}>Her 3 Şarkıda Bir</option>
              <option value={5}>Her 5 Şarkıda Bir</option>
            </select>
          </label>
          <button
            type="button"
            onClick={openCreatorForNew}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Plus className="h-3.5 w-3.5" />
            Yeni Gem Becerisi Oluştur
          </button>
        </div>
      </div>

      {settings && onUpdateSettings && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-[#131A26] px-4 py-3 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-400">Yayın Sunum Motoru:</span>
            <button
              type="button"
              onClick={() => onUpdateSettings({ anonsEngineMode: 'normal' as AnonsEngineMode })}
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                (settings.anonsEngineMode || 'normal') === 'normal'
                  ? 'border-sky-400 bg-sky-500 text-slate-950'
                  : 'border-slate-700 bg-[#0B0F17] text-slate-300 hover:border-slate-500'
              }`}
            >
              Normal Mod
            </button>
            <button
              type="button"
              onClick={() => onUpdateSettings({ anonsEngineMode: 'gem_all' as AnonsEngineMode })}
              className={`rounded-md border px-2.5 py-1 text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                settings.anonsEngineMode === 'gem_all'
                  ? 'border-amber-400 bg-amber-500 text-slate-950'
                  : 'border-slate-700 bg-[#0B0F17] text-slate-300 hover:border-slate-500'
              }`}
            >
              Tam Gem Modu (İstek + Akış)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.lockSingleBroadcastVoice !== false}
                onChange={(e) =>
                  onUpdateSettings({ lockSingleBroadcastVoice: e.target.checked })
                }
                className="h-3.5 w-3.5 accent-amber-500"
              />
              <span>Yayında Tek Ses Kilidi ({settings.geminiVoice})</span>
            </label>

            <label className="inline-flex items-center gap-1.5 text-slate-300">
              <span>İki Sunum Arası:</span>
              <select
                value={settings.anonsMinGapSeconds || 0}
                onChange={(e) =>
                  onUpdateSettings({ anonsMinGapSeconds: Number(e.target.value) })
                }
                className="rounded border border-slate-700 bg-[#0B0F17] px-2 py-1 text-xs text-slate-100 focus:outline-none"
              >
                <option value={0}>Süre Limiti Yok</option>
                <option value={60}>Min. 60 sn</option>
                <option value={120}>Min. 2 dk</option>
                <option value={180}>Min. 3 dk</option>
                <option value={300}>Min. 5 dk</option>
              </select>
            </label>

            <label className="inline-flex items-center gap-1.5 text-slate-300">
              <span>TTS Model:</span>
              <select
                value={settings.ttsModel}
                onChange={(e) =>
                  onUpdateSettings({ ttsModel: e.target.value as GeminiTtsModel })
                }
                className="rounded border border-slate-700 bg-[#0B0F17] px-2 py-1 text-xs text-slate-100 focus:outline-none"
              >
                {GEMINI_TTS_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      )}

      {/* Main Grid: Left = Gem Library & Editor | Right = Live Gem Interaction Console */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left 4 columns: Gem Profiles */}
        <section className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-slate-800 bg-[#131A26] p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2">
                <Bot className="h-4 w-4 text-amber-400" />
                <h2 className="font-display text-sm font-semibold text-slate-100">
                  Kayıtlı Gem Becerileri ({gems.length})
                </h2>
              </div>
              {activeGem && (
                <button
                  type="button"
                  onClick={openEditorForActive}
                  className="text-xs font-medium text-amber-400 hover:text-amber-300 cursor-pointer whitespace-nowrap"
                >
                  Seçiliyi Düzenle
                </button>
              )}
            </div>

            <div className="space-y-2">
              {gems.map((gem) => {
                const selected = gem.id === activeGem?.id;
                return (
                  <div
                    key={gem.id}
                    className={`rounded-lg border p-3 transition-colors ${
                      selected
                        ? 'border-amber-500/70 bg-amber-500/10'
                        : 'border-slate-800 bg-[#0B0F17] hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectGem(gem.id);
                          setIsEditingGem(false);
                        }}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="truncate text-sm font-semibold text-slate-100">
                          {gem.name}
                        </div>
                        <div className="mt-0.5 truncate text-xs text-slate-400">{gem.role}</div>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[11px] text-amber-300/90">
                          <span>
                            Ses:{' '}
                            {settings && settings.lockSingleBroadcastVoice !== false
                              ? `${settings.geminiVoice} (Tek Ses)`
                              : gem.speakerLabel || gem.voiceName}
                          </span>
                          <span>·</span>
                          <span>
                            {GEM_EMOTION_OPTIONS.find((e) => e.id === (gem.emotionTone || 'sicak'))
                              ?.label || 'Sıcak'}
                          </span>
                          <span>·</span>
                          <span>
                            {GEM_DIALECT_OPTIONS.find(
                              (d) => d.id === (gem.dialectStyle || 'istanbul')
                            )?.label || 'İstanbul'}
                          </span>
                          <span>·</span>
                          <span>
                            {gem.defaultDurationMode === 'narrative'
                              ? '2–2,5 dk Anlatım'
                              : gem.allowSongRecommendation
                              ? 'Şarkı Önerili'
                              : 'Salt Anons'}
                          </span>
                          {gem.lockVoiceProfile && (
                            <span className="inline-flex items-center gap-0.5 text-emerald-300">
                              · <Lock className="h-2.5 w-2.5" /> Sabit Ton
                            </span>
                          )}
                        </div>
                      </button>

                      {!gem.isBuiltin && (
                        <button
                          type="button"
                          onClick={() => onDeleteGem(gem.id)}
                          aria-label={`${gem.name} becerisini sil`}
                          className="rounded p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Live Context Card */}
          <div className="rounded-xl border border-slate-800 bg-[#131A26] p-5 space-y-2.5 text-xs">
            <h3 className="font-display text-sm font-semibold text-slate-100">
              Gem&apos;e Aktarılan Anlık Yayın Bağlamı
            </h3>
            <div className="rounded-lg bg-[#0B0F17] p-3 space-y-1.5 text-slate-300">
              <div>
                <span className="text-slate-500">İstasyon:</span> {stationName}
              </div>
              <div className="truncate">
                <span className="text-slate-500">Çalan:</span>{' '}
                {currentTrack ? currentTrack.baslik : 'Beklemede'}
              </div>
              <div className="truncate">
                <span className="text-slate-500">Sıradaki:</span>{' '}
                {nextTrack ? `${nextTrack.baslik} (${nextTrack.kullanici})` : 'Kuyruk boş'}
              </div>
              <div>
                <span className="text-slate-500">Dinleyici Mesajları:</span>{' '}
                <span className="font-mono tabular-nums text-amber-300">
                  {activeGem?.disableListenerMessagesByDefault
                    ? 'Kilitli (Yalnızca açık talimatta okunur)'
                    : `${Math.min(4, listenerMessages.length)} mesaj harmanlanabilir`}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Right 8 columns: Editor OR Interactive Console */}
        <section className="lg:col-span-8 space-y-5">
          {isEditingGem ? (
            <form
              onSubmit={handleSaveDraftGem}
              className="rounded-xl border border-amber-500/40 bg-[#131A26] p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                <h2 className="font-display text-base font-semibold text-slate-100">
                  Gem Beceri Profilini Düzenle
                </h2>
                <button
                  type="button"
                  onClick={() => setIsEditingGem(false)}
                  className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  Kapat
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="block text-xs font-medium text-slate-400">Gem Adı</span>
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="block text-xs font-medium text-slate-400">Rol / Uzmanlık</span>
                  <input
                    type="text"
                    value={draftRole}
                    onChange={(e) => setDraftRole(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="block text-xs font-medium text-slate-400">Program Adı (Opsiyonel)</span>
                  <input
                    type="text"
                    value={draftProgramName}
                    onChange={(e) => setDraftProgramName(e.target.value)}
                    placeholder="Örn. Faslı Muhabbet"
                    className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="block text-xs font-medium text-slate-400">Ses Etiketi (Opsiyonel)</span>
                  <input
                    type="text"
                    value={draftSpeakerLabel}
                    onChange={(e) => setDraftSpeakerLabel(e.target.value)}
                    placeholder="Örn. [SES: Kaan]"
                    className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-slate-400">
                  Sistem Talimatı (Gem Persona &amp; Kurallar)
                </span>
                <textarea
                  rows={4}
                  value={draftInstruction}
                  onChange={(e) => setDraftInstruction(e.target.value)}
                  placeholder="Gem'in konuşma tarzı, kelime seçimi, şive, imza cümlesi ve davranış kuralları..."
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </label>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <label className="block space-y-1.5">
                  <span className="block text-xs font-medium text-slate-400">
                    Gemini TTS Sesi {draftLockVoice ? '(Kilitli)' : ''}
                  </span>
                  <select
                    value={draftVoice}
                    disabled={draftLockVoice}
                    onChange={(e) => setDraftVoice(e.target.value as GeminiVoiceName)}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none disabled:opacity-60"
                  >
                    {GEMINI_VOICES.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="block text-xs font-medium text-slate-400">Varsayılan Süre Modu</span>
                  <select
                    value={draftDefaultDuration}
                    onChange={(e) => setDraftDefaultDuration(e.target.value as GemDurationMode)}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  >
                    <option value="short">Kısa (8-12 sn)</option>
                    <option value="medium">Orta (15-25 sn)</option>
                    <option value="long">Uzun (30-45 sn)</option>
                    <option value="narrative">Uzun Anlatım (2–2,5 dk)</option>
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="block text-xs font-medium text-slate-400">Konuşma Üslubu</span>
                  <input
                    type="text"
                    value={draftStyle}
                    readOnly={draftLockVoice}
                    onChange={(e) => setDraftStyle(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none read-only:opacity-70"
                  />
                </label>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="block text-xs font-medium text-slate-400">
                    Duygu Tonlaması
                  </span>
                  <select
                    value={draftEmotionTone}
                    onChange={(e) => setDraftEmotionTone(e.target.value as GemEmotionTone)}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  >
                    {GEM_EMOTION_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block space-y-1.5">
                  <span className="block text-xs font-medium text-slate-400">
                    Bölgesel Şive / Ağız Tarzı
                  </span>
                  <select
                    value={draftDialectStyle}
                    onChange={(e) => setDraftDialectStyle(e.target.value as GemDialectStyle)}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  >
                    {GEM_DIALECT_OPTIONS.map((opt) => (
                      <option key={opt.id} value={opt.id}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftAllowSong}
                    onChange={(e) => setDraftAllowSong(e.target.checked)}
                    className="h-4 w-4 accent-amber-500"
                  />
                  Uygun gördüğünde sıraya şarkı önerebilsin
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftAllowAudioTags}
                    onChange={(e) => setDraftAllowAudioTags(e.target.checked)}
                    className="h-4 w-4 accent-amber-500"
                  />
                  Audio Director sahne etiketleri ([pauses] vb.)
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftDisableListenerMessages}
                    onChange={(e) => setDraftDisableListenerMessages(e.target.checked)}
                    className="h-4 w-4 accent-amber-500"
                  />
                  Dinleyici mesajlarını kendiliğinden okuma
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftChainedTopics}
                    onChange={(e) => setDraftChainedTopics(e.target.checked)}
                    className="h-4 w-4 accent-amber-500"
                  />
                  Konuları önceki bölümlerle zincirleme bağla
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftIncludeSystemHeader}
                    onChange={(e) => setDraftIncludeSystemHeader(e.target.checked)}
                    className="h-4 w-4 accent-amber-500"
                  />
                  Tam Sistem Bloğu + Metin kopyalama çıktısı
                </label>
                <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draftLockVoice}
                    onChange={(e) => setDraftLockVoice(e.target.checked)}
                    className="h-4 w-4 accent-amber-500"
                  />
                  Ses tonu ve yüksekliği sabit kilitli kalsın
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditingGem(false)}
                  className="rounded-lg border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-slate-800 cursor-pointer"
                >
                  İptal
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
                >
                  <Save className="h-3.5 w-3.5" />
                  Gem Becerisini Kaydet
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-4">
              {/* Mode Switcher: Anons Yönetmeni vs Çok Turlu Gemini Chatbot */}
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-[#131A26] p-2">
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setConsoleMode('director')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      consoleMode === 'director'
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Anons Yönetmeni
                  </button>
                  <button
                    type="button"
                    onClick={() => setConsoleMode('chatbot')}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                      consoleMode === 'chatbot'
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-300 hover:bg-slate-800'
                    }`}
                  >
                    <MessageSquare className="h-3.5 w-3.5" />
                    Çok Turlu Gemini Sohbet ({chatMessages.length})
                  </button>
                </div>
                <span className="px-2 text-[11px] text-slate-400">
                  {consoleMode === 'chatbot'
                    ? 'Sohbet geçmişini koruyan çok turlu Gemini asistanı'
                    : 'Tek komutla anons ve şarkı önerisi'}
                </span>
              </div>

              {consoleMode === 'chatbot' ? (
                <div className="rounded-xl border border-slate-800 bg-[#131A26] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <label className="text-xs font-medium text-slate-400">Model:</label>
                        <select
                          value={chatModel}
                          onChange={(e) => setChatModel(e.target.value as GeminiChatModel)}
                          className="rounded-lg border border-slate-800 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-amber-300 focus:border-amber-500 focus:outline-none"
                        >
                          {GEMINI_CHAT_MODELS.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.label}
                            </option>
                          ))}
                        </select>
                        <span className="text-[10px] text-slate-400">
                          Kota dolarsa diğer ücretsiz Gemini modelleri + Groq döngüsüne otomatik geçer
                        </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {activeGem && (
                        <button
                          type="button"
                          onClick={() =>
                            setChatSystemInstruction(
                              `Rolün: ${activeGem.name} (${activeGem.role}). ${activeGem.systemInstruction}`
                            )
                          }
                          className="rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-[11px] text-slate-300 hover:border-amber-500/50 hover:text-amber-300 cursor-pointer"
                        >
                          Seçili Gem Rolünü Yükle
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setChatMessages([])}
                        disabled={chatMessages.length === 0}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-[#0B0F17] px-2.5 py-1.5 text-[11px] text-slate-300 hover:text-red-300 disabled:opacity-40 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Temizle
                      </button>
                    </div>
                  </div>

                  <label className="block space-y-1">
                    <span className="block text-[11px] font-medium text-slate-400">
                      Sistem Talimatı (Chatbot Kişiliği &amp; Rolü)
                    </span>
                    <textarea
                      rows={2}
                      value={chatSystemInstruction}
                      onChange={(e) => setChatSystemInstruction(e.target.value)}
                      placeholder="Chatbot'un rolünü, üslubunu ve görev kurallarını belirleyin..."
                      className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-200 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                    />
                  </label>

                  {/* Scrollable Multi-Turn Conversation Thread */}
                  <div className="h-[340px] overflow-y-auto rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 space-y-3">
                    {chatMessages.length === 0 ? (
                      <div className="flex h-full flex-col items-center justify-center text-center text-xs text-slate-500 space-y-2 px-4">
                        <Bot className="h-7 w-7 text-amber-400/70" />
                        <p>
                          Çok turlu Gemini sohbeti hazır. Yayın planı hazırlayın, yarışma soruları türetin veya lobi için yaratıcı metinler üzerinde art arda konuşun.
                        </p>
                      </div>
                    ) : (
                      chatMessages.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex flex-col ${
                            msg.role === 'user' ? 'items-end' : 'items-start'
                          }`}
                        >
                          <div
                            className={`max-w-[85%] rounded-lg px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap break-words ${
                              msg.role === 'user'
                                ? 'bg-amber-500/20 border border-amber-500/40 text-amber-50'
                                : msg.error
                                ? 'bg-red-500/10 border border-red-500/40 text-red-200'
                                : 'bg-[#131A26] border border-slate-800 text-slate-200'
                            }`}
                          >
                            <div className="mb-1 flex items-center justify-between gap-3 text-[10px] text-slate-400">
                              <span className="font-semibold text-amber-300">
                                {msg.role === 'user'
                                  ? 'Stüdyo Yönetmeni'
                                  : `Gemini (${msg.model || chatModel})`}
                              </span>
                              <span className="font-mono tabular-nums">{msg.timestamp}</span>
                            </div>
                            <div>{msg.text}</div>
                            {msg.role === 'model' && !msg.error && (
                              <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditedScript(msg.text);
                                    setLatestResult({
                                      broadcastScript: msg.text,
                                      spokenTone: activeGem?.ttsStyle || 'Doğal Türkçe radyo sunucusu tonu',
                                      directorNote: 'Sohbetten anons editörüne aktarıldı',
                                      recommendedSongQuery: '',
                                      effectCue: 'none',
                                      generatedAt: new Date().toISOString(),
                                    });
                                    setConsoleMode('director');
                                  }}
                                  className="text-[10px] font-medium text-slate-300 hover:text-amber-300 cursor-pointer"
                                >
                                  Anons Editörüne Aktar
                                </button>
                                {activeGem && (
                                  <button
                                    type="button"
                                    disabled={isAnnouncing}
                                    onClick={() =>
                                      void onSpeakScript(msg.text, activeGem, 'none', withJingleIntro)
                                    }
                                    className="text-[10px] font-medium text-amber-300 hover:text-amber-200 disabled:opacity-40 cursor-pointer"
                                  >
                                    Yayında Oku
                                  </button>
                                )}
                                {activeGem && onSendToBroadcast && (
                                  <button
                                    type="button"
                                    disabled={isSendingBroadcast}
                                    onClick={() => void handleSendBroadcastClick(msg.text, activeGem)}
                                    className="text-[10px] font-medium text-emerald-300 hover:text-emerald-200 disabled:opacity-40 cursor-pointer"
                                  >
                                    Yayına Gönder
                                  </button>
                                )}
                                {onSendToLobby && (
                                  <button
                                    type="button"
                                    onClick={() => void onSendToLobby(msg.text)}
                                    className="text-[10px] font-medium text-sky-300 hover:text-sky-200 cursor-pointer"
                                  >
                                    Lobiye Gönder
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                    {isChatSending && (
                      <div className="flex items-start">
                        <div className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs text-amber-300">
                          {chatModel} düşünüyor ve yanıt hazırlıyor...
                        </div>
                      </div>
                    )}
                    <div ref={chatThreadEndRef} />
                  </div>

                  <form onSubmit={handleSendChatTurn} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      placeholder="Sohbet geçmişine devam etmek için mesajınızı yazın..."
                      className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      disabled={!chatInput.trim() || isChatSending}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {isChatSending ? 'Gönderiliyor...' : 'Gönder'}
                    </button>
                  </form>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-800 bg-[#131A26] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Sparkles className="h-4 w-4 text-amber-400 shrink-0" />
                    <h2 className="font-display text-base font-semibold text-slate-100">
                      Aktif Gem: {activeGem?.name}
                    </h2>
                    {activeGem?.speakerLabel && (
                      <span className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-amber-300">
                        {activeGem.lockVoiceProfile && <Lock className="h-2.5 w-2.5" />}
                        {activeGem.speakerLabel}
                      </span>
                    )}
                    {activeGem?.allowAudioDirectorTags && (
                      <span className="rounded border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
                        Audio Director Aktif
                      </span>
                    )}
                    {activeGem?.disableListenerMessagesByDefault && (
                      <span className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 text-[10px] text-slate-300">
                        Oto-Mesaj Okuma Kapalı
                      </span>
                    )}
                    {activeGem?.chainedTopics && (
                      <span className="inline-flex items-center gap-1 rounded border border-sky-500/35 bg-sky-500/10 px-2 py-0.5 text-[10px] text-sky-300">
                        <Link2 className="h-2.5 w-2.5" />
                        Zincirleme Akış
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-400 line-clamp-2">{activeGem?.systemInstruction}</p>
                </div>

                {!isMicRecording ? (
                  <button
                    type="button"
                    disabled={isTranscribing || isGenerating}
                    onClick={startVoiceInstruction}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                  >
                    <Mic className="h-3.5 w-3.5 text-amber-400" />
                    {isTranscribing ? 'Ses Çözümleniyor...' : 'Mikrofonla Sesli Talimat Ver'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopVoiceInstruction}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-500 cursor-pointer whitespace-nowrap"
                  >
                    <Square className="h-3.5 w-3.5" />
                    Dinlemeyi Bitir &amp; Yazıya Dök
                  </button>
                )}
              </div>

              {/* Quick Studio Instruction Buttons */}
              <div className="flex flex-wrap gap-2">
                {GEM_QUICK_PROMPTS.map((qp) => (
                  <button
                    key={qp.label}
                    type="button"
                    onClick={() => setInstruction(qp.prompt)}
                    className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-300 hover:border-amber-500/50 hover:text-amber-300 cursor-pointer whitespace-nowrap"
                  >
                    {qp.label}
                  </button>
                ))}
              </div>

              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-slate-400">
                  Gem Talimatı (Yapay Zekaya Canlı Komut)
                </span>
                <textarea
                  rows={3}
                  value={instruction}
                  onChange={(e) => setInstruction(e.target.value)}
                  placeholder="Örn: Gece yarısı sabır ve zamanın insanı olgunlaştırması üzerine derin bir Faslı Muhabbet bölümü yaz; ya da masa sohbeti başlat..."
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
              </label>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800/80 bg-[#0B0F17] px-3.5 py-2.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-slate-400">Anons Uzunluğu:</span>
                  {(
                    [
                      { id: 'short', label: 'Kısa (8-12 sn)' },
                      { id: 'medium', label: 'Orta (15-25 sn)' },
                      { id: 'long', label: 'Uzun (30-45 sn)' },
                      { id: 'narrative', label: '2–2,5 dk (Faslı Muhabbet)' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setDurationMode(opt.id)}
                      className={`rounded-md px-2.5 py-1 font-medium cursor-pointer transition-colors ${
                        durationMode === opt.id
                          ? 'bg-amber-500 text-slate-950'
                          : 'bg-slate-900 text-slate-300 hover:text-amber-300'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={withJingleIntro}
                    onChange={(e) => setWithJingleIntro(e.target.checked)}
                    className="h-3.5 w-3.5 accent-amber-500"
                  />
                  <span>Efekt / Jingle Girişiyle Çal</span>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={isGenerating || isAnnouncing}
                  onClick={() => handleExecuteGem(true, false)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  <Radio className="h-3.5 w-3.5" />
                  {isGenerating ? 'Gem Üretiyor...' : 'Üret & Yayında Seslendir'}
                </button>

                {activeGem?.allowSongRecommendation && (
                  <button
                    type="button"
                    disabled={isGenerating || isAnnouncing}
                    onClick={() => handleExecuteGem(true, true)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                  >
                    <ListPlus className="h-3.5 w-3.5" />
                    Seslendir + Önerdiği Şarkıyı Sıraya Ekle
                  </button>
                )}

                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => handleExecuteGem(false, false)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-slate-600 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  Sadece Metni Hazırla
                </button>

                {activeGem?.chainedTopics && activeGemHistoryCount > 0 && (
                  <button
                    type="button"
                    disabled={isGenerating}
                    onClick={() =>
                      handleExecuteGem(
                        false,
                        false,
                        'Bir önceki bölümün kaldığı duygusal ve düşünsel yerden zincirleme bağ kurarak devam et; bölüm/süre ibaresi kullanmadan yeni konuyu derin, oturaklı ve tane tane anlat.'
                      )
                    }
                    className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3.5 py-2.5 text-xs font-semibold text-sky-300 hover:bg-sky-500/20 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                  >
                    <Link2 className="h-3.5 w-3.5" />
                    Sıradaki Zincirleme Bölümü Üret
                  </button>
                )}
              </div>

              {statusMsg && (
                <p className={`text-xs ${statusMsg.ok ? 'text-emerald-400' : 'text-red-400'}`}>
                  {statusMsg.text}
                </p>
              )}

              {/* Latest Generated Result Editor & Actions */}
              {latestResult && (
                <div className="mt-4 space-y-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-amber-400">
                      Yönetmen Notu: {latestResult.directorNote}
                    </span>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px]">
                      <span
                        className={
                          durationMode === 'narrative' && scriptMetrics.estimatedSeconds > 152
                            ? 'text-amber-300 font-semibold'
                            : 'text-slate-300'
                        }
                      >
                        {scriptMetrics.wordCount} kelime · ~
                        {Math.floor(scriptMetrics.estimatedSeconds / 60)}:
                        {String(scriptMetrics.estimatedSeconds % 60).padStart(2, '0')} dk
                      </span>
                      <span className="text-slate-500">·</span>
                      <span className="text-slate-400">
                        {activeGem?.speakerLabel || latestResult.spokenTone}
                        {transmitterLive ? ' · Vericiye Aktarılır' : ''}
                      </span>
                    </div>
                  </div>

                  {activeGem?.allowAudioDirectorTags && (
                    <div className="space-y-2 rounded-lg border border-slate-800/80 bg-[#131A26] p-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <span className="font-medium text-slate-300">
                          İzinli Ses Yönetmeni Etiketleri (Etiketten sonra virgül konmaz):
                        </span>
                        <div className="flex items-center gap-2">
                          {scriptMetrics.commaAfterTagCount > 0 ||
                          scriptMetrics.disallowedTags.length > 0 ? (
                            <button
                              type="button"
                              onClick={() =>
                                setEditedScript((prev) =>
                                  sanitizeAudioDirectorScript(
                                    prev,
                                    activeGem.allowedAudioTags || AUDIO_DIRECTOR_ALLOWED_TAGS
                                  ).script
                                )
                              }
                              className="rounded border border-amber-500/50 bg-amber-500/15 px-2 py-0.5 text-[10px] font-semibold text-amber-300 hover:bg-amber-500/25 cursor-pointer"
                            >
                              Kuralları Otomatik Düzelt ({scriptMetrics.commaAfterTagCount} virgül /{' '}
                              {scriptMetrics.disallowedTags.length} dışı etiket)
                            </button>
                          ) : (
                            <span className="text-[10px] font-medium text-emerald-400">
                              ✓ Etiket &amp; Virgül Kuralı Tamam
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {(activeGem.allowedAudioTags || AUDIO_DIRECTOR_ALLOWED_TAGS).map((tag) => {
                          const label = `[${tag.replace(/^\[|\]$/g, '')}]`;
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => handleInsertDirectorTag(tag)}
                              className="rounded border border-slate-700 bg-[#0B0F17] px-2 py-1 font-mono text-[11px] text-amber-300 hover:border-amber-500/60 hover:bg-amber-500/10 cursor-pointer"
                            >
                              {label}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  <textarea
                    ref={scriptTextareaRef}
                    rows={durationMode === 'narrative' ? 8 : 4}
                    value={editedScript}
                    onChange={(e) => setEditedScript(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-sm leading-relaxed text-slate-100 focus:border-amber-500 focus:outline-none"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isAnnouncing || !editedScript.trim() || !activeGem}
                        onClick={() =>
                          activeGem &&
                          onSpeakScript(
                            editedScript,
                            activeGem,
                            latestResult.effectCue,
                            withJingleIntro
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        Bu Metni Yayında Oku
                      </button>

                      {onSendToBroadcast && (
                        <button
                          type="button"
                          disabled={isSendingBroadcast || !editedScript.trim() || !activeGem}
                          onClick={() => void handleSendBroadcastClick(editedScript, activeGem)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                        >
                          <Send className="h-3.5 w-3.5" />
                          {isSendingBroadcast ? 'Gönderiliyor...' : 'Yayına Gönder'}
                        </button>
                      )}

                      <button
                        type="button"
                        disabled={!editedScript.trim()}
                        onClick={() => void handleCopyScript('script')}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#131A26] px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                      >
                        {copiedMode === 'script' ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                        {copiedMode === 'script' ? 'Kopyalandı' : 'Metni Kopyala'}
                      </button>

                      {activeGem?.includeSystemRulesHeader && (
                        <button
                          type="button"
                          disabled={!editedScript.trim()}
                          onClick={() => void handleCopyScript('full')}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                        >
                          {copiedMode === 'full' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-400" />
                          ) : (
                            <FileText className="h-3.5 w-3.5" />
                          )}
                          {copiedMode === 'full'
                            ? 'Sistem Bloğu + Metin Kopyalandı ✓'
                            : 'Sistem Bloğu + Metni Kopyala'}
                        </button>
                      )}
                    </div>

                    {latestResult.recommendedSongQuery && (
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-slate-400">
                          Önerilen Şarkı:{' '}
                          <strong className="text-slate-100">
                            {latestResult.recommendedSongQuery}
                          </strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => onQueueRecommendedSong(latestResult.recommendedSongQuery)}
                          className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1 text-amber-300 hover:border-amber-500/60 cursor-pointer whitespace-nowrap"
                        >
                          <ListPlus className="h-3.5 w-3.5" />
                          Sıraya Ekle
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
                </div>
              )}
            </div>
          )}

          {/* Gem Interaction History */}
          {history.length > 0 && (
            <div className="rounded-xl border border-slate-800 bg-[#131A26] p-5 space-y-3">
              <h3 className="font-display text-sm font-semibold text-slate-100">
                Son Gem Etkileşimleri
              </h3>
              <div className="divide-y divide-slate-800/80">
                {history.slice(0, 6).map((item) => {
                  const itemGem = gems.find((g) => g.id === item.gemId) || activeGem;
                  return (
                    <div key={item.id} className="py-3 text-xs space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-amber-400">
                          {item.gemName} ·{' '}
                          <span className="font-normal text-slate-400">{item.instruction}</span>
                        </span>
                        <div className="flex items-center gap-3">
                          {itemGem && (
                            <button
                              type="button"
                              disabled={isAnnouncing}
                              onClick={() =>
                                onSpeakScript(
                                  item.result.broadcastScript,
                                  itemGem,
                                  item.result.effectCue,
                                  withJingleIntro
                                )
                              }
                              className="text-amber-300 hover:text-amber-200 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                            >
                              Yayında Oku
                            </button>
                          )}
                          {itemGem && onSendToBroadcast && (
                            <button
                              type="button"
                              disabled={isSendingBroadcast}
                              onClick={() =>
                                void handleSendBroadcastClick(item.result.broadcastScript, itemGem)
                              }
                              className="font-medium text-emerald-300 hover:text-emerald-200 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                            >
                              Yayına Gönder
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setLatestResult(item.result);
                              setEditedScript(item.result.broadcastScript);
                            }}
                            className="text-slate-300 hover:text-amber-300 cursor-pointer whitespace-nowrap"
                          >
                            Metni Yükle
                          </button>
                        </div>
                      </div>
                      <p className="text-slate-300 leading-relaxed">{item.result.broadcastScript}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
