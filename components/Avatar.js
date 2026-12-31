'use client';
import { useEffect, useRef, useState } from 'react';

export default function Avatar({ src, name, className = 'avatar', size, initials }) {
  const [failed, setFailed] = useState(false);
  const ref = useRef(null);
  const style = size ? { width: size, height: size, flexBasis: size } : undefined;

  // A photo can fail before hydration (the browser fires the error while the
  // markup is still static), so onError alone is not enough: check once mounted.
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setFailed(true);
  }, [src]);

  if ((!src || failed) && initials) {
    return (
      <span className={`avatar-ini ${className}${className === 'pp-img' ? ' on-pitch' : ''}`} style={style} aria-hidden="true">
        {initials}
      </span>
    );
  }
  if (!src || failed) {
    // No photo on the PL CDN: render an invisible spacer so the row keeps its
    // alignment instead of showing a grey placeholder or a broken-image icon.
    return <span aria-hidden="true" style={{ ...style, display: 'inline-block', width: size || 34, height: 1, flexBasis: size || 34 }} />;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      ref={ref}
      className={className}
      style={style}
      src={src}
      alt={name || ''}
      loading="lazy"
      onError={() => setFailed(true)}
    />
  );
}
