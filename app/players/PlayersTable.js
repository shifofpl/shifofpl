'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import Avatar from '../../components/Avatar';

const POSITIONS = [
  { key: 'ALL', label: 'كل المراكز' },
  { key: 'GKP', label: 'حراس' },
  { key: 'DEF', label: 'مدافعين' },
  { key: 'MID', label: 'وسط' },
  { key: 'FWD', label: 'مهاجمين' },
];

const PRICES = [
  { key: '0', label: 'أي سعر' },
  { key: '4.5', label: 'لحد 4.5' },
  { key: '5.5', label: 'لحد 5.5' },
  { key: '7', label: 'لحد 7.0' },
  { key: '9', label: 'لحد 9.0' },
  { key: '12', label: 'لحد 12.0' },
];

const COLUMNS = [
  { key: 'name', label: 'اللاعب', sortable: true, align: 'right' },
  { key: 'pos', label: 'المركز', sortable: true },
  { key: 'team', label: 'الفريق', sortable: true },
  { key: 'price', label: 'السعر', sortable: true },
  { key: 'points', label: 'النقاط', sortable: true },
  { key: 'form', label: 'الفورمة', sortable: true },
  { key: 'selected', label: 'الملكية %', sortable: true },
  { key: 'minutes', label: 'الدقائق', sortable: true },
  { key: 'goals', label: 'أهداف', sortable: true },
  { key: 'assists', label: 'أسيست', sortable: true },
  { key: 'xgi', label: 'xGI', sortable: true },
  { key: 'defcon', label: 'DEFCON', sortable: true },
  { key: 'fixtures', label: 'آخر ٣ مباريات', sortable: false },
];

function normalize(str) {
  return String(str || '')
    .toLowerCase()
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[øåäöüßšćčžñéèêáàâíóúãç']/g, (c) =>
      ({ ø: 'o', å: 'a', ä: 'a', ö: 'o', ü: 'u', ß: 'ss', š: 's', ć: 'c', č: 'c', ž: 'z', ñ: 'n', é: 'e', è: 'e', ê: 'e', á: 'a', à: 'a', â: 'a', í: 'i', ó: 'o', ú: 'u', ã: 'a', ç: 'c' }[c] || c),
    )
    .replace(/\s+/g, ' ')
    .trim();
}

const POS_ORDER = { GKP: 1, DEF: 2, MID: 3, FWD: 4 };

function sortValue(p, key) {
  switch (key) {
    case 'name':
      return p.nameAr || p.name;
    case 'pos':
      return POS_ORDER[p.pos] || 9;
    case 'team':
      return p.teamAr;
    case 'price':
      return p.price;
    case 'points':
      return p.points;
    case 'form':
      return p.form;
    case 'selected':
      return p.selected;
    case 'minutes':
      return p.minutes;
    case 'goals':
      return p.goals;
    case 'assists':
      return p.assists;
    case 'xgi':
      return p.xgi;
    case 'defcon':
      return p.defcon;
    default:
      return 0;
  }
}

