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
  themeColor: '#080d1a',
  width: 'device-width',
  initialScale: 1,
};

const NAV = [
  { href: '/', label: 'الرئيسية' },
  { href: '/players', label: 'اللاعبين' },
  { href: '/fixtures', label: 'المباريات' },
];

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;900&display=swap"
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
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          <div className="wrap">
            <p>
              shifofpl — موقع فانتازي عربي مستقل، مش تابع للبريميرليج ولا لـ FPL الرسمي. كل الأرقام
              من الـAPI الرسمي للفانتازي.
            </p>
            <p className="muted">اتعمل بالعربي 🇪🇬 · داتا محدّثة على السيرفر كل دقيقة</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
