import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';

function formatClock(now: Date): { fullDate: string; time: string } {
  const fullDate = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(now);

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return { fullDate, time: `${hh}:${mm}:${ss}` };
}

export function LiveClock() {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const id = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const { fullDate, time } = formatClock(now);

  return (
    <div
      aria-label={`Waktu saat ini ${fullDate} pukul ${time}`}
      className="flex items-center justify-center gap-2 whitespace-nowrap text-[11px] text-slate-300 sm:text-xs"
    >
      <Clock aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
      <span>{fullDate}</span>
      <span aria-hidden="true" className="text-slate-500">
        ·
      </span>
      <span className="font-semibold tabular-nums text-white">{time}</span>
    </div>
  );
}
