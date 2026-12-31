'use client';
import { useEffect, useState } from 'react';

function parts(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

export default function Countdown({ deadline }) {
  const [now, setNow] = useState(null);

  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const target = new Date(deadline).getTime();
  const left = now === null ? null : target - now;
  const p = left === null ? null : parts(left);

  const cell = (value, label) => (
    <div className="count-box">
      <b>{value === null ? '—' : value}</b>
      <span>{label}</span>
    </div>
  );

  if (left !== null && left <= 0) {
    return <p className="muted">الديدلاين قفل. استنى الجولة الجاية.</p>;
  }

  return (
    <div className="countdown">
      {cell(p?.days ?? null, 'يوم')}
      {cell(p?.hours ?? null, 'ساعة')}
      {cell(p?.minutes ?? null, 'دقيقة')}
      {cell(p?.seconds ?? null, 'ثانية')}
    </div>
  );
}
