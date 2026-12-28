import { useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  KeyRound,
  LayoutTemplate,
  Link2,
  Lock,
  LogOut,
  Plus,
  Radio,
  RefreshCw,
  RotateCcw,
  Save,
  Send,
  Server,
  ShieldCheck,
  Trash2,
  Users,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { APP_OPERATION_MODES, DEFAULT_OFFLINE_AUTODJ_POOL, LOBBY_PERSONALITY_MODES } from '../constants/defaults';
import {
  AnonsTemplates,
  AppOperationMode,
  BotSettings,
  BridgeHeartbeatStatus,
  LobbyAiProvider,
  LobbyPersonalityMode,
  MetarenMultiSiteState,
  MetarenStatusSnapshot,
  PoolStatusSnapshot,
} from '../types/radio';
import { apiFetch, setAuthSession } from '../utils/authSession';
import { MetarenCommandCenter } from './MetarenCommandCenter';
import {
  generateAnonslarPy,
  generateAyarlarJson,
  generateBotPy,
  generateEmbedIframeHtml,
  generateEmbedWidgetHtml,
  generateLobbyBridgeJs,
  generateLobbyBridgePy,
  generateSetupGuideMd,
  REQUIREMENTS_TXT,
} from '../utils/botHelpers';

interface SettingsCodeViewProps {
  botOnly?: boolean;
  showCode?: boolean;
  settings: BotSettings;
  anons: AnonsTemplates;
  lobbyConnected: boolean;
  bridgeHeartbeat?: BridgeHeartbeatStatus;
  metarenStatus?: MetarenStatusSnapshot | null;
  metarenMultiSite?: MetarenMultiSiteState | null;
  onRefreshMetarenStatus?: (siteId?: string) => Promise<void>;
  onMetarenStatusChange?: (status: MetarenStatusSnapshot) => void;
  onSelectMetarenSite?: (siteId: string) => Promise<void>;
  onAddMetarenSite?: (input?: { label?: string; wssUrl?: string; botNick?: string }) => Promise<boolean>;
  onCloneMetarenSite?: (sourceSiteId?: string, label?: string) => Promise<boolean>;
  onRemoveMetarenSite?: (siteId: string) => Promise<boolean>;
  onUpdateMetarenSiteMeta?: (
    siteId: string,
    patch: { label?: string; syncOutbound?: boolean; wssUrl?: string; botNick?: string }
  ) => Promise<boolean>;
  poolStatus: PoolStatusSnapshot | null;
  isPoolLoading: boolean;
  adminUsername?: string | null;
  authMode?: 'env' | 'local_setup';
  onUpdateAdminUsername?: (username: string) => void;
  onLogout?: () => void;
  onUpdateSettings: (patch: Partial<BotSettings>) => void;
  onChangeOperationMode?: (mode: AppOperationMode) => void;
  onSyncLobbyToken: (token: string) => Promise<boolean>;
  onReconnectBridge?: () => Promise<void> | void;
  onSendLobbyTest: () => Promise<void>;
  onTestAutoWelcome?: (sampleUser?: string) => Promise<boolean>;
  onRefreshPoolStatus: () => Promise<void>;
  onResetPoolCooldowns: () => Promise<void>;
  onQuickEntertainment?: (action: 'word_builder' | 'horoscope' | 'fortune' | 'dice' | 'quote') => void;
}

type CodeFileKey =
  | 'okeysin_kopru.user.js'
  | 'lobi_kopru.py'
  | 'anonslar.py'
  | 'bot.py'
  | 'ayarlar.json'
  | 'requirements.txt'
  | 'KURULUM_REHBERI.md';

export function SettingsCodeView({
  botOnly = false,
  showCode = false,
  settings,
  anons,
  lobbyConnected,
  bridgeHeartbeat,
  metarenStatus,
  metarenMultiSite,
  onRefreshMetarenStatus,
  onMetarenStatusChange,
  onSelectMetarenSite,
  onAddMetarenSite,
  onCloneMetarenSite,
  onRemoveMetarenSite,
  onUpdateMetarenSiteMeta,
  poolStatus,
  isPoolLoading,
  adminUsername,
  authMode = 'local_setup',
  onUpdateAdminUsername,
  onLogout,
  onUpdateSettings,
  onChangeOperationMode,
  onSyncLobbyToken,
  onReconnectBridge,
  onSendLobbyTest,
  onTestAutoWelcome,
  onRefreshPoolStatus,
  onResetPoolCooldowns,
  onQuickEntertainment,
}: SettingsCodeViewProps) {
  const [newPrefix, setNewPrefix] = useState('');
  const [selectedFile, setSelectedFile] = useState<CodeFileKey>('okeysin_kopru.user.js');
  const [copied, setCopied] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState<'frame' | 'widget' | null>(null);
  const [tokenSaved, setTokenSaved] = useState(false);
  const [testingBridge, setTestingBridge] = useState(false);
  const [reconnectingBridge, setReconnectingBridge] = useState(false);
  const [testingWelcome, setTestingWelcome] = useState(false);

  const [mtrWssUrl, setMtrWssUrl] = useState(
    metarenStatus?.wssUrl || 'wss://okeysin.mtroyun.com:19052'
  );
  const [mtrBotNick, setMtrBotNick] = useState(
    metarenStatus?.botNick || settings.lobbyBotName || ''
  );
  const [mtrUserHash, setMtrUserHash] = useState('');
  const [mtrFinger, setMtrFinger] = useState(metarenStatus?.finger || '0');
  const [mtrAutoReconnect, setMtrAutoReconnect] = useState(
    metarenStatus?.autoReconnect !== false
  );
  const [mtrAutoConnectOnBoot, setMtrAutoConnectOnBoot] = useState(
    Boolean(metarenStatus?.autoConnectOnBoot)
  );
  const [mtrBusy, setMtrBusy] = useState(false);
  const [mtrNotice, setMtrNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [showJsonImport, setShowJsonImport] = useState(false);
  const [rawJsonImport, setRawJsonImport] = useState('');
  const [mtrSendTarget, setMtrSendTarget] = useState<'lobby' | 'private' | 'table' | 'global'>('lobby');
  const [mtrSendTo, setMtrSendTo] = useState('');
  const [mtrSendTableNo, setMtrSendTableNo] = useState('');
  const [mtrSendMsg, setMtrSendMsg] = useState('');
  const [mtrSending, setMtrSending] = useState(false);
  const [mtrTargetNick, setMtrTargetNick] = useState('');
  const [mtrSiteLabelDraft, setMtrSiteLabelDraft] = useState(
    metarenStatus?.siteLabel || 'Ana Site'
  );
  const [mtrWelcomeDraft, setMtrWelcomeDraft] = useState(
    metarenStatus?.welcomeConfig?.template ||
      'Hoş geldin @{kullanici}! {radyo} yayınına keyifli oyunlar dileriz. 🎧'
  );

  useEffect(() => {
    if (!metarenStatus) return;
    setMtrWssUrl(metarenStatus.wssUrl || 'wss://okeysin.mtroyun.com:19052');
    setMtrBotNick(metarenStatus.botNick || '');
    setMtrSiteLabelDraft(metarenStatus.siteLabel || 'Ana Site');
    setMtrFinger(metarenStatus.finger || '0');
    setMtrAutoReconnect(metarenStatus.autoReconnect !== false);
    setMtrAutoConnectOnBoot(Boolean(metarenStatus.autoConnectOnBoot));
    setMtrUserHash('');
    if (metarenStatus.welcomeConfig?.template) {
      setMtrWelcomeDraft(metarenStatus.welcomeConfig.template);
    }
  }, [metarenStatus?.siteId]);

  const [currentPassword, setCurrentPassword] = useState('');
  const [nextUsername, setNextUsername] = useState(adminUsername || '');
  const [nextPassword, setNextPassword] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwNotice, setPwNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const serverUrl =
    typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const webhookUrl = `${serverUrl}/api/lobby/command`;
  const iframeSnippet = generateEmbedIframeHtml(serverUrl);
  const widgetSnippet = generateEmbedWidgetHtml(serverUrl);

  const fileMap: Record<CodeFileKey, string> = {
    'okeysin_kopru.user.js': generateLobbyBridgeJs(settings, serverUrl),
    'lobi_kopru.py': generateLobbyBridgePy(settings, serverUrl),
    'anonslar.py': generateAnonslarPy(anons, settings),
    'bot.py': generateBotPy(settings),
    'ayarlar.json': generateAyarlarJson(settings),
    'requirements.txt': REQUIREMENTS_TXT,
    'KURULUM_REHBERI.md': generateSetupGuideMd(settings, serverUrl),
  };

  const activeContent = fileMap[selectedFile];

  const handleAddPrefix = () => {
    const cleaned = newPrefix.trim().toLowerCase();
    if (!cleaned || settings.komutOnekleri.includes(cleaned)) return;
    onUpdateSettings({ komutOnekleri: [...settings.komutOnekleri, cleaned] });
    setNewPrefix('');
  };

  const handleRemovePrefix = (prefix: string) => {
    if (settings.komutOnekleri.length <= 1) return;
    onUpdateSettings({
      komutOnekleri: settings.komutOnekleri.filter((p) => p !== prefix),
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard blocked
    }
  };

  const handleCopyWebhook = async () => {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // ignore
    }
  };

  const handleCopyEmbed = async (kind: 'frame' | 'widget') => {
    try {
      const payload = kind === 'frame' ? iframeSnippet : widgetSnippet;
      await navigator.clipboard.writeText(payload);
      setCopiedEmbed(kind);
      window.setTimeout(() => setCopiedEmbed(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleSaveToken = async () => {
    const ok = await onSyncLobbyToken(settings.lobbyToken);
    if (ok) {
      setTokenSaved(true);
      window.setTimeout(() => setTokenSaved(false), 1800);
    }
  };

  const handleTestBridge = async () => {
    setTestingBridge(true);
    await onSendLobbyTest();
    setTestingBridge(false);
  };

  const handleDownload = (filename: CodeFileKey) => {
    const blob = new Blob([fileMap[filename]], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-6 py-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-50">
          {botOnly ? 'Sohbet Botu' : 'Ayarlar ve Siteye Ekleme'}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {botOnly ? 'Bot bağlantısı, modüller ve lobi ayarları.' : 'Stüdyo, hesap ve site ayarları.'}
        </p>
      </div>

      {/* Studio Security & Credentials Management */}
      {!botOnly && (
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <Lock className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-100">
                Stüdyo Güvenliği ve Yönetici Hesabı
              </h2>
              <p className="text-xs text-slate-400">
                Aktif Oturum:{' '}
                <strong className="font-mono text-slate-200">{adminUsername || 'Yönetici'}</strong> ·{' '}
                {authMode === 'env'
                  ? 'Sunucu Ortam Değişkenleri (Secrets)'
                  : 'Yerel Kriptografik Hesap (scrypt)'}
              </p>
            </div>
          </div>

          {onLogout && (
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/20 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              Oturumu Kapat ve Kilitle
            </button>
          )}
        </div>

        {authMode === 'env' ? (
          <p className="mt-4 text-xs leading-relaxed text-slate-400">
            Yönetici kullanıcı adı ve parolası <span className="font-mono text-slate-200">STUDIO_ADMIN_USERNAME</span> ve{' '}
            <span className="font-mono text-slate-200">STUDIO_ADMIN_PASSWORD</span> ortam değişkenlerinden okunmaktadır. Değiştirmek için sunucu Gizli Anahtarlar (Secrets) panelini güncelleyin.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-4">
            <input
              type="text"
              value={nextUsername}
              onChange={(e) => setNextUsername(e.target.value)}
              placeholder="Kullanıcı adı"
              className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            />
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Mevcut parola"
              className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            />
            <input
              type="password"
              value={nextPassword}
              onChange={(e) => setNextPassword(e.target.value)}
              placeholder="Yeni parola (en az 4 karakter)"
              className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            />
            <button
              type="button"
              disabled={pwSaving || !currentPassword || !nextPassword}
              onClick={async () => {
                setPwSaving(true);
                setPwNotice(null);
                try {
                  const res = await apiFetch('/api/auth/change-password', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      currentPassword,
                      newUsername: nextUsername.trim() || undefined,
                      newPassword: nextPassword,
                    }),
                  });
                  const data = await res.json().catch(() => ({}));
                  if (!res.ok) {
                    setPwNotice({ ok: false, text: data?.error || 'Parola güncellenemedi.' });
                    return;
                  }
                  if (data.token) {
                    setAuthSession({
                      token: String(data.token),
                      username: String(data.username || nextUsername),
                      authMode: 'local_setup',
                    });
                    onUpdateAdminUsername?.(String(data.username || nextUsername));
                  }
                  setCurrentPassword('');
                  setNextPassword('');
                  setPwNotice({ ok: true, text: 'Yönetici kullanıcı adı ve parolası güncellendi.' });
                } catch {
                  setPwNotice({ ok: false, text: 'Sunucuyla iletişim kurulamadı.' });
                } finally {
                  setPwSaving(false);
                }
              }}
              className="rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              {pwSaving ? 'Güncelleniyor...' : 'Giriş Bilgilerini Güncelle'}
            </button>
          </div>
        )}
        {pwNotice && (
          <p className={`mt-2.5 text-xs ${pwNotice.ok ? 'text-emerald-400' : 'text-red-400'}`}>
            {pwNotice.text}
          </p>
        )}
      </section>
      )}

      {/* Site Embed: Frame & Popup Views */}
      {!botOnly && (
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <LayoutTemplate className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-100">
                Okey Sitenize Ekle (Sadece Dinleyici Çerçevesi &amp; Açılır Pencere)
              </h2>
              <p className="text-xs text-slate-400">
                Oyuncular lobi içinden şarkı/armağan ister, fal/burç bakar ve yazılı bot loglarını canlı görür; tüm yönetim sizde kalır.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href="/?view=frame"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-500/60 hover:text-amber-300 whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5 text-amber-400" />
              Çerçeveyi Önizle (?view=frame)
            </a>
            <a
              href="/?view=popup"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 whitespace-nowrap shrink-0"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Açılır Pencereyi Önizle (?view=popup)
            </a>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">
                1. Sayfa İçi Çerçeve Kodu (Anons + İstek + Lobi Log)
              </span>
              <button
                type="button"
                onClick={() => handleCopyEmbed('frame')}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#0B0F17] px-2.5 py-1 text-xs text-slate-200 hover:border-amber-500/50 cursor-pointer"
              >
                {copiedEmbed === 'frame' ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {copiedEmbed === 'frame' ? 'Kopyalandı' : 'HTML Kopyala'}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0B0F17] p-3 font-mono text-[11px] leading-relaxed text-slate-300">
              <code>{iframeSnippet}</code>
            </pre>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-200">
                2. Açılır Pencere Widget Kodu (Sohbet, Fal, Burç, Yarışma)
              </span>
              <button
                type="button"
                onClick={() => handleCopyEmbed('widget')}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#0B0F17] px-2.5 py-1 text-xs text-slate-200 hover:border-amber-500/50 cursor-pointer"
              >
                {copiedEmbed === 'widget' ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <Copy className="h-3 w-3" />
                )}
                {copiedEmbed === 'widget' ? 'Kopyalandı' : 'Kodu Kopyala'}
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#0B0F17] p-3 font-mono text-[11px] leading-relaxed text-slate-300">
              <code>{widgetSnippet}</code>
            </pre>
          </div>
        </div>
      </section>
      )}

      {/* Multi-Key Server API Pool Status (Read-only telemetry from .env / Secrets, up to 30 slots) */}
      {!botOnly && (
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <KeyRound className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-100">
                Çoklu Gemini API Havuzu (30 Slota Kadar Otomatik Kota Devri)
              </h2>
              <p className="text-xs text-slate-400">
                Tanımlı:{' '}
                <strong className="font-mono tabular-nums text-slate-200">
                  {poolStatus?.configuredCount ?? 0} / {poolStatus?.maxSlots ?? 30}
                </strong>{' '}
                · Hazır:{' '}
                <strong className="font-mono tabular-nums text-emerald-400">
                  {poolStatus?.readyCount ?? 0}
                </strong>{' '}
                · Beklemede (429):{' '}
                <strong className="font-mono tabular-nums text-amber-400">
                  {poolStatus?.cooldownCount ?? 0}
                </strong>{' '}
                · Geçersiz:{' '}
                <strong className="font-mono tabular-nums text-red-400">
                  {poolStatus?.invalidCount ?? 0}
                </strong>{' '}
                · Metin:{' '}
                <strong className="font-mono tabular-nums text-sky-300">
                  {poolStatus?.totalTextCount ?? 0}
                </strong>{' '}
                · Ses (TTS):{' '}
                <strong className="font-mono tabular-nums text-amber-300">
                  {poolStatus?.totalTtsCount ?? 0}
                </strong>{' '}
                <span className="text-slate-500">
                  (Anahtar başı maks {poolStatus?.ttsLimitPerKey ?? 10} TTS · Kalan{' '}
                  {poolStatus?.totalTtsRemaining ?? 0})
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isPoolLoading}
              onClick={onRefreshPoolStatus}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-600 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isPoolLoading ? 'animate-spin' : ''}`} />
              Durumu Yenile
            </button>
            <button
              type="button"
              disabled={isPoolLoading || !poolStatus || poolStatus.configuredCount === 0}
              onClick={onResetPoolCooldowns}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Sayaç &amp; Bekleyenleri Sıfırla
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from(
            {
              length: Math.min(
                poolStatus?.maxSlots ?? 30,
                Math.max(15, (poolStatus?.configuredCount || 0) + 2)
              ),
            },
            (_, idx) => {
              const slotNumber = idx + 1;
              const slot = poolStatus?.slots.find((s) => s.index === slotNumber);
              const isActive = poolStatus?.activeSlotIndex === slotNumber;
              const statusText = !slot
                ? 'Boş Slot'
                : slot.status === 'ready'
                ? isActive
                  ? 'Hazır · Aktif'
                  : 'Hazır'
                : slot.status === 'cooldown'
                ? `Beklemede (${slot.cooldownRemainingSec} sn)`
                : 'Geçersiz';
              const statusColor = !slot
                ? 'text-slate-500'
                : slot.status === 'ready'
                ? 'text-emerald-400'
                : slot.status === 'cooldown'
                ? 'text-amber-400'
                : 'text-red-400';

              return (
                <div
                  key={slotNumber}
                  className={`rounded-lg border p-3 ${
                    slot
                      ? isActive
                        ? 'border-amber-500/50 bg-[#0B0F17]'
                        : 'border-slate-800 bg-[#0B0F17]'
                      : 'border-slate-800/50 bg-[#0B0F17]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-slate-200">
                      Slot #{slotNumber}
                    </span>
                    <span className={`font-mono tabular-nums text-[11px] font-medium ${statusColor}`}>
                      {statusText}
                    </span>
                  </div>
                  <div className="mt-1 truncate font-mono text-[11px] text-slate-400">
                    {slot ? slot.label : `GEMINI_API_KEY_${slotNumber}`}
                  </div>
                  <div className="mt-2 flex items-center justify-between font-mono tabular-nums text-[11px] text-slate-500">
                    <span>Metin: {slot?.textCount ?? 0}</span>
                    <span
                      className={
                        slot && (slot.ttsCount ?? 0) >= (slot.ttsLimit ?? 10)
                          ? 'text-amber-400 font-semibold'
                          : 'text-slate-300'
                      }
                    >
                      Ses (TTS): {slot?.ttsCount ?? 0}/{slot?.ttsLimit ?? 10}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center justify-between font-mono tabular-nums text-[10px] text-slate-500">
                    <span>Toplam Başarılı: {slot?.successCount ?? 0}</span>
                    <span>Hata: {slot?.errorCount ?? 0}</span>
                  </div>
                </div>
              );
            }
          )}
        </div>

        <div className="mt-4 rounded-lg border border-sky-500/25 bg-[#0B0F17] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-xs font-semibold text-sky-300">
                Groq Ücretsiz Hızlı Sohbet API Havuzu (30 Slota Kadar Çoklu Döngü &amp; Otomatik Geçiş)
              </span>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Sunucu ortam değişkenlerinden (<span className="font-mono text-slate-200">GROQ_API_KEY_1..30</span> / <span className="font-mono text-slate-200">GROQ_API_KEYS</span>) okunur. Anahtar kotası (429) dolduğunda kesintisiz döngüyle sıradaki hazır Groq anahtarına geçer; modeller: <span className="font-mono text-slate-200">{poolStatus?.groq?.model || 'llama-3.3-70b-versatile'}</span>{poolStatus?.groq?.fallbackModels?.length ? ` → ${poolStatus.groq.fallbackModels.join(' → ')}` : ''}.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums text-[11px]">
              <span className="text-slate-300">
                Tanımlı: <strong>{poolStatus?.groq?.configuredCount ?? 0}</strong>/{poolStatus?.groq?.maxSlots ?? 30}
              </span>
              <span className="text-emerald-400">
                Hazır: <strong>{poolStatus?.groq?.readyCount ?? 0}</strong>
              </span>
              <span className="text-amber-400">
                Dinlenen: <strong>{poolStatus?.groq?.cooldownCount ?? 0}</strong>
              </span>
              <span className="text-violet-300">
                Döngü: <strong>{poolStatus?.groq?.cycleCount ?? 0}</strong>
              </span>
              <span className="text-sky-300">
                İstek: <strong>{poolStatus?.groq?.totalRequests ?? 0}</strong>
              </span>
              <span className="text-slate-300">
                Başarılı: <strong>{poolStatus?.groq?.successCount ?? 0}</strong>
              </span>
              <span className="text-slate-400">
                Hata: <strong>{poolStatus?.groq?.errorCount ?? 0}</strong>
              </span>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-5">
            {Array.from(
              {
                length: Math.min(
                  poolStatus?.groq?.maxSlots ?? 30,
                  Math.max(3, (poolStatus?.groq?.configuredCount ?? 0) + 1)
                ),
              },
              (_, idx) => {
                const slotNumber = idx + 1;
                const slot = poolStatus?.groq?.slots?.[idx];
                const isActive = poolStatus?.groq?.activeSlotIndex === slotNumber;
                const statusText = !slot
                  ? 'Boş'
                  : slot.status === 'ready'
                  ? isActive
                    ? 'Aktif'
                    : 'Hazır'
                  : slot.status === 'cooldown'
                  ? `Beklemede (${slot.cooldownRemainingSec} sn)`
                  : 'Geçersiz';
                const statusColor = !slot
                  ? 'text-slate-500'
                  : slot.status === 'ready'
                  ? 'text-sky-300'
                  : slot.status === 'cooldown'
                  ? 'text-amber-400'
                  : 'text-red-400';

                return (
                  <div
                    key={slotNumber}
                    className={`rounded-lg border p-2.5 ${
                      slot
                        ? isActive
                          ? 'border-sky-500/50 bg-[#131A26]'
                          : 'border-slate-800 bg-[#131A26]/70'
                        : 'border-slate-800/40 bg-[#0B0F17]/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-slate-200">
                        Groq #{slotNumber}
                      </span>
                      <span className={`font-mono tabular-nums text-[10px] font-medium ${statusColor}`}>
                        {statusText}
                      </span>
                    </div>
                    <div className="mt-1 truncate font-mono text-[10px] text-slate-400">
                      {slot ? slot.label : `GROQ_API_KEY_${slotNumber}`}
                    </div>
                    <div className="mt-1.5 flex items-center justify-between font-mono tabular-nums text-[10px] text-slate-500">
                      <span>İstek: {slot?.totalRequests ?? 0}</span>
                      <span>Başarılı: {slot?.successCount ?? 0}</span>
                      <span>Hata: {slot?.errorCount ?? 0}</span>
                    </div>
                  </div>
                );
              }
            )}
          </div>
        </div>

        <p className="mt-4 text-xs leading-relaxed text-slate-400">
          Güvenlik gereği API anahtarları tarayıcı arayüzüne girilmez; yalnızca sunucu ortam değişkenlerinden okunur. Proje kökündeki{' '}
          <span className="font-mono text-slate-200">.env</span> dosyasına (veya bulutta{' '}
          <strong className="text-slate-200">Settings &gt; Secrets</strong> paneline){' '}
          <span className="font-mono text-slate-200">GEMINI_API_KEY_1..30</span> (veya{' '}
          <span className="font-mono text-slate-200">GEMINI_API_KEYS</span>) ve{' '}
          <span className="font-mono text-slate-200">GROQ_API_KEY_1..30</span> (veya virgülle ayrılmış{' '}
          <span className="font-mono text-slate-200">GROQ_API_KEYS</span>) tanımlayabilirsiniz. Kota (429) dolduğunda sunucu otomatik sıradaki hazır anahtara geçer.
        </p>
      </section>
      )}

      {/* Direct Server-Side Metaren Mtr697 WebSocket Engine (Browserless) */}
      {botOnly && (
      <section className="rounded-xl border border-amber-500/30 bg-[#131A26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            {metarenStatus?.connected ? (
              <Wifi className="h-5 w-5 text-emerald-400" />
            ) : (
              <WifiOff className="h-5 w-5 text-amber-400" />
            )}
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-semibold text-slate-100">
                  Sunucu Direkt WebSocket Motoru (Metaren Mtr697 · Tarayıcısız)
                </h2>
                <span
                  className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
                    metarenStatus?.state === 'connected'
                      ? 'bg-emerald-500/15 text-emerald-300'
                      : metarenStatus?.state === 'reconnecting' ||
                        metarenStatus?.state === 'connecting' ||
                        metarenStatus?.state === 'authenticating'
                      ? 'bg-amber-500/15 text-amber-300'
                      : metarenStatus?.state === 'error'
                      ? 'bg-red-500/15 text-red-300'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {metarenStatus?.state === 'connected'
                    ? 'Bağlı ✓'
                    : metarenStatus?.state === 'authenticating'
                    ? 'Doğrulanıyor...'
                    : metarenStatus?.state === 'connecting'
                    ? 'Bağlanıyor...'
                    : metarenStatus?.state === 'reconnecting'
                    ? `Yeniden Bağlanıyor (#${metarenStatus.reconnectAttempts})`
                    : metarenStatus?.state === 'error'
                    ? 'Hata'
                    : 'Hazır (Bağlı Değil)'}
                </span>
              </div>
              <p className="mt-0.5 text-xs text-slate-400">
                Bilgisayarınızda veya telefonunuzda tarayıcı sekmesi / Tampermonkey açmadan, sunucudan doğrudan Okey odasına bağlanır ve 7/24 kesintisiz dinler.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowJsonImport((v) => !v)}
              className="rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-500/50 cursor-pointer whitespace-nowrap"
            >
              {showJsonImport ? 'JSON Kutusunu Gizle' : 'JSON İçe Aktar'}
            </button>
            <button
              type="button"
              onClick={async () => {
                try {
                  const res = await apiFetch('/api/metaren/export?includeHash=1');
                  if (!res.ok) {
                    setMtrNotice({ ok: false, text: 'JSON yedeği alınamadı.' });
                    return;
                  }
                  const data = await res.json();
                  const blob = new Blob([JSON.stringify(data, null, 2)], {
                    type: 'application/json',
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = 'metaren-siteler.json';
                  document.body.appendChild(a);
                  a.click();
                  a.remove();
                  URL.revokeObjectURL(url);
                  setMtrNotice({
                    ok: true,
                    text: 'Metaren WebSocket site ayarları JSON dosyası olarak indirildi.',
                  });
                } catch {
                  setMtrNotice({ ok: false, text: 'JSON dışa aktarma hatası.' });
                }
              }}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-amber-500/50 cursor-pointer whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" />
              JSON Yedek İndir
            </button>
            {onRefreshMetarenStatus && (
              <button
                type="button"
                onClick={() => void onRefreshMetarenStatus()}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-600 cursor-pointer whitespace-nowrap"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Yenile
              </button>
            )}
          </div>
        </div>

        {/* Multi-Site Slots Manager */}
        <div className="mt-4 rounded-lg border border-slate-800 bg-[#0B0F17] p-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-200 mr-1">
                Çoklu Site Slotları ({metarenMultiSite?.sites?.length || 1}):
              </span>
              {(metarenMultiSite?.sites || [
                {
                  siteId: metarenStatus?.siteId || 'site-1',
                  label: metarenStatus?.siteLabel || 'Ana Site',
                  syncOutbound: metarenStatus?.syncOutbound !== false,
                  state: metarenStatus?.state || 'disconnected',
                  connected: Boolean(metarenStatus?.connected),
                  wssUrl: mtrWssUrl,
                  botNick: mtrBotNick,
                  hasUserHash: Boolean(metarenStatus?.hasUserHash),
                  onlineTotal: metarenStatus?.onlineCounts?.total || 0,
                  pingMs: metarenStatus?.pingMs ?? null,
                  lastError: metarenStatus?.lastError ?? null,
                },
              ]).map((site) => {
                const isActive =
                  site.siteId === (metarenMultiSite?.activeSiteId || metarenStatus?.siteId || 'site-1');
                return (
                  <button
                    key={site.siteId}
                    type="button"
                    onClick={() => void onSelectMetarenSite?.(site.siteId)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isActive
                        ? 'border-amber-500/70 bg-amber-500/15 text-amber-200'
                        : 'border-slate-800 bg-[#131A26] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span
                      className={`h-2 w-2 rounded-full ${
                        site.connected
                          ? 'bg-emerald-400'
                          : site.state === 'connecting' || site.state === 'authenticating' || site.state === 'reconnecting'
                          ? 'bg-amber-400'
                          : 'bg-slate-600'
                      }`}
                    />
                    <span>{site.label}</span>
                    {site.botNick && (
                      <span className="font-mono text-[10px] text-slate-400">({site.botNick})</span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {onAddMetarenSite && (
                <button
                  type="button"
                  disabled={mtrBusy}
                  onClick={() => void onAddMetarenSite()}
                  className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/20 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="h-3 w-3" />
                  Yeni Site Ekle
                </button>
              )}
              {onCloneMetarenSite && (
                <button
                  type="button"
                  disabled={mtrBusy}
                  onClick={() => void onCloneMetarenSite(metarenStatus?.siteId)}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1 text-[11px] font-medium text-slate-200 hover:border-amber-500/50 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Copy className="h-3 w-3" />
                  Seçiliyi Çoğalt
                </button>
              )}
              {onRemoveMetarenSite && (metarenMultiSite?.sites?.length || 1) > 1 && metarenStatus?.siteId && (
                <button
                  type="button"
                  disabled={mtrBusy}
                  onClick={() => void onRemoveMetarenSite(metarenStatus.siteId!)}
                  className="inline-flex items-center gap-1 rounded-md border border-red-500/35 bg-red-500/10 px-2.5 py-1 text-[11px] font-medium text-red-300 hover:bg-red-500/20 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" />
                  Slotu Sil
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 border-t border-slate-800/70 pt-2">
            <label className="flex items-center gap-2 text-[11px] text-slate-400">
              <span>Site Adı:</span>
              <input
                type="text"
                value={mtrSiteLabelDraft}
                onChange={(e) => setMtrSiteLabelDraft(e.target.value)}
                onBlur={() => {
                  if (metarenStatus?.siteId && mtrSiteLabelDraft.trim()) {
                    void onUpdateMetarenSiteMeta?.(metarenStatus.siteId, {
                      label: mtrSiteLabelDraft.trim(),
                    });
                  }
                }}
                className="w-44 rounded border border-slate-800 bg-[#131A26] px-2 py-1 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>
            <label className="inline-flex items-center gap-2 rounded border border-slate-800 bg-[#131A26] px-2.5 py-1 text-[11px] text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={metarenStatus?.syncOutbound !== false}
                onChange={(e) => {
                  if (metarenStatus?.siteId) {
                    void onUpdateMetarenSiteMeta?.(metarenStatus.siteId, {
                      syncOutbound: e.target.checked,
                    });
                  }
                }}
                className="h-3.5 w-3.5 accent-emerald-500"
              />
              Yayın &amp; İstek Yanıtlarını Bu Siteye Senkronla
            </label>
          </div>
        </div>

        {showJsonImport && (
          <div className="mt-4 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-amber-300">
                OyunCast JSON veya Çoklu Site Yedeği Yapıştırın (Otomatik Diske Kaydedilir)
              </span>
              <button
                type="button"
                onClick={async () => {
                  try {
                    const parsed = JSON.parse(rawJsonImport) as {
                      botnick?: string;
                      userhash?: string;
                      url?: string;
                      finger?: string;
                      sites?: unknown[];
                    };
                    if (Array.isArray(parsed.sites)) {
                      const res = await apiFetch('/api/metaren/import', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(parsed),
                      });
                      const data = await res.json().catch(() => ({}));
                      if (!res.ok) {
                        setMtrNotice({ ok: false, text: data?.error || 'Çoklu site JSON içe aktarılamadı.' });
                        return;
                      }
                      if (data.status) onMetarenStatusChange?.(data.status as MetarenStatusSnapshot);
                      await onRefreshMetarenStatus?.();
                      setRawJsonImport('');
                      setShowJsonImport(false);
                      setMtrNotice({
                        ok: true,
                        text: 'Çoklu site JSON yedeği içe aktarıldı ve kalıcı olarak kaydedildi.',
                      });
                      return;
                    }

                    const nextUrl = parsed.url ? String(parsed.url).trim() : mtrWssUrl;
                    const nextNick = parsed.botnick ? String(parsed.botnick).trim() : mtrBotNick;
                    const nextHash = parsed.userhash ? String(parsed.userhash).trim() : mtrUserHash;
                    const nextFinger = parsed.finger ? String(parsed.finger).trim() : mtrFinger;

                    if (parsed.url) setMtrWssUrl(nextUrl);
                    if (parsed.botnick) setMtrBotNick(nextNick);
                    if (parsed.userhash) setMtrUserHash(nextHash);
                    if (parsed.finger) setMtrFinger(nextFinger);

                    setMtrAutoConnectOnBoot(true);
                    const saveRes = await apiFetch('/api/metaren/save', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        ...(metarenStatus?.siteId ? { siteId: metarenStatus.siteId } : {}),
                        label: mtrSiteLabelDraft.trim() || 'Ana Site',
                        wssUrl: nextUrl.trim(),
                        botNick: nextNick.trim(),
                        ...(nextHash.trim() ? { userHash: nextHash.trim() } : {}),
                        ...(nextFinger && nextFinger !== '0' ? { finger: nextFinger } : {}),
                        autoReconnect: true,
                        autoConnectOnBoot: true,
                      }),
                    });
                    const saveData = await saveRes.json().catch(() => ({}));
                    if (saveRes.ok && saveData.status) {
                      onMetarenStatusChange?.(saveData.status as MetarenStatusSnapshot);
                      await onRefreshMetarenStatus?.(saveData.status.siteId);
                    }
                    setRawJsonImport('');
                    setShowJsonImport(false);
                    setMtrNotice({
                      ok: true,
                      text: 'JSON ayarları alanlara aktarıldı ve sunucu JSON dosyasına kaydedildi.',
                    });
                  } catch {
                    setMtrNotice({ ok: false, text: 'Geçerli bir JSON metni yapıştırın.' });
                  }
                }}
                className="rounded-md bg-amber-500 px-3 py-1 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
              >
                Aktar ve Kaydet
              </button>
            </div>
            <textarea
              rows={3}
              value={rawJsonImport}
              onChange={(e) => setRawJsonImport(e.target.value)}
              placeholder='{"botnick": "...", "userhash": "...", "url": "wss://okeysin.mtroyun.com:19052"}'
              className="w-full rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 font-mono text-[11px] text-slate-200 placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
            />
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-12">
          <label className="md:col-span-5 space-y-1">
            <span className="block text-xs font-medium text-slate-300">
              Metaren WebSocket Adresi (wss://...)
            </span>
            <input
              type="text"
              value={mtrWssUrl}
              onChange={(e) => setMtrWssUrl(e.target.value)}
              placeholder="wss://okeysin.mtroyun.com:19052"
              className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </label>

          <label className="md:col-span-3 space-y-1">
            <span className="block text-xs font-medium text-slate-300">
              Bot Nicki (Sitedeki Kullanıcı)
            </span>
            <input
              type="text"
              value={mtrBotNick}
              onChange={(e) => setMtrBotNick(e.target.value)}
              placeholder="Örn. İmajfm veya OkeySİN"
              className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </label>

          <label className="md:col-span-4 space-y-1">
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <span>UserHash</span>
              {metarenStatus?.hasUserHash ? (
                <span className="text-[11px] font-semibold text-emerald-400">
                  (Kalıcı Kayıtlı ✓{metarenStatus.autoConnectOnBoot ? ' · Oto-Bağlan' : ''})
                </span>
              ) : (
                <span className="text-[11px] text-slate-500">(Zorunlu · Şifre Değil)</span>
              )}
            </span>
            <input
              type="password"
              value={mtrUserHash}
              onChange={(e) => setMtrUserHash(e.target.value)}
              placeholder={
                metarenStatus?.hasUserHash
                  ? 'Tekrar girmenize gerek yok (kayıtlı hash aktif)'
                  : '32 haneli userhash (şifre değil)'
              }
              className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </label>
        </div>

        <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
          <strong className="text-violet-300">UserHash Nasıl Alınır?</strong> Buraya normal hesap şifrenizi yazmayın. Okeysin&apos;e bot hesabıyla girip Tampermonkey v3.4 kutusundaki{' '}
          <strong className="text-violet-300">WS Hash Al</strong> butonuna basarak 1 tıkla aldığınız JSON&apos;u yukarıdaki{' '}
          <strong className="text-slate-200">OyunCast JSON İçe Aktar</strong> alanına yapıştırın (Nick büyük/küçük harfi de birebir gelir).
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={mtrBusy}
              onClick={async () => {
                setMtrBusy(true);
                setMtrNotice(null);
                try {
                  const res = await apiFetch('/api/metaren/connect', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      ...(metarenStatus?.siteId ? { siteId: metarenStatus.siteId } : {}),
                      ...(mtrSiteLabelDraft.trim() ? { label: mtrSiteLabelDraft.trim() } : {}),
                      wssUrl: mtrWssUrl.trim(),
                      botNick: mtrBotNick.trim(),
                      ...(mtrUserHash.trim() ? { userHash: mtrUserHash.trim() } : {}),
                      ...(mtrFinger && mtrFinger !== '0' ? { finger: mtrFinger } : {}),
                      autoReconnect: mtrAutoReconnect,
                      autoConnectOnBoot: mtrAutoConnectOnBoot,
                    }),
                  });
                  const data = await res.json().catch(() => ({}));
                  if (!res.ok) {
                    setMtrNotice({ ok: false, text: data?.error || 'Bağlantı başlatılamadı.' });
                    return;
                  }
                  if (data.status) onMetarenStatusChange?.(data.status as MetarenStatusSnapshot);
                  if (mtrBotNick.trim() && !(settings.lobbyBotName || '').trim()) {
                    onUpdateSettings({ lobbyBotName: mtrBotNick.trim() });
                  }
                  setMtrNotice({
                    ok: true,
                    text: 'Bağlantı başlatıldı ve bilgiler JSON dosyasına kaydedildi — oda listesi birkaç saniye içinde aşağıda görünecek.',
                  });
                } catch {
                  setMtrNotice({ ok: false, text: 'Sunucu isteği başarısız oldu.' });
                } finally {
                  setMtrBusy(false);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <Radio className="h-3.5 w-3.5" />
              {metarenStatus?.connected ? 'Yeniden Bağlan' : 'Sunucudan Direkt Bağlan'}
            </button>

            <button
              type="button"
              disabled={mtrBusy}
              onClick={async () => {
                setMtrBusy(true);
                setMtrNotice(null);
                try {
                  const res = await apiFetch('/api/metaren/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      ...(metarenStatus?.siteId ? { siteId: metarenStatus.siteId } : {}),
                      label: mtrSiteLabelDraft.trim() || 'Ana Site',
                      wssUrl: mtrWssUrl.trim(),
                      botNick: mtrBotNick.trim(),
                      ...(mtrUserHash.trim() ? { userHash: mtrUserHash.trim() } : {}),
                      ...(mtrFinger && mtrFinger !== '0' ? { finger: mtrFinger } : {}),
                      autoReconnect: mtrAutoReconnect,
                      autoConnectOnBoot: mtrAutoConnectOnBoot,
                    }),
                  });
                  const data = await res.json().catch(() => ({}));
                  if (!res.ok) {
                    setMtrNotice({ ok: false, text: data?.error || 'Bilgiler kaydedilemedi.' });
                    return;
                  }
                  if (data.status) onMetarenStatusChange?.(data.status as MetarenStatusSnapshot);
                  await onRefreshMetarenStatus?.(data.status?.siteId);
                  setMtrNotice({
                    ok: true,
                    text: 'Site adı, WSS adresi, nick ve hash bilgileri sunucu JSON deposuna kalıcı kaydedildi.',
                  });
                } catch {
                  setMtrNotice({ ok: false, text: 'Kaydetme isteği başarısız oldu.' });
                } finally {
                  setMtrBusy(false);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/25 disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              <Save className="h-3.5 w-3.5" />
              Bilgileri Kaydet (JSON)
            </button>

            <button
              type="button"
              disabled={mtrBusy || metarenStatus?.state === 'disconnected'}
              onClick={async () => {
                setMtrBusy(true);
                setMtrNotice(null);
                try {
                  const res = await apiFetch('/api/metaren/disconnect', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(
                      metarenStatus?.siteId ? { siteId: metarenStatus.siteId } : {}
                    ),
                  });
                  const data = await res.json().catch(() => ({}));
                  if (data.status) onMetarenStatusChange?.(data.status as MetarenStatusSnapshot);
                  setMtrNotice({ ok: true, text: 'Metaren WebSocket bağlantısı durduruldu.' });
                } finally {
                  setMtrBusy(false);
                }
              }}
              className="rounded-lg border border-red-500/40 bg-red-500/10 px-3.5 py-2 text-xs font-medium text-red-300 hover:bg-red-500/20 disabled:opacity-40 cursor-pointer whitespace-nowrap"
            >
              Bağlantıyı Kes
            </button>

            <label className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={mtrAutoReconnect}
                onChange={(e) => setMtrAutoReconnect(e.target.checked)}
                className="h-3.5 w-3.5 accent-emerald-500"
              />
              Kopmada Oto-Yenile
            </label>

            <label className="inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={mtrAutoConnectOnBoot}
                onChange={(e) => setMtrAutoConnectOnBoot(e.target.checked)}
                className="h-3.5 w-3.5 accent-amber-500"
              />
              Açılışta Oto-Bağlan
            </label>
          </div>

          <p className="text-[11px] text-amber-300/90">
            Not: Aynı nick o anda başka bir tarayıcı/bot tarafından kullanılıyorsa tek oturum kuralı nedeniyle biri düşebilir; test için ayrı nick veya aktif botu durdurup deneyin.
          </p>
        </div>

        {(mtrNotice || metarenStatus?.lastError) && (
          <div
            className={`mt-3 rounded-lg border px-3 py-2 text-xs ${
              mtrNotice && mtrNotice.ok && !metarenStatus?.lastError
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-red-500/40 bg-red-500/10 text-red-200'
            }`}
          >
            {metarenStatus?.lastError || mtrNotice?.text}
          </div>
        )}

        {/* Kale Komuta Merkezi (Modül Anahtarları, Masalar, Özel Mesaj, Yetkili Kalesi) */}
        {metarenStatus && (
          <div className="mt-4">
            <MetarenCommandCenter
              siteId={metarenStatus.siteId}
              status={metarenStatus}
              selectedNick={mtrTargetNick}
              onSelectNick={(nick) => {
                setMtrTargetNick(nick);
                if (nick) setMtrSendTo(nick);
              }}
              onStatusChange={onMetarenStatusChange}
              onNotice={setMtrNotice}
              wordGameEnabled={settings.wordGameEnabled !== false}
              stationName={settings.radyoAdi}
              onToggleWordGameEnabled={(next) => onUpdateSettings({ wordGameEnabled: next })}
              onQuickEntertainment={onQuickEntertainment}
            />
          </div>
        )}

        {/* Live Telemetry & Rank Breakdown */}
        {metarenStatus && (metarenStatus.connected || metarenStatus.events.length > 0) && (
          <div className="mt-4 space-y-4 border-t border-slate-800/80 pt-4">
            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2.5">
                <div className="text-[10px] text-slate-400">Ping (OTOPING)</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-emerald-400 tabular-nums">
                  {metarenStatus.pingMs != null ? `${metarenStatus.pingMs} ms` : '—'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2.5">
                <div className="text-[10px] text-slate-400">Oda Çevrimiçi</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-slate-100 tabular-nums">
                  {metarenStatus.onlineCounts.total} kişi
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2.5">
                <div className="text-[10px] text-slate-400">Yetkili / Gold</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-amber-300 tabular-nums">
                  {metarenStatus.onlineCounts.admins} / {metarenStatus.onlineCounts.premiums}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2.5">
                <div className="text-[10px] text-slate-400">Üye / Misafir</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-sky-300 tabular-nums">
                  {metarenStatus.onlineCounts.members} / {metarenStatus.onlineCounts.guests}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2.5">
                <div className="text-[10px] text-slate-400">Bot Yetki / DJ</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-slate-200 tabular-nums">
                  Svy {metarenStatus.adminLevel} · {metarenStatus.isDj ? 'DJ ✓' : 'Normal'}
                </div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2.5">
                <div className="text-[10px] text-slate-400">Paket Trafiği</div>
                <div className="mt-0.5 font-mono text-sm font-bold text-slate-200 tabular-nums">
                  {metarenStatus.receivedCount}↓ / {metarenStatus.sentCount}↑
                </div>
              </div>
            </div>

            {metarenStatus.roomTopic && (
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-300">
                <strong className="text-amber-300">Oda Konusu:</strong> {metarenStatus.roomTopic}
                {metarenStatus.radioUrl ? (
                  <span className="ml-3 font-mono text-[11px] text-slate-400">
                    · Akış: {metarenStatus.radioUrl}
                  </span>
                ) : null}
              </div>
            )}

            {/* Rank-Based Welcome & Score Controls (OyunCast style) */}
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold text-slate-200">
                    Rütbe Bazlı Giriş Karşılama &amp; Oyun Puanı (ALINANPUANLAR)
                  </span>
                  <p className="text-[11px] text-slate-400">
                    Odaya giren kullanıcıların rütbesini (Admin, Gold, Üye, Misafir) anında tanır.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ['enabled', 'Giriş Karşılama'],
                      ['adminEnabled', 'Admin'],
                      ['premEnabled', 'Gold'],
                      ['memberEnabled', 'Üye'],
                      ['guestEnabled', 'Misafir'],
                      ['announceScores', 'Oyun Skorları'],
                    ] as const
                  ).map(([field, label]) => {
                    const active = Boolean(metarenStatus.welcomeConfig[field]);
                    return (
                      <button
                        key={field}
                        type="button"
                        onClick={async () => {
                          const res = await apiFetch('/api/metaren/welcome-config', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                              ...(metarenStatus?.siteId ? { siteId: metarenStatus.siteId } : {}),
                              [field]: !active,
                            }),
                          });
                          const data = await res.json().catch(() => ({}));
                          if (data.status) onMetarenStatusChange?.(data.status as MetarenStatusSnapshot);
                        }}
                        className={`rounded-md border px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                          active
                            ? 'border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
                            : 'border-slate-800 bg-[#131A26] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {label}: {active ? 'Açık' : 'Kapalı'}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={mtrWelcomeDraft}
                  onChange={(e) => setMtrWelcomeDraft(e.target.value)}
                  placeholder="Hoş geldin @{kullanici}! {radyo} yayınına keyifli oyunlar dileriz."
                  className="flex-1 min-w-[220px] rounded-lg border border-slate-800 bg-[#131A26] px-3 py-1.5 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={async () => {
                    const res = await apiFetch('/api/metaren/welcome-config', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({
                        ...(metarenStatus?.siteId ? { siteId: metarenStatus.siteId } : {}),
                        template: mtrWelcomeDraft,
                      }),
                    });
                    const data = await res.json().catch(() => ({}));
                    if (data.status) {
                      onMetarenStatusChange?.(data.status as MetarenStatusSnapshot);
                      setMtrNotice({ ok: true, text: 'Rütbeli karşılama şablonu güncellendi.' });
                    }
                  }}
                  className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20 cursor-pointer whitespace-nowrap"
                >
                  Şablonu Kaydet
                </button>
              </div>
            </div>

            {/* Direct Mtr697 Test Sender */}
            {metarenStatus.connected && (
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5 space-y-2">
                <span className="block text-xs font-semibold text-slate-200">
                  Doğrudan Mtr697 Mesaj Gönder (Test &amp; Yönetim)
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={mtrSendTarget}
                    onChange={(e) =>
                      setMtrSendTarget(e.target.value as 'lobby' | 'private' | 'table' | 'global')
                    }
                    className="rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-2 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                  >
                    <option value="lobby">Lobiye Yaz (LMESAJ)</option>
                    <option value="private">Özel Mesaj (OMESAJ)</option>
                    <option value="table">Masaya Yaz (MMESAJ)</option>
                    <option value="global">Genel Duyuru (GENELMESAJ)</option>
                  </select>
                  {mtrSendTarget === 'private' && (
                    <input
                      type="text"
                      value={mtrSendTo}
                      onChange={(e) => setMtrSendTo(e.target.value)}
                      placeholder="Hedef Nick"
                      className="w-36 rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    />
                  )}
                  {mtrSendTarget === 'table' && (
                    <input
                      type="text"
                      value={mtrSendTableNo}
                      onChange={(e) => setMtrSendTableNo(e.target.value)}
                      placeholder="Masa No"
                      className="w-24 rounded-lg border border-slate-800 bg-[#131A26] px-2.5 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                    />
                  )}
                  <input
                    type="text"
                    value={mtrSendMsg}
                    onChange={(e) => setMtrSendMsg(e.target.value)}
                    placeholder="Örn. Selamlar, İmaj FM test yayını aktif!"
                    className="flex-1 min-w-[200px] rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={mtrSending || !mtrSendMsg.trim()}
                    onClick={async () => {
                      setMtrSending(true);
                      try {
                        const res = await apiFetch('/api/metaren/send', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            ...(metarenStatus?.siteId ? { siteId: metarenStatus.siteId } : {}),
                            target: mtrSendTarget,
                            to: mtrSendTo.trim(),
                            tableNo: mtrSendTableNo.trim(),
                            message: mtrSendMsg.trim(),
                          }),
                        });
                        const data = await res.json().catch(() => ({}));
                        if (!res.ok) {
                          setMtrNotice({ ok: false, text: data?.error || 'Mesaj gönderilemedi.' });
                          return;
                        }
                        if (data.status) onMetarenStatusChange?.(data.status as MetarenStatusSnapshot);
                        setMtrSendMsg('');
                      } finally {
                        setMtrSending(false);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer whitespace-nowrap"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {mtrSending ? 'Gönderiliyor...' : 'Gönder'}
                  </button>
                </div>
              </div>
            )}

            {/* Events & Online Users */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-200">
                  <span>Canlı Soket Olayları (Son 15)</span>
                  <span className="font-mono text-[10px] text-slate-500">Mtr697</span>
                </div>
                <div className="max-h-48 space-y-1 overflow-y-auto font-mono text-[11px]">
                  {metarenStatus.events.slice(0, 15).map((ev) => (
                    <div key={ev.id} className="leading-relaxed text-slate-300">
                      <span className="text-slate-500">[{ev.time}]</span>{' '}
                      <span
                        className={
                          ev.kind === 'error'
                            ? 'text-red-400'
                            : ev.kind === 'lobby_out'
                            ? 'text-emerald-400'
                            : ev.kind === 'lobby_in'
                            ? 'text-sky-300'
                            : ev.kind === 'score'
                            ? 'text-amber-300'
                            : 'text-slate-400'
                        }
                      >
                        {ev.user ? `<${ev.user}> ` : ''}
                        {ev.text}
                      </span>
                    </div>
                  ))}
                  {metarenStatus.events.length === 0 && (
                    <div className="text-slate-500">Henüz olay kaydedilmedi.</div>
                  )}
                </div>
              </div>

              <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-3">
                <div className="mb-2 flex items-center justify-between text-xs font-semibold text-slate-200">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-amber-400" />
                    Odadaki Çevrimiçi Kullanıcılar ({metarenStatus.onlineCounts.total})
                  </span>
                </div>
                <div className="flex max-h-48 flex-wrap gap-1.5 overflow-y-auto">
                  {metarenStatus.onlineUsers.slice(0, 60).map((u) => (
                    <button
                      key={u.nick}
                      type="button"
                      onClick={() => {
                        setMtrTargetNick(u.nick);
                        setMtrSendTo(u.nick);
                        setMtrNotice({
                          ok: true,
                          text: `${u.nick} hedef kullanıcı olarak seçildi (Özel Mesaj ve Yetkili Kalesi için hazır).`,
                        });
                      }}
                      title="Özel mesaj veya yetkili işlemi için hedef seç"
                      className={`rounded border px-2 py-0.5 text-[11px] font-medium cursor-pointer transition-colors ${
                        mtrTargetNick === u.nick
                          ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                          : u.rank === 'admin'
                          ? 'border-red-500/40 bg-red-500/10 text-red-300 hover:border-red-400'
                          : u.rank === 'prem'
                          ? 'border-amber-500/40 bg-amber-500/10 text-amber-300 hover:border-amber-400'
                          : u.rank === 'guest'
                          ? 'border-slate-800 bg-slate-900 text-slate-500 hover:text-slate-300'
                          : 'border-slate-700 bg-slate-900/80 text-slate-200 hover:border-slate-500'
                      }`}
                    >
                      {u.nick}
                      {u.masa && u.masa !== '0' ? ` · M${u.masa}` : ''}
                    </button>
                  ))}
                  {metarenStatus.onlineUsers.length === 0 && (
                    <span className="text-xs text-slate-500">Bağlanınca oda listesi burada görünür.</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </section>
      )}

      {/* Live Okey Lobby Bridge Control & Lobi Ayarları */}
      {botOnly && (
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-2.5">
            <Link2 className="h-5 w-5 text-amber-400" />
            <div>
              <h2 className="font-display text-base font-semibold text-slate-100">
                Lobi Ayarları &amp; Otomatik Yeniden Bağlanan Köprü (Webhook &amp; Tampermonkey v3.4 Yedeği)
              </h2>
              <p className="text-xs text-slate-400">
                Stüdyo Yayını:{' '}
                <strong className={lobbyConnected ? 'text-emerald-400' : 'text-amber-300'}>
                  {lobbyConnected ? 'Aktif (Oto-Yeniden Bağlantı Açık)' : 'Yeniden Bağlanıyor...'}
                </strong>{' '}
                · Okeysin Köprüsü:{' '}
                <strong
                  className={
                    bridgeHeartbeat?.connected
                      ? bridgeHeartbeat.hasInput
                        ? 'text-emerald-400'
                        : 'text-amber-400'
                      : 'text-red-400'
                  }
                >
                  {bridgeHeartbeat?.connected
                    ? bridgeHeartbeat.mode === 'metaren_ws'
                      ? `Sunucu WS (Mtr697) Bağlı${
                          bridgeHeartbeat.activeNick ? ` (@${bridgeHeartbeat.activeNick})` : ''
                        } · Tarayıcısız Direkt Köprü Aktif ✓`
                      : `v${bridgeHeartbeat.version || '3.4'} Bağlı${
                          bridgeHeartbeat.activeNick ? ` (@${bridgeHeartbeat.activeNick})` : ''
                        } · ${
                          bridgeHeartbeat.hasInput
                            ? bridgeHeartbeat.lastDeliveryOk === false && bridgeHeartbeat.lastDeliveryError
                              ? `Teslimat Uyarısı: ${bridgeHeartbeat.lastDeliveryError}`
                              : 'Sohbet Kutusu Hazır ✓'
                            : 'Sohbet Kutusu Bulunamadı — "Kutu Seç"e basın'
                        }`
                    : 'Henüz Bağlanmadı (Yukarıdan Sunucu Direkt WS ile bağlanın veya Tampermonkey v3.4 kullanın)'}
                </strong>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ lobbyBridgeEnabled: !settings.lobbyBridgeEnabled })
              }
              className={`rounded-lg border px-3 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
                settings.lobbyBridgeEnabled
                  ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                  : 'border-slate-700 bg-slate-900/60 text-slate-400'
              }`}
            >
              Köprü: {settings.lobbyBridgeEnabled ? 'Açık' : 'Kapalı'}
            </button>
            {onReconnectBridge && (
              <button
                type="button"
                disabled={reconnectingBridge || !settings.lobbyBridgeEnabled}
                onClick={async () => {
                  setReconnectingBridge(true);
                  try {
                    await onReconnectBridge();
                  } finally {
                    setReconnectingBridge(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-sky-500/40 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/20 disabled:opacity-40 whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${reconnectingBridge ? 'animate-spin' : ''}`} />
                {reconnectingBridge ? 'Yenileniyor...' : 'Köprüyü Yenile'}
              </button>
            )}
            <button
              type="button"
              disabled={testingBridge || !settings.lobbyBridgeEnabled}
              onClick={handleTestBridge}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 whitespace-nowrap cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              {testingBridge ? 'Gönderiliyor...' : 'Lobi Test Komutu Gönder'}
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-400">
              Lobi Webhook Adresi (POST)
            </span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={webhookUrl}
                className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-slate-200 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleCopyWebhook}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs text-slate-200 hover:border-slate-600 whitespace-nowrap cursor-pointer"
              >
                {copiedUrl ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedUrl ? 'Kopyalandı' : 'Kopyala'}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-400">
              Güvenlik Tokenı (x-lobby-token)
            </span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={settings.lobbyToken}
                onChange={(e) => onUpdateSettings({ lobbyToken: e.target.value })}
                className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleSaveToken}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-medium text-amber-400 hover:border-amber-500/60 whitespace-nowrap cursor-pointer"
              >
                {tokenSaved ? 'Kaydedildi' : 'Sunucuya Kaydet'}
              </button>
            </div>
          </div>
        </div>

        {/* Lobi Ayarları: Çalışma Modu + Bot Nick / Identity + AI Behavior */}
        <div className="mt-5 space-y-5 border-t border-slate-800/80 pt-5">
          <div>
            <span className="block text-xs font-semibold text-slate-200 mb-2">
              Uygulama Çalışma Modu (3 Ayrı Modül)
            </span>
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              {APP_OPERATION_MODES.map((m) => {
                const active = (settings.operationMode || 'yayin_sohbet') === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() =>
                      onChangeOperationMode
                        ? onChangeOperationMode(m.id)
                        : onUpdateSettings({ operationMode: m.id })
                    }
                    className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                      active
                        ? m.id === 'sohbet'
                          ? 'border-sky-400 bg-sky-500/15 text-sky-100'
                          : m.id === 'yayin'
                          ? 'border-emerald-400 bg-emerald-500/15 text-emerald-100'
                          : 'border-amber-400 bg-amber-500/15 text-amber-100'
                        : 'border-slate-800 bg-[#0B0F17] text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold">{m.label}</span>
                      {active && (
                        <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold">
                          Aktif
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
                      {m.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <label className="block space-y-1.5">
              <span className="flex items-center justify-between text-xs font-medium text-slate-300">
                <span>Bot Kimliği / Görünen Adı</span>
                {!(settings.lobbyBotName || '').trim() && bridgeHeartbeat?.activeNick && (
                  <span className="text-[11px] font-semibold text-emerald-400">
                    Aktif Site Nicki: @{bridgeHeartbeat.activeNick}
                  </span>
                )}
              </span>
              <input
                type="text"
                value={settings.lobbyBotName ?? ''}
                onChange={(e) => onUpdateSettings({ lobbyBotName: e.target.value })}
                placeholder="Boş = Sitedeki aktif kullanıcı nicki"
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-slate-300">
                Patron / Yetkili Rumuz (@K3N4N)
              </span>
              <input
                type="text"
                value={settings.patronUsername ?? 'K3N4N'}
                onChange={(e) => onUpdateSettings({ patronUsername: e.target.value })}
                placeholder="Örn. K3N4N"
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-300">
                  Lobi Cevap Bekleme Süresi
                </span>
                <span className="font-mono text-xs font-semibold text-amber-300">
                  {settings.lobbyReplyDelaySec ?? 3} sn
                </span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={1}
                  max={20}
                  step={1}
                  value={Math.min(20, settings.lobbyReplyDelaySec ?? 3)}
                  onChange={(e) => {
                    const sec = Math.max(1, Math.min(30, Number(e.target.value) || 3));
                    const derived: 'hizli' | 'normal' | 'yavas' =
                      sec <= 1 ? 'hizli' : sec >= 4 ? 'yavas' : 'normal';
                    onUpdateSettings({ lobbyReplyDelaySec: sec, lobbyReplySpeed: derived });
                  }}
                  className="h-1.5 flex-1 accent-amber-400 cursor-pointer"
                />
                <div className="flex gap-1">
                  {[1, 3, 5, 10].map((sec) => {
                    const active = (settings.lobbyReplyDelaySec ?? 3) === sec;
                    const derived: 'hizli' | 'normal' | 'yavas' =
                      sec <= 1 ? 'hizli' : sec >= 4 ? 'yavas' : 'normal';
                    return (
                      <button
                        key={sec}
                        type="button"
                        onClick={() =>
                          onUpdateSettings({ lobbyReplyDelaySec: sec, lobbyReplySpeed: derived })
                        }
                        className={`rounded border px-1.5 py-1 text-[10px] font-semibold cursor-pointer ${
                          active
                            ? 'border-amber-500 bg-amber-500/15 text-amber-300'
                            : 'border-slate-800 bg-[#0B0F17] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {sec}sn
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-300">
                AI Sohbet &amp; Oto-Yazma
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({ autoLobbyAiEnabled: !settings.autoLobbyAiEnabled })
                  }
                  className={`rounded-lg border px-2.5 py-2 text-xs font-medium cursor-pointer ${
                    settings.autoLobbyAiEnabled
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-slate-700 bg-[#0B0F17] text-slate-400'
                  }`}
                >
                  AI Sohbet: {settings.autoLobbyAiEnabled ? 'Açık' : 'Kapalı'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      lobbyAiHumorEnabled: settings.lobbyAiHumorEnabled === false,
                    })
                  }
                  className={`rounded-lg border px-2.5 py-2 text-xs font-medium cursor-pointer ${
                    settings.lobbyAiHumorEnabled !== false
                      ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                      : 'border-slate-700 bg-[#0B0F17] text-slate-400'
                  }`}
                >
                  Esprili Mod: {settings.lobbyAiHumorEnabled !== false ? 'Açık' : 'Kapalı'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      autoPostLobbyReplies: settings.autoPostLobbyReplies === false,
                    })
                  }
                  className={`rounded-lg border px-2.5 py-2 text-xs font-medium cursor-pointer ${
                    settings.autoPostLobbyReplies !== false
                      ? 'border-sky-500/40 bg-sky-500/10 text-sky-300'
                      : 'border-slate-700 bg-[#0B0F17] text-slate-400'
                  }`}
                >
                  Oto-Yaz: {settings.autoPostLobbyReplies !== false ? 'Açık' : 'Kapalı'}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      liveDjMode: !settings.liveDjMode,
                    })
                  }
                  className={`rounded-lg border px-2.5 py-2 text-xs font-medium cursor-pointer ${
                    settings.liveDjMode
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                      : 'border-slate-700 bg-[#0B0F17] text-slate-400'
                  }`}
                >
                  Yayıncı Yayında: {settings.liveDjMode ? 'Açık' : 'Kapalı'}
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-slate-300">
                Sohbet Botu Kişilik Modu ({LOBBY_PERSONALITY_MODES.length} Karakter)
              </span>
              <select
                value={settings.lobbyPersonalityMode || 'otomatik'}
                onChange={(e) =>
                  onUpdateSettings({
                    lobbyPersonalityMode: e.target.value as LobbyPersonalityMode,
                  })
                }
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-amber-200 focus:border-amber-500 focus:outline-none cursor-pointer"
              >
                {LOBBY_PERSONALITY_MODES.map((mode) => (
                  <option key={mode.id} value={mode.id}>
                    {mode.label} — {mode.shortDesc}
                  </option>
                ))}
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-slate-300">
                Lobi AI Motoru Seçimi
              </span>
              <select
                value={settings.lobbyAiProvider || 'auto'}
                onChange={(e) =>
                  onUpdateSettings({
                    lobbyAiProvider: e.target.value as LobbyAiProvider,
                  })
                }
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none cursor-pointer"
              >
                <option value="auto">Oto (Önce Gemini, kota/hız gereği Groq &amp; Akıllı Motor)</option>
                <option value="gemini">Yalnızca Gemini Ücretsiz + Yerel Akıllı Motor</option>
                <option value="groq">Öncelik Groq Ücretsiz Hızlı API (Yedek Gemini)</option>
              </select>
            </label>
          </div>

          <p className="rounded-lg border border-slate-800/80 bg-[#0B0F17] px-3.5 py-2.5 text-xs leading-relaxed text-slate-400">
            <strong className="text-amber-300">Bot Nicki &amp; Kesintisiz Köprü v3.4:</strong> Bot Kimliği alanı boş bırakıldığında Tampermonkey v3.4 köprüsü Okeysin&apos;deki aktif site kullanıcı nickinizi otomatik algılar. Sağ alttaki kutudaki <strong className="text-violet-300">WS Hash Al</strong> butonu ile doğrudan sunucu WebSocket girişi için Nick + UserHash JSON&apos;unu tek tıkla kopyalayabilirsiniz. Anlık mod komutları: <span className="font-mono text-amber-200">!mod aşık</span>, <span className="font-mono text-amber-200">!mod aşk acısı</span>, <span className="font-mono text-amber-200">!mod efkarlı</span>, <span className="font-mono text-amber-200">!mod arabesk</span>, <span className="font-mono text-amber-200">!mod muzip</span>.
          </p>

          {/* Otomatik Karşılama Box */}
          <div className="rounded-xl border border-amber-500/30 bg-[#0B0F17] p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">
                  Karşılama Şablonu (Giriş / İlk Yazıda Kapalı — Yalnızca Manuel Test)
                </h3>
                <p className="text-xs text-slate-400">
                  Operatör kuralı gereği lobiye yeni giren veya ilk kez yazan kişilere otomatik &quot;Hoş geldin&quot; mesajı atılmaz; bot yalnızca insan sohbetine katılır. Buradaki şablon yalnızca aşağıdaki test butonu içindir.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <select
                  aria-label="Tekrar Dönüş Süre Eşiği"
                  value={settings.autoWelcomeReturnMinutes ?? 60}
                  onChange={(e) =>
                    onUpdateSettings({ autoWelcomeReturnMinutes: Number(e.target.value) })
                  }
                  className="rounded-lg border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                >
                  <option value={15}>15 dakika sonra dönünce</option>
                  <option value={30}>30 dakika sonra dönünce</option>
                  <option value={60}>1 saat sonra dönünce</option>
                  <option value={180}>3 saat sonra dönünce</option>
                  <option value={720}>12 saat sonra dönünce</option>
                </select>

                <button
                  type="button"
                  onClick={() =>
                    onUpdateSettings({
                      autoWelcomeEnabled: settings.autoWelcomeEnabled === false,
                    })
                  }
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    settings.autoWelcomeEnabled !== false
                      ? 'border-emerald-500/50 bg-emerald-500/10 text-emerald-300'
                      : 'border-slate-700 bg-[#131A26] text-slate-400'
                  }`}
                >
                  Oto-Karşılama: {settings.autoWelcomeEnabled !== false ? 'Açık' : 'Kapalı'}
                </button>

                {onTestAutoWelcome && (
                  <button
                    type="button"
                    disabled={testingWelcome}
                    onClick={async () => {
                      setTestingWelcome(true);
                      await onTestAutoWelcome(settings.varsayilanKullanici || 'Misafir');
                      setTestingWelcome(false);
                    }}
                    className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20 disabled:opacity-40 cursor-pointer"
                  >
                    {testingWelcome ? 'Gönderiliyor...' : 'Karşılamayı Test Et'}
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="auto-welcome-template" className="text-xs font-medium text-slate-300">
                  Otomatik Karşılama Metni
                </label>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(['{kullanici}', '{radyo}', '{sarki}'] as const).map((token) => (
                    <button
                      key={token}
                      type="button"
                      onClick={() =>
                        onUpdateSettings({
                          autoWelcomeTemplate: `${settings.autoWelcomeTemplate || ''}${
                            settings.autoWelcomeTemplate ? ' ' : ''
                          }${token}`,
                        })
                      }
                      className="rounded border border-slate-700 bg-[#131A26] px-2 py-0.5 font-mono text-[11px] text-amber-300 hover:border-amber-500/50 cursor-pointer"
                    >
                      {token}
                    </button>
                  ))}
                </div>
              </div>
              <textarea
                id="auto-welcome-template"
                rows={2}
                value={settings.autoWelcomeTemplate ?? ''}
                onChange={(e) => onUpdateSettings({ autoWelcomeTemplate: e.target.value })}
                placeholder='Hoş geldin @{kullanici}! {radyo} yayınına katıldığın için mutluyuz. Şarkı istemek için "!çal Şarkı" yazabilirsin! 🎧'
                className="w-full rounded-lg border border-slate-800 bg-[#131A26] px-3.5 py-2 text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Architecture & Audio Routing Summary */}
        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-800/80 pt-5 md:grid-cols-3">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-200">
              <Server className="h-3.5 w-3.5 text-amber-400" />
              1. Kendi Bilgisayarını Sunucu Yapma
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Node.js 20+ kurup proje klasöründe <span className="font-mono text-slate-300">npm install &amp;&amp; npm run build &amp;&amp; npm run start</span> çalıştırın. Alternatif olarak Python masaüstü botu için <span className="font-mono text-slate-300">bot.py</span> dosyasını kullanın.
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-semibold text-slate-200">
              2. Okey Lobi Sohbetini Bağlama (v3.4 Oto-Yenilemeli &amp; WS Hash Çıkarıcı)
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Aşağıdaki <span className="font-mono text-slate-300">okeysin_kopru.user.js (v3.4)</span> dosyasını Tampermonkey&apos;e yapıştırıp kaydedin. Sayfadaki köprü kutusu sürüklenebilir, Gizle/Aç, <strong className="text-slate-200">Yenile</strong> ve <strong className="text-violet-300">WS Hash Al</strong> butonludur.
            </p>
          </div>
          <div className="space-y-1">
            <div className="text-xs font-semibold text-slate-200">
              3. Sesi Okey Radyosuna (Icecast/Shoutcast) Verme
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Bilgisayara <strong>VB-Audio Virtual Cable</strong> ve <strong>BUTT</strong> kurun. Stüdyo ses çıkışını CABLE Input&apos;a, BUTT girişini CABLE Output&apos;a bağlayıp Icecast/Shoutcast sunucunuza yayınlayın.
            </p>
          </div>
        </div>
      </section>
      )}

      {/* Settings Form */}
      {!botOnly && (
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <label className="block space-y-1.5">
            <span className="block text-xs font-medium text-slate-400">Radyo İstasyon Adı</span>
            <input
              type="text"
              value={settings.radyoAdi}
              onChange={(e) => onUpdateSettings({ radyoAdi: e.target.value })}
              className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="block text-xs font-medium text-slate-400">
              Varsayılan Dinleyici Adı
            </span>
            <input
              type="text"
              value={settings.varsayilanKullanici}
              onChange={(e) => onUpdateSettings({ varsayilanKullanici: e.target.value })}
              className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
            />
          </label>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-400">Otomatik Devam (Auto-DJ)</span>
            <label className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-sm text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.otomatikDevam}
                onChange={(e) => onUpdateSettings({ otomatikDevam: e.target.checked })}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-amber-500"
              />
              Sıra boşalınca otomatik şarkı öner ve çal
            </label>
          </div>
        </div>

        <div className="mt-6 border-t border-slate-800/80 pt-5">
          <span className="block text-xs font-medium text-slate-400">
            İstek Komut Önekleri (komut_önekleri)
          </span>
          <div className="mt-2.5 flex flex-wrap items-center gap-2">
            {settings.komutOnekleri.map((prefix) => (
              <div
                key={prefix}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#0B0F17] px-2.5 py-1 font-mono text-xs text-slate-200"
              >
                <span>{prefix}</span>
                <button
                  type="button"
                  onClick={() => handleRemovePrefix(prefix)}
                  aria-label={`${prefix} önekini kaldır`}
                  className="text-slate-500 hover:text-red-400 cursor-pointer"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}

            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={newPrefix}
                onChange={(e) => setNewPrefix(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddPrefix();
                  }
                }}
                placeholder="Yeni önek (örn. !istek)"
                className="w-40 rounded-md border border-slate-800 bg-[#0B0F17] px-2.5 py-1 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddPrefix}
                className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs font-medium text-slate-200 hover:bg-slate-700 cursor-pointer"
              >
                <Plus className="h-3 w-3" />
                Ekle
              </button>
            </div>
          </div>
        </div>
      </section>
      )}

      {/* Anti-Spam Protection & Offline Fallback Pool */}
      {!botOnly && (
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="flex items-center gap-2.5 border-b border-slate-800/80 pb-4">
          <ShieldCheck className="h-5 w-5 text-amber-400" />
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Spam Koruması, Sıra Limiti ve Çevrimdışı Rotasyon Havuzu
            </h2>
            <p className="text-xs text-slate-400">
              Lobi sohbetinden art arda gelen istekleri filtreleyin ve API kotası dolduğunda çalacak yedek şarkı listesini yönetin.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-400">
              Kullanıcı İstek Bekleme Süresi (Dakika)
            </span>
            {(() => {
              const currentMinutes =
                typeof settings.requestCooldownMinutes === 'number'
                  ? settings.requestCooldownMinutes
                  : Math.round((settings.requestCooldownSeconds || 0) / 60);
              const presetValues = [0, 1, 2, 3, 5, 10, 15];
              return (
                <div className="flex items-center gap-2">
                  <select
                    value={presetValues.includes(currentMinutes) ? currentMinutes : -1}
                    onChange={(e) => {
                      const mins = Number(e.target.value);
                      if (mins >= 0) {
                        onUpdateSettings({
                          requestCooldownMinutes: mins,
                          requestCooldownSeconds: mins * 60,
                        });
                      }
                    }}
                    className="flex-1 rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  >
                    <option value={0}>Kapalı (Limit Yok)</option>
                    <option value={1}>1 Dakika</option>
                    <option value={2}>2 Dakika (Önerilen)</option>
                    <option value={3}>3 Dakika</option>
                    <option value={5}>5 Dakika</option>
                    <option value={10}>10 Dakika</option>
                    <option value={15}>15 Dakika</option>
                    {!presetValues.includes(currentMinutes) && (
                      <option value={-1}>Özel ({currentMinutes} dk)</option>
                    )}
                  </select>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={currentMinutes}
                    onChange={(e) => {
                      const mins = Math.max(0, Math.min(120, Number(e.target.value) || 0));
                      onUpdateSettings({
                        requestCooldownMinutes: mins,
                        requestCooldownSeconds: mins * 60,
                      });
                    }}
                    title="Özel bekleme süresi (dakika)"
                    className="w-20 rounded-lg border border-slate-800 bg-[#0B0F17] px-2.5 py-2 font-mono tabular-nums text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </div>
              );
            })()}
            <span className="block text-[11px] text-slate-500">
              Ard arda istek yapan dinleyiciye lobiye kalan süresi dakika cinsinden bildirilir.
            </span>
          </div>

          <label className="block space-y-1.5">
            <span className="block text-xs font-medium text-slate-400">
              Maksimum Kuyruk Kapasitesi
            </span>
            <select
              value={settings.maxQueueSize}
              onChange={(e) => onUpdateSettings({ maxQueueSize: Number(e.target.value) })}
              className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
            >
              <option value={10}>10 Parça</option>
              <option value={25}>25 Parça (Önerilen)</option>
              <option value={50}>50 Parça</option>
              <option value={100}>100 Parça</option>
            </select>
          </label>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-slate-400">Tekrar Şarkı Koruması</span>
            <label className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2 text-sm text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={settings.blockDuplicateSongs}
                onChange={(e) => onUpdateSettings({ blockDuplicateSongs: e.target.checked })}
                className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-amber-500"
              />
              İstek sırasında veya aktif istekte aynı şarkı varsa engelle (oto listedekileri engellemez)
            </label>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <label className="flex items-center gap-2.5 rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-xs text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={settings.yayinModuIstekBildirimi !== false}
              onChange={(e) => onUpdateSettings({ yayinModuIstekBildirimi: e.target.checked })}
              className="h-4 w-4 rounded border-slate-700 bg-slate-900 accent-emerald-500"
            />
            <span>
              <strong>Yayın Modunda İstek &amp; Hata Bildirimi:</strong> İstek sırası (#no), kalan bekleme süresi ve hatalı/bulunmayan istek uyarısını lobiye yaz
            </span>
          </label>

          <div className="flex items-center rounded-lg border border-amber-500/25 bg-amber-500/5 px-3.5 py-2.5 text-xs text-amber-200/90">
            <span>
              <strong>Sesli Anons İlkesi:</strong> DJ &amp; Gem sunumları yalnızca canlı yayında sesli okunur; lobi sohbetine asla anons yazısı gönderilmez.
            </span>
          </div>
        </div>

        <div className="mt-5 border-t border-slate-800/80 pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="block text-xs font-medium text-slate-300">
                Çevrimdışı Otomatik DJ Rotasyon Listesi (Her satıra 1 Sanatçı - Şarkı)
              </span>
              <span className="text-xs text-slate-500">
                Tüm Gemini API anahtarları 429 kotasına ulaştığında Otomatik DJ bu listeden YouTube araması yaparak yayını sürdürür.
              </span>
            </div>
            <button
              type="button"
              onClick={() => onUpdateSettings({ offlineAutoDjPool: DEFAULT_OFFLINE_AUTODJ_POOL })}
              className="rounded-md border border-slate-700 bg-slate-900/80 px-3 py-1 text-xs font-medium text-slate-300 hover:border-amber-500/50 hover:text-amber-300 whitespace-nowrap cursor-pointer"
            >
              Varsayılana Dön
            </button>
          </div>

          <textarea
            rows={5}
            value={settings.offlineAutoDjPool.join('\n')}
            onChange={(e) =>
              onUpdateSettings({
                offlineAutoDjPool: e.target.value
                  .split('\n')
                  .map((line) => line.trim())
                  .filter(Boolean),
              })
            }
            placeholder="Sezen Aksu - Gülümse"
            className="mt-2.5 w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 font-mono text-xs leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
          />
        </div>
      </section>
      )}

      {/* Synchronized Export Files Viewer */}
      {!botOnly && showCode && (
      <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#0B0F17] p-1">
            {(
              [
                'okeysin_kopru.user.js',
                'lobi_kopru.py',
                'anonslar.py',
                'bot.py',
                'ayarlar.json',
                'requirements.txt',
                'KURULUM_REHBERI.md',
              ] as CodeFileKey[]
            ).map((fname) => (
              <button
                key={fname}
                type="button"
                onClick={() => setSelectedFile(fname)}
                className={`rounded-md px-3 py-1.5 font-mono text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  selectedFile === fname
                    ? 'bg-slate-800 text-amber-400'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {fname}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900/80 px-3.5 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-600 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Kopyalandı' : 'Kopyala'}
            </button>
            <button
              type="button"
              onClick={() => handleDownload(selectedFile)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              {selectedFile} İndir
            </button>
          </div>
        </div>

        <pre className="mt-4 max-h-[520px] overflow-auto rounded-lg border border-slate-800/80 bg-[#0B0F17] p-4 font-mono text-xs leading-relaxed text-slate-200">
          <code>{activeContent}</code>
        </pre>
      </section>
      )}
    </div>
  );
}
