import Link from 'next/link';

export default function PageHero({
  crumbs, title, text, children, width,
}: {
  crumbs: Array<{ label: string; href?: string }>; title: string; text?: string; children?: React.ReactNode;
  /** Match the width of the page body below, so the title and the text start on the same line. */
  width?: 'article' | 'page' | 'detail';
}) {
  return (
    <section className="page-hero">
      <div className={width ? `container container--${width}` : 'container'}>
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          {crumbs.map((c) => (
            <span key={c.label} style={{ display: 'contents' }}>
              <span aria-hidden="true">/</span>
              {c.href ? <Link href={c.href}>{c.label}</Link> : <span aria-current="page">{c.label}</span>}
            </span>
          ))}
        </nav>
        {children}
        <h1>{title}</h1>
        {text && <p>{text}</p>}
      </div>
    </section>
  );
}
