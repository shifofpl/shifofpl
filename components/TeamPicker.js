'use client';
import { useState } from 'react';
import Link from 'next/link';
import Avatar from './Avatar';

const LINES = [
  { pos: 'GKP', label: 'حراسة' },
  { pos: 'DEF', label: 'دفاع' },
  { pos: 'MID', label: 'وسط' },
  { pos: 'FWD', label: 'هجوم' },
];

export default function TeamPicker({ teams, xis }) {
  const [teamId, setTeamId] = useState(teams[0]?.id);
  const xi = xis[teamId] || [];
  return (
    <div>
      <div className="team-filter">
        <label htmlFor="radar-team">الفريق</label>
        <select
          id="radar-team"
          value={teamId}
          onChange={(e) => setTeamId(Number(e.target.value))}
        >
          {teams.map((t) => (
            <option key={t.id} value={t.id}>
              {t.nameAr}
            </option>
          ))}
        </select>
      </div>
      <div className="xi">
        {LINES.map((g) => {
          const line = xi.filter((p) => p.pos === g.pos);
          if (!line.length) return null;
          return (
            <div className="xi-line" key={g.pos}>
              <span className="xi-tag">{g.label}</span>
              <div className="xi-players">
                {line.map((p) => (
                  <Link className="xi-player" key={p.id} href={`/players/${p.id}`}>
                    <Avatar src={p.photoUrl} name={p.nameAr} />
                    <b>{p.nameAr}</b>
                    <span>{p.epNext ? `xP ${p.epNext.toFixed(1)}` : '—'}</span>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
