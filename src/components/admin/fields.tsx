'use client';

import { useRef, useState } from 'react';
import { marked } from 'marked';
import { Upload, X, Bold, Italic, Heading2, Heading3, List, ListOrdered, Link2, Quote, Eye, Pencil, Plus, Trash2, ArrowUp, ArrowDown, ImagePlus } from 'lucide-react';
import { iconMap } from '@/lib/icons';
import { shrinkImage } from '@/lib/shrink-image';

/* ---------------- Image upload ---------------- */
export function ImageField({ name, defaultValue }: { name: string; defaultValue?: string | null }) {
  const [url, setUrl] = useState(defaultValue || '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const input = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setBusy(true);
    setError('');
    const fd = new FormData();
    fd.append('file', await shrinkImage(file));
    try {
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Upload failed');
      setUrl(json.url);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  }

  return (
    <div className="img-field">
      <div className="img-preview">{url ? <img src={url} alt="" /> : <ImagePlus size={22} />}</div>
      <div className="img-controls">
        <input type="hidden" name={name} value={url} />
        <div className="row">
          <button type="button" className="a-btn a-btn-sm" onClick={() => input.current?.click()} disabled={busy}>
            <Upload />{busy ? 'Uploading…' : url ? 'Replace image' : 'Upload image'}
          </button>
          {url && <button type="button" className="a-btn a-btn-sm a-btn-danger" onClick={() => setUrl('')}><X />Remove</button>}
        </div>
        <input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/avif" hidden onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
        <input className="a-input" type="text" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="…or paste an image URL from the Media library" aria-label="Image URL" />
        {error && <span style={{ color: 'var(--a-danger)', fontSize: '0.8rem' }}>{error}</span>}
      </div>
    </div>
  );
}

/* ---------------- Markdown editor ---------------- */
export function MarkdownField({ name, defaultValue, id }: { name: string; defaultValue?: string; id: string }) {
  const [value, setValue] = useState(defaultValue || '');
  const [preview, setPreview] = useState(false);
  const ta = useRef<HTMLTextAreaElement>(null);

  function wrap(before: string, after = '', placeholder = 'text') {
    const el = ta.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const sel = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    setValue(next);
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + before.length, s + before.length + sel.length); });
  }
  function line(prefix: string) {
    const el = ta.current;
    if (!el) return;
    const s = el.selectionStart;
    const start = value.lastIndexOf('\n', s - 1) + 1;
    setValue(value.slice(0, start) + prefix + value.slice(start));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(s + prefix.length, s + prefix.length); });
  }

  const tools = [
    { label: 'Heading', Icon: Heading2, fn: () => line('## ') },
    { label: 'Subheading', Icon: Heading3, fn: () => line('### ') },
    { label: 'Bold', Icon: Bold, fn: () => wrap('**', '**') },
    { label: 'Italic', Icon: Italic, fn: () => wrap('_', '_') },
    { label: 'Bullet list', Icon: List, fn: () => line('- ') },
    { label: 'Numbered list', Icon: ListOrdered, fn: () => line('1. ') },
    { label: 'Quote', Icon: Quote, fn: () => line('> ') },
    { label: 'Link', Icon: Link2, fn: () => wrap('[', '](https://)', 'link text') },
  ];

  return (
    <div className="md-wrap">
      <div className="md-tools">
        {!preview && tools.map((t) => (
          <button key={t.label} type="button" title={t.label} aria-label={t.label} onClick={t.fn}><t.Icon /></button>
        ))}
        <span className="sp" />
        <button type="button" className={!preview ? 'on' : ''} onClick={() => setPreview(false)}><Pencil />Write</button>
        <button type="button" className={preview ? 'on' : ''} onClick={() => setPreview(true)}><Eye />Preview</button>
      </div>
      {preview ? (
        <div className="md-preview" dangerouslySetInnerHTML={{ __html: marked.parse(value.replace(/</g, '&lt;'), { async: false }) as string }} />
      ) : null}
      <textarea ref={ta} id={id} name={name} className="md" value={value} onChange={(e) => setValue(e.target.value)} hidden={preview} />
      <div className="help">Formatting: ## Heading, **bold**, - bullet list, [link](https://…). Use the Preview tab to check.</div>
    </div>
  );
}

/* ---------------- Slug ---------------- */
function slugify(s: string) {
  return s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
}

