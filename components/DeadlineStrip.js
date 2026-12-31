'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

// The countdown has to tick in the browser: the page is statically generated,
// so any number baked into the HTML is already stale by the time it is read.
export default function DeadlineStrip({ deadline, gw }) {
  const [label, setLabel] = useState(null);

  useEffect(() => {
    const tick = () => {
      const ms = new Date(deadline).getTime() - Date.now();
      if (!Number.isFinite(ms) || ms <= 0 || ms > 48 * 3600 * 1000) {
        setLabel(null);
        return;
      }
      const days = Math.floor(ms / 86400000);
      const hours = Math.floor((ms % 86400000) / 3600000);
      const minutes = Math.floor((ms % 3600000) / 60000);
      const seconds = Math.floor((ms % 60000) / 1000);
      setLabel(
        days > 0
          ? `${days} يوم و${hours} ساعة و${minutes} دقيقة`
          : `${hours} ساعة و${minutes} دقيقة و${seconds} ثانية`
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [deadline]);

  if (!deadline || !label) return null;

  return (
    <Link href="#radar" className="deadline-strip">
      <span>⏰ فاضل للديدلاين {label} — الجولة {gw}</span>
      <b>راجع الرادار قبل ما تعدّل ←</b>
    </Link>
  );
}
