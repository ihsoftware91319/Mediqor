'use client';

import { useActionState, useMemo, useState } from 'react';
import { CircleAlert, CircleCheck, Save, RotateCcw, Check, Sparkles } from 'lucide-react';
import { presets, fontPairs, resolvePalette, defaultTheme, looks, type ThemeSettings } from '@/lib/theme';
import { submitWith } from '@/lib/use-submit';
import type { ActionState } from '@/app/admin/actions';

type Props = { initial: ThemeSettings; action: (prev: ActionState, fd: FormData) => Promise<ActionState> };

const radiusOpts: Array<[ThemeSettings['radius'], string]> = [['sharp', 'Sharp'], ['rounded', 'Rounded'], ['soft', 'Soft']];
const buttonOpts: Array<[ThemeSettings['buttons'], string]> = [['square', 'Square'], ['rounded', 'Rounded'], ['pill', 'Pill']];
const heroOpts: Array<[ThemeSettings['heroLayout'], string, string]> = [
  ['dashboard', 'Revenue dashboard', 'Animated dashboard showing results. Best all-round choice.'],
  ['form', 'Lead form', 'Free-audit form right in the hero. Best for getting more leads.'],
  ['image', 'Photo', 'Full-width photo of your team or office (set the image in Site settings → Home page).'],
];

