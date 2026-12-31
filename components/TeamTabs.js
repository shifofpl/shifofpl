'use client';
import { useState } from 'react';

export default function TeamTabs({ tabs }) {
  const [active, setActive] = useState(0);
  return (
    <div className="tabs-wrap">
      <div className="tabs-bar" role="tablist">
        {tabs.map((t, i) => (
          <button
            key={t.label}
            type="button"
            role="tab"
            aria-selected={i === active}
            className={i === active ? 'on' : ''}
            onClick={() => setActive(i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className="tabs-body">{tabs[active]?.content}</div>
    </div>
  );
}
