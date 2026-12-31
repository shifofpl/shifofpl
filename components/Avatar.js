'use client';
import { useState } from 'react';

export default function Avatar({ src, name, className = 'avatar', size }) {
  const [failed, setFailed] = useState(false);
  const style = size ? { width: size, height: size, flexBasis: size } : undefined;
  if (!src || failed) {
    // No photo on the PL CDN: render an invisible spacer so the row keeps its
    // alignment instead of showing a grey placeholder circle.
    return <span aria-hidden="true" style={{ ...style, display: 'inline-block', width: size || 34, height: 1, flexBasis: size || 34 }} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img className={className} style={style} src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
  );
}
