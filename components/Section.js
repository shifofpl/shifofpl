import Link from 'next/link';

export default function Section({ id, title, icon, badge, moreHref, moreLabel = 'عرض الكل', children, footer, className = '' }) {
  return (
    <section className={`section ${className}`} id={id}>
      <div className="wrap">
        <div className="shead">
          <span className="sicon" aria-hidden="true">{icon}</span>
          <h2>{title}</h2>
          {badge ? <span className="sbadge">{badge}</span> : null}
          {moreHref ? (
            <Link className="smore" href={moreHref}>
              {moreLabel} ←
            </Link>
          ) : null}
        </div>
        <div className="sbody">{children}</div>
        {footer ? (
          <div className="sfoot">
            <span>←</span>
            <span>{footer}</span>
          </div>
        ) : null}
      </div>
    </section>
  );
}
