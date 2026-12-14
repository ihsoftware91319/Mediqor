import Link from 'next/link';
import { getSettings } from '@/lib/data';
import { requireUser } from '@/lib/auth';
import { settingGroups, type SettingsMap } from '@/lib/settings-schema';
import { ActionForm } from '@/components/admin/forms';
import { ImageField, ListField, MarkdownField, PairsField } from '@/components/admin/fields';
import { saveSettings } from '../../actions';

export const metadata = { title: 'Site settings' };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  await requireUser('ADMIN');
  const tab = (await searchParams).tab;
  const group = settingGroups.find((g) => g.key === tab) || settingGroups[0];
  const all = await getSettings();
  const values = all[group.key as keyof SettingsMap] as Record<string, unknown>;

  return (
    <>
      <div className="a-head"><div><h1>Site settings</h1><p>{group.description}</p></div></div>
      <nav className="a-tabs">
        {settingGroups.map((g) => (
          <Link key={g.key} href={`/admin/settings?tab=${g.key}`} className={g.key === group.key ? 'active' : undefined}>{g.title}</Link>
        ))}
      </nav>
      <div style={{ maxWidth: 900 }}>
        <ActionForm key={group.key} action={saveSettings.bind(null, group.key)}>
          {group.fields.map((f) => {
            const id = `s-${f.name}`;
            const v = values[f.name];
            let control: React.ReactNode;
            switch (f.type) {
              case 'textarea':
                control = <textarea id={id} name={f.name} defaultValue={String(v ?? '')} rows={3} />;
                break;
              case 'markdown':
                control = <MarkdownField id={id} name={f.name} defaultValue={String(v ?? '')} />;
                break;
              case 'image':
                control = <ImageField name={f.name} defaultValue={String(v ?? '')} />;
                break;
              case 'list':
                control = <ListField name={f.name} defaultValue={(v as string[]) || []} />;
                break;
              case 'pairs':
                control = <PairsField name={f.name} defaultValue={(v as { title: string; text: string }[]) || []} labels={f.pairLabels || ['Title', 'Text']} />;
                break;
              default:
                control = <input id={id} name={f.name} type={f.type === 'email' ? 'email' : f.type === 'url' ? 'url' : 'text'} defaultValue={String(v ?? '')} />;
            }
            return (
              <div key={f.name} className="a-field">
                <label htmlFor={id}>{f.label}</label>
                {control}
                {f.help && <div className="help">{f.help}</div>}
              </div>
            );
          })}
        </ActionForm>
      </div>
    </>
  );
}
