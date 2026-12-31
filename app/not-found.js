import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="wrap">
      <div className="empty" style={{ marginTop: 40 }}>
        <h2 style={{ marginTop: 0 }}>الصفحة دي مش موجودة</h2>
        <p className="muted">يمكن اللينك قديم أو اللاعب مش في الداتا.</p>
        <Link className="btn" href="/players">
          جدول اللاعبين
        </Link>
      </div>
    </div>
  );
}
