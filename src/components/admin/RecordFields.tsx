import type { Resource } from '@/lib/resources';
import { IconField, ImageField, MarkdownField, SlugField } from './fields';

function toLocalInput(d: unknown): string {
  if (!d) return '';
  const date = new Date(d as string);
  const off = date.getTimezoneOffset();
  return new Date(date.getTime() - off * 60000).toISOString().slice(0, 16);
}

/** Renders the edit form fields for any resource. */
export default function RecordFields({ res, record }: { res: Resource; record: Record<string, unknown> | null }) {
  const v = (n: string) => (record ? record[n] : undefined);
  const bool = (n: string) => (record ? Boolean(record[n]) : n === 'published' || n === 'featured');
  let seoHeading = false;

  return (
    <>
      {res.fields.map((f) => {
        const id = `f-${f.name}`;
        const heading = !seoHeading && f.name === 'metaTitle' ? ((seoHeading = true), <div key="seo-h" className="a-section-title">Search engine (SEO)</div>) : null;
        let control: React.ReactNode;
        switch (f.type) {
          case 'textarea':
            control = <textarea id={id} name={f.name} defaultValue={(v(f.name) as string) || ''} rows={4} required={f.required} />;
            break;
          case 'markdown':
            control = <MarkdownField id={id} name={f.name} defaultValue={(v(f.name) as string) || ''} />;
            break;
          case 'number':
            control = <input id={id} name={f.name} type="number" defaultValue={(v(f.name) as number) ?? (f.name === 'rating' ? 5 : 0)} style={{ maxWidth: 160 }} />;
            break;
          case 'boolean':
            return (
              <div key={f.name} className="a-field">
                <label className="a-switch" htmlFor={id}><input id={id} name={f.name} type="checkbox" defaultChecked={bool(f.name)} />{f.label}</label>
                {f.help && <div className="help">{f.help}</div>}
              </div>
            );
          case 'image':
            control = <ImageField name={f.name} defaultValue={v(f.name) as string | null} />;
            break;
          case 'tags':
            control = <textarea id={id} name={f.name} defaultValue={((v(f.name) as string[]) || []).join('\n')} rows={5} />;
            break;
          case 'select':
            control = (
              <select id={id} name={f.name} defaultValue={(v(f.name) as string) || f.options?.[0]}>
                {f.options?.map((o) => <option key={o}>{o}</option>)}
              </select>
            );
            break;
          case 'icon':
            control = <IconField name={f.name} defaultValue={v(f.name) as string} />;
            break;
          case 'slug':
            control = <SlugField id={id} name={f.name} from={f.from || 'title'} defaultValue={(v(f.name) as string) || ''} />;
            break;
          case 'datetime':
            control = <input id={id} name={f.name} type="datetime-local" defaultValue={toLocalInput(v(f.name))} style={{ maxWidth: 260 }} />;
            break;
          case 'url':
            control = <input id={id} name={f.name} type="url" defaultValue={(v(f.name) as string) || ''} placeholder="https://" />;
            break;
          default:
            control = <input id={id} name={f.name} type="text" defaultValue={(v(f.name) as string) || ''} required={f.required} />;
        }
        return (
          <div key={f.name} style={{ display: 'contents' }}>
            {heading}
            <div className="a-field">
              <label htmlFor={id}>{f.label}{f.required && <span style={{ color: 'var(--a-danger)' }}> *</span>}</label>
              {control}
              {f.help && <div className="help">{f.help}</div>}
            </div>
          </div>
        );
      })}
    </>
  );
}
