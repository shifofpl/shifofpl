'use client';
import { useState } from 'react';
import Link from 'next/link';

export default function TabCard({
  title,
  icon,
  badge,
  moreHref,
  moreLabel = 'عرض الكل',
  items,
  footer,
  small = false,
  initial = 0,
}) {
  const [active, setActive] = useState(initial);
  return (
    <div>
      <div className={`shead${small ? ' sm' : ''}`}>
        {icon ? <span className="sicon" aria-hidden="true">{icon}</span> : null}
        <h2>{title}</h2>
        {badge ? <span className="sbadge">{badge}</span> : null}
        <div className="htabs inhead">
          {items.map((item, i) => (
            <button
              key={item.label}
              type="button"
              className={i === active ? 'on' : ''}
              onClick={() => setActive(i)}
            >
              {item.label}
              {item.count !== undefined ? <span className="htab-count">{item.count}</span> : null}
            </button>
          ))}
        </div>
        {moreHref ? (
          <Link className="smore" href={moreHref}>
            {moreLabel} ←
          </Link>
        ) : null}
      </div>
      <div className={`sbody${small ? ' sm' : ''}`}>{items[active]?.content}</div>
      {footer ? (
        <div className={`sfoot${small ? ' sm' : ''}`}>
          <span>←</span>
          <span>{footer}</span>
        </div>
      ) : null}
    </div>
  );
}
