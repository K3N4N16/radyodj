import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  Clock,
  Play,
  Plus,
  Radio,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import {
  EDGE_NEURAL_VOICES,
  GEMINI_VOICES,
  GENRE_OPTIONS,
} from '../constants/defaults';
import {
  BotSettings,
  BroadcastAutoScheduleConfig,
  BroadcastHealthState,
  BroadcastScheduleSlot,
  EdgeNeuralVoiceId,
  GemPreset,
  GeminiVoiceName,
  PlaylistGenre,
  RadioPlaylist,
  ScheduledAnnouncementTemplate,
  ScheduledTemplateCategory,
} from '../types/radio';
import {
  DAY_OPTIONS,
  formatMinutesAsClock,
  formatScheduleTemplate,
  getActiveScheduleSlot,
  getNextScheduleSlot,
  isWithinDailyBroadcastWindow,
  minutesUntilTime,
  TEMPLATE_CATEGORY_META,
} from '../utils/broadcastProgram';

interface ProgramScheduleViewProps {
  settings: BotSettings;
  playlists: RadioPlaylist[];
  gems: GemPreset[];
  schedule: BroadcastAutoScheduleConfig;
  templates: ScheduledAnnouncementTemplate[];
  health: BroadcastHealthState;
  isPlaying: boolean;
  isAnnouncing: boolean;
  onUpdateSchedule: (patch: Partial<BroadcastAutoScheduleConfig>) => void;
  onSaveSlot: (slot: BroadcastScheduleSlot) => void;
  onDeleteSlot: (slotId: string) => void;
  onApplySlotNow: (slot: BroadcastScheduleSlot) => void;
  onTriggerOpeningNow: () => void;
  onTriggerClosingWarningNow: () => void;
  onTriggerClosingAndStopNow: () => void;
  onSaveTemplate: (template: ScheduledAnnouncementTemplate) => void;
  onDeleteTemplate: (id: string) => void;
  onPlayTemplateNow: (template: ScheduledAnnouncementTemplate) => void;
  onUpdateHealthSettings: (patch: Partial<BroadcastHealthState>) => void;
  onResetHealthStats: () => void;
}

type SectionKey = 'schedule' | 'templates' | 'health';

