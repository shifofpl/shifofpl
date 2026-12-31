'use client';
import { useState } from 'react';

export default function Tabs({ items, initial = 0 }) {
  const [active, setActive] = useState(initial);
  return (
    <div>
      <div className="htabs">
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
      <div>{items[active]?.content}</div>
    </div>
  );
}