export default function ThemeEditor({ initial, action }: Props) {
  const [t, setT] = useState<ThemeSettings>({ ...defaultTheme, ...initial });
  const [state, formAction, pending] = useActionState(action, {});
  const set = <K extends keyof ThemeSettings>(k: K, v: ThemeSettings[K]) => setT((p) => ({ ...p, [k]: v }));
  const pal = useMemo(() => resolvePalette(t), [t]);
  const font = fontPairs[t.fonts] || fontPairs.modern;
  const r = { sharp: 6, rounded: 14, soft: 22 }[t.radius];
  const br = { square: 6, rounded: 10, pill: 999 }[t.buttons];

  return (
    <form onSubmit={submitWith(formAction)} className="theme-ed">
      <input type="hidden" name="theme" value={JSON.stringify(t)} />
      <div className="theme-main">
        {state.error && <div className="a-alert a-alert-error" role="alert"><CircleAlert />{state.error}</div>}
        {state.ok && state.message && <div className="a-alert a-alert-ok" role="status"><CircleCheck />{state.message}</div>}

        <section className="a-card"><div className="a-card-head"><h2><Sparkles size={17} style={{ verticalAlign: '-3px', marginRight: 6, color: 'var(--a-accent)' }} />Quick looks</h2><span className="muted" style={{ fontSize: '0.82rem' }}>One click sets everything below. You can still fine-tune afterwards.</span></div>
          <div className="a-card-body">
            <div className="look-grid" role="radiogroup" aria-label="Quick looks">
              {looks.map((l) => {
                const lp = presets[l.theme.preset];
                const on = (Object.keys(l.theme) as (keyof typeof l.theme)[]).every((k) => t[k] === l.theme[k]);
                const lf = fontPairs[l.theme.fonts];
                const lightish = l.theme.surfaces === 'light';
                return (
                  <button type="button" key={l.id} role="radio" aria-checked={on} className={`look${on ? ' on' : ''}`} onClick={() => setT((p) => ({ ...p, ...l.theme }))}>
                    <span className="look-art" style={{ background: l.theme.heroTone === 'dark' ? lp.d900 : `linear-gradient(180deg, ${lp.a50}, #fff)`, borderRadius: l.theme.radius === 'soft' ? 14 : l.theme.radius === 'sharp' ? 4 : 9 }}>
                      <span style={{ fontFamily: lf.display, fontWeight: 800, fontSize: 15, color: l.theme.heroTone === 'dark' ? '#fff' : lp.d900, lineHeight: 1.1 }}>Paid <span style={{ color: l.theme.heroTone === 'dark' ? lp.a400 : lp.a600 }}>faster</span></span>
                      <span className="look-btn" style={{ background: lp.a500, borderRadius: l.theme.buttons === 'pill' ? 99 : l.theme.buttons === 'square' ? 3 : 6 }} />
                      <span className="look-card" style={{ borderRadius: l.theme.radius === 'soft' ? 10 : l.theme.radius === 'sharp' ? 3 : 6 }} />
                      <span className="look-band" style={{ background: lightish ? lp.a50 : lp.d950 }} />
                    </span>
                    <b>{l.name}{on && <Check size={15} />}</b>
                    <small>{l.description}</small>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="a-card"><div className="a-card-head"><h2>Color theme</h2></div>
          <div className="a-card-body">
            <div className="preset-grid" role="radiogroup" aria-label="Color theme">
              {Object.entries(presets).map(([k, p]) => (
                <button type="button" key={k} role="radio" aria-checked={t.preset === k} className={`preset${t.preset === k ? ' on' : ''}`} onClick={() => set('preset', k)}>
                  <span className="swatch"><i style={{ background: p.d900 }} /><i style={{ background: p.d700 }} /><i style={{ background: p.a500 }} /><i style={{ background: p.a50 }} /></span>
                  <b>{p.name}{t.preset === k && <Check size={15} />}</b>
                  <small>{p.description}</small>
                </button>
              ))}
              <button type="button" role="radio" aria-checked={t.preset === 'custom'} className={`preset${t.preset === 'custom' ? ' on' : ''}`} onClick={() => set('preset', 'custom')}>
                <span className="swatch"><i style={{ background: t.customDark }} /><i style={{ background: t.customAccent }} /><i className="rainbow" /></span>
                <b>Your brand colors{t.preset === 'custom' && <Check size={15} />}</b>
                <small>Pick the two main colors from your logo.</small>
              </button>
            </div>
            {t.preset === 'custom' && (
              <div className="a-grid a-grid-2" style={{ marginTop: 16 }}>
                <div className="a-field"><label htmlFor="cd">Main color (dark)</label><div className="color-row"><input id="cd" type="color" value={t.customDark} onChange={(e) => set('customDark', e.target.value)} /><input className="a-input" value={t.customDark} onChange={(e) => set('customDark', e.target.value)} aria-label="Main color hex" /></div><div className="help">Used for the header areas, dark sections and footer. Choose a deep color.</div></div>
                <div className="a-field"><label htmlFor="ca">Accent color</label><div className="color-row"><input id="ca" type="color" value={t.customAccent} onChange={(e) => set('customAccent', e.target.value)} /><input className="a-input" value={t.customAccent} onChange={(e) => set('customAccent', e.target.value)} aria-label="Accent color hex" /></div><div className="help">Used for buttons, highlights and icons.</div></div>
              </div>
            )}
          </div>
        </section>

        <section className="a-card"><div className="a-card-head"><h2>Hero section (first screen)</h2></div>
          <div className="a-card-body">
            <div className="hero-opts" role="radiogroup" aria-label="Hero layout">
              {heroOpts.map(([k, name, help]) => (
                <button type="button" key={k} role="radio" aria-checked={t.heroLayout === k} className={`hero-opt${t.heroLayout === k ? ' on' : ''}`} onClick={() => set('heroLayout', k)}>
                  <span className={`mini mini-${k}`} style={{ background: t.heroTone === 'dark' || k === 'image' ? pal.d900 : '#eef3f9' }}>
                    <span className="l1" style={{ background: t.heroTone === 'dark' || k === 'image' ? '#fff' : pal.d900 }} />
                    <span className="l2" style={{ background: pal.a500 }} />
                    <span className="l3" />
                    {k !== 'image' && <span className="box" />}
                  </span>
                  <b>{name}</b><small>{help}</small>
                </button>
              ))}
            </div>
            <div className="a-grid a-grid-2" style={{ marginTop: 18 }}>
              <div className="a-field"><span className="a-label">Hero background</span>
                <div className="seg-ctl">
                  {(['dark', 'light'] as const).map((v) => <button type="button" key={v} className={t.heroTone === v ? 'on' : ''} onClick={() => set('heroTone', v)} disabled={t.heroLayout === 'image'}>{v === 'dark' ? 'Dark' : 'Light'}</button>)}
                </div>
              </div>
              <div className="a-field"><span className="a-label">Sections style</span>
                <div className="seg-ctl">
                  <button type="button" className={t.surfaces === 'contrast' ? 'on' : ''} onClick={() => set('surfaces', 'contrast')}>Dark accents</button>
                  <button type="button" className={t.surfaces === 'light' ? 'on' : ''} onClick={() => set('surfaces', 'light')}>All light &amp; airy</button>
                </div>
                <div className="help">"All light" turns the dark bands (process, page headers, call-to-action, footer) light.</div>
              </div>
              <div className="a-field"><span className="a-label">Top info bar (phone, email, hours)</span>
                <label className="a-switch"><input type="checkbox" checked={t.showTopbar} onChange={(e) => set('showTopbar', e.target.checked)} />{t.showTopbar ? 'Shown' : 'Hidden'}</label>
              </div>
            </div>
          </div>
        </section>

        <section className="a-card"><div className="a-card-head"><h2>Typography & shape</h2></div>
          <div className="a-card-body a-form">
            <div className="font-grid" role="radiogroup" aria-label="Fonts">
              {Object.entries(fontPairs).map(([k, f]) => (
                <button type="button" key={k} role="radio" aria-checked={t.fonts === k} className={`font-opt${t.fonts === k ? ' on' : ''}`} onClick={() => set('fonts', k)}>
                  <span style={{ fontFamily: f.display, fontWeight: 700, fontSize: '1.3rem', color: 'var(--a-ink)' }}>Aa</span>
                  <b>{f.name}</b><small>{f.sample}</small>
                </button>
              ))}
            </div>
            <div className="a-grid a-grid-2">
              <div className="a-field"><span className="a-label">Corners</span>
                <div className="seg-ctl">{radiusOpts.map(([v, l]) => <button type="button" key={v} className={t.radius === v ? 'on' : ''} onClick={() => set('radius', v)}>{l}</button>)}</div>
              </div>
              <div className="a-field"><span className="a-label">Buttons</span>
                <div className="seg-ctl">{buttonOpts.map(([v, l]) => <button type="button" key={v} className={t.buttons === v ? 'on' : ''} onClick={() => set('buttons', v)}>{l}</button>)}</div>
              </div>
            </div>
          </div>
        </section>

        <div className="a-card theme-actions">
          <button type="submit" className="a-btn a-btn-primary" disabled={pending}><Save />{pending ? 'Saving…' : 'Save & apply to website'}</button>
          <button type="button" className="a-btn a-btn-ghost" onClick={() => setT(defaultTheme)}><RotateCcw />Reset to default</button>
        </div>
      </div>

      <aside className="theme-preview" aria-label="Live preview">
        <div className="a-label" style={{ marginBottom: 8 }}>Live preview</div>
        <div className="tp" style={{ fontFamily: font.body }}>
          <div className="tp-nav"><span className="tp-logo" style={{ background: pal.d900 }} /><span className="tp-links" /><span className="tp-cta" style={{ background: pal.a500, borderRadius: br }} /></div>
          <div className="tp-hero" style={{ background: t.heroTone === 'dark' || t.heroLayout === 'image' ? pal.d900 : `linear-gradient(180deg, ${pal.a50}, #fff)`, color: t.heroTone === 'dark' || t.heroLayout === 'image' ? '#fff' : pal.d900 }}>
            <div className="tp-copy">
              <div style={{ fontFamily: font.display, fontWeight: 800, fontSize: 19, lineHeight: 1.15 }}>Get your practice paid <span style={{ color: t.heroTone === 'dark' || t.heroLayout === 'image' ? pal.a400 : pal.a600 }}>faster</span>.</div>
              <div style={{ fontSize: 10.5, opacity: 0.75, margin: '8px 0 12px' }}>Certified coders and RCM specialists who manage your claims end to end.</div>
              <span className="tp-btn" style={{ background: pal.a500, color: pal.ink, borderRadius: br }}>Free audit →</span>
            </div>
            {t.heroLayout !== 'image' && <div className="tp-card" style={{ borderRadius: r }}>{t.heroLayout === 'form' ? <><i /><i /><i /><span style={{ background: pal.a500, borderRadius: br }} /></> : <><b style={{ background: pal.a50 }} /><svg viewBox="0 0 100 30"><path d="M0 26 C20 22 30 24 45 16 S75 8 100 3" fill="none" stroke={pal.a500} strokeWidth="2.5" /></svg></>}</div>}
          </div>
          <div className="tp-body">
            {[0, 1, 2].map((i) => (
              <div key={i} className="tp-feature" style={{ borderRadius: r }}>
                <span style={{ background: pal.a50, borderRadius: Math.min(r, 10) }}><i style={{ background: pal.a600 }} /></span>
                <b style={{ fontFamily: font.display }}>{['Billing', 'Coding', 'A/R'][i]}</b>
              </div>
            ))}
          </div>
          <div className="tp-band" style={{ background: t.surfaces === 'light' ? pal.a50 : pal.d900 }}><span style={{ background: t.surfaces === 'light' ? pal.d900 : '#fff' }} /><span style={{ background: pal.a500, borderRadius: br }} /></div>
          <div className="tp-foot" style={{ background: t.surfaces === 'light' ? '#f1f4f8' : pal.d950, borderTop: t.surfaces === 'light' ? '1px solid var(--a-line)' : 0 }} />
        </div>
        <p className="help" style={{ marginTop: 10 }}>Changes apply to the whole public website after you save. The admin panel keeps its own colors.</p>
      </aside>
    </form>
  );
}
