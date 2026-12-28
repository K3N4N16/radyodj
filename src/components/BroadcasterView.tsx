import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  Activity,
  ArrowLeftRight,
  Bookmark,
  ChevronDown,
  ChevronUp,
  Copy,
  Disc3,
  Download,
  Eye,
  EyeOff,
  Headphones,
  Link2,
  Mic,
  MicOff,
  Music,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Server,
  ShieldAlert,
  SkipForward,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Users,
  Volume2,
  Wifi,
} from 'lucide-react';
import {
  BackupServerConfigStored,
  BotSettings,
  BroadcastBedStatus,
  BroadcastConfigStored,
  BroadcastDspProfile,
  BroadcastRecordingMode,
  BroadcastRecordingStatus,
  BroadcastServerSavedItem,
  BroadcastServerType,
  BroadcastStatusSnapshot,
  TrackItem,
} from '../types/radio';
import { apiFetch } from '../utils/authSession';

interface BroadcasterViewProps {
  config: BroadcastConfigStored;
  sourcePassword: string;
  adminPassword: string;
  backupSourcePassword: string;
  backupAdminPassword: string;
  sonicApiKey: string;
  status: BroadcastStatusSnapshot | null;
  currentTrack: TrackItem | null;
  isBusy: boolean;
  isTesting: boolean;
  isTestingBackup: boolean;
  testMessage: { ok: boolean; text: string } | null;
  backupTestMessage: { ok: boolean; text: string } | null;
  suggestedPort?: number | null;
  onUpdateConfig: (patch: Partial<BroadcastConfigStored>) => void;
  onUpdateBackupConfig: (patch: Partial<BackupServerConfigStored>) => void;
  onChangeSourcePassword: (val: string) => void;
  onChangeAdminPassword: (val: string) => void;
  onChangeBackupSourcePassword: (val: string) => void;
  onChangeBackupAdminPassword: (val: string) => void;
  onChangeSonicApiKey: (val: string) => void;
  onStartBroadcast: () => Promise<void>;
  onStopBroadcast: () => Promise<void>;
  onTestConnection: () => Promise<void>;
  onTestBackupConnection: () => Promise<void>;
  onApplySuggestedPort?: (port: number) => void;
  onSwitchTarget: (target: 'primary' | 'backup') => Promise<void>;
  onRefreshStatus: () => Promise<void>;
  onControlSonicAutoDj: (command: 'stop' | 'start' | 'next') => Promise<void>;
  onPushCurrentTrack: () => Promise<void>;
  onPushCustomMetadata: (songTitle: string) => Promise<void>;
  onPushAudioBlob: (
    blob: Blob,
    kind: 'music' | 'voice',
    formatHint: string,
    title: string
  ) => Promise<void>;
  onTriggerEffect: (
    effect: 'jingle' | 'applause' | 'chime' | 'dedication' | 'drum' | 'laugh'
  ) => Promise<void>;
  onSendLiveAnnouncement: (text: string) => Promise<void>;
  liveDjName?: string;
  metarenBotNick?: string;
  onChangeLiveDjName?: (name: string) => void;
  announcementBedEnabled?: boolean;
  announcementBedUrl?: string;
  announcementBedVolume?: number;
  announcementBedMode?: 'long_loop' | 'duck_smooth';
  announcementBedIntroDelaySec?: number;
  announcementBedRotate?: boolean;
  anonsTimingMode?: BotSettings['anonsTimingMode'];
  onChangeAnonsTimingMode?: (mode: BotSettings['anonsTimingMode']) => void;
  onUpdateBedSettings?: (patch: Partial<BotSettings>) => void;
  onUploadBedFile?: (file: File) => Promise<boolean>;
  onSelectBedTrack?: (bedId: string) => Promise<boolean>;
  onDeleteBedTrack?: (bedId: string) => Promise<boolean>;
}

function formatUptime(totalSec: number): string {
  const safe = Math.max(0, Math.floor(totalSec || 0));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatMb(bytes: number): string {
  return (Math.max(0, bytes) / (1024 * 1024)).toFixed(2);
}

function parseSmartServerInput(
  rawValue: string
): Partial<Pick<BroadcastConfigStored, 'host' | 'port' | 'mountpoint'>> {
  const trimmed = rawValue.trim();
  if (!trimmed) return { host: '' };

  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const patch: Partial<Pick<BroadcastConfigStored, 'host' | 'port' | 'mountpoint'>> = {
        host: parsed.hostname,
      };
      if (parsed.port) {
        const portNum = Number(parsed.port);
        if (portNum >= 1 && portNum <= 65535) patch.port = portNum;
      }
      if (parsed.pathname && parsed.pathname !== '/' && parsed.pathname !== ';') {
        patch.mountpoint = parsed.pathname.split(';')[0];
      }
      return patch;
    } catch {
      // fall through
    }
  }

  const hostPortMatch = trimmed.match(/^([a-zA-Z0-9._-]+):(\d{1,5})(\/.*)?$/);
  if (hostPortMatch) {
    const portNum = Number(hostPortMatch[2]);
    const patch: Partial<Pick<BroadcastConfigStored, 'host' | 'port' | 'mountpoint'>> = {
      host: hostPortMatch[1],
    };
    if (portNum >= 1 && portNum <= 65535) patch.port = portNum;
    if (hostPortMatch[3] && hostPortMatch[3] !== '/') {
      patch.mountpoint = hostPortMatch[3];
    }
    return patch;
  }

  return { host: rawValue };
}

const SERVER_TYPES: Array<{ id: BroadcastServerType; label: string; desc: string }> = [
  { id: 'shoutcast_v2', label: 'Shoutcast v2', desc: 'SID & Admin API' },
  { id: 'shoutcast_v1', label: 'Shoutcast v1', desc: 'Klasik Port+1' },
  { id: 'icecast2', label: 'Icecast 2', desc: 'Mountpoint /stream' },
  { id: 'radiosonic', label: 'RadioSonic', desc: 'SonicPanel API' },
];

