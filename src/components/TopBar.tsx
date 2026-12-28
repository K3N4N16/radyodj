import { LogOut, Volume2, VolumeX } from 'lucide-react';
import { APP_OPERATION_MODES } from '../constants/defaults';
import { ActiveTab, AppOperationMode } from '../types/radio';

interface TopBarProps {
  stationName: string;
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  operationMode: AppOperationMode;
  onChangeOperationMode: (mode: AppOperationMode) => void;
  isBroadcasting: boolean;
  isStarting?: boolean;
  isTransmitterLive?: boolean;
  onToggleBroadcast: () => void;
  programMuted?: boolean;
  onToggleProgramMute?: () => void;
  adminUsername?: string | null;
  onLogout?: () => void;
  allowedTabs?: string[];
}

const NAV_ITEMS: Array<{ id: ActiveTab; label: string }> = [
  { id: 'desk', label: 'Yayın Masası' },
  { id: 'live', label: 'Canlı Stüdyo' },
  { id: 'spotify', label: 'Spotify' },
  { id: 'program', label: 'Program' },
  { id: 'gem', label: 'Gem AI' },
  { id: 'podcast', label: 'Podcast & İkili' },
  { id: 'broadcaster', label: 'Canlı Verici' },
  { id: 'queue', label: 'Sıra & Armağan' },
  { id: 'playlists', label: 'Playlistler' },
  { id: 'entertainment', label: 'Eğlence & Gündem' },
  { id: 'announcements', label: 'Anons & Ses' },
  { id: 'bot', label: 'Sohbet Botu' },
  { id: 'stats', label: 'İstatistik' },
  { id: 'settings', label: 'Ayarlar' },
  { id: 'users', label: 'Paket & Kullanıcılar' },
];

export function TopBar({
  stationName,
  activeTab,
  onSelectTab,
  operationMode,
  onChangeOperationMode,
  isBroadcasting,
  isStarting = false,
  isTransmitterLive,
  onToggleBroadcast,
  programMuted = false,
  onToggleProgramMute,
  adminUsername,
  onLogout,
  allowedTabs,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/90 bg-[#0B0F17]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-6 py-3.5">
        <button
          type="button"
          onClick={() => onSelectTab('desk')}
          className="font-display text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 hover:text-amber-400 transition-colors cursor-pointer"
        >
          {stationName}
        </button>

        <nav className="hidden xl:flex items-center gap-4" aria-label="Ana menü">
          {NAV_ITEMS.filter((i) => !allowedTabs || allowedTabs.includes(i.id)).map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative inline-flex items-center gap-1.5 py-1.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive ? 'text-amber-400' : 'text-slate-400 hover:text-slate-100'
                }`}
              >
                {item.id === 'broadcaster' && isTransmitterLive && (
                  <span
                    aria-label="Verici yayında"
                    className="h-2 w-2 rounded-full bg-emerald-400"
                  />
                )}
                {item.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[15px] h-0.5 bg-amber-500"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Uygulama Çalışma Modu"
            className="hidden md:inline-flex items-center rounded-lg border border-slate-800 bg-[#131A26] p-0.5"
          >
            {APP_OPERATION_MODES.map((m) => {
              const active = operationMode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  title={m.description}
                  onClick={() => onChangeOperationMode(m.id)}
                  className={`rounded-md px-2.5 py-1.5 text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? m.id === 'sohbet'
                        ? 'bg-sky-500 text-slate-950'
                        : m.id === 'yayin'
                        ? 'bg-emerald-500 text-slate-950'
                        : 'bg-amber-500 text-slate-950'
                      : 'text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {m.shortLabel}
                </button>
              );
            })}
          </div>

          {onToggleProgramMute && (
            <button
              type="button"
              onClick={onToggleProgramMute}
              title={
                programMuted
                  ? 'Program sesi susturuldu (canlı verici ve arka plan yayını kesintisiz sürer)'
                  : 'Yalnızca tarayıcı hoparlörünü sustur; canlı yayın akışı devam eder'
              }
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                programMuted
                  ? 'border-red-500/60 bg-red-500/15 text-red-200 hover:bg-red-500/25'
                  : 'border-slate-800 bg-[#131A26] text-slate-300 hover:border-amber-500/50 hover:text-amber-300'
              }`}
            >
              {programMuted ? (
                <VolumeX className="h-3.5 w-3.5 text-red-400" />
              ) : (
                <Volume2 className="h-3.5 w-3.5 text-amber-400" />
              )}
              <span className="hidden sm:inline">
                {programMuted ? 'Program Sesi Susturuldu' : 'Sesi Sustur'}
              </span>
            </button>
          )}

          {adminUsername && onLogout && (
            <button
              type="button"
              onClick={onLogout}
              title={`Oturumu kapat (${adminUsername})`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-800 bg-[#131A26] px-3 py-2 text-xs font-medium text-slate-300 hover:border-red-500/50 hover:text-red-300 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">{adminUsername}</span>
            </button>
          )}
          <button
            type="button"
            disabled={operationMode === 'sohbet' || (isStarting && !isBroadcasting)}
            title={
              operationMode === 'sohbet'
                ? 'Sohbet Modunda yayın ve şarkı çalma devre dışıdır'
                : undefined
            }
            onClick={onToggleBroadcast}
            className={`px-4 py-2 text-xs font-semibold rounded-lg whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 ${
              isBroadcasting
                ? 'bg-red-600/90 text-white hover:bg-red-500'
                : 'bg-amber-500 text-slate-950 hover:bg-amber-400'
            }`}
          >
            {operationMode === 'sohbet'
              ? 'Sohbet Modu'
              : isBroadcasting
              ? 'Yayını Duraklat'
              : isStarting
              ? 'Yayın Başlatılıyor...'
              : 'Yayını Başlat'}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet navigation row */}
      <nav
        className="flex xl:hidden items-center gap-4 overflow-x-auto border-t border-slate-800/80 px-4 py-2"
        aria-label="Mobil menü"
      >
        <div
          role="group"
          aria-label="Çalışma Modu"
          className="inline-flex md:hidden items-center rounded-md border border-slate-800 bg-[#131A26] p-0.5 shrink-0"
        >
          {APP_OPERATION_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onChangeOperationMode(m.id)}
              className={`rounded px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap cursor-pointer ${
                operationMode === m.id ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
              }`}
            >
              {m.shortLabel}
            </button>
          ))}
        </div>
        {NAV_ITEMS.filter((i) => !allowedTabs || allowedTabs.includes(i.id)).map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`text-xs font-medium whitespace-nowrap shrink-0 px-2 py-1 rounded ${
                isActive ? 'text-amber-400 bg-slate-800/80' : 'text-slate-400'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}

