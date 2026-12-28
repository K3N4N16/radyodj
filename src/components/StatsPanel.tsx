import { useEffect, useState } from 'react';

type Stats = { active: number; days: { date: string; requests: number; commands: number; listens: number; peak: number }[] };
const COLS = [['listens', 'Bağlantı'], ['peak', 'En yüksek eşzamanlı'], ['requests', 'İstek'], ['commands', 'Lobi komutu']] as const;

export function StatsPanel() {
  const [data, setData] = useState<Stats | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const load = () => fetch('/api/stats')
      .then(async (r) => { const j = await r.json(); if (r.ok) { setData(j); setError(''); } else setError(j.error); })
      .catch(() => setError('Sunucuya ulaşılamadı.'));
    void load();
    const t = setInterval(load, 15000);
    return () => clearInterval(t);
  }, []);
  const max = Math.max(1, ...(data?.days.map((d) => d.listens) || []));
  return (
    <div className="mx-auto max-w-3xl space-y-4 p-6 text-slate-200">
      <h2 className="text-lg font-bold">İstatistikler</h2>
      {error && <p className="text-sm text-red-300">{error}</p>}
      <p className="text-sm">Şu an bağlı: <b className="text-amber-400">{data?.active ?? '…'}</b></p>
      <div className="overflow-x-auto">
        <table className="w-full text-sm tabular-nums">
          <thead><tr className="text-left text-slate-400"><th>Gün</th>{COLS.map(([k, label]) => <th key={k}>{label}</th>)}<th className="w-1/4" /></tr></thead>
          <tbody>
            {data?.days.map((d) => (
              <tr key={d.date} className="border-t border-slate-800">
                <td className="py-2">{d.date}</td>
                {COLS.map(([k]) => <td key={k}>{d[k]}</td>)}
                <td><div className="h-2 rounded bg-amber-500" style={{ width: `${(d.listens / max) * 100}%` }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && !data.days.length && <p className="text-sm text-slate-400">Henüz veri yok.</p>}
    </div>
  );
}
