'use client';
import { useState } from 'react';

export default function Avatar({ src, name, className = 'avatar', size }) {
  const [failed, setFailed] = useState(false);
  const style = size ? { width: size, height: size, flexBasis: size } : undefined;
  if (!src || failed) {
    const initial = (name || '؟').trim().charAt(0);
    return (
      <span className={className} style={{ ...style, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, color: 'var(--muted)', fontSize: size ? size / 2.4 : 13 }}>
        {initial}
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={className} style={style} src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
  );
}