export function BroadcasterView({
  config,
  sourcePassword,
  adminPassword,
  backupSourcePassword,
  backupAdminPassword,
  sonicApiKey,
  status,
  currentTrack,
  isBusy,
  isTesting,
  isTestingBackup,
  testMessage,
  backupTestMessage,
  suggestedPort,
  onUpdateConfig,
  onUpdateBackupConfig,
  onChangeSourcePassword,
  onChangeAdminPassword,
  onChangeBackupSourcePassword,
  onChangeBackupAdminPassword,
  onChangeSonicApiKey,
  onStartBroadcast,
  onStopBroadcast,
  onTestConnection,
  onTestBackupConnection,
  onApplySuggestedPort,
  onSwitchTarget,
  onRefreshStatus,
  onControlSonicAutoDj,
  onPushCurrentTrack,
  onPushCustomMetadata,
  onPushAudioBlob,
  onTriggerEffect,
  onSendLiveAnnouncement,
  liveDjName = '',
  metarenBotNick = '',
  onChangeLiveDjName,
  announcementBedEnabled = false,
  announcementBedUrl = '',
  announcementBedVolume = 28,
  announcementBedMode = 'long_loop',
  announcementBedIntroDelaySec = 2,
  announcementBedRotate = false,
  anonsTimingMode = 'before',
  onChangeAnonsTimingMode,
  onUpdateBedSettings,
  onUploadBedFile,
  onSelectBedTrack,
  onDeleteBedTrack,
}: BroadcasterViewProps) {
  const [showSourcePass, setShowSourcePass] = useState(false);
  const [showAdminPass, setShowAdminPass] = useState(false);
  const [showBackupSourcePass, setShowBackupSourcePass] = useState(false);
  const [showBackupAdminPass, setShowBackupAdminPass] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [showFailover, setShowFailover] = useState(
    () => config.backup.enabled || status?.activeTarget === 'backup'
  );

  const [savedServers, setSavedServers] = useState<BroadcastServerSavedItem[]>([]);
  const [activeServerId, setActiveServerId] = useState<string | null>(status?.activeServerId || null);
  const [serverNameInput, setServerNameInput] = useState('');
  const [isServerBusy, setIsServerBusy] = useState(false);
  const [serverNotice, setServerNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const [bedStatus, setBedStatus] = useState<BroadcastBedStatus | null>(status?.bed || null);
  const [bedUrlInput, setBedUrlInput] = useState(announcementBedUrl);
  const [isBedBusy, setIsBedBusy] = useState(false);
  const [bedNotice, setBedNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const bedFileInputRef = useRef<HTMLInputElement | null>(null);

  const [recStatus, setRecStatus] = useState<BroadcastRecordingStatus | null>(status?.recording || null);
  const [recMode, setRecMode] = useState<BroadcastRecordingMode>('full');
  const [isRecBusy, setIsRecBusy] = useState(false);
  const [recNotice, setRecNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [recElapsedTick, setRecElapsedTick] = useState(0);

  const [monitorActive, setMonitorActive] = useState(false);
  const [monitorSeed, setMonitorSeed] = useState(() => Date.now());
  const [liveSpeechText, setLiveSpeechText] = useState('');
  const [isSendingSpeech, setIsSendingSpeech] = useState(false);
  const [customSongTitle, setCustomSongTitle] = useState('');
  const [isUpdatingMeta, setIsUpdatingMeta] = useState(false);
  const [isUploadingMp3, setIsUploadingMp3] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  const [isRecordingMic, setIsRecordingMic] = useState(false);
  const [micSeconds, setMicSeconds] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const micChunksRef = useRef<Blob[]>([]);
  const mp3FileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [srvRes, bedRes, recRes] = await Promise.all([
          apiFetch('/api/broadcast/servers').then((r) => r.json().catch(() => null)),
          apiFetch('/api/broadcast/bed').then((r) => r.json().catch(() => null)),
          apiFetch('/api/broadcast/record/status').then((r) => r.json().catch(() => null)),
        ]);
        if (cancelled) return;
        if (srvRes?.servers) {
          setSavedServers(srvRes.servers as BroadcastServerSavedItem[]);
          setActiveServerId((srvRes.activeServerId as string | null) || null);
        }
        if (bedRes?.bed) {
          setBedStatus(bedRes.bed as BroadcastBedStatus);
        }
        if (recRes?.recording) {
          setRecStatus(recRes.recording as BroadcastRecordingStatus);
        }
      } catch {
        // ignore startup fetch failures
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (status?.bed) setBedStatus(status.bed);
    if (status?.recording) {
      setRecStatus(status.recording);
      setRecElapsedTick(0);
    }
    if (status?.activeServerId !== undefined) {
      setActiveServerId(status.activeServerId);
    }
  }, [status?.bed, status?.recording, status?.activeServerId]);

  useEffect(() => {
    if (announcementBedUrl && !bedUrlInput) {
      setBedUrlInput(announcementBedUrl);
    }
  }, [announcementBedUrl, bedUrlInput]);

  useEffect(() => {
    if (!recStatus?.recording) {
      setRecElapsedTick(0);
      return;
    }
    const id = window.setInterval(() => {
      setRecElapsedTick((t) => t + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [recStatus?.recording]);

  useEffect(() => {
    if (!isRecordingMic) {
      setMicSeconds(0);
      return;
    }
    const timer = window.setInterval(() => {
      setMicSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRecordingMic]);

  useEffect(() => {
    return () => {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
    };
  }, []);

  const isLive = status?.state === 'live';
  const isConnecting = status?.state === 'connecting' || status?.state === 'reconnecting';
  const isBackupActive = status?.activeTarget === 'backup';
  const backup = config.backup;

  const isIcecast =
    config.serverType === 'icecast2' ||
    (config.serverType === 'radiosonic' && config.subProtocol === 'icecast');
  const isBackupIcecast =
    backup.serverType === 'icecast2' ||
    (backup.serverType === 'radiosonic' && backup.subProtocol === 'icecast');

  const effectiveSourcePort =
    config.sourcePort && config.sourcePort > 0
      ? config.sourcePort
      : config.serverType === 'shoutcast_v1'
      ? config.port + 1
      : config.port;

  const localListenAbsolute =
    typeof window !== 'undefined'
      ? `${window.location.origin}/api/broadcast/listen`
      : '/api/broadcast/listen';

  const statusLabel =
    status?.state === 'live'
      ? 'CANLI YAYINDA'
      : status?.state === 'connecting'
      ? 'BAĞLANIYOR...'
      : status?.state === 'reconnecting'
      ? `YENİDEN BAĞLANIYOR (#${status.reconnectAttempts})`
      : status?.state === 'error'
      ? 'BAĞLANTI HATASI'
      : 'HAZIR (BEKLEMEDE)';

  const statusTone =
    status?.state === 'live'
      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
      : status?.state === 'error'
      ? 'border-red-500/40 bg-red-500/10 text-red-300'
      : isConnecting
      ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
      : 'border-slate-700 bg-slate-800/70 text-slate-300';

  const handleHostChange = (val: string) => {
    const parsed = parseSmartServerInput(val);
    onUpdateConfig(parsed);
  };

  const handleSaveServer = async () => {
    if (!config.host.trim()) return;
    setIsServerBusy(true);
    setServerNotice(null);
    const label = (serverNameInput.trim() || config.stationName || config.host).slice(0, 48);
    try {
      const res = await apiFetch('/api/broadcast/servers/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: label,
          serverType: config.serverType,
          subProtocol: config.subProtocol,
          host: config.host,
          port: config.port,
          sourcePort: config.sourcePort,
          mountpoint: config.mountpoint,
          streamId: config.streamId,
          sourceUser: config.sourceUser,
          sourcePassword,
          adminPassword,
          sonicApiKey,
          stationName: config.stationName,
          genre: config.genre,
          bitrate: config.bitrate,
          dspProfile: config.dspProfile,
          stationUrl: config.stationUrl,
          publicStreamUrl: config.publicStreamUrl,
          sonicApiUrl: config.sonicApiUrl,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerNotice({ ok: false, text: data?.error || 'Sunucu profili kaydedilemedi.' });
        return;
      }
      if (data?.servers) setSavedServers(data.servers as BroadcastServerSavedItem[]);
      setActiveServerId((data?.activeServerId as string | null) || null);
      setServerNameInput('');
      setServerNotice({ ok: true, text: `Sunucu kaydedildi: ${label}` });
      await onRefreshStatus();
    } finally {
      setIsServerBusy(false);
    }
  };

  const handleActivateServer = async (srv: BroadcastServerSavedItem) => {
    setIsServerBusy(true);
    setServerNotice(null);
    try {
      onUpdateConfig({
        serverType: srv.serverType,
        subProtocol: srv.subProtocol,
        host: srv.host,
        port: srv.port,
        sourcePort: srv.sourcePort,
        mountpoint: srv.mountpoint,
        streamId: srv.streamId,
        sourceUser: srv.sourceUser,
        stationName: srv.stationName,
        genre: srv.genre,
        bitrate: srv.bitrate,
        dspProfile: srv.dspProfile,
        stationUrl: srv.stationUrl,
        publicStreamUrl: srv.publicStreamUrl,
        sonicApiUrl: srv.sonicApiUrl,
      });
      const res = await apiFetch('/api/broadcast/servers/activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: srv.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setServerNotice({ ok: false, text: data?.error || 'Sunucuya geçilemedi.' });
        return;
      }
      if (data?.servers) setSavedServers(data.servers as BroadcastServerSavedItem[]);
      setActiveServerId((data?.activeServerId as string | null) || srv.id);
      setServerNotice({ ok: true, text: `Aktif sunucu: ${srv.name} (${srv.host}:${srv.port})` });
      await onRefreshStatus();
    } finally {
      setIsServerBusy(false);
    }
  };

  const handleDeleteServer = async (id: string) => {
    setIsServerBusy(true);
    setServerNotice(null);
    try {
      const res = await apiFetch(`/api/broadcast/servers/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (data?.servers) setSavedServers(data.servers as BroadcastServerSavedItem[]);
      setActiveServerId((data?.activeServerId as string | null) || null);
    } finally {
      setIsServerBusy(false);
    }
  };

  const handleBedPatch = async (patch: {
    enabled?: boolean;
    volume?: number;
    mode?: 'long_loop' | 'duck_smooth';
    introDelaySec?: number;
    rotateOnEach?: boolean;
    activeId?: string;
    url?: string;
    label?: string;
  }) => {
    setIsBedBusy(true);
    setBedNotice(null);
    try {
      const res = await apiFetch('/api/broadcast/bed', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBedNotice({ ok: false, text: data?.error || 'Fon müziği güncellenemedi.' });
        return;
      }
      if (data?.bed) setBedStatus(data.bed as BroadcastBedStatus);
      const nextPatch: Partial<BotSettings> = {};
      if (typeof patch.enabled === 'boolean') nextPatch.announcementBedEnabled = patch.enabled;
      if (typeof patch.volume === 'number') nextPatch.announcementBedVolume = patch.volume;
      if (patch.mode) nextPatch.announcementBedMode = patch.mode;
      if (typeof patch.introDelaySec === 'number') nextPatch.announcementBedIntroDelaySec = patch.introDelaySec;
      if (typeof patch.rotateOnEach === 'boolean') nextPatch.announcementBedRotate = patch.rotateOnEach;
      if (typeof patch.url === 'string') nextPatch.announcementBedUrl = patch.url;
      if (data?.bed?.label) nextPatch.announcementBedName = String(data.bed.label);
      if (data?.bed?.activeId) nextPatch.announcementBedActiveId = String(data.bed.activeId);
      if (Object.keys(nextPatch).length > 0) onUpdateBedSettings?.(nextPatch);
      if (patch.url) setBedNotice({ ok: true, text: 'Fon müziği URL üzerinden kütüphaneye eklendi.' });
      await onRefreshStatus();
    } finally {
      setIsBedBusy(false);
    }
  };

  const handleBedFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      setBedNotice({ ok: false, text: 'Fon dosyası 20 MB sınırını aşıyor.' });
      return;
    }
    setIsBedBusy(true);
    setBedNotice(null);
    try {
      if (onUploadBedFile) {
        const ok = await onUploadBedFile(file);
        if (ok) {
          const bedRes = await apiFetch('/api/broadcast/bed').then((r) => r.json().catch(() => null));
          if (bedRes?.bed) setBedStatus(bedRes.bed as BroadcastBedStatus);
          setBedNotice({ ok: true, text: `Fon müziği eklendi: ${file.name}` });
        }
        return;
      }
      const extMatch = file.name.toLowerCase().match(/\.(mp3|wav|ogg|m4a|webm|aac|flac)$/);
      const ext = extMatch ? extMatch[1] : 'mp3';
      const label = file.name.replace(/\.[^.]+$/, '').trim() || 'Özel Fon Müziği';
      const res = await apiFetch('/api/broadcast/bed/upload', {
        method: 'POST',
        headers: {
          'Content-Type': file.type || 'application/octet-stream',
          'x-audio-format': ext,
          'x-bed-label': encodeURIComponent(label),
        },
        body: file,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBedNotice({ ok: false, text: data?.error || 'Fon müziği dosyası yüklenemedi.' });
        return;
      }
      if (data?.bed) setBedStatus(data.bed as BroadcastBedStatus);
      onUpdateBedSettings?.({
        announcementBedEnabled: true,
        announcementBedName: label,
        announcementBedActiveId: data?.bed?.activeId || '',
      });
      setBedNotice({ ok: true, text: `Fon müziği eklendi: ${label}` });
      await onRefreshStatus();
    } finally {
      setIsBedBusy(false);
    }
  };

  const handleSelectSavedBed = async (id: string) => {
    setIsBedBusy(true);
    setBedNotice(null);
    try {
      if (onSelectBedTrack) {
        await onSelectBedTrack(id);
      } else {
        await handleBedPatch({ activeId: id });
      }
      const bedRes = await apiFetch('/api/broadcast/bed').then((r) => r.json().catch(() => null));
      if (bedRes?.bed) setBedStatus(bedRes.bed as BroadcastBedStatus);
    } finally {
      setIsBedBusy(false);
    }
  };

  const handleDeleteSavedBed = async (id: string) => {
    setIsBedBusy(true);
    setBedNotice(null);
    try {
      if (onDeleteBedTrack) {
        await onDeleteBedTrack(id);
      } else {
        await apiFetch(`/api/broadcast/bed/${encodeURIComponent(id)}`, { method: 'DELETE' });
      }
      const bedRes = await apiFetch('/api/broadcast/bed').then((r) => r.json().catch(() => null));
      if (bedRes?.bed) setBedStatus(bedRes.bed as BroadcastBedStatus);
      await onRefreshStatus();
    } finally {
      setIsBedBusy(false);
    }
  };

  const handleClearBed = async () => {
    setIsBedBusy(true);
    setBedNotice(null);
    try {
      const res = await apiFetch('/api/broadcast/bed', { method: 'DELETE' });
      const data = await res.json().catch(() => ({}));
      if (data?.bed) setBedStatus(data.bed as BroadcastBedStatus);
      setBedUrlInput('');
      onUpdateBedSettings?.({
        announcementBedEnabled: false,
        announcementBedUrl: '',
        announcementBedName: '',
        announcementBedActiveId: '',
      });
      setBedNotice({ ok: true, text: 'Fon müziği pasifleştirildi.' });
      await onRefreshStatus();
    } finally {
      setIsBedBusy(false);
    }
  };

  const handleStartRecording = async () => {
    setIsRecBusy(true);
    setRecNotice(null);
    try {
      const res = await apiFetch('/api/broadcast/record/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: recMode }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRecNotice({ ok: false, text: data?.error || 'Yayın kaydı başlatılamadı.' });
        return;
      }
      if (data?.recording) setRecStatus(data.recording as BroadcastRecordingStatus);
      setRecNotice({ ok: true, text: 'Canlı MP3 kaydı başlatıldı.' });
      await onRefreshStatus();
    } finally {
      setIsRecBusy(false);
    }
  };

  const handleStopRecording = async () => {
    setIsRecBusy(true);
    setRecNotice(null);
    try {
      const res = await apiFetch('/api/broadcast/record/stop', { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setRecNotice({ ok: false, text: data?.error || 'Kayıt durdurulamadı.' });
        return;
      }
      if (data?.recording) setRecStatus(data.recording as BroadcastRecordingStatus);
      setRecNotice({ ok: true, text: 'Kayıt tamamlandı ve indirilmeye hazır.' });
      await onRefreshStatus();
    } finally {
      setIsRecBusy(false);
    }
  };

  const handleSendSpeech = async (e: FormEvent) => {
    e.preventDefault();
    const clean = liveSpeechText.trim();
    if (!clean) return;
    setIsSendingSpeech(true);
    try {
      await onSendLiveAnnouncement(clean);
      setLiveSpeechText('');
    } finally {
      setIsSendingSpeech(false);
    }
  };

  const handleUpdateMetadataForm = async (e: FormEvent) => {
    e.preventDefault();
    const clean = customSongTitle.trim();
    if (!clean) return;
    setIsUpdatingMeta(true);
    try {
      await onPushCustomMetadata(clean);
    } finally {
      setIsUpdatingMeta(false);
    }
  };

  const handleToggleMic = async () => {
    setMicError(null);
    if (isRecordingMic) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      setIsRecordingMic(false);
      return;
    }

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setMicError('Tarayıcınız canlı mikrofon kaydını desteklemiyor.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/ogg;codecs=opus')
        ? 'audio/ogg;codecs=opus'
        : '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      micChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          micChunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        mediaStreamRef.current?.getTracks().forEach((t) => t.stop());
        mediaStreamRef.current = null;
        const chunks = micChunksRef.current;
        micChunksRef.current = [];
        if (chunks.length === 0) return;
        const finalType = recorder.mimeType || 'audio/webm';
        const blob = new Blob(chunks, { type: finalType });
        const ext = finalType.includes('ogg') ? 'ogg' : 'webm';
        await onPushAudioBlob(blob, 'voice', ext, 'Canlı DJ Mikrofon');
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setIsRecordingMic(true);
    } catch {
      setMicError('Mikrofon izni verilmedi veya mikrofon cihazı bulunamadı.');
    }
  };

  const handleMp3FileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > 24 * 1024 * 1024) {
      setMicError('Dosya boyutu 24 MB sınırını aşıyor.');
      return;
    }
    setMicError(null);
    setIsUploadingMp3(true);
    try {
      const extMatch = file.name.toLowerCase().match(/\.(mp3|wav|ogg|m4a|webm|aac|flac)$/);
      const ext = extMatch ? extMatch[1] : 'mp3';
      const title = file.name.replace(/\.[^.]+$/, '');
      await onPushAudioBlob(file, 'music', ext, title);
    } finally {
      setIsUploadingMp3(false);
    }
  };

  const handleCopyStreamUrl = () => {
    const targetUrl = config.publicStreamUrl.trim() || localListenAbsolute;
    navigator.clipboard?.writeText(targetUrl).catch(() => {});
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Status & Quick Action Bar */}
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                isLive
                  ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                  : 'border-amber-500/30 bg-amber-500/10 text-amber-400'
              }`}
            >
              <Radio className={`h-5 w-5 ${isLive ? 'animate-pulse' : ''}`} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-display text-lg font-semibold text-slate-100">
                  Canlı Radyo Yayını (Shoutcast / Icecast)
                </h1>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${statusTone}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isLive ? 'bg-emerald-400' : isConnecting ? 'bg-amber-400' : 'bg-slate-400'
                    }`}
                  />
                  {statusLabel}
                </span>
                {isBackupActive && (
                  <span className="inline-flex items-center rounded-md border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 text-[11px] font-semibold text-amber-300">
                    YEDEK SUNUCU AKTİF
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-400">
                IP, Port, Şifre ve Yayın Başlığını girip tek tıkla radyonuza bağlanın — şarkılar,
                anonslar, podcast ve mikrofon sesi otomatik aktarılır.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onRefreshStatus}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-200 hover:border-slate-500 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Yenile
            </button>

            <button
              type="button"
              disabled={isTesting || !config.host.trim()}
              onClick={onTestConnection}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 cursor-pointer"
            >
              <Wifi className="h-3.5 w-3.5 text-amber-400" />
              {isTesting ? 'Test Ediliyor...' : 'Bağlantıyı Test Et'}
            </button>

            {isLive || isConnecting ? (
              <button
                type="button"
                disabled={isBusy}
                onClick={onStopBroadcast}
                className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-50 cursor-pointer"
              >
                <Square className="h-3.5 w-3.5 fill-current" />
                {isBusy ? 'Durduruluyor...' : 'Yayını Durdur'}
              </button>
            ) : (
              <button
                type="button"
                disabled={isBusy || !config.host.trim()}
                onClick={onStartBroadcast}
                className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                {isBusy ? 'Bağlanıyor...' : 'Canlı Yayını Başlat'}
              </button>
            )}
          </div>
        </div>

        {/* Telemetry Grid */}
        <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-800/80 pt-4 sm:grid-cols-3 lg:grid-cols-6">
          <div className="rounded-lg border border-slate-800/90 bg-[#0B0F17] p-3">
            <div className="flex items-center justify-between gap-1.5 text-[11px] text-slate-400">
              <span className="flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5 text-amber-400" />
                Yayın Kaynağı
              </span>
              {isLive && status?.audioSourceStatus === 'silence' && currentTrack && (
                <button
                  type="button"
                  onClick={() => void onPushCurrentTrack()}
                  className="rounded border border-amber-500/40 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300 hover:bg-amber-500/20 cursor-pointer whitespace-nowrap"
                >
                  Müziği Bas
                </button>
              )}
            </div>
            <div className="mt-1 text-sm font-semibold text-slate-100 truncate">
              {status?.audioSourceStatus === 'music'
                ? 'Stüdyo Müziği'
                : status?.audioSourceStatus === 'announcing'
                ? 'DJ Anons / Miks'
                : status?.audioSourceStatus === 'buffering'
                ? 'Tamponlanıyor'
                : isLive
                ? 'Sessiz Taşıyıcı'
                : 'Kapalı'}
            </div>
            {status?.musicSourceLabel &&
              (status.audioSourceStatus === 'music' || status.audioSourceStatus === 'buffering') && (
                <div className="mt-0.5 truncate text-[10px] font-mono text-emerald-400">
                  {status.musicSourceLabel}
                </div>
              )}
          </div>

          <div className="rounded-lg border border-slate-800/90 bg-[#0B0F17] p-3">
            <div className="text-[11px] text-slate-400">Yayıncı / İstasyon</div>
            <div className="mt-1 truncate text-sm font-semibold text-amber-300">
              {liveDjName.trim() ||
                status?.stats?.serverTitle ||
                metarenBotNick.trim() ||
                config.stationName ||
                'Oto-DJ'}
            </div>
            <div className="mt-0.5 truncate text-[10px] text-slate-400">
              {config.stationName || 'Okeysin Radyo'}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800/90 bg-[#0B0F17] p-3">
            <div className="text-[11px] text-slate-400">Bağlantı Süresi</div>
            <div className="mt-1 font-mono tabular-nums text-sm font-semibold text-slate-100">
              {formatUptime(status?.uptimeSeconds || 0)}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800/90 bg-[#0B0F17] p-3">
            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
              <Users className="h-3.5 w-3.5 text-emerald-400" />
              Canlı Dinleyici
            </div>
            <div className="mt-1 font-mono tabular-nums text-sm font-semibold text-slate-100">
              {status?.stats
                ? `${status.stats.listeners}${status.stats.maxListeners ? ` / ${status.stats.maxListeners}` : ''}`
                : `${status?.localMonitorListeners || 0} yerel`}
            </div>
          </div>

          <div className="rounded-lg border border-slate-800/90 bg-[#0B0F17] p-3">
            <div className="text-[11px] text-slate-400">Veri / Kalite</div>
            <div className="mt-1 font-mono tabular-nums text-sm font-semibold text-slate-100">
              {formatMb(status?.bytesSent || 0)} MB • {config.bitrate} kbps
            </div>
          </div>

          <div className="col-span-2 sm:col-span-1 rounded-lg border border-slate-800/90 bg-[#0B0F17] p-3">
            <div className="text-[11px] text-slate-400">Çalan Başlık</div>
            <div className="mt-1 truncate text-xs font-medium text-amber-300">
              {status?.currentSong ||
                (currentTrack ? `${currentTrack.sanatci} - ${currentTrack.sarkiAdi}` : '—')}
            </div>
          </div>
        </div>

        {/* Diagnostic & Port Suggestion Banners */}
        {(testMessage || status?.lastError || suggestedPort) && (
          <div className="mt-4 space-y-2">
            {(testMessage || status?.lastError) && (
              <div
                className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-xs ${
                  testMessage
                    ? testMessage.ok
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-red-500/40 bg-red-500/10 text-red-300'
                    : 'border-red-500/40 bg-red-500/10 text-red-300'
                }`}
              >
                <span>{testMessage ? testMessage.text : status?.lastError}</span>
                {suggestedPort && onApplySuggestedPort && (
                  <button
                    type="button"
                    onClick={() => onApplySuggestedPort(suggestedPort)}
                    className="rounded-md bg-amber-500 px-3 py-1 text-[11px] font-semibold text-slate-950 hover:bg-amber-400 whitespace-nowrap cursor-pointer"
                  >
                    Önerilen Portu Uygula ({suggestedPort})
                  </button>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Simplified Primary Connection Card */}
        <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6 lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
            <div className="flex items-center gap-2">
              <Server className="h-4 w-4 text-amber-400" />
              <h2 className="font-display text-base font-semibold text-slate-100">
                Hızlı Yayın Sunucusu Bağlantısı
              </h2>
            </div>
            <span className="font-mono text-[11px] text-slate-400">
              {isIcecast
                ? `${config.host || 'ip'}:${effectiveSourcePort}${config.mountpoint || '/stream'}`
                : `DJ Portu: ${effectiveSourcePort} • SID #${config.streamId || '1'}`}
            </span>
          </div>

          {/* Server Type Selector */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {SERVER_TYPES.map((st) => {
              const active = config.serverType === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => onUpdateConfig({ serverType: st.id })}
                  className={`rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                    active
                      ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                      : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="text-xs font-semibold">{st.label}</div>
                  <div className="mt-0.5 text-[11px] text-slate-400">{st.desc}</div>
                </button>
              );
            })}
          </div>

          {config.serverType === 'radiosonic' && (
            <div className="flex flex-wrap items-center gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-xs">
              <span className="text-slate-400 font-medium">Yayın Tipi:</span>
              <button
                type="button"
                onClick={() => onUpdateConfig({ subProtocol: 'shoutcast' })}
                className={`rounded px-2.5 py-1 font-medium cursor-pointer ${
                  config.subProtocol === 'shoutcast'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-900 text-slate-300'
                }`}
              >
                Shoutcast
              </button>
              <button
                type="button"
                onClick={() => onUpdateConfig({ subProtocol: 'icecast' })}
                className={`rounded px-2.5 py-1 font-medium cursor-pointer ${
                  config.subProtocol === 'icecast'
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-slate-900 text-slate-300'
                }`}
              >
                Icecast 2
              </button>
            </div>
          )}

          {/* Essential 4 Fields */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
            <label className="sm:col-span-8">
              <span className="block text-xs font-medium text-slate-300 mb-1">
                Sunucu IP / Host Adresi
              </span>
              <input
                type="text"
                value={config.host}
                onChange={(e) => handleHostChange(e.target.value)}
                placeholder="örn. 185.12.34.56 veya radyo.okeysin.com (ip:port yapıştırabilirsiniz)"
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="sm:col-span-4">
              <span className="block text-xs font-medium text-slate-300 mb-1">Port</span>
              <input
                type="number"
                min={1}
                max={65535}
                value={config.port}
                onChange={(e) => onUpdateConfig({ port: Number(e.target.value) || 8000 })}
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 font-mono tabular-nums text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="sm:col-span-4">
              <span className="block text-xs font-medium text-slate-300 mb-1">
                Yayıncı (DJ) Şifresi
              </span>
              <div className="relative">
                <input
                  type={showSourcePass ? 'text' : 'password'}
                  value={sourcePassword}
                  onChange={(e) => onChangeSourcePassword(e.target.value)}
                  placeholder={
                    status?.hasSourcePassword
                      ? 'Sunucuda kayıtlı (değiştirmek için yazın)'
                      : 'Radyo panelindeki DJ şifresi'
                  }
                  className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 pr-10 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  aria-label="Şifreyi göster/gizle"
                  onClick={() => setShowSourcePass((v) => !v)}
                  className="absolute right-3 top-3 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  {showSourcePass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            <label className="sm:col-span-4">
              <span className="block text-xs font-medium text-slate-300 mb-1">
                Yayın Başlığı (Radyo Adı)
              </span>
              <input
                type="text"
                value={config.stationName}
                onChange={(e) => onUpdateConfig({ stationName: e.target.value })}
                placeholder="Okeysin.com Radyo DJ"
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="sm:col-span-4">
              <span className="block text-xs font-medium text-slate-300 mb-1">
                Yayıncı / DJ Adı
              </span>
              <input
                type="text"
                value={liveDjName}
                onChange={(e) => onChangeLiveDjName?.(e.target.value)}
                placeholder={metarenBotNick || 'Örn. DJ İmaj'}
                className="w-full rounded-lg border border-slate-700 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </label>
          </div>

          {/* Saved Multi-Server Profiles (Persisted on Server with Passwords) */}
          <div className="rounded-lg border border-slate-800/90 bg-[#0B0F17] p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
                <Bookmark className="h-3.5 w-3.5 text-amber-400" />
                Kayıtlı Radyo Sunucuları (Çoklu Site Geçişi)
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="text"
                  value={serverNameInput}
                  onChange={(e) => setServerNameInput(e.target.value)}
                  placeholder="Sunucu / Site adı..."
                  className="w-40 rounded-md border border-slate-800 bg-[#131A26] px-2.5 py-1 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={isServerBusy || !config.host.trim()}
                  onClick={() => void handleSaveServer()}
                  className="rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-300 hover:bg-amber-500/20 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  {isServerBusy ? 'Kaydediliyor...' : 'Sunucuyu Kaydet'}
                </button>
              </div>
            </div>

            {serverNotice && (
              <p className={`text-[11px] ${serverNotice.ok ? 'text-emerald-400' : 'text-red-400'}`}>
                {serverNotice.text}
              </p>
            )}

            {savedServers.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {savedServers.map((srv) => {
                  const isActive = srv.id === activeServerId;
                  return (
                    <div
                      key={srv.id}
                      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs ${
                        isActive
                          ? 'border-amber-500/60 bg-amber-500/10'
                          : 'border-slate-800 bg-[#131A26]'
                      }`}
                    >
                      <button
                        type="button"
                        disabled={isServerBusy}
                        onClick={() => void handleActivateServer(srv)}
                        className="inline-flex items-center gap-1.5 text-slate-200 hover:text-amber-300 cursor-pointer"
                      >
                        <span className="font-medium">{srv.name}</span>
                        <span className="font-mono text-[10px] text-slate-400">
                          {srv.host}:{srv.port}
                        </span>
                        {isActive && (
                          <span className="rounded bg-amber-500 px-1.5 py-0.5 text-[9px] font-semibold text-slate-950">
                            AKTİF
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        disabled={isServerBusy}
                        aria-label="Sunucuyu sil"
                        onClick={() => void handleDeleteServer(srv.id)}
                        className="text-slate-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-[11px] text-slate-500">
                Birden fazla radyo sunucusunu şifreleriyle birlikte kaydedip tek tıkla aktif yayın hedefine geçebilirsiniz.
              </p>
            )}
          </div>

          {/* Collapsible Advanced Settings + RadioSonic API */}
          <div className="border-t border-slate-800/80 pt-3">
            <button
              type="button"
              onClick={() => setShowAdvanced((v) => !v)}
              className="flex w-full items-center justify-between rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-xs font-medium text-slate-300 hover:border-slate-700 cursor-pointer"
            >
              <span>Gelişmiş Ayarlar (Mount / SID / Kalite / Otomasyon &amp; RadioSonic API)</span>
              {showAdvanced ? (
                <ChevronUp className="h-4 w-4 text-slate-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-slate-400" />
              )}
            </button>

            {showAdvanced && (
              <div className="mt-4 space-y-4 rounded-lg border border-slate-800/80 bg-[#0B0F17]/60 p-4">
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <label className="sm:col-span-3">
                    <span className="block text-xs font-medium text-slate-400 mb-1">
                      DJ Portu <span className="text-slate-500">(Ops.)</span>
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={65535}
                      value={config.sourcePort || ''}
                      onChange={(e) =>
                        onUpdateConfig({
                          sourcePort: e.target.value ? Number(e.target.value) : undefined,
                        })
                      }
                      placeholder={
                        config.serverType === 'shoutcast_v1'
                          ? String(config.port + 1)
                          : String(config.port)
                      }
                      className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono tabular-nums text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    />
                  </label>

                  {isIcecast ? (
                    <label className="sm:col-span-3">
                      <span className="block text-xs font-medium text-slate-400 mb-1">
                        Mountpoint
                      </span>
                      <input
                        type="text"
                        value={config.mountpoint}
                        onChange={(e) => onUpdateConfig({ mountpoint: e.target.value })}
                        placeholder="/stream"
                        className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                      />
                    </label>
                  ) : (
                    <label className="sm:col-span-3">
                      <span className="block text-xs font-medium text-slate-400 mb-1">
                        Stream ID (SID)
                      </span>
                      <input
                        type="text"
                        value={config.streamId}
                        onChange={(e) => onUpdateConfig({ streamId: e.target.value })}
                        placeholder="1"
                        className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                      />
                    </label>
                  )}

                  <label className="sm:col-span-3">
                    <span className="block text-xs font-medium text-slate-400 mb-1">
                      Kullanıcı Adı <span className="text-slate-500">(Ops.)</span>
                    </span>
                    <input
                      type="text"
                      value={config.sourceUser}
                      onChange={(e) => onUpdateConfig({ sourceUser: e.target.value })}
                      placeholder={isIcecast ? 'source' : 'Opsiyonel'}
                      className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-3">
                    <span className="block text-xs font-medium text-slate-400 mb-1">
                      Ses Kalitesi
                    </span>
                    <select
                      value={config.bitrate}
                      onChange={(e) => onUpdateConfig({ bitrate: Number(e.target.value) })}
                      className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    >
                      <option value={64}>64 kbps</option>
                      <option value={96}>96 kbps</option>
                      <option value={128}>128 kbps</option>
                      <option value={192}>192 kbps</option>
                      <option value={256}>256 kbps</option>
                      <option value={320}>320 kbps</option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <label className="sm:col-span-4">
                    <span className="block text-xs font-medium text-slate-400 mb-1">
                      Admin Şifresi <span className="text-slate-500">(İstatistik/Meta)</span>
                    </span>
                    <div className="relative">
                      <input
                        type={showAdminPass ? 'text' : 'password'}
                        value={adminPassword}
                        onChange={(e) => onChangeAdminPassword(e.target.value)}
                        placeholder={status?.hasAdminPassword ? 'Kayıtlı' : 'Opsiyonel'}
                        className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 pr-8 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label="Admin şifresini göster/gizle"
                        onClick={() => setShowAdminPass((v) => !v)}
                        className="absolute right-2 top-2 text-slate-400 hover:text-slate-200 cursor-pointer"
                      >
                        {showAdminPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </label>

                  <label className="sm:col-span-4">
                    <span className="block text-xs font-medium text-slate-400 mb-1">
                      Müzik Tarzı (Genre)
                    </span>
                    <input
                      type="text"
                      value={config.genre}
                      onChange={(e) => onUpdateConfig({ genre: e.target.value })}
                      placeholder="Turkish Pop & Okey"
                      className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-4">
                    <span className="block text-xs font-medium text-slate-400 mb-1">
                      Dinleyici Stream Linki
                    </span>
                    <input
                      type="url"
                      value={config.publicStreamUrl}
                      onChange={(e) => onUpdateConfig({ publicStreamUrl: e.target.value })}
                      placeholder="https://radyo.site.com:8000/stream"
                      className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                  <label className="sm:col-span-6 block">
                    <span className="block text-xs font-medium text-slate-400 mb-1">
                      Radyo Web Sitesi (ICY URL)
                    </span>
                    <input
                      type="url"
                      value={config.stationUrl}
                      onChange={(e) => onUpdateConfig({ stationUrl: e.target.value })}
                      placeholder="https://okeysin.com"
                      className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    />
                  </label>

                  <label className="sm:col-span-6 block">
                    <span className="block text-xs font-medium text-slate-400 mb-1">
                      Yayın Ses İşlemcisi (Broadcast DSP &amp; Limiter)
                    </span>
                    <select
                      value={config.dspProfile || 'radio_warm'}
                      onChange={(e) =>
                        onUpdateConfig({ dspProfile: e.target.value as BroadcastDspProfile })
                      }
                      className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    >
                      <option value="radio_warm">
                        Stüdyo Sıcaklık &amp; Limiter (Bozulma Önleyici)
                      </option>
                      <option value="clean">Saf Doğal Akış (Sadece Peak Limiter)</option>
                      <option value="club_punch">Club &amp; Bas Güçlü (Hareketli Yayın)</option>
                      <option value="voice_clarity">
                        Net Konuşma Öncelikli (Talk / Podcast)
                      </option>
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 text-xs">
                  <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.autoSyncStudio}
                      onChange={(e) => onUpdateConfig({ autoSyncStudio: e.target.checked })}
                      className="accent-amber-500"
                    />
                    <span className="text-slate-200">Şarkıları otomatik aktar</span>
                  </label>

                  <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.autoDuckOnBroadcast}
                      onChange={(e) => onUpdateConfig({ autoDuckOnBroadcast: e.target.checked })}
                      className="accent-amber-500"
                    />
                    <span className="text-slate-200">Anons anında müziği kıs</span>
                  </label>

                  <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={config.autoReconnect}
                      onChange={(e) => onUpdateConfig({ autoReconnect: e.target.checked })}
                      className="accent-amber-500"
                    />
                    <span className="text-slate-200">Kopunca otomatik bağlan</span>
                  </label>
                </div>

                {/* RadioSonic / SonicPanel API */}
                <div className="border-t border-slate-800 pt-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-slate-200">
                      RadioSonic / SonicPanel API &amp; AutoDJ Kontrolü
                    </span>
                    {status?.stats?.autodjActive !== null &&
                      status?.stats?.autodjActive !== undefined && (
                        <span
                          className={`text-[11px] font-medium ${
                            status.stats.autodjActive ? 'text-amber-400' : 'text-emerald-400'
                          }`}
                        >
                          AutoDJ: {status.stats.autodjActive ? 'Aktif' : 'Durduruldu'}
                        </span>
                      )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="url"
                      value={config.sonicApiUrl}
                      onChange={(e) => onUpdateConfig({ sonicApiUrl: e.target.value })}
                      placeholder="https://panel.radiosonic.com/api.php"
                      className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                    />
                    <div className="relative">
                      <input
                        type={showApiKey ? 'text' : 'password'}
                        value={sonicApiKey}
                        onChange={(e) => onChangeSonicApiKey(e.target.value)}
                        placeholder={
                          status?.hasSonicApiKey ? 'API Key kayıtlı' : 'RadioSonic API Key'
                        }
                        className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 pr-8 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label="API anahtarını göster/gizle"
                        onClick={() => setShowApiKey((v) => !v)}
                        className="absolute right-2 top-2 text-slate-400 hover:text-slate-200 cursor-pointer"
                      >
                        {showApiKey ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={!config.sonicApiUrl.trim()}
                      onClick={() => onControlSonicAutoDj('stop')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-500/60 disabled:opacity-40 cursor-pointer"
                    >
                      <Pause className="h-3.5 w-3.5 text-amber-400" />
                      AutoDJ Durdur
                    </button>
                    <button
                      type="button"
                      disabled={!config.sonicApiUrl.trim()}
                      onClick={() => onControlSonicAutoDj('start')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-emerald-500/60 disabled:opacity-40 cursor-pointer"
                    >
                      <Play className="h-3.5 w-3.5 text-emerald-400" />
                      AutoDJ Başlat
                    </button>
                    <button
                      type="button"
                      disabled={!config.sonicApiUrl.trim()}
                      onClick={() => onControlSonicAutoDj('next')}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 disabled:opacity-40 cursor-pointer"
                    >
                      <SkipForward className="h-3.5 w-3.5" />
                      AutoDJ Atla
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Right: Live Metadata, Push-to-Talk Mic, Sound Effects, Monitor & Log */}
        <div className="flex flex-col gap-6 lg:col-span-5">
          {/* Live ICY Title & Studio Sync */}
          <section className="rounded-xl border border-slate-800 bg-[#131A26] p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2">
                <Music className="h-4 w-4 text-amber-400" />
                <h2 className="font-display text-base font-semibold text-slate-100">
                  Canlı Akış, Mikrofon &amp; Efektler
                </h2>
              </div>
              <button
                type="button"
                disabled={!currentTrack}
                onClick={onPushCurrentTrack}
                className="text-xs font-medium text-amber-400 hover:text-amber-300 disabled:opacity-40 cursor-pointer"
              >
                Çalan Parçayı Aktar
              </button>
            </div>

            {/* Custom ICY Metadata Updater */}
            <form onSubmit={handleUpdateMetadataForm} className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-400">
                Radyoda Görünen Şarkı / Anons Başlığı
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customSongTitle}
                  onChange={(e) => setCustomSongTitle(e.target.value)}
                  placeholder={status?.currentSong || 'Örn: Sezen Aksu - Aşktan Ne Haber'}
                  className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isUpdatingMeta || !customSongTitle.trim()}
                  className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-2 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  {isUpdatingMeta ? 'Güncelleniyor...' : 'Başlığı Güncelle'}
                </button>
              </div>
            </form>

            {/* Live Push-to-Talk Mic + Local MP3 Upload */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={handleToggleMic}
                className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-2.5 text-xs font-semibold transition-colors cursor-pointer ${
                  isRecordingMic
                    ? 'border-red-500 bg-red-600 text-white animate-pulse'
                    : 'border-slate-700 bg-[#0B0F17] text-slate-200 hover:border-amber-500/60 hover:text-amber-300'
                }`}
              >
                {isRecordingMic ? (
                  <>
                    <MicOff className="h-4 w-4" />
                    Kaydı Bitir &amp; Yayına Ver ({micSeconds}s)
                  </>
                ) : (
                  <>
                    <Mic className="h-4 w-4 text-amber-400" />
                    Canlı Mikrofon (Bas-Konuş)
                  </>
                )}
              </button>

              <div>
                <input
                  ref={mp3FileInputRef}
                  type="file"
                  accept="audio/*"
                  onChange={handleMp3FileUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={isUploadingMp3}
                  onClick={() => mp3FileInputRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2.5 text-xs font-semibold text-slate-200 hover:border-amber-500/60 hover:text-amber-300 disabled:opacity-40 cursor-pointer"
                >
                  <Upload className="h-4 w-4 text-amber-400" />
                  {isUploadingMp3 ? 'Yükleniyor...' : 'Yerel MP3 Yayına Ver'}
                </button>
              </div>
            </div>

            {micError && (
              <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {micError}
              </div>
            )}

            {/* Quick Radio Effects Bar */}
            <div className="space-y-1.5">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                Canlı Yayın Efektleri (Müzik Üstüne)
              </span>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={() => onTriggerEffect('jingle')}
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-2 py-2 text-[11px] font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300 cursor-pointer whitespace-nowrap"
                >
                  Giriş Jingle
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerEffect('chime')}
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-2 py-2 text-[11px] font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300 cursor-pointer whitespace-nowrap"
                >
                  Saat Çanı
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerEffect('dedication')}
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-2 py-2 text-[11px] font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300 cursor-pointer whitespace-nowrap"
                >
                  Armağan
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerEffect('applause')}
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-2 py-2 text-[11px] font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300 cursor-pointer whitespace-nowrap"
                >
                  Alkış
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerEffect('laugh')}
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-2 py-2 text-[11px] font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300 cursor-pointer whitespace-nowrap"
                >
                  Gülme
                </button>
                <button
                  type="button"
                  onClick={() => onTriggerEffect('drum')}
                  className="rounded-lg border border-slate-800 bg-[#0B0F17] px-2 py-2 text-[11px] font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300 cursor-pointer whitespace-nowrap"
                >
                  Geçiş Vuruşu
                </button>
              </div>
            </div>

            {/* Direct Text-to-Broadcast Announcement */}
            <form onSubmit={handleSendSpeech} className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-400">
                Yazılı DJ Anonsunu Canlı Yayına Ver (Sesli Okuma + Ducking)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={liveSpeechText}
                  onChange={(e) => setLiveSpeechText(e.target.value)}
                  placeholder="Örn: Okeysin masalarına selamlar, sıradaki şarkımız geliyor..."
                  className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isSendingSpeech || !liveSpeechText.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  <Mic className="h-3.5 w-3.5" />
                  {isSendingSpeech ? 'Gönderiliyor...' : 'Anons Et'}
                </button>
              </div>
            </form>

            {/* Live Monitor & Stream Link */}
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="flex items-center gap-1.5 text-slate-300">
                  <Headphones className="h-3.5 w-3.5 text-amber-400" />
                  Stüdyo Çıkış Monitörü
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMonitorSeed(Date.now());
                    setMonitorActive((v) => !v);
                  }}
                  className={`rounded px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                    monitorActive
                      ? 'bg-red-600/90 text-white'
                      : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
                  }`}
                >
                  {monitorActive ? 'Monitörü Kapat' : 'Çıkışı Dinle'}
                </button>
              </div>
              {monitorActive && (
                <audio
                  controls
                  autoPlay
                  src={`/api/broadcast/listen?t=${monitorSeed}`}
                  className="w-full h-9"
                />
              )}
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={handleCopyStreamUrl}
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 hover:border-amber-500/50 cursor-pointer"
                >
                  <Copy className="h-3 w-3 text-amber-400" />
                  {copiedUrl ? 'Link Kopyalandı' : 'Dinleme Linkini Kopyala'}
                </button>
                <a
                  href="/api/broadcast/playlist.m3u"
                  download="okeysin_radyo.m3u"
                  className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900 px-2.5 py-1 text-xs text-slate-200 hover:border-amber-500/50"
                >
                  <Download className="h-3 w-3 text-amber-400" />
                  .M3U İndir (Winamp/VLC)
                </a>
              </div>
            </div>
          </section>

          {/* Announcement Bed Music & 3-Mode MP3 Broadcast Recording */}
          <section className="rounded-xl border border-slate-800 bg-[#131A26] p-5 space-y-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 pb-2.5">
                <div className="flex items-center gap-2">
                  <Volume2 className="h-4 w-4 text-amber-400" />
                  <h2 className="font-display text-sm font-semibold text-slate-100">
                    Anons Fon Müziği (Döngü &amp; Geçiş)
                  </h2>
                </div>
                <label className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(bedStatus?.enabled ?? announcementBedEnabled)}
                    disabled={isBedBusy}
                    onChange={(e) => void handleBedPatch({ enabled: e.target.checked })}
                    className="h-3.5 w-3.5 accent-amber-500"
                  />
                  <span>{(bedStatus?.enabled ?? announcementBedEnabled) ? 'Fon Açık' : 'Fon Kapalı'}</span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="truncate text-slate-300">
                  Aktif Fon:{' '}
                  <strong className="text-amber-300">
                    {bedStatus?.hasAudio ? bedStatus.label : 'Henüz yüklenmedi'}
                  </strong>
                  {bedStatus?.durationSec ? ` (${Math.round(bedStatus.durationSec)} sn)` : ''}
                </span>
                <div className="flex items-center gap-1.5">
                  <input
                    ref={bedFileInputRef}
                    type="file"
                    accept="audio/*"
                    onChange={(e) => void handleBedFileUpload(e)}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={isBedBusy}
                    onClick={() => bedFileInputRef.current?.click()}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#0B0F17] px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-amber-500/60 disabled:opacity-40 cursor-pointer"
                  >
                    <Upload className="h-3 w-3 text-amber-400" />
                    Dosyadan Ekle
                  </button>
                  {bedStatus?.hasAudio && (
                    <button
                      type="button"
                      disabled={isBedBusy}
                      onClick={() => void handleClearBed()}
                      className="rounded-md border border-slate-800 bg-[#0B0F17] px-2 py-1 text-[11px] text-slate-400 hover:text-red-400 cursor-pointer"
                    >
                      Temizle
                    </button>
                  )}
                </div>
              </div>

              <div className="flex gap-2">
                <input
                  type="url"
                  value={bedUrlInput}
                  onChange={(e) => setBedUrlInput(e.target.value)}
                  placeholder="https://.../fon-muzigi.mp3"
                  className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={isBedBusy || !bedUrlInput.trim()}
                  onClick={() =>
                    void handleBedPatch({ url: bedUrlInput.trim(), enabled: true })
                  }
                  className="inline-flex items-center gap-1 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/25 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                >
                  <Link2 className="h-3 w-3" />
                  URL Yükle
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 text-xs">
                <label className="space-y-1">
                  <span className="block text-[11px] text-slate-400">Anons Konumu (Tüm Yayın Formatları)</span>
                  <select
                    value={
                      (bedStatus?.enabled ?? announcementBedEnabled) && anonsTimingMode === 'overlay'
                        ? 'before'
                        : anonsTimingMode
                    }
                    onChange={(e) =>
                      onChangeAnonsTimingMode?.(e.target.value as BotSettings['anonsTimingMode'])
                    }
                    className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                  >
                    <option value="before">Şarkı Başında (Geçişte Sıradakini Sunar)</option>
                    <option value="after">Şarkı Sonunda (Biten Şarkı Üstüne Tam Anons)</option>
                    <option value="both">Şarkı Sonunda &amp; Başında (İki Bölümlü Geçiş)</option>
                    <option
                      value="overlay"
                      disabled={Boolean(bedStatus?.enabled ?? announcementBedEnabled)}
                    >
                      {(bedStatus?.enabled ?? announcementBedEnabled)
                        ? 'Üstten · Şarkı İçi (Fon Açıkken Devre Dışı)'
                        : 'Üstten · Şarkı İçinde (Müzik Kısılır)'}
                    </option>
                  </select>
                </label>

                <label className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Anons Giriş Saniyesi (Ön Fon Süresi)</span>
                    <span className="font-mono tabular-nums text-amber-300">
                      {bedStatus?.introDelaySec ?? announcementBedIntroDelaySec} sn
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={8}
                    step={1}
                    value={bedStatus?.introDelaySec ?? announcementBedIntroDelaySec}
                    onChange={(e) => {
                      const sec = Number(e.target.value);
                      setBedStatus((prev) => (prev ? { ...prev, introDelaySec: sec } : prev));
                      onUpdateBedSettings?.({ announcementBedIntroDelaySec: sec });
                    }}
                    onMouseUp={(e) =>
                      void handleBedPatch({
                        introDelaySec: Number((e.target as HTMLInputElement).value),
                      })
                    }
                    onTouchEnd={(e) =>
                      void handleBedPatch({
                        introDelaySec: Number((e.target as HTMLInputElement).value),
                      })
                    }
                    className="w-full h-1.5 accent-amber-500 cursor-pointer mt-2"
                  />
                </label>

                <label className="space-y-1">
                  <span className="block text-[11px] text-slate-400">Geçiş Davranışı</span>
                  <select
                    value={bedStatus?.mode || announcementBedMode}
                    disabled={isBedBusy}
                    onChange={(e) =>
                      void handleBedPatch({
                        mode: e.target.value as 'long_loop' | 'duck_smooth',
                      })
                    }
                    className="w-full rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                  >
                    <option value="long_loop">Uzun Anons: Fon Döngüde Sürer</option>
                    <option value="duck_smooth">Kısa Anons: Yumuşak Ses Kısma</option>
                  </select>
                </label>

                <label className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Fon Seviyesi</span>
                    <span className="font-mono tabular-nums text-slate-200">
                      {bedStatus?.volume ?? announcementBedVolume}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={5}
                    max={80}
                    value={bedStatus?.volume ?? announcementBedVolume}
                    onChange={(e) => {
                      const vol = Number(e.target.value);
                      setBedStatus((prev) => (prev ? { ...prev, volume: vol } : prev));
                      onUpdateBedSettings?.({ announcementBedVolume: vol });
                    }}
                    onMouseUp={(e) =>
                      void handleBedPatch({ volume: Number((e.target as HTMLInputElement).value) })
                    }
                    onTouchEnd={(e) =>
                      void handleBedPatch({ volume: Number((e.target as HTMLInputElement).value) })
                    }
                    className="w-full h-1.5 accent-amber-500 cursor-pointer mt-2"
                  />
                </label>
              </div>

              {/* Saved Multi-Bed Track List + Auto Rotate */}
              {bedStatus?.items && bedStatus.items.length > 0 && (
                <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="font-medium text-slate-300">
                      Yüklü Fon Müzikleri ({bedStatus.items.length})
                    </span>
                    <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(bedStatus?.rotateOnEach ?? announcementBedRotate)}
                        disabled={isBedBusy || bedStatus.items.length < 2}
                        onChange={(e) =>
                          void handleBedPatch({ rotateOnEach: e.target.checked })
                        }
                        className="h-3.5 w-3.5 accent-amber-500"
                      />
                      <span>Her Anonsta Sırayla Değiştir</span>
                    </label>
                  </div>
                  <div className="max-h-36 space-y-1 overflow-y-auto pr-1">
                    {bedStatus.items.map((item) => {
                      const isActive = item.id === bedStatus.activeId;
                      return (
                        <div
                          key={item.id}
                          className={`flex items-center justify-between gap-2 rounded border px-2 py-1 text-[11px] ${
                            isActive
                              ? 'border-amber-500/50 bg-amber-500/10 text-amber-200'
                              : 'border-slate-800 bg-[#131A26]/60 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          <button
                            type="button"
                            disabled={isBedBusy}
                            onClick={() => void handleSelectSavedBed(item.id)}
                            className="flex min-w-0 flex-1 items-center gap-2 text-left cursor-pointer"
                          >
                            <Music className="h-3 w-3 shrink-0 text-amber-400" />
                            <span className="truncate font-medium">{item.label}</span>
                            <span className="font-mono tabular-nums text-[10px] text-slate-400 shrink-0">
                              {Math.round(item.durationSec)} sn
                            </span>
                          </button>
                          <button
                            type="button"
                            disabled={isBedBusy}
                            onClick={() => void handleDeleteSavedBed(item.id)}
                            className="rounded p-1 text-slate-500 hover:text-red-400 cursor-pointer shrink-0"
                            title="Fonu Sil"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {bedNotice && (
                <p className={`text-[11px] ${bedNotice.ok ? 'text-emerald-400' : 'text-red-400'}`}>
                  {bedNotice.text}
                </p>
              )}
            </div>

            <div className="border-t border-slate-800/80 pt-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Disc3
                    className={`h-4 w-4 ${
                      recStatus?.recording ? 'text-red-400 animate-spin' : 'text-amber-400'
                    }`}
                  />
                  <h2 className="font-display text-sm font-semibold text-slate-100">
                    Canlı Yayın Kaydı (MP3)
                  </h2>
                </div>
                {recStatus?.recording && (
                  <span className="font-mono tabular-nums text-xs font-semibold text-red-400">
                    KAYITTA · {formatUptime((recStatus.durationSeconds || 0) + recElapsedTick)} ·{' '}
                    {formatMb(recStatus.bytesRecorded)} MB
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Yayın Kayıt Modu"
                  value={recStatus?.recording ? recStatus.mode : recMode}
                  disabled={Boolean(recStatus?.recording)}
                  onChange={(e) => setRecMode(e.target.value as BroadcastRecordingMode)}
                  className="flex-1 min-w-[190px] rounded-lg border border-slate-800 bg-[#0B0F17] px-2.5 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none disabled:opacity-60"
                >
                  <option value="full">Müzikli + Anonslu (Tam Yayın)</option>
                  <option value="music_only">Anonssuz (Sadece Müzik Akışı)</option>
                  <option value="voice_only">Sadece Anons &amp; Podcast Sesi</option>
                </select>

                {recStatus?.recording ? (
                  <button
                    type="button"
                    disabled={isRecBusy}
                    onClick={() => void handleStopRecording()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-500 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" />
                    Kaydı Durdur
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={isRecBusy}
                    onClick={() => void handleStartRecording()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap cursor-pointer"
                  >
                    <Radio className="h-3.5 w-3.5" />
                    Kaydı Başlat
                  </button>
                )}

                {recStatus?.hasDownloadableFile && !recStatus.recording && (
                  <a
                    href="/api/broadcast/record/download"
                    download={recStatus.fileName || 'yayin_kaydi.mp3'}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 whitespace-nowrap"
                  >
                    <Download className="h-3.5 w-3.5" />
                    MP3 İndir ({formatMb(recStatus.bytesRecorded)} MB)
                  </a>
                )}
              </div>

              {recNotice && (
                <p className={`text-[11px] ${recNotice.ok ? 'text-emerald-400' : 'text-red-400'}`}>
                  {recNotice.text}
                </p>
              )}
            </div>
          </section>

          {/* Live Transmitter Event Log */}
          <section className="rounded-xl border border-slate-800 bg-[#131A26] p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-2.5">
              <h2 className="font-display text-sm font-semibold text-slate-100">
                Canlı Verici Günlüğü
              </h2>
              <span className="font-mono text-[11px] text-slate-500">
                {(status?.events || []).length} kayıt
              </span>
            </div>

            <div className="max-h-48 overflow-y-auto space-y-1.5 pr-1 font-mono text-[11px]">
              {(status?.events || []).length === 0 ? (
                <p className="text-slate-500 py-2">
                  Bağlantı testi yaptığınızda veya yayını başlattığınızda işlem adımları burada
                  görünür.
                </p>
              ) : (
                (status?.events || []).map((ev) => {
                  const badgeColor =
                    ev.level === 'success'
                      ? 'text-emerald-400'
                      : ev.level === 'error'
                      ? 'text-red-400'
                      : ev.level === 'warn'
                      ? 'text-amber-400'
                      : 'text-sky-400';
                  return (
                    <div
                      key={ev.id}
                      className="flex items-start gap-2 rounded border border-slate-800/70 bg-[#0B0F17] px-2.5 py-1.5"
                    >
                      <span className="text-slate-500 shrink-0">
                        {new Date(ev.time).toLocaleTimeString('tr-TR')}
                      </span>
                      <span className={`font-semibold uppercase shrink-0 ${badgeColor}`}>
                        [{ev.level}]
                      </span>
                      <span className="text-slate-200 break-words">{ev.text}</span>
                    </div>
                  );
                })
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Collapsible Backup Server (Failover) Section */}
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowFailover((v) => !v)}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <ShieldAlert className="h-4 w-4 text-amber-400" />
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-base font-semibold text-slate-100">
                  Yedek Yayın Sunucusu Ayarları (Otomatik Failover)
                </h2>
                {backup.enabled && (
                  <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-300">
                    AKTİF ({backup.failoverTimeoutSec}sn)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400">
                Ana sunucu yanıt vermezse yayını otomatik olarak yedek Shoutcast/Icecast sunucusuna
                aktarır.
              </p>
            </div>
            {showFailover ? (
              <ChevronUp className="h-4 w-4 text-slate-400 ml-1" />
            ) : (
              <ChevronDown className="h-4 w-4 text-slate-400 ml-1" />
            )}
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-1.5 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={backup.enabled}
                onChange={(e) => {
                  onUpdateBackupConfig({ enabled: e.target.checked });
                  if (e.target.checked) setShowFailover(true);
                }}
                className="accent-amber-500"
              />
              <span className="font-medium text-slate-200">Otomatik Failover</span>
            </label>

            {isBackupActive ? (
              <button
                type="button"
                disabled={isBusy || !config.host.trim()}
                onClick={() => onSwitchTarget('primary')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Ana Sunucuya Dön
              </button>
            ) : (
              <button
                type="button"
                disabled={isBusy || !backup.host.trim()}
                onClick={() => onSwitchTarget('backup')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-1.5 text-xs font-semibold text-amber-300 hover:bg-amber-500/20 disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                Yedek Sunucuya Geç
              </button>
            )}
          </div>
        </div>

        {showFailover && (
          <div className="mt-5 space-y-4 border-t border-slate-800/80 pt-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
              <label className="sm:col-span-3">
                <span className="block text-xs font-medium text-slate-400 mb-1">
                  Yanıtsızlık Süresi (sn)
                </span>
                <input
                  type="number"
                  min={5}
                  max={300}
                  value={backup.failoverTimeoutSec}
                  onChange={(e) =>
                    onUpdateBackupConfig({
                      failoverTimeoutSec: Math.max(5, Math.min(300, Number(e.target.value) || 30)),
                    })
                  }
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono tabular-nums text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </label>

              <div className="sm:col-span-4 flex items-end">
                <label className="flex w-full items-center gap-2 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2.5 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={backup.autoReturnToPrimary}
                    onChange={(e) =>
                      onUpdateBackupConfig({ autoReturnToPrimary: e.target.checked })
                    }
                    className="accent-amber-500"
                  />
                  <span className="text-slate-200">Ana sunucu düzelince otomatik geri dön</span>
                </label>
              </div>

              <div className="sm:col-span-5 flex items-end justify-end gap-2">
                <div className="rounded-lg border border-slate-800/90 bg-[#0B0F17] px-3 py-1.5 text-xs">
                  <span className="text-slate-400">Geçiş: </span>
                  <strong className="font-mono text-slate-100">{status?.failoverCount ?? 0}</strong>
                  <span className="text-slate-500 ml-2">
                    ({status?.failoverElapsedSec ?? 0}/{backup.failoverTimeoutSec}s)
                  </span>
                </div>
                <button
                  type="button"
                  disabled={isTestingBackup || !backup.host.trim()}
                  onClick={onTestBackupConnection}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/70 px-3 py-2 text-xs font-medium text-slate-200 hover:border-amber-500/60 disabled:opacity-40 cursor-pointer"
                >
                  <Wifi className="h-3.5 w-3.5 text-amber-400" />
                  {isTestingBackup ? 'Test Ediliyor...' : 'Yedek Test Et'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SERVER_TYPES.map((st) => {
                const active = backup.serverType === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onUpdateBackupConfig({ serverType: st.id })}
                    className={`rounded-lg border px-3 py-2 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                        : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-semibold">{st.label}</div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{st.desc}</div>
                  </button>
                );
              })}
            </div>

            {backup.serverType === 'radiosonic' && (
              <div className="flex flex-wrap items-center gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-xs">
                <span className="text-slate-400 font-medium">Yedek Yayın Tipi:</span>
                <button
                  type="button"
                  onClick={() => onUpdateBackupConfig({ subProtocol: 'shoutcast' })}
                  className={`rounded px-2.5 py-1 font-medium cursor-pointer ${
                    backup.subProtocol === 'shoutcast'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300'
                  }`}
                >
                  Shoutcast
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateBackupConfig({ subProtocol: 'icecast' })}
                  className={`rounded px-2.5 py-1 font-medium cursor-pointer ${
                    backup.subProtocol === 'icecast'
                      ? 'bg-amber-500 text-slate-950'
                      : 'bg-slate-900 text-slate-300'
                  }`}
                >
                  Icecast 2
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-12">
              <label className="sm:col-span-5">
                <span className="block text-xs font-medium text-slate-400 mb-1">
                  Yedek Sunucu IP / Host
                </span>
                <input
                  type="text"
                  value={backup.host}
                  onChange={(e) => onUpdateBackupConfig({ host: e.target.value })}
                  placeholder="örn. yedek.radyosunucum.com"
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </label>

              <label className="sm:col-span-2">
                <span className="block text-xs font-medium text-slate-400 mb-1">Port</span>
                <input
                  type="number"
                  min={1}
                  max={65535}
                  value={backup.port}
                  onChange={(e) => onUpdateBackupConfig({ port: Number(e.target.value) || 8000 })}
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono tabular-nums text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </label>

              <label className="sm:col-span-2">
                <span className="block text-xs font-medium text-slate-400 mb-1">
                  DJ Portu <span className="text-slate-500">(Ops.)</span>
                </span>
                <input
                  type="number"
                  min={0}
                  max={65535}
                  value={backup.sourcePort || ''}
                  onChange={(e) =>
                    onUpdateBackupConfig({
                      sourcePort: e.target.value ? Number(e.target.value) : undefined,
                    })
                  }
                  placeholder={
                    backup.serverType === 'shoutcast_v1'
                      ? String(backup.port + 1)
                      : String(backup.port)
                  }
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono tabular-nums text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </label>

              {isBackupIcecast ? (
                <label className="sm:col-span-3">
                  <span className="block text-xs font-medium text-slate-400 mb-1">
                    Yedek Mountpoint
                  </span>
                  <input
                    type="text"
                    value={backup.mountpoint}
                    onChange={(e) => onUpdateBackupConfig({ mountpoint: e.target.value })}
                    placeholder="/yedek"
                    className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </label>
              ) : (
                <label className="sm:col-span-3">
                  <span className="block text-xs font-medium text-slate-400 mb-1">
                    Yedek Stream ID (SID)
                  </span>
                  <input
                    type="text"
                    value={backup.streamId}
                    onChange={(e) => onUpdateBackupConfig({ streamId: e.target.value })}
                    placeholder="1"
                    className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono tabular-nums text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </label>
              )}
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-12">
              {isBackupIcecast && (
                <label className="sm:col-span-2">
                  <span className="block text-xs font-medium text-slate-400 mb-1">
                    Source Kullanıcı
                  </span>
                  <input
                    type="text"
                    value={backup.sourceUser}
                    onChange={(e) => onUpdateBackupConfig({ sourceUser: e.target.value })}
                    placeholder="source"
                    className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </label>
              )}

              <label className={isBackupIcecast ? 'sm:col-span-3' : 'sm:col-span-4'}>
                <span className="block text-xs font-medium text-slate-400 mb-1">
                  Yedek DJ / Source Şifresi
                </span>
                <div className="relative">
                  <input
                    type={showBackupSourcePass ? 'text' : 'password'}
                    value={backupSourcePassword}
                    onChange={(e) => onChangeBackupSourcePassword(e.target.value)}
                    placeholder={
                      status?.hasBackupSourcePassword ? 'Sunucuda kayıtlı' : 'Yedek DJ şifresi'
                    }
                    className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 pr-9 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Yedek DJ şifresini göster/gizle"
                    onClick={() => setShowBackupSourcePass((v) => !v)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showBackupSourcePass ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </label>

              <label className={isBackupIcecast ? 'sm:col-span-3' : 'sm:col-span-4'}>
                <span className="block text-xs font-medium text-slate-400 mb-1">
                  Yedek Admin Şifresi <span className="text-slate-500">(Meta)</span>
                </span>
                <div className="relative">
                  <input
                    type={showBackupAdminPass ? 'text' : 'password'}
                    value={backupAdminPassword}
                    onChange={(e) => onChangeBackupAdminPassword(e.target.value)}
                    placeholder={status?.hasBackupAdminPassword ? 'Kayıtlı' : 'Opsiyonel'}
                    className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 pr-9 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    aria-label="Yedek admin şifresini göster/gizle"
                    onClick={() => setShowBackupAdminPass((v) => !v)}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    {showBackupAdminPass ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </label>

              <label className="sm:col-span-4">
                <span className="block text-xs font-medium text-slate-400 mb-1">
                  Yedek Dinleyici URL <span className="text-slate-500">(Ops.)</span>
                </span>
                <input
                  type="url"
                  value={backup.publicStreamUrl}
                  onChange={(e) => onUpdateBackupConfig({ publicStreamUrl: e.target.value })}
                  placeholder="https://yedek.site.com:8000/yedek"
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </label>
            </div>

            {backupTestMessage && (
              <div
                className={`rounded-lg border px-4 py-2.5 text-xs ${
                  backupTestMessage.ok
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                    : 'border-red-500/40 bg-red-500/10 text-red-300'
                }`}
              >
                {backupTestMessage.text}
              </div>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
