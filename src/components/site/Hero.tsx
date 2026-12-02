import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ShieldCheck, CheckCircle2, PlayCircle } from 'lucide-react';
import Dashboard from './Dashboard';
import HeroForm from './HeroForm';
import RotatingWord from './RotatingWord';
import type { HomeSettings } from '@/lib/settings-schema';
import type { ThemeSettings } from '@/lib/theme';

/** Headline: *text* is highlighted and {rotate} becomes the rotating word. */
function Headline({ text, words }: { text: string; words: string[] }) {
  const parts = text.split(/(\*[^*]+\*|\{rotate\})/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) => {
        if (p === '{rotate}') return words.length ? <RotatingWord key={i} words={words} /> : null;
        if (p.startsWith('*') && p.endsWith('*')) {
          const inner = p.slice(1, -1);
          if (inner.includes('{rotate}')) {
            const [a, b] = inner.split('{rotate}');
            return <span key={i} className="hl">{a}{words.length ? <RotatingWord words={words} /> : null}{b}</span>;
          }
          return <em key={i}>{inner}</em>;
        }
        return <span key={i}>{p}</span>;
      })}
    </>
  );
}

export default function Hero({ h, theme }: { h: HomeSettings; theme: ThemeSettings }) {
  const layout = theme.heroLayout === 'image' && !h.heroImage ? 'dashboard' : theme.heroLayout;
  const tone = layout === 'image' ? 'dark' : theme.heroTone;
  return (
    <section className={`hero hero--${layout} hero--${tone}`}>
      {layout === 'image' && h.heroImage && (
        <div className="hero-bg" aria-hidden="true">
          <Image src={h.heroImage} alt="" fill priority sizes="100vw" />
        </div>
      )}
      <div className="hero-glow" aria-hidden="true" />
      <div className="container">
        <div className="hero-copy">
          {h.heroBadge && <div className="hero-badge"><b>Free</b> {h.heroBadge}</div>}
          <h1><Headline text={h.heroTitle} words={h.heroRotatingWords || []} /></h1>
          <p className="hero-lead">{h.heroText}</p>
          <div className="hero-actions">
            <Link href={layout === 'form' ? '#hero-form' : '/contact?type=audit'} className="btn btn-primary btn-lg">{h.heroPrimaryCta} <ArrowRight /></Link>
            <Link href="/contact?type=meeting" className="btn btn-ghost btn-lg"><PlayCircle />Book a call</Link>
          </div>
          <div className="hero-trust">
            {h.trustPoints.map((t, i) => (
              <span key={t}>{i === 0 ? <ShieldCheck /> : <CheckCircle2 />}{t}</span>
            ))}
          </div>
        </div>
        <div className="hero-visual">
          {layout === 'form' ? (
            <div id="hero-form"><HeroForm title={h.heroFormTitle} text={h.heroFormText} /></div>
          ) : layout === 'image' ? null : (
            <Dashboard />
          )}
        </div>
      </div>
    </section>
  );
}