export function SlugField({ name, defaultValue, from, id }: { name: string; defaultValue?: string; from: string; id: string }) {
  const [value, setValue] = useState(defaultValue || '');
  const [touched, setTouched] = useState(Boolean(defaultValue));
  return (
    <>
      <input
        id={id} name={name} type="text" value={value}
        onChange={(e) => { setTouched(true); setValue(slugify(e.target.value)); }}
        onFocus={(e) => {
          if (touched) return;
          const src = (e.currentTarget.form?.elements.namedItem(from) as HTMLInputElement | null)?.value || '';
          setValue(slugify(src));
        }}
        placeholder="generated-from-title"
      />
    </>
  );
}

/* ---------------- Icon picker ---------------- */
export function IconField({ name, defaultValue }: { name: string; defaultValue?: string }) {
  return (
    <div className="icon-grid" role="radiogroup">
      {Object.entries(iconMap).map(([k, I]) => (
        <label key={k} title={k}>
          <input type="radio" name={name} value={k} defaultChecked={(defaultValue || 'FileText') === k} />
          <I />
        </label>
      ))}
    </div>
  );
}

/* ---------------- String list ---------------- */
export function ListField({ name, defaultValue }: { name: string; defaultValue: string[] }) {
  const [items, setItems] = useState<string[]>(defaultValue.length ? defaultValue : ['']);
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const n = [...items];
    [n[i], n[j]] = [n[j], n[i]];
    setItems(n);
  };
  return (
    <div className="list-ed">
      <input type="hidden" name={name} value={JSON.stringify(items.map((s) => s.trim()).filter(Boolean))} />
      {items.map((v, i) => (
        <div className="list-row" key={i}>
          <div className="grow"><input className="a-input" value={v} onChange={(e) => setItems(items.map((x, k) => (k === i ? e.target.value : x)))} aria-label={`Item ${i + 1}`} /></div>
          <div className="btns">
            <button type="button" className="a-btn" onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp /></button>
            <button type="button" className="a-btn" onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown /></button>
            <button type="button" className="a-btn a-btn-danger" onClick={() => setItems(items.filter((_, k) => k !== i))} aria-label="Remove"><Trash2 /></button>
          </div>
        </div>
      ))}
      <div><button type="button" className="a-btn a-btn-sm" onClick={() => setItems([...items, ''])}><Plus />Add item</button></div>
    </div>
  );
}

/* ---------------- Title + text pairs ---------------- */
type Pair = { title: string; text: string };
export function PairsField({ name, defaultValue, labels }: { name: string; defaultValue: Pair[]; labels: [string, string] }) {
  const [items, setItems] = useState<Pair[]>(defaultValue.length ? defaultValue : [{ title: '', text: '' }]);
  const set = (i: number, k: keyof Pair, v: string) => setItems(items.map((x, j) => (j === i ? { ...x, [k]: v } : x)));
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const n = [...items];
    [n[i], n[j]] = [n[j], n[i]];
    setItems(n);
  };
  return (
    <div className="list-ed">
      <input type="hidden" name={name} value={JSON.stringify(items.filter((p) => p.title.trim()).map((p) => ({ title: p.title.trim(), text: p.text.trim() })))} />
      {items.map((p, i) => (
        <div className="list-row a-card" key={i} style={{ padding: 10, boxShadow: 'none' }}>
          <div className="grow">
            <input className="a-input" value={p.title} placeholder={labels[0]} aria-label={labels[0]} onChange={(e) => set(i, 'title', e.target.value)} />
            <textarea className="a-input" value={p.text} placeholder={labels[1]} aria-label={labels[1]} rows={2} onChange={(e) => set(i, 'text', e.target.value)} />
          </div>
          <div className="btns">
            <button type="button" className="a-btn" onClick={() => move(i, -1)} aria-label="Move up"><ArrowUp /></button>
            <button type="button" className="a-btn" onClick={() => move(i, 1)} aria-label="Move down"><ArrowDown /></button>
            <button type="button" className="a-btn a-btn-danger" onClick={() => setItems(items.filter((_, k) => k !== i))} aria-label="Remove"><Trash2 /></button>
          </div>
        </div>
      ))}
      <div><button type="button" className="a-btn a-btn-sm" onClick={() => setItems([...items, { title: '', text: '' }])}><Plus />Add</button></div>
    </div>
  );
}