export function ProgramScheduleView({
  settings,
  playlists,
  gems,
  schedule,
  templates,
  health,
  isPlaying,
  isAnnouncing,
  onUpdateSchedule,
  onSaveSlot,
  onDeleteSlot,
  onApplySlotNow,
  onTriggerOpeningNow,
  onTriggerClosingWarningNow,
  onTriggerClosingAndStopNow,
  onSaveTemplate,
  onDeleteTemplate,
  onPlayTemplateNow,
  onUpdateHealthSettings,
  onResetHealthStats,
}: ProgramScheduleViewProps) {
  const [section, setSection] = useState<SectionKey>('schedule');
  const [now, setNow] = useState(() => new Date());

  // New / edit slot form state
  const [editingSlotId, setEditingSlotId] = useState<string | null>(null);
  const [slotLabel, setSlotLabel] = useState('');
  const [slotStart, setSlotStart] = useState('14:00');
  const [slotEnd, setSlotEnd] = useState('18:00');
  const [slotDays, setSlotDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
  const [slotGenre, setSlotGenre] = useState<PlaylistGenre>('pop');
  const [slotPlaylistId, setSlotPlaylistId] = useState(playlists[0]?.id || 'pl-pop');
  const [slotVoice, setSlotVoice] = useState<GeminiVoiceName>('Kore');
  const [slotEdgeVoice, setSlotEdgeVoice] = useState<EdgeNeuralVoiceId>('tr-TR-EmelNeural');
  const [slotGemId, setSlotGemId] = useState(gems[0]?.id || '');
  const [slotDjStyle, setSlotDjStyle] = useState(
    'Sıcak, akıcı ve enerjik bir Türkçe radyo sunucusu tonuyla oku'
  );
  const [slotOpening, setSlotOpening] = useState('');
  const [slotClosing, setSlotClosing] = useState('');
  const [slotAnnounce, setSlotAnnounce] = useState(true);

  // Template form state
  const [tplFilter, setTplFilter] = useState<'all' | ScheduledTemplateCategory>('all');
  const [editingTplId, setEditingTplId] = useState<string | null>(null);
  const [tplTitle, setTplTitle] = useState('');
  const [tplCategory, setTplCategory] = useState<ScheduledTemplateCategory>('sponsor');
  const [tplText, setTplText] = useState('');
  const [tplMinutes, setTplMinutes] = useState(0);
  const [tplEverySongs, setTplEverySongs] = useState(0);
  const [tplTriggerTime, setTplTriggerTime] = useState('');
  const [tplJingle, setTplJingle] = useState(true);
  const [tplSendLobby, setTplSendLobby] = useState(true);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(id);
  }, []);

  const activeSlot = getActiveScheduleSlot(schedule, now);
  const nextSlotInfo = getNextScheduleSlot(schedule, now);
  const inDailyWindow = isWithinDailyBroadcastWindow(schedule, now);
  const minsToStart = minutesUntilTime(schedule.startTime, now);
  const minsToEnd = minutesUntilTime(schedule.endTime, now);

  const nowClock = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

  const toggleActiveDay = (dayId: number) => {
    const has = schedule.activeDays.includes(dayId);
    const next = has
      ? schedule.activeDays.filter((d) => d !== dayId)
      : [...schedule.activeDays, dayId];
    if (next.length > 0) onUpdateSchedule({ activeDays: next });
  };

  const toggleSlotDay = (dayId: number) => {
    setSlotDays((prev) => {
      const has = prev.includes(dayId);
      const next = has ? prev.filter((d) => d !== dayId) : [...prev, dayId];
      return next.length > 0 ? next : prev;
    });
  };

  const resetSlotForm = () => {
    setEditingSlotId(null);
    setSlotLabel('');
    setSlotStart('14:00');
    setSlotEnd('18:00');
    setSlotDays([0, 1, 2, 3, 4, 5, 6]);
    setSlotGenre('pop');
    setSlotPlaylistId(playlists[0]?.id || 'pl-pop');
    setSlotVoice('Kore');
    setSlotEdgeVoice('tr-TR-EmelNeural');
    setSlotGemId(gems[0]?.id || '');
    setSlotDjStyle('Sıcak, akıcı ve enerjik bir Türkçe radyo sunucusu tonuyla oku');
    setSlotOpening('');
    setSlotClosing('');
    setSlotAnnounce(true);
  };

  const handleLoadSlotToEdit = (slot: BroadcastScheduleSlot) => {
    setEditingSlotId(slot.id);
    setSlotLabel(slot.label);
    setSlotStart(slot.startTime);
    setSlotEnd(slot.endTime);
    setSlotDays(slot.days);
    setSlotGenre(slot.genre);
    setSlotPlaylistId(slot.playlistId);
    setSlotVoice(slot.voiceName);
    setSlotEdgeVoice(slot.edgeVoice || 'tr-TR-EmelNeural');
    setSlotGemId(slot.gemId || '');
    setSlotDjStyle(slot.djStyle);
    setSlotOpening(slot.openingScript || '');
    setSlotClosing(slot.closingScript || '');
    setSlotAnnounce(slot.announceTransition);
  };

  const handleSubmitSlot = () => {
    const cleanLabel = slotLabel.trim();
    if (!cleanLabel) return;
    onSaveSlot({
      id: editingSlotId || `slot-${Date.now()}`,
      label: cleanLabel,
      startTime: slotStart || '09:00',
      endTime: slotEnd || '12:00',
      days: slotDays.length > 0 ? slotDays : [0, 1, 2, 3, 4, 5, 6],
      genre: slotGenre,
      playlistId: slotPlaylistId,
      gemId: slotGemId || undefined,
      voiceName: slotVoice,
      edgeVoice: slotEdgeVoice,
      djStyle: slotDjStyle.trim() || 'Sıcak ve akıcı Türkçe radyo sunucusu tonuyla oku',
      openingScript: slotOpening.trim() || undefined,
      closingScript: slotClosing.trim() || undefined,
      announceTransition: slotAnnounce,
      enabled: true,
    });
    resetSlotForm();
  };

  const resetTemplateForm = () => {
    setEditingTplId(null);
    setTplTitle('');
    setTplCategory('sponsor');
    setTplText('');
    setTplMinutes(0);
    setTplEverySongs(0);
    setTplTriggerTime('');
    setTplJingle(true);
    setTplSendLobby(true);
  };

  const handleEditTemplate = (tpl: ScheduledAnnouncementTemplate) => {
    setEditingTplId(tpl.id);
    setTplTitle(tpl.title);
    setTplCategory(tpl.category);
    setTplText(tpl.text);
    setTplMinutes(tpl.repeatEveryMinutes);
    setTplEverySongs(tpl.everyNSongs);
    setTplTriggerTime(tpl.triggerTime || '');
    setTplJingle(tpl.playJingle);
    setTplSendLobby(tpl.sendToLobby);
  };

  const handleSubmitTemplate = () => {
    if (!tplTitle.trim() || !tplText.trim()) return;
    const existing = editingTplId ? templates.find((t) => t.id === editingTplId) : undefined;
    onSaveTemplate({
      id: editingTplId || `tpl-${Date.now()}`,
      title: tplTitle.trim(),
      category: tplCategory,
      text: tplText.trim(),
      enabled: existing ? existing.enabled : true,
      repeatEveryMinutes: Math.max(0, Math.round(tplMinutes)),
      everyNSongs: Math.max(0, Math.round(tplEverySongs)),
      triggerTime: tplTriggerTime.trim() || undefined,
      playJingle: tplJingle,
      sendToLobby: tplSendLobby,
      playCount: existing?.playCount || 0,
      lastPlayedAt: existing?.lastPlayedAt,
      lastPlayedAtMs: existing?.lastPlayedAtMs,
    });
    resetTemplateForm();
  };

  const filteredTemplates = templates.filter(
    (t) => tplFilter === 'all' || t.category === tplFilter
  );

  const healthSeverityScore =
    health.silenceEvents * 3 + health.dropEvents * 4 + health.anonsDelayEvents;
  const healthLabel =
    healthSeverityScore === 0
      ? 'Sağlıklı'
      : healthSeverityScore <= 3
      ? 'Dikkat'
      : 'Sorun Algılandı';
  const healthColor =
    healthSeverityScore === 0
      ? 'text-emerald-400'
      : healthSeverityScore <= 3
      ? 'text-amber-400'
      : 'text-red-400';

  return (
    <div className="mx-auto max-w-[1440px] space-y-6 px-6 py-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-50">
            Otomatik Yayın Programı, Şablonlar &amp; Sağlık
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Yayın başlangıç, bitiş, kapanış veda anonsu ve saatlik kuşak akışını otomatikleştirin; hazır jingle/spot şablonlarını ve yayın sağlığını tek yerden yönetin.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-lg border border-slate-800 bg-[#131A26] px-3.5 py-2 text-xs text-slate-300">
          <Clock className="h-3.5 w-3.5 text-amber-400" />
          <span className="font-mono tabular-nums font-semibold text-slate-100">{nowClock}</span>
          <span className="text-slate-600">·</span>
          <span className={isPlaying || isAnnouncing ? 'text-emerald-400' : 'text-slate-400'}>
            {isPlaying || isAnnouncing ? 'Yayın Aktif' : 'Beklemede'}
          </span>
        </div>
      </div>

      {/* Live Summary Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#131A26] p-4">
          <div className="text-xs text-slate-400">Otomatik Program Durumu</div>
          <div className="mt-1 flex items-center justify-between">
            <span
              className={`font-display text-base font-bold ${
                schedule.enabled ? 'text-emerald-400' : 'text-slate-300'
              }`}
            >
              {schedule.enabled
                ? schedule.mode === 'daily_window'
                  ? inDailyWindow
                    ? 'Yayın Saatleri İçinde'
                    : 'Kapalı Saat (Beklemede)'
                  : '7/24 Kuşak Aktif'
                : 'Otomasyon Kapalı'}
            </span>
            <button
              type="button"
              onClick={() => onUpdateSchedule({ enabled: !schedule.enabled })}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold cursor-pointer ${
                schedule.enabled
                  ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                  : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
              }`}
            >
              {schedule.enabled ? 'Durdur' : 'Etkinleştir'}
            </button>
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#131A26] p-4">
          <div className="text-xs text-slate-400">Aktif Yayın Kuşağı</div>
          <div className="mt-1 font-display text-base font-bold text-amber-400 truncate">
            {activeSlot ? activeSlot.label : 'Tanımlı Kuşak Yok'}
          </div>
          <div className="mt-0.5 font-mono tabular-nums text-[11px] text-slate-400">
            {activeSlot
              ? `${activeSlot.startTime} – ${activeSlot.endTime} · ${activeSlot.voiceName}`
              : 'Saat aralığı ekleyin'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#131A26] p-4">
          <div className="text-xs text-slate-400">
            {schedule.mode === 'daily_window'
              ? inDailyWindow
                ? 'Kapanışa Kalan Süre'
                : 'Sonraki Açılışa Kalan'
              : 'Sıradaki Kuşak Geçişi'}
          </div>
          <div className="mt-1 font-mono tabular-nums text-base font-bold text-slate-100">
            {schedule.mode === 'daily_window'
              ? inDailyWindow
                ? `${formatMinutesAsClock(minsToEnd)} (${schedule.endTime})`
                : `${formatMinutesAsClock(minsToStart)} (${schedule.startTime})`
              : nextSlotInfo
              ? `${formatMinutesAsClock(nextSlotInfo.minutesLeft)}`
              : '—'}
          </div>
          <div className="mt-0.5 truncate text-[11px] text-slate-400">
            {schedule.mode === 'daily_window'
              ? `Uyarı: kapanıştan ${schedule.closingWarningMinutes} dk önce`
              : nextSlotInfo
              ? `${nextSlotInfo.slot.label} (${nextSlotInfo.slot.startTime})`
              : 'Tek kuşak aktif'}
          </div>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#131A26] p-4">
          <div className="text-xs text-slate-400">Yayın Sağlık Durumu</div>
          <div className={`mt-1 font-display text-base font-bold ${healthColor}`}>
            {healthLabel}
          </div>
          <div className="mt-0.5 font-mono tabular-nums text-[11px] text-slate-400">
            Sessizlik: {health.silenceEvents} · Kopma: {health.dropEvents} · Anons ort:{' '}
            {health.avgAnonsLatencyMs}ms
          </div>
        </div>
      </div>

      {/* Section Switcher */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        {(
          [
            { id: 'schedule', label: 'Başlangıç / Bitiş & Saatlik Akış', icon: CalendarClock },
            { id: 'templates', label: `Hazır Anons & Jingle (${templates.length})`, icon: Sparkles },
            { id: 'health', label: `Yayın Sağlık & Kopma (${health.incidents.length})`, icon: Activity },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSection(tab.id)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-amber-500 text-slate-950'
                  : 'border border-slate-800 bg-[#131A26] text-slate-300 hover:border-slate-700 hover:text-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* SECTION 1: Auto Broadcast Window + Hourly Slots */}
      {section === 'schedule' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-100">
                  Otomatik Yayın Başlangıç, Kapanış &amp; Veda Ayarları
                </h2>
                <p className="mt-0.5 text-xs text-slate-400">
                  Belirlenen saatte açılış anonsu yapıp yayını başlatır, kapanıştan önce uyarı verir ve bitiş saatinde veda edip yayını güvenle durdurur.
                </p>
              </div>

              <div className="flex rounded-lg border border-slate-800 bg-[#0B0F17] p-1">
                <button
                  type="button"
                  onClick={() => onUpdateSchedule({ mode: '24_7_slots' })}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    schedule.mode === '24_7_slots'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  7/24 Kuşak Geçişi
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateSchedule({ mode: 'daily_window' })}
                  className={`rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    schedule.mode === 'daily_window'
                      ? 'bg-amber-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Saatli Başlangıç–Kapanış
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-slate-400">
                  Otomatik Yayın Başlangıç Saati
                </span>
                <input
                  type="time"
                  value={schedule.startTime}
                  onChange={(e) => onUpdateSchedule({ startTime: e.target.value })}
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-slate-400">
                  Otomatik Bitiş / Kapanış Saati
                </span>
                <input
                  type="time"
                  value={schedule.endTime}
                  onChange={(e) => onUpdateSchedule({ endTime: e.target.value })}
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-slate-400">
                  Kapanış Uyarısı (Kaç dk önce?)
                </span>
                <input
                  type="number"
                  min={0}
                  max={60}
                  value={schedule.closingWarningMinutes}
                  onChange={(e) =>
                    onUpdateSchedule({
                      closingWarningMinutes: Math.max(0, Math.min(60, Number(e.target.value) || 0)),
                    })
                  }
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3 py-2 font-mono text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </label>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-slate-400">Aktif Yayın Günleri</span>
                <div className="flex flex-wrap gap-1">
                  {DAY_OPTIONS.map((d) => {
                    const active = schedule.activeDays.includes(d.id);
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => toggleActiveDay(d.id)}
                        className={`rounded-md border px-2 py-1.5 text-[11px] font-medium cursor-pointer ${
                          active
                            ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                            : 'border-slate-800 bg-[#0B0F17] text-slate-500'
                        }`}
                      >
                        {d.short}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-5 border-t border-slate-800/80 pt-4 text-xs text-slate-200">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={schedule.autoStartBroadcast}
                  onChange={(e) => onUpdateSchedule({ autoStartBroadcast: e.target.checked })}
                  className="h-4 w-4 accent-amber-500"
                />
                Başlangıç saatinde yayını ve müziği otomatik başlat
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={schedule.autoStopAtEnd}
                  onChange={(e) => onUpdateSchedule({ autoStopAtEnd: e.target.checked })}
                  className="h-4 w-4 accent-amber-500"
                />
                Kapanış saatinde veda anonsu yapıp yayını durdur
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={schedule.announceInLobby}
                  onChange={(e) => onUpdateSchedule({ announceInLobby: e.target.checked })}
                  className="h-4 w-4 accent-amber-500"
                />
                Açılış / kapanış duyurularını lobiye de yaz
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
              <div className="space-y-2 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-emerald-300">Açılış Anonsu</span>
                  <button
                    type="button"
                    onClick={onTriggerOpeningNow}
                    className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-500/10 px-2 py-0.5 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/20 cursor-pointer"
                  >
                    <Play className="h-3 w-3" />
                    Şimdi Uygula
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={schedule.openingAnnouncement}
                  onChange={(e) => onUpdateSchedule({ openingAnnouncement: e.target.value })}
                  className="w-full rounded-md border border-slate-800 bg-[#131A26] p-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
                <span className="block text-[11px] text-slate-500">Değişken: {'{radyo}'}</span>
              </div>

              <div className="space-y-2 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-amber-300">Kapanış Uyarısı</span>
                  <button
                    type="button"
                    onClick={onTriggerClosingWarningNow}
                    className="inline-flex items-center gap-1 rounded border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3" />
                    Şimdi Oku
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={schedule.closingWarningAnnouncement}
                  onChange={(e) =>
                    onUpdateSchedule({ closingWarningAnnouncement: e.target.value })
                  }
                  className="w-full rounded-md border border-slate-800 bg-[#131A26] p-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
                <span className="block text-[11px] text-slate-500">
                  Değişken: {'{radyo}'}, {'{dakika}'}
                </span>
              </div>

              <div className="space-y-2 rounded-lg border border-slate-800 bg-[#0B0F17] p-3.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-violet-300">Kapanış &amp; Veda</span>
                  <button
                    type="button"
                    onClick={onTriggerClosingAndStopNow}
                    className="inline-flex items-center gap-1 rounded border border-violet-500/40 bg-violet-500/10 px-2 py-0.5 text-[11px] font-medium text-violet-300 hover:bg-violet-500/20 cursor-pointer"
                  >
                    <Square className="h-3 w-3" />
                    Veda &amp; Kapat
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={schedule.closingAnnouncement}
                  onChange={(e) => onUpdateSchedule({ closingAnnouncement: e.target.value })}
                  className="w-full rounded-md border border-slate-800 bg-[#131A26] p-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
                <span className="block text-[11px] text-slate-500">
                  Önizleme: {formatScheduleTemplate(schedule.closingAnnouncement, { radyo: settings.radyoAdi }).slice(0, 52)}...
                </span>
              </div>
            </div>
          </section>

          {/* Hourly Program Slots */}
          <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-100">
                  Saatlik Otomatik Yayın Akışı (Kuşaklar)
                </h2>
                <p className="text-xs text-slate-400">
                  Saat geldiğinde seçili playlist, müzik tarzı, DJ sesi ve konuşma üslubu otomatik olarak devreye alınır.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {schedule.slots.map((slot) => {
                const isCurrent = activeSlot?.id === slot.id;
                const plName =
                  playlists.find((p) => p.id === slot.playlistId)?.name || slot.genre;
                return (
                  <div
                    key={slot.id}
                    className={`rounded-xl border p-4 space-y-2.5 ${
                      isCurrent
                        ? 'border-amber-500/70 bg-amber-500/5'
                        : 'border-slate-800 bg-[#0B0F17]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono tabular-nums text-xs font-semibold text-amber-400">
                            {slot.startTime}–{slot.endTime}
                          </span>
                          <span className="font-display text-sm font-bold text-slate-100">
                            {slot.label}
                          </span>
                          {isCurrent && (
                            <span className="rounded bg-amber-500/20 px-1.5 py-0.5 text-[10px] font-semibold text-amber-300">
                              Şimdi Yayında
                            </span>
                          )}
                        </div>
                        <div className="mt-1 text-xs text-slate-400">
                          {plName} · {slot.voiceName} ·{' '}
                          {slot.days.length === 7
                            ? 'Her gün'
                            : slot.days.map((d) => DAY_OPTIONS.find((x) => x.id === d)?.short).join(', ')}
                        </div>
                      </div>

                      <input
                        type="checkbox"
                        checked={slot.enabled}
                        onChange={(e) => onSaveSlot({ ...slot, enabled: e.target.checked })}
                        className="mt-1 h-4 w-4 accent-amber-500 cursor-pointer"
                        title="Kuşağı aç/kapat"
                      />
                    </div>

                    <p className="text-xs text-slate-400 line-clamp-2">{slot.djStyle}</p>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onApplySlotNow(slot)}
                        className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/10 px-2.5 py-1 text-[11px] font-medium text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                      >
                        <Radio className="h-3 w-3" />
                        Şimdi Uygula
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLoadSlotToEdit(slot)}
                        className="rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1 text-[11px] text-slate-300 hover:text-slate-100 cursor-pointer"
                      >
                        Düzenle
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteSlot(slot.id)}
                        aria-label="Kuşağı sil"
                        className="rounded-md p-1 text-slate-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add / Edit Slot Form */}
            <div className="space-y-4 rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-amber-300">
                  {editingSlotId ? 'Yayın Kuşağını Düzenle' : 'Yeni Saatlik Yayın Kuşağı Ekle'}
                </h3>
                {editingSlotId && (
                  <button
                    type="button"
                    onClick={resetSlotForm}
                    className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    Vazgeç
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <input
                  type="text"
                  value={slotLabel}
                  onChange={(e) => setSlotLabel(e.target.value)}
                  placeholder="Kuşak adı (örn. Gece Nostaljisi)"
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
                <input
                  type="time"
                  value={slotStart}
                  onChange={(e) => setSlotStart(e.target.value)}
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
                <input
                  type="time"
                  value={slotEnd}
                  onChange={(e) => setSlotEnd(e.target.value)}
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
                <select
                  value={slotPlaylistId}
                  onChange={(e) => setSlotPlaylistId(e.target.value)}
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  {playlists.map((pl) => (
                    <option key={pl.id} value={pl.id}>
                      Liste: {pl.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <select
                  value={slotGenre}
                  onChange={(e) => setSlotGenre(e.target.value as PlaylistGenre)}
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  {GENRE_OPTIONS.map((g) => (
                    <option key={g.id} value={g.id}>
                      Tarz: {g.label}
                    </option>
                  ))}
                </select>
                <select
                  value={slotVoice}
                  onChange={(e) => setSlotVoice(e.target.value as GeminiVoiceName)}
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  {GEMINI_VOICES.map((v) => (
                    <option key={v.id} value={v.id}>
                      Gemini: {v.id}
                    </option>
                  ))}
                </select>
                <select
                  value={slotEdgeVoice}
                  onChange={(e) => setSlotEdgeVoice(e.target.value as EdgeNeuralVoiceId)}
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  {EDGE_NEURAL_VOICES.map((v) => (
                    <option key={v.id} value={v.id}>
                      Yedek: {v.id === 'tr-TR-EmelNeural' ? 'Emel' : 'Ahmet'}
                    </option>
                  ))}
                </select>
                <select
                  value={slotGemId}
                  onChange={(e) => setSlotGemId(e.target.value)}
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  <option value="">Gem Karakteri: Değiştirme</option>
                  {gems.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                <input
                  type="text"
                  value={slotDjStyle}
                  onChange={(e) => setSlotDjStyle(e.target.value)}
                  placeholder="DJ konuşma tonu / üslubu..."
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={slotOpening}
                  onChange={(e) => setSlotOpening(e.target.value)}
                  placeholder="Kuşak başlangıç anons metni (isteğe bağlı)..."
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  {DAY_OPTIONS.map((d) => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => toggleSlotDay(d.id)}
                      className={`rounded border px-2 py-1 text-[11px] cursor-pointer ${
                        slotDays.includes(d.id)
                          ? 'border-amber-500/60 bg-amber-500/15 text-amber-300'
                          : 'border-slate-800 bg-[#131A26] text-slate-500'
                      }`}
                    >
                      {d.short}
                    </button>
                  ))}
                  <label className="ml-2 flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={slotAnnounce}
                      onChange={(e) => setSlotAnnounce(e.target.checked)}
                      className="h-3.5 w-3.5 accent-amber-500"
                    />
                    Geçişte anons yap
                  </label>
                </div>

                <button
                  type="button"
                  disabled={!slotLabel.trim()}
                  onClick={handleSubmitSlot}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {editingSlotId ? 'Kuşağı Güncelle' : 'Kuşağı Ekle'}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* SECTION 2: Preset Announcement Templates & Jingle Scheduler */}
      {section === 'templates' && (
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-100">
                  Hazır Anons Şablonları &amp; Jingle Planlayıcı
                </h2>
                <p className="text-xs text-slate-400">
                  Sponsor, hoş geldin, turnuva, özel gün ve kapanış anonslarını tek tıkla yayına verin veya dakika/şarkı/saat bazlı otomatik planlayın.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setTplFilter('all')}
                  className={`rounded-md px-2.5 py-1 text-xs cursor-pointer ${
                    tplFilter === 'all'
                      ? 'bg-amber-500 text-slate-950 font-semibold'
                      : 'border border-slate-800 bg-[#0B0F17] text-slate-400'
                  }`}
                >
                  Tümü
                </button>
                {(Object.keys(TEMPLATE_CATEGORY_META) as ScheduledTemplateCategory[]).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setTplFilter(cat)}
                    className={`rounded-md px-2.5 py-1 text-xs cursor-pointer ${
                      tplFilter === cat
                        ? 'bg-amber-500 text-slate-950 font-semibold'
                        : 'border border-slate-800 bg-[#0B0F17] text-slate-400'
                    }`}
                  >
                    {TEMPLATE_CATEGORY_META[cat].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {filteredTemplates.map((tpl) => {
                const meta = TEMPLATE_CATEGORY_META[tpl.category];
                return (
                  <div
                    key={tpl.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-[#0B0F17] p-4"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`rounded border px-2 py-0.5 text-[10px] font-semibold ${meta.colorClass}`}
                          >
                            {meta.label}
                          </span>
                          <span className="font-display text-sm font-bold text-slate-100">
                            {tpl.title}
                          </span>
                        </div>
                        <input
                          type="checkbox"
                          checked={tpl.enabled}
                          onChange={(e) => onSaveTemplate({ ...tpl, enabled: e.target.checked })}
                          className="h-4 w-4 accent-amber-500 cursor-pointer"
                          title="Otomatik planlamayı aç/kapat"
                        />
                      </div>

                      <p className="text-xs leading-relaxed text-slate-300">{tpl.text}</p>

                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums text-slate-500">
                        {tpl.repeatEveryMinutes > 0 && (
                          <span>Her {tpl.repeatEveryMinutes} dk</span>
                        )}
                        {tpl.everyNSongs > 0 && <span>Her {tpl.everyNSongs} şarkıda</span>}
                        {tpl.triggerTime && <span>Saat {tpl.triggerTime}</span>}
                        {tpl.playJingle && <span>· Jingle</span>}
                        {tpl.sendToLobby && <span>· Lobi</span>}
                        <span>· {tpl.playCount}x yayınlandı</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-3">
                      <button
                        type="button"
                        onClick={() => onPlayTemplateNow(tpl)}
                        className="inline-flex items-center gap-1 rounded-md bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        Şimdi Yayınla
                      </button>
                      <button
                        type="button"
                        onClick={() => handleEditTemplate(tpl)}
                        className="rounded-md border border-slate-700 bg-[#131A26] px-2.5 py-1.5 text-xs text-slate-300 hover:text-slate-100 cursor-pointer"
                      >
                        Düzenle
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTemplate(tpl.id)}
                        aria-label="Şablonu sil"
                        className="rounded-md p-1.5 text-slate-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Add / Edit Template Form */}
            <div className="space-y-3 rounded-xl border border-slate-800 bg-[#0B0F17] p-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-semibold text-amber-300">
                  {editingTplId ? 'Anons Şablonunu Düzenle' : 'Yeni Anons / Jingle Şablonu Ekle'}
                </h3>
                {editingTplId && (
                  <button
                    type="button"
                    onClick={resetTemplateForm}
                    className="text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                  >
                    Vazgeç
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <input
                  type="text"
                  value={tplTitle}
                  onChange={(e) => setTplTitle(e.target.value)}
                  placeholder="Şablon başlığı..."
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none sm:col-span-2"
                />
                <select
                  value={tplCategory}
                  onChange={(e) => setTplCategory(e.target.value as ScheduledTemplateCategory)}
                  className="rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                >
                  {(Object.keys(TEMPLATE_CATEGORY_META) as ScheduledTemplateCategory[]).map((cat) => (
                    <option key={cat} value={cat}>
                      {TEMPLATE_CATEGORY_META[cat].label}
                    </option>
                  ))}
                </select>
              </div>

              <textarea
                rows={3}
                value={tplText}
                onChange={(e) => setTplText(e.target.value)}
                placeholder="Yayında okunacak metin... ({radyo} değişkeni kullanabilirsiniz)"
                className="w-full rounded-lg border border-slate-800 bg-[#131A26] p-3 text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
              />

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <label className="block space-y-1">
                  <span className="text-[11px] text-slate-400">Dakika Aralığı (0 = kapalı)</span>
                  <input
                    type="number"
                    min={0}
                    max={240}
                    value={tplMinutes}
                    onChange={(e) => setTplMinutes(Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-800 bg-[#131A26] px-3 py-1.5 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] text-slate-400">Şarkı Aralığı (0 = kapalı)</span>
                  <input
                    type="number"
                    min={0}
                    max={50}
                    value={tplEverySongs}
                    onChange={(e) => setTplEverySongs(Number(e.target.value) || 0)}
                    className="w-full rounded-lg border border-slate-800 bg-[#131A26] px-3 py-1.5 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-[11px] text-slate-400">Belirli Saat (isteğe bağlı)</span>
                  <input
                    type="time"
                    value={tplTriggerTime}
                    onChange={(e) => setTplTriggerTime(e.target.value)}
                    className="w-full rounded-lg border border-slate-800 bg-[#131A26] px-3 py-1.5 font-mono text-xs text-slate-100 focus:border-amber-500 focus:outline-none"
                  />
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tplJingle}
                      onChange={(e) => setTplJingle(e.target.checked)}
                      className="h-3.5 w-3.5 accent-amber-500"
                    />
                    Öncesinde Jingle Çal
                  </label>
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={tplSendLobby}
                      onChange={(e) => setTplSendLobby(e.target.checked)}
                      className="h-3.5 w-3.5 accent-amber-500"
                    />
                    Lobiye de Yaz
                  </label>
                </div>

                <button
                  type="button"
                  disabled={!tplTitle.trim() || !tplText.trim()}
                  onClick={handleSubmitTemplate}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-amber-400 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {editingTplId ? 'Şablonu Güncelle' : 'Şablonu Kaydet'}
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* SECTION 3: Broadcast Health & Auto-Recovery */}
      {section === 'health' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-800 bg-[#131A26] p-5">
              <div className="text-xs text-slate-400">Sessizlik Algılama</div>
              <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-slate-100">
                {health.silenceEvents}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                Eşik: {health.silenceThresholdSec} sn hareketsizlik
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#131A26] p-5">
              <div className="text-xs text-slate-400">Anons Gecikmesi (Ort / Son)</div>
              <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-amber-400">
                {health.avgAnonsLatencyMs} <span className="text-xs font-normal text-slate-400">ms</span>
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                Son: {health.lastAnonsLatencyMs} ms · Gecikme uyarısı: {health.anonsDelayEvents}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#131A26] p-5">
              <div className="text-xs text-slate-400">Kopma / Oynatma Hatası</div>
              <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-red-400">
                {health.dropEvents}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                Son olay: {health.lastIncidentAt || 'Yok'}
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-[#131A26] p-5">
              <div className="text-xs text-slate-400">Otomatik Toparlanma</div>
              <div className="mt-1 font-mono tabular-nums text-2xl font-bold text-emerald-400">
                {health.recoveryCount}
              </div>
              <div className="mt-1 text-[11px] text-slate-500">
                Başarıyla yeniden başlatılan akış
              </div>
            </div>
          </div>

          <section className="rounded-xl border border-slate-800 bg-[#131A26] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-5 w-5 text-emerald-400" />
                <div>
                  <h2 className="font-display text-lg font-semibold text-slate-100">
                    Sağlık Koruma &amp; Olay Günlüğü
                  </h2>
                  <p className="text-xs text-slate-400">
                    Yayın sırasında sessizlik veya kopma tespit edildiğinde otomatik olarak sıradaki şarkıya geçer ve özet kayıt tutar.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onResetHealthStats}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-1.5 text-xs text-slate-300 hover:border-amber-500/50 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Sayaçları Sıfırla
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-6">
              <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={health.autoRecoveryEnabled}
                  onChange={(e) => onUpdateHealthSettings({ autoRecoveryEnabled: e.target.checked })}
                  className="h-4 w-4 accent-amber-500"
                />
                Sessizlik tespitinde otomatik kurtarma (sonraki şarkıya geç)
              </label>

              <label className="flex items-center gap-3 text-xs text-slate-300">
                <span>
                  Sessizlik Eşiği:{' '}
                  <strong className="font-mono tabular-nums text-amber-400">
                    {health.silenceThresholdSec} sn
                  </strong>
                </span>
                <input
                  type="range"
                  min={15}
                  max={90}
                  step={5}
                  value={health.silenceThresholdSec}
                  onChange={(e) =>
                    onUpdateHealthSettings({ silenceThresholdSec: Number(e.target.value) })
                  }
                  className="h-1.5 w-32 accent-amber-500 cursor-pointer"
                />
              </label>
            </div>

            {health.incidents.length === 0 ? (
              <div className="flex items-center justify-center gap-2 rounded-lg border border-slate-800 bg-[#0B0F17] py-8 text-xs text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Henüz sessizlik, gecikme veya kopma olayı kaydedilmedi. Yayın stabil görünüyor.
              </div>
            ) : (
              <div className="max-h-96 divide-y divide-slate-800/70 overflow-y-auto rounded-lg border border-slate-800 bg-[#0B0F17]">
                {health.incidents.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 px-4 py-2.5 text-xs"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      {item.severity === 'error' ? (
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-400" />
                      ) : item.severity === 'warn' ? (
                        <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                      ) : (
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      )}
                      <span className="text-slate-200">{item.message}</span>
                    </div>
                    <span className="font-mono tabular-nums text-[11px] text-slate-500 shrink-0">
                      {item.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
