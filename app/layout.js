import './globals.css';
import Link from 'next/link';

export const metadata = {
  metadataBase: new URL('https://shifofpl.is-a.dev'),
  title: {
    default: 'shifofpl — فانتازي البريميرليج بالعربي',
    template: '%s | shifofpl',
  },
  description:
    'أرقام لاعيبة البريميرليج والفانتازي بالعربي: النقاط، السعر، الفورمة، الملكية، صعوبة المباريات الجاية. داتا مباشرة من FPL الرسمي.',
  keywords: ['فانتازي', 'FPL', 'البريميرليج', 'fantasy premier league', 'shifofpl'],
  openGraph: {
    title: 'shifofpl — فانتازي البريميرليج بالعربي',
    description: 'كل أرقام الفانتازي اللي محتاجها قبل الديدلاين، بالعربي.',
    type: 'website',
    locale: 'ar_EG',
  },
};

export const viewport = {
  themeColor: '#0fae6e',
  width: 'device-width',
  initialScale: 1,
};

const ICONS = {
  home: 'M3 10.5 12 3l9 7.5M5 9.5V21h14V9.5',
  users: 'M16 20v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 10a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 20v-2a4 4 0 0 0-3-3.87M16 3.13A4 4 0 0 1 16 11',
  pitch: 'M4 4h16v16H4zM12 4v16M4 12h4M16 12h4',
  star: 'M12 3l2.9 6.3 6.6.7-4.9 4.5 1.4 6.5L12 17.8 6 21l1.4-6.5L2.5 10l6.6-.7z',
  shirt: 'M8 3l4 2 4-2 4 3-3 3v10H7V9L4 6z',
};

const NAV = [
  { href: '/', label: 'الرئيسية', icon: 'home' },
  { href: '/players', label: 'اللاعبين', icon: 'users' },
  { href: '/fixtures', label: 'المباريات', icon: 'pitch' },
  { href: '/team', label: 'فريقي', icon: 'shirt' },
  { href: '/studio', label: 'ستوديو', icon: 'star' },
];

function Icon({ name }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name]} />
    </svg>
  );
}

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <header className="site-header">
          <div className="wrap header-inner">
            <Link href="/" className="brand">
              <span className="brand-mark">shifo</span>
              <span className="brand-accent">fpl</span>
            </Link>
            <nav className="nav">
              {NAV.map((item) => (
                <Link key={item.href} href={item.href}>
                  <Icon name={item.icon} />
                  {item.label}
                </Link>
              ))}
            </nav>
            <Link className="lang-pill" href="/en" hrefLang="en" title="English">
              EN
            </Link>
            <Link className="btn sm header-cta" href="/team">
              ادخل فريقك
            </Link>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="wrap foot-grid">
            <div>
              <Link href="/" className="brand foot-brand">
                <span className="brand-mark">shifo</span>
                <span className="brand-accent">fpl</span>
              </Link>
              <p className="foot-note">
                موقع فانتازي عربي مستقل. كل الأرقام من API البريميرليج الرسمي، وبنحدّثها على السيرفر كل دقيقة.
              </p>
              <p className="foot-note small">
                مش تابع للبريميرليج ولا للعبة <span dir="ltr" className="ltr">Fantasy Premier League</span> الرسمية. أي تشكيل أو ترشيح بنحسبه بنكتب جنبه إنه تقدير.
              </p>
            </div>
            <div>
              <h4>أقسام الموقع</h4>
              <ul>
                <li><Link href="/players">كل اللاعبين</Link></li>
                <li><Link href="/fixtures">مباريات الجولة</Link></li>
                <li><Link href="/team">فريقي في الفانتازي</Link></li>
                <li><Link href="/studio">ستوديو shifofpl</Link></li>
              </ul>
            </div>
            <div>
              <h4>عن الموقع</h4>
              <ul>
                <li><Link href="/#radar">رادار ما قبل الديدلاين</Link></li>
                <li><Link href="/#numbers">أرقام الجولة والأسعار</Link></li>
                <li><Link href="/#injuries">الإصابات والإنذارات</Link></li>
                <li><Link href="/en" hrefLang="en">English</Link></li>
              </ul>
            </div>
          </div>
          <div className="wrap foot-bottom">
            <span>© {new Date().getFullYear()} shifofpl</span>
            <span>بيانات FPL الرسمية · وقت القاهرة</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