export default function PlayersTable({ players, teams, initialSort = 'points', initialDir = 'desc', initialQuery = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const [pos, setPos] = useState('ALL');
  const [teamId, setTeamId] = useState('0');
  const [maxPrice, setMaxPrice] = useState('0');
  const [sortKey, setSortKey] = useState(initialSort);
  const [sortDir, setSortDir] = useState(initialDir);
  const [page, setPage] = useState(0);
  const perPage = 40;

  const filtered = useMemo(() => {
    const q = normalize(query);
    const rows = players.filter((p) => {
      if (pos !== 'ALL' && p.pos !== pos) return false;
      if (teamId !== '0' && String(p.teamId) !== teamId) return false;
      if (maxPrice !== '0' && p.price > Number(maxPrice)) return false;
      if (!q) return true;
      return (
        normalize(p.nameAr).includes(q) ||
        normalize(p.name).includes(q) ||
        normalize(p.fullName).includes(q) ||
        normalize(p.teamAr).includes(q) ||
        normalize(p.team).includes(q) ||
        normalize(p.teamShort).includes(q)
      );
    });
    const dir = sortDir === 'asc' ? 1 : -1;
    rows.sort((a, b) => {
      const av = sortValue(a, sortKey);
      const bv = sortValue(b, sortKey);
      if (typeof av === 'string') return av.localeCompare(bv, 'ar') * dir;
      return (av - bv) * dir;
    });
    return rows;
  }, [players, query, pos, teamId, maxPrice, sortKey, sortDir]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / perPage));
  const current = Math.min(page, pageCount - 1);
  const rows = filtered.slice(current * perPage, current * perPage + perPage);

  const onSort = (key) => {
    if (key === sortKey) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDir(key === 'name' || key === 'team' || key === 'pos' ? 'asc' : 'desc');
    }
    setPage(0);
  };

  return (
    <div>
      <div className="filters">
        <input
          type="search"
          placeholder="دوّر باسم اللاعب أو الفريق… (عربي أو إنجليزي)"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(0);
          }}
        />
        <select
          value={pos}
          onChange={(e) => {
            setPos(e.target.value);
            setPage(0);
          }}
        >
          {POSITIONS.map((p) => (
            <option key={p.key} value={p.key}>
              {p.label}
            </option>
          ))}
        </select>
        <select
          value={teamId}
          onChange={(e) => {
            setTeamId(e.target.value);
            setPage(0);
          }}
        >
          <option value="0">كل الفرق</option>
          {teams.map((t) => (
            <option key={t.id} value={String(t.id)}>
              {t.nameAr}
            </option>
          ))}
        </select>
        <select
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(e.target.value);
            setPage(0);
          }}
        >
          {PRICES.map((p) => (
            <option key={p.key} value={p.key}>
              {p.label}
            </option>
          ))}
        </select>
        <div className="count">{filtered.length} لاعب</div>
      </div>

      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              {COLUMNS.map((c) => (
                <th
                  key={c.key}
                  className={`${c.sortable ? 'sortable' : ''} ${sortKey === c.key ? 'active' : ''}`}
                  onClick={c.sortable ? () => onSort(c.key) : undefined}
                >
                  {c.label}
                  {sortKey === c.key ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id}>
                <td>
                  <Link href={`/players/${p.id}`} className="player-cell">
                    <Avatar src={p.photoUrl} name={p.nameAr} />
                    <span>
                      <span className="ar">{p.nameAr}</span>
                      <span className="en">{p.name}</span>
                    </span>
                  </Link>
                </td>
                <td>
                  <span className={`pill ${p.pos.toLowerCase()}`}>{p.posAr}</span>
                </td>
                <td>{p.teamAr}</td>
                <td>
                  £{p.price.toFixed(1)}
                  {p.priceChange !== 0 ? (
                    <span style={{ color: p.priceChange > 0 ? 'var(--accent)' : 'var(--bad)', fontSize: 12 }}>
                      {' '}
                      {p.priceChange > 0 ? '▲' : '▼'}
                    </span>
                  ) : null}
                </td>
                <td>
                  <b>{p.points}</b>
                </td>
                <td>{p.form.toFixed(1)}</td>
                <td>{p.selected.toFixed(1)}</td>
                <td>{p.minutes}</td>
                <td>{p.goals}</td>
                <td>{p.assists}</td>
                <td>{p.xgi.toFixed(1)}</td>
                <td>{p.defcon}</td>
                <td>
                  <span className="fx-row">
                    {p.fixtures.slice(0, 3).map((f, i) => (
                      <span key={i} className={`fx ${f.home ? 'h' : 'a'}`} title={`الجولة ${f.event}`}>
                        {f.opponentShort}
                        {f.difficulty >= 1 && f.difficulty <= 5 ? (
                          <b className={`diff d${f.difficulty}`}>{f.difficulty}</b>
                        ) : null}
                      </span>
                    ))}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filtered.length === 0 ? (
        <div className="empty" style={{ marginTop: 12 }}>
          مفيش لاعب بالاسم ده. جرّب تكتب جزء من الاسم، أو بالإنجليزي.
        </div>
      ) : null}

      <div className="pager">
        <button disabled={current === 0} onClick={() => setPage(current - 1)}>
          السابق
        </button>
        <span>
          صفحة {current + 1} من {pageCount}
        </span>
        <button disabled={current >= pageCount - 1} onClick={() => setPage(current + 1)}>
          التالي
        </button>
      </div>
    </div>
  );
}
