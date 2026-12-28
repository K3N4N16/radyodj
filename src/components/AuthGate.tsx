import { FormEvent, useEffect, useState } from 'react';
import { Eye, EyeOff, Lock, Radio, ShieldCheck, UserCheck } from 'lucide-react';
import { AuthStatusInfo, setAuthSession } from '../utils/authSession';

interface AuthGateProps {
  onAuthenticated: (info: { username: string; authMode: 'env' | 'local_setup' }) => void;
}

export function AuthGate({ onAuthenticated }: AuthGateProps) {
  const [status, setStatus] = useState<AuthStatusInfo | null>(null);
  const [isLoadingStatus, setIsLoadingStatus] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const loadAuthStatus = async () => {
    setIsLoadingStatus(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/auth/status', { credentials: 'include' });
      const data = (await res.json()) as AuthStatusInfo;
      if (data.authenticated && data.username) {
        onAuthenticated({
          username: data.username,
          authMode: data.authMode,
        });
        return;
      }
      setStatus(data);
    } catch {
      setErrorMsg('Sunucu kimlik doğrulama durumu alınamadı.');
    } finally {
      setIsLoadingStatus(false);
    }
  };

  useEffect(() => {
    void loadAuthStatus();
  }, []);

  const isSetupMode = Boolean(status?.setupRequired);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMsg(null);

    const cleanUser = username.trim();
    if (!cleanUser || !password) {
      setErrorMsg('Kullanıcı adı ve parola alanlarını doldurun.');
      return;
    }

    if (isSetupMode) {
      if (cleanUser.length < 2) {
        setErrorMsg('Kullanıcı adı en az 2 karakter olmalıdır.');
        return;
      }
      if (password.length < 4) {
        setErrorMsg('Parola en az 4 karakter olmalıdır.');
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg('Parola tekrarı eşleşmiyor.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const endpoint = isSetupMode ? '/api/auth/setup' : '/api/auth/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: cleanUser, password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data?.setupRequired) {
          await loadAuthStatus();
        }
        setErrorMsg(data?.error || 'Giriş başarısız.');
        return;
      }

      const authMode = data.authMode === 'env' ? 'env' : 'local_setup';
      setAuthSession({
        token: String(data.token),
        username: String(data.username || cleanUser),
        authMode,
      });
      setPassword('');
      setConfirmPassword('');
      onAuthenticated({
        username: String(data.username || cleanUser),
        authMode,
      });
    } catch {
      setErrorMsg('Sunucuya bağlanılamadı.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0B0F17] text-slate-100 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-xl border border-slate-800 bg-[#131A26] p-7 shadow-2xl">
        <div className="flex items-center gap-3 border-b border-slate-800/80 pb-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10">
            <Radio className="h-5 w-5 text-amber-400" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold tracking-tight text-slate-50">
              {isSetupMode ? 'Stüdyo İlk Kurulumu' : 'Yayın Stüdyosu Girişi'}
            </h1>
            <p className="text-xs text-slate-400">
              {isSetupMode
                ? 'Yönetici hesabınızı bir kez tanımlayarak stüdyoyu kilitleyin.'
                : 'Canlı yayın masası ve verici ayarları için oturum açın.'}
            </p>
          </div>
        </div>

        {isLoadingStatus ? (
          <div className="py-10 text-center text-xs text-slate-400">
            Güvenlik durumu kontrol ediliyor...
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {isSetupMode && (
              <div className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-3.5 py-2.5 text-xs leading-relaxed text-amber-200/90">
                İlk açılışta belirlediğiniz kullanıcı adı ve parola sunucuda kriptografik özet (scrypt) ile saklanır. Dinleyici çerçeve ve sohbet pencereleri (<span className="font-mono">?view=frame</span>) oturumsuz çalışmaya devam eder.
              </div>
            )}

            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-slate-300">Kullanıcı Adı</span>
              <input
                type="text"
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Yönetici kullanıcı adınız"
                className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="block text-xs font-medium text-slate-300">Parola</span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 pr-10 text-sm text-slate-100 placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? 'Parolayı gizle' : 'Parolayı göster'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 hover:text-slate-200 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {isSetupMode && (
              <label className="block space-y-1.5">
                <span className="block text-xs font-medium text-slate-300">Parola Tekrarı</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-800 bg-[#0B0F17] px-3.5 py-2.5 text-sm text-slate-100 placeholder:text-slate-600 focus:border-amber-500 focus:outline-none"
                />
              </label>
            )}

            {errorMsg && (
              <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-300">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-50 cursor-pointer"
            >
              {isSetupMode ? <UserCheck className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
              {isSubmitting
                ? 'Doğrulanıyor...'
                : isSetupMode
                ? 'Yönetici Hesabını Oluştur ve Gir'
                : 'Stüdyoya Giriş Yap'}
            </button>

            <div className="flex items-center justify-between pt-2 text-[11px] text-slate-500">
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Sunucu Taraflı Oturum Koruması
              </span>
              <span>Okeysin &amp; İmaj FM</span>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
