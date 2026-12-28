import { useEffect, useState } from 'react';

type Data = { license: { plan: string; customer: string; expiresAt: string; error?: string }; users: { username: string; features: string[]; expiresAt: string }[] };
const input = 'rounded-lg border border-slate-700 bg-[#0B0F17] px-3 py-2 text-sm text-slate-100';
const button = 'rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950';

export function UsersPanel() {
  const [data, setData] = useState<Data | null>(null);
  const [form, setForm] = useState({ username: '', password: '', expiresAt: '', features: [] as string[] });
  const [key, setKey] = useState('');
  const [error, setError] = useState('');

  const call = async (url: string, method = 'GET', body?: unknown) => {
    try {
      const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
      const json = await res.json();
      if (res.ok) { setData(json); setError(''); } else setError(json.error);
    } catch { setError('Sunucuya ulaşılamadı.'); }
  };
  useEffect(() => { void call('/api/users'); }, []);

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-6 text-slate-200">
      {error && <p className="text-sm text-red-300">{error}</p>}
      <section className="space-y-2">
        <h2 className="text-lg font-bold">Lisans</h2>
        <p className="text-sm">{data?.license.error || `Paket: ${data?.license.plan ?? '…'} · ${data?.license.customer ?? ''} ${data?.license.expiresAt ?? ''}`}</p>
        <div className="flex gap-2">
          <input className={`${input} flex-1`} placeholder="Lisans anahtarı" value={key} onChange={(e) => setKey(e.target.value)} />
          <button className={button} onClick={async () => { await call('/api/license', 'POST', { key }); }}>Etkinleştir</button>
        </div>
      </section>
      <section className="space-y-2">
        <h2 className="text-lg font-bold">Kullanıcılar</h2>
        <div className="flex flex-wrap items-center gap-2">
          <input className={input} placeholder="Kullanıcı adı" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} />
          <input className={input} type="password" placeholder="Parola (en az 8)" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <input className={input} type="date" aria-label="Bitiş tarihi" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} />
          {[['chat', 'Sohbet botu'], ['broadcast', 'Yayın']].map(([id, label]) => (
            <label key={id} className="text-sm">
              <input type="checkbox" checked={form.features.includes(id)} onChange={(e) => setForm({ ...form, features: e.target.checked ? [...form.features, id] : form.features.filter((f) => f !== id) })} /> {label}
            </label>
          ))}
          <button className={button} onClick={() => void call('/api/users', 'POST', form)}>Kaydet</button>
        </div>
        {data?.users.map((u) => (
          <div key={u.username} className="flex justify-between border-b border-slate-800 py-2 text-sm">
            <button onClick={() => setForm({ ...u, password: '' })}>{u.username} · {u.features.join(' + ') || 'yetki yok'} · {u.expiresAt || 'süresiz'}</button>
            <button className="text-red-300" onClick={() => void call(`/api/users/${encodeURIComponent(u.username)}`, 'DELETE')}>Sil</button>
          </div>
        ))}
      </section>
    </div>
  );
}
