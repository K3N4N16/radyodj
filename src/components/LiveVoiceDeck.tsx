import { ChangeEvent, DragEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ExternalLink,
  FileAudio,
  ListPlus,
  Mic,
  Play,
  Radio,
  RefreshCw,
  Sliders,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { PendingVoiceIntro, VoiceClipCategory, VoiceClipItem } from '../types/radio';
import { getVoiceClipBlob } from '../utils/voiceClipsDb';

interface LiveVoiceDeckProps {
  clips: VoiceClipItem[];
  pendingIntro: PendingVoiceIntro | null;
  isAnnouncing: boolean;
  transmitterLive: boolean;
  compact?: boolean;
  onSaveClip: (params: {
    blob: Blob;
    name: string;
    category: VoiceClipCategory;
    source: 'recording' | 'upload';
  }) => Promise<VoiceClipItem | null>;
  onPlayClipNow: (clip: VoiceClipItem) => Promise<void>;
  onQueueClipForStart: (clip: VoiceClipItem) => void;
  onCancelPendingIntro: () => void;
  onDeleteClip: (id: string) => Promise<void>;
  onTranscribeVoiceToGem?: (blob: Blob) => Promise<void>;
  onLiveMicDuckChange?: (ducking: boolean) => void;
}

const CATEGORY_LABELS: Record<VoiceClipCategory, string> = {
  kayit: 'Canlı Kayıt',
  anons: 'Anons',
  jingle: 'Jingle',
  efekt: 'Efekt (SFX)',
  gundem: 'Gündem',
  spot: 'Reklam / Spot',
};

const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

function formatRecClock(sec: number): string {
  const safe = Math.max(0, Math.floor(sec));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function LiveVoiceDeck({
  clips,
  pendingIntro,
  isAnnouncing,
  transmitterLive,
  compact = false,
  onSaveClip,
  onPlayClipNow,
  onQueueClipForStart,
  onCancelPendingIntro,
  onDeleteClip,
  onTranscribeVoiceToGem,
  onLiveMicDuckChange,
}: LiveVoiceDeckProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isInstantPushMode, setIsInstantPushMode] = useState(false);
  const [recSeconds, setRecSeconds] = useState(0);
  const [vuLevel, setVuLevel] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [micDeniedHelp, setMicDeniedHelp] = useState<'none' | 'denied' | 'iframe'>('none');
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const [audioInputs, setAudioInputs] = useState<Array<{ deviceId: string; label: string }>>([]);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string>('');
  const [micGainPct, setMicGainPct] = useState<number>(135);
  const [studioCompressor, setStudioCompressor] = useState<boolean>(true);
  const [showMicSettings, setShowMicSettings] = useState<boolean>(false);

  const [capturedBlob, setCapturedBlob] = useState<Blob | null>(null);
  const [capturedName, setCapturedName] = useState('');
  const [capturedCategory, setCapturedCategory] = useState<VoiceClipCategory>('kayit');
  const [uploadCategory, setUploadCategory] = useState<VoiceClipCategory>('anons');
  const [isBusy, setIsBusy] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [previewingId, setPreviewingId] = useState<string | null>(null);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const instantModeRef = useRef<boolean>(false);
  const rafRef = useRef<number | null>(null);
  const recTimerRef = useRef<number | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const refreshDevices = useCallback(async () => {
    try {
      if (!navigator.mediaDevices?.enumerateDevices) return;
      const devices = await navigator.mediaDevices.enumerateDevices();
      const mics = devices
        .filter((d) => d.kind === 'audioinput')
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Mikrofon ${idx + 1}`,
        }));
      setAudioInputs(mics);
    } catch {
      // ignore enumeration issues
    }
  }, []);

  useEffect(() => {
    void refreshDevices();
    const md = navigator.mediaDevices;
    if (md?.addEventListener) {
      md.addEventListener('devicechange', refreshDevices);
      return () => md.removeEventListener('devicechange', refreshDevices);
    }
    return undefined;
  }, [refreshDevices]);

  useEffect(() => {
    if (gainNodeRef.current) {
      gainNodeRef.current.gain.value = Math.max(0.5, Math.min(2.5, micGainPct / 100));
    }
  }, [micGainPct]);

  const cleanupRecordingResources = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (recTimerRef.current !== null) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    gainNodeRef.current = null;
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    onLiveMicDuckChange?.(false);
    setVuLevel(0);
  };

  const stopPreviewAudio = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.src = '';
      previewAudioRef.current = null;
    }
    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }
    setPreviewingId(null);
  };

  useEffect(() => {
    return () => {
      cleanupRecordingResources();
      stopPreviewAudio();
    };
  }, []);

  const acquireMicStream = async (): Promise<MediaStream> => {
    const baseAudioOpts: MediaTrackConstraints = {
      echoCancellation: true,
      noiseSuppression: true,
      autoGainControl: false,
      ...(selectedDeviceId ? { deviceId: { exact: selectedDeviceId } } : {}),
    };

    try {
      return await navigator.mediaDevices.getUserMedia({ audio: baseAudioOpts });
    } catch (firstErr) {
      if (
        firstErr instanceof Error &&
        (firstErr.name === 'NotAllowedError' || firstErr.name === 'SecurityError')
      ) {
        throw firstErr;
      }
      if (selectedDeviceId) {
        try {
          return await navigator.mediaDevices.getUserMedia({
            audio: { deviceId: { ideal: selectedDeviceId } },
          });
        } catch {
          // fall through to generic audio
        }
      }
      return await navigator.mediaDevices.getUserMedia({ audio: true });
    }
  };

  const startRecording = async (instantBroadcast = false) => {
    setMicError(null);
    setMicDeniedHelp('none');
    setStatusNotice(null);
    stopPreviewAudio();
    instantModeRef.current = instantBroadcast;
    setIsInstantPushMode(instantBroadcast);

    if (!window.isSecureContext) {
      setMicError('Mikrofon erişimi için güvenli bağlantı (HTTPS veya localhost) gereklidir.');
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setMicError('Tarayıcınız mikrofonla canlı ses kaydını desteklemiyor.');
      return;
    }

    const docAny = document as unknown as {
      featurePolicy?: { allowsFeature?: (name: string) => boolean };
      permissionsPolicy?: { allowsFeature?: (name: string) => boolean };
    };
    const policyAllowsMic =
      docAny.permissionsPolicy?.allowsFeature?.('microphone') ??
      docAny.featurePolicy?.allowsFeature?.('microphone');

    if (policyAllowsMic === false) {
      setMicDeniedHelp('iframe');
      setMicError(
        'Önizleme çerçevesi mikrofon iznini kısıtlıyor olabilir. Stüdyoyu yeni sekmede açarak tam mikrofon izni verebilirsiniz.'
      );
      return;
    }

    try {
      const rawStream = await acquireMicStream();
      mediaStreamRef.current = rawStream;
      void refreshDevices();

      let recordTargetStream: MediaStream = rawStream;
      const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

      if (AudioContextCtor) {
        const ctx = new AudioContextCtor();
        audioCtxRef.current = ctx;
        if (ctx.state === 'suspended') {
          await ctx.resume().catch(() => {});
        }

        const source = ctx.createMediaStreamSource(rawStream);
        const highpass = ctx.createBiquadFilter();
        highpass.type = 'highpass';
        highpass.frequency.value = 85;

        const gainNode = ctx.createGain();
        gainNode.gain.value = Math.max(0.5, Math.min(2.5, micGainPct / 100));
        gainNodeRef.current = gainNode;

        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;

        source.connect(highpass);
        highpass.connect(gainNode);

        if (typeof ctx.createMediaStreamDestination === 'function') {
          const dest = ctx.createMediaStreamDestination();
          if (studioCompressor && typeof ctx.createDynamicsCompressor === 'function') {
            const comp = ctx.createDynamicsCompressor();
            comp.threshold.value = -22;
            comp.knee.value = 18;
            comp.ratio.value = 5;
            comp.attack.value = 0.004;
            comp.release.value = 0.22;
            gainNode.connect(comp);
            comp.connect(analyser);
            comp.connect(dest);
          } else {
            gainNode.connect(analyser);
            gainNode.connect(dest);
          }
          recordTargetStream = dest.stream;
        } else {
          gainNode.connect(analyser);
        }

        const dataArray = new Uint8Array(analyser.frequencyBinCount);
        const updateMeter = () => {
          analyser.getByteTimeDomainData(dataArray);
          let sum = 0;
          for (let i = 0; i < dataArray.length; i++) {
            const v = (dataArray[i] - 128) / 128;
            sum += v * v;
          }
          const rms = Math.sqrt(sum / dataArray.length);
          setVuLevel(Math.min(100, Math.round(rms * 280)));
          rafRef.current = requestAnimationFrame(updateMeter);
        };
        rafRef.current = requestAnimationFrame(updateMeter);
      }

      const preferredTypes = [
        'audio/webm;codecs=opus',
        'audio/webm',
        'audio/ogg;codecs=opus',
        'audio/mp4',
      ];
      const supportedType = preferredTypes.find((t) => MediaRecorder.isTypeSupported(t));
      const recorder = supportedType
        ? new MediaRecorder(recordTargetStream, { mimeType: supportedType })
        : new MediaRecorder(recordTargetStream);

      chunksRef.current = [];
      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        const mime = recorder.mimeType || supportedType || 'audio/webm';
        const blob = new Blob(chunksRef.current, { type: mime });
        const wasInstant = instantModeRef.current;
        instantModeRef.current = false;
        setIsInstantPushMode(false);
        cleanupRecordingResources();
        setIsRecording(false);
        if (blob.size > 256) {
          const timeStamp = new Date().toLocaleTimeString('tr-TR', {
            hour: '2-digit',
            minute: '2-digit',
          });
          const defaultTitle = `Canlı Anons (${timeStamp})`;
          if (wasInstant) {
            setIsBusy(true);
            try {
              const saved = await onSaveClip({
                blob,
                name: defaultTitle,
                category: 'kayit',
                source: 'recording',
              });
              if (saved) {
                await onPlayClipNow(saved);
                setStatusNotice(`Bas-Konuş anonsu canlı yayına gönderildi (${saved.durationLabel}).`);
              }
            } finally {
              setIsBusy(false);
            }
          } else {
            setCapturedBlob(blob);
            setCapturedName(defaultTitle);
            setCapturedCategory('kayit');
          }
        } else {
          setMicError(
            'Ses kaydı boş oluştu. Mikrofon girişinizin ses seviyesini kontrol edin veya ses kazancını artırın.'
          );
        }
      };

      mediaRecorderRef.current = recorder;
      setCapturedBlob(null);
      setRecSeconds(0);
      setIsRecording(true);
      if (instantBroadcast) {
        onLiveMicDuckChange?.(true);
      }
      recorder.start(250);

      recTimerRef.current = window.setInterval(() => {
        setRecSeconds((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      cleanupRecordingResources();
      setIsRecording(false);
      const errName = err instanceof Error ? err.name : '';
      const inIframe = window.self !== window.top;
      if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError' || errName === 'SecurityError') {
        setMicDeniedHelp(inIframe ? 'iframe' : 'denied');
        setMicError(
          inIframe
            ? 'Mikrofon izni tarayıcı veya gömülü çerçeve tarafından engellendi.'
            : 'Mikrofon izni reddedildi. Tarayıcı adres çubuğundaki kilit/mikrofon simgesinden izin verin.'
        );
      } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setMicError('Bilgisayarınızda aktif bir mikrofon cihazı bulunamadı. Alternatif olarak ses dosyası yükleyebilirsiniz.');
      } else if (errName === 'NotReadableError') {
        setMicError('Mikrofon başka bir uygulama tarafından kullanılıyor olabilir.');
      } else {
        setMicError('Mikrofon başlatılamadı. Cihaz bağlantısını ve izinleri kontrol edin.');
      }
    }
  };

  const stopRecording = () => {
    try {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.requestData();
        } catch {
          // ignore if unsupported
        }
        window.setTimeout(() => {
          if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
            mediaRecorderRef.current.stop();
          }
        }, 60);
      }
    } catch {
      cleanupRecordingResources();
      setIsRecording(false);
    }
  };

  const handleSaveCaptured = async (mode: 'library' | 'now' | 'next_start' | 'gem') => {
    if (!capturedBlob || isBusy) return;
    setIsBusy(true);
    setMicError(null);
    try {
      if (mode === 'gem' && onTranscribeVoiceToGem) {
        const blobCopy = capturedBlob;
        setCapturedBlob(null);
        await onTranscribeVoiceToGem(blobCopy);
        setStatusNotice('Sesli talimat Gemini Gem AI sunucusuna aktarıldı.');
        return;
      }

      const saved = await onSaveClip({
        blob: capturedBlob,
        name: capturedName.trim() || 'Canlı Ses Kaydı',
        category: capturedCategory,
        source: 'recording',
      });
      if (!saved) {
        setMicError('Kayıt kütüphaneye kaydedilemedi.');
        return;
      }
      setCapturedBlob(null);
      if (mode === 'now') {
        await onPlayClipNow(saved);
        setStatusNotice(`"${saved.name}" canlı yayına gönderildi.`);
      } else if (mode === 'next_start') {
        onQueueClipForStart(saved);
        setStatusNotice(`"${saved.name}" sıradaki şarkının başı için planlandı.`);
      } else {
        setStatusNotice(`"${saved.name}" ses kütüphanesine kaydedildi.`);
      }
    } finally {
      setIsBusy(false);
    }
  };

  const processAudioFiles = async (files: FileList | File[]) => {
    const fileArr = Array.from(files);
    if (fileArr.length === 0) return;

    setMicError(null);
    setMicDeniedHelp('none');
    setStatusNotice(null);
    setIsBusy(true);
    let savedCount = 0;

    try {
      for (const file of fileArr) {
        const lower = file.name.toLowerCase();
        const isAudio =
          file.type.startsWith('audio/') ||
          /\.(mp3|wav|ogg|m4a|webm|aac|flac)$/i.test(lower);
        if (!isAudio) {
          setMicError(`"${file.name}" geçerli bir ses dosyası değil.`);
          continue;
        }
        if (file.size > MAX_UPLOAD_BYTES) {
          setMicError(`"${file.name}" 25 MB sınırını aşıyor.`);
          continue;
        }
        const cleanName = file.name.replace(/\.[^/.]+$/, '').trim() || 'Yüklenen Anons';
        const saved = await onSaveClip({
          blob: file,
          name: cleanName,
          category: uploadCategory,
          source: 'upload',
        });
        if (saved) savedCount += 1;
      }
      if (savedCount > 0) {
        setStatusNotice(`${savedCount} ses dosyası anons kütüphanesine eklendi.`);
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleFileInputChange = async (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) {
      await processAudioFiles(e.target.files);
      e.target.value = '';
    }
  };

  const handleDrop = async (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files?.length) {
      await processAudioFiles(e.dataTransfer.files);
    }
  };

  const handlePreviewBlob = async (blob: Blob, id: string) => {
    if (previewingId === id) {
      stopPreviewAudio();
      return;
    }
    stopPreviewAudio();
    const url = URL.createObjectURL(blob);
    previewUrlRef.current = url;
    const audio = new Audio(url);
    previewAudioRef.current = audio;
    setPreviewingId(id);
    audio.onended = () => stopPreviewAudio();
    audio.onerror = () => stopPreviewAudio();
    audio.play().catch(() => stopPreviewAudio());
  };

  const handlePreviewSavedClip = async (clip: VoiceClipItem) => {
    if (previewingId === clip.id) {
      stopPreviewAudio();
      return;
    }
    const blob = await getVoiceClipBlob(clip.id);
    if (!blob) {
      setMicError('Ses dosyası yerel depoda bulunamadı.');
      return;
    }
    await handlePreviewBlob(blob, clip.id);
  };

  const displayedClips = compact ? clips.slice(0, 4) : clips;
  const openInNewTabUrl = typeof window !== 'undefined' ? window.location.href : '/';

  return (
    <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <Mic className="h-4 w-4 text-amber-400" />
            <h2 className="font-display text-base font-semibold text-slate-100">
              Canlı Sesli Anons &amp; Dosya Kütüphanesi
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Stüdyo kompresörlü mikrofonla ses kaydedip çalan şarkının ortasına gönderin veya dosyadan jingle/anons yükleyin.
            {transmitterLive ? ' · Canlı vericiye doğrudan aktarılır.' : ''}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowMicSettings((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap cursor-pointer ${
              showMicSettings
                ? 'border-amber-500/60 bg-amber-500/10 text-amber-300'
                : 'border-slate-700 bg-[#0B0F17] text-slate-300 hover:border-slate-600'
            }`}
          >
            <Sliders className="h-3.5 w-3.5" />
            Mikrofon Ayarı
          </button>

          {!isRecording ? (
            <>
              <button
                type="button"
                onClick={() => startRecording(true)}
                disabled={isBusy || isAnnouncing}
                className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-500 disabled:opacity-40 whitespace-nowrap cursor-pointer"
              >
                <Radio className="h-3.5 w-3.5" />
                Bas-Konuş (Anında Yayınla)
              </button>
              <button
                type="button"
                onClick={() => startRecording(false)}
                disabled={isBusy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap cursor-pointer"
              >
                <Mic className="h-3.5 w-3.5" />
                Kayıt Al
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={stopRecording}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-500 whitespace-nowrap cursor-pointer"
            >
              <Square className="h-3.5 w-3.5" />
              {isInstantPushMode
                ? `Yayına Gönder (${formatRecClock(recSeconds)})`
                : `Kaydı Bitir (${formatRecClock(recSeconds)})`}
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="audio/*,.mp3,.wav,.ogg,.m4a,.webm"
            className="hidden"
            onChange={handleFileInputChange}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isBusy}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2 text-xs font-medium text-slate-200 transition-colors hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 whitespace-nowrap cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5 text-amber-400" />
            Dosyadan Anons Yükle
          </button>
        </div>
      </div>

      {/* Microphone Device, Pre-Amp Gain & Studio Compressor Controls */}
      {showMicSettings && (
        <div className="mt-4 grid grid-cols-1 gap-3 rounded-lg border border-slate-800 bg-[#0B0F17] p-4 sm:grid-cols-3">
          <label className="block space-y-1">
            <span className="block text-[11px] font-medium text-slate-400">
              Ses Giriş Cihazı (Mikrofon)
            </span>
            <select
              value={selectedDeviceId}
              onChange={(e) => setSelectedDeviceId(e.target.value)}
              className="w-full rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            >
              <option value="">Varsayılan Sistem Mikrofonu</option>
              {audioInputs.map((dev) => (
                <option key={dev.deviceId} value={dev.deviceId}>
                  {dev.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>Mikrofon Kazancı (Pre-Amp)</span>
              <span className="font-mono tabular-nums text-amber-400">%{micGainPct}</span>
            </div>
            <input
              type="range"
              min={50}
              max={250}
              step={5}
              value={micGainPct}
              onChange={(e) => setMicGainPct(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </label>

          <div className="space-y-1">
            <span className="block text-[11px] font-medium text-slate-400">
              Stüdyo Ses İşleme
            </span>
            <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#131A26] px-3 py-1.5 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={studioCompressor}
                onChange={(e) => setStudioCompressor(e.target.checked)}
                className="h-3.5 w-3.5 accent-amber-500"
              />
              Yayıncı Kompresörü &amp; Dip Gürültü Filtresi
            </label>
          </div>
        </div>
      )}

      {/* Microphone Permission & Iframe Rescue Panel */}
      {micDeniedHelp !== 'none' && (
        <div className="mt-4 rounded-lg border border-amber-500/40 bg-amber-500/5 p-4 text-xs space-y-2.5">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-400 mt-0.5" />
            <div className="space-y-1 text-slate-200">
              <p className="font-semibold text-amber-300">
                Mikrofon İzni Çözüm Rehberi
              </p>
              <p className="leading-relaxed text-slate-300">
                {micDeniedHelp === 'iframe'
                  ? 'Tarayıcınız gömülü önizleme penceresinde mikrofon kullanımını engelliyor olabilir. En hızlı çözüm stüdyoyu doğrudan yeni tarayıcı sekmesinde açmaktır.'
                  : 'Adres çubuğunun solundaki kilit/ayar simgesine tıklayıp Mikrofon iznini "İzin Ver" olarak değiştirin ve ardından tekrar deneyin.'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pl-6">
            <a
              href={openInNewTabUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3 py-1.5 font-semibold text-slate-950 hover:bg-amber-400 whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Stüdyoyu Yeni Sekmede Aç (Tam Mikrofon İzni)
            </a>
            <button
              type="button"
              onClick={() => startRecording(false)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 font-medium text-slate-200 hover:border-amber-500/60 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              İzni Tekrar Dene
            </button>
          </div>
        </div>
      )}

      {/* Live Microphone VU Meter */}
      {isRecording && (
        <div className="mt-4 rounded-lg bg-[#0B0F17] p-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-red-400">Mikrofon Kaydı Aktif</span>
            <span className="font-mono tabular-nums text-slate-300">
              {formatRecClock(recSeconds)}
            </span>
          </div>
          <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
            <div
              className="h-full bg-amber-500 transition-[width] duration-75"
              style={{ width: `${Math.max(4, vuLevel)}%` }}
            />
          </div>
        </div>
      )}

      {/* Pending Next-Track Intro Banner */}
      {pendingIntro && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#0B0F17] px-4 py-2.5 text-xs">
          <span className="text-amber-300">
            Sıradaki şarkı başında otomatik çalınacak:{' '}
            <strong className="font-semibold text-slate-100">{pendingIntro.name}</strong>
          </span>
          <button
            type="button"
            onClick={onCancelPendingIntro}
            className="inline-flex items-center gap-1 text-slate-400 hover:text-red-300 cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
            İptal
          </button>
        </div>
      )}

      {/* Captured Mic Clip Action Bar */}
      {capturedBlob && (
        <div className="mt-4 space-y-3 rounded-lg bg-[#0B0F17] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-emerald-400">
              Yeni Ses Kaydı Hazır ({formatRecClock(recSeconds)})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handlePreviewBlob(capturedBlob, '__captured__')}
                className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-amber-300 cursor-pointer"
              >
                <Play className="h-3 w-3" />
                {previewingId === '__captured__' ? 'Durdur' : 'Önizle'}
              </button>
              <button
                type="button"
                onClick={() => setCapturedBlob(null)}
                className="text-xs text-slate-500 hover:text-red-300 cursor-pointer"
              >
                Vazgeç
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            <input
              type="text"
              value={capturedName}
              onChange={(e) => setCapturedName(e.target.value)}
              placeholder="Anons adı..."
              className="sm:col-span-2 rounded-lg border border-slate-800 bg-[#131A26] px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            />
            <select
              value={capturedCategory}
              onChange={(e) => setCapturedCategory(e.target.value as VoiceClipCategory)}
              className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            >
              {Object.entries(CATEGORY_LABELS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isBusy || isAnnouncing}
              onClick={() => handleSaveCaptured('now')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <Radio className="h-3.5 w-3.5" />
              Anlık Yayına Gönder (Şarkı Üstü)
            </button>
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleSaveCaptured('next_start')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#131A26] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <ListPlus className="h-3.5 w-3.5" />
              Şarkı Başına Ekle
            </button>
            {onTranscribeVoiceToGem && (
              <button
                type="button"
                disabled={isBusy}
                onClick={() => handleSaveCaptured('gem')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-300 hover:bg-amber-500/20 disabled:opacity-40 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Gem AI Talimatına Çevir
              </button>
            )}
            <button
              type="button"
              disabled={isBusy}
              onClick={() => handleSaveCaptured('library')}
              className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs font-medium text-slate-300 hover:text-slate-100 disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              Kütüphaneye Kaydet
            </button>
          </div>
        </div>
      )}

      {/* Full Mode: Drag-and-Drop File Upload Zone */}
      {!compact && (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          className={`mt-4 flex flex-col items-center justify-between gap-3 rounded-lg border border-dashed px-4 py-4 sm:flex-row ${
            isDragging
              ? 'border-amber-500 bg-amber-500/5'
              : 'border-slate-800 bg-[#0B0F17]'
          }`}
        >
          <div className="flex items-center gap-3 text-xs text-slate-400">
            <FileAudio className="h-4 w-4 shrink-0 text-amber-400" />
            <span>
              Hazır anons, jingle, efekt (SFX) veya reklam ses dosyalarını (.mp3, .wav, .ogg, .m4a, .flac — maks. 25 MB) sürükleyip bırakın.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="Yükleme kategorisi"
              value={uploadCategory}
              onChange={(e) => setUploadCategory(e.target.value as VoiceClipCategory)}
              className="rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
            >
              {Object.entries(CATEGORY_LABELS).map(([id, label]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer whitespace-nowrap"
            >
              Dosya Seç
            </button>
          </div>
        </div>
      )}

      {(micError || statusNotice) && (
        <p className={`mt-3 text-xs ${micError ? 'text-red-400' : 'text-emerald-400'}`}>
          {micError || statusNotice}
        </p>
      )}

      {/* Saved Voice Clips Library */}
      {displayedClips.length > 0 ? (
        <div className="mt-4 divide-y divide-slate-800/70">
          {displayedClips.map((clip) => {
            const isQueued = pendingIntro?.clipId === clip.id;
            return (
              <div
                key={clip.id}
                className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-xs"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate font-medium text-slate-100">{clip.name}</div>
                  <div className="mt-0.5 text-slate-400">
                    {CATEGORY_LABELS[clip.category]} ·{' '}
                    <span className="font-mono tabular-nums">{clip.durationLabel}</span> ·{' '}
                    {clip.source === 'recording' ? 'Mikrofon Kaydı' : 'Yüklenen Dosya'}
                    {isQueued ? ' · Sıradaki Şarkı Başında' : ''}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handlePreviewSavedClip(clip)}
                    className="inline-flex items-center gap-1 rounded-md bg-[#0B0F17] px-2.5 py-1 text-slate-300 hover:text-amber-300 cursor-pointer whitespace-nowrap"
                  >
                    <Volume2 className="h-3 w-3" />
                    {previewingId === clip.id ? 'Durdur' : 'Dinle'}
                  </button>
                  <button
                    type="button"
                    disabled={isAnnouncing}
                    onClick={() => onPlayClipNow(clip)}
                    className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-2.5 py-1 font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                  >
                    <Radio className="h-3 w-3" />
                    Anlık Çal
                  </button>
                  <button
                    type="button"
                    onClick={() => onQueueClipForStart(clip)}
                    className="inline-flex items-center gap-1 rounded-md bg-[#0B0F17] px-2.5 py-1 text-amber-400 hover:text-amber-300 cursor-pointer whitespace-nowrap"
                  >
                    <ListPlus className="h-3 w-3" />
                    Şarkı Başına
                  </button>
                  <button
                    type="button"
                    aria-label={`${clip.name} sesini sil`}
                    onClick={() => onDeleteClip(clip.id)}
                    className="rounded-md p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        !isRecording &&
        !capturedBlob && (
          <p className="mt-4 text-xs text-slate-500">
            Henüz kayıtlı veya yüklenmiş bir ses anonsu yok. Mikrofonla kaydedin ya da cihazınızdan MP3/WAV anons dosyası ekleyin.
          </p>
        )
      )}
    </section>
  );
}
