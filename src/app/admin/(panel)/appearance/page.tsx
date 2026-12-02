import { getSettings } from '@/lib/data';
import ThemeEditor from '@/components/admin/ThemeEditor';
import { saveTheme } from '../../actions';

export const metadata = { title: 'Appearance' };

export default async function AppearancePage() {
  const { theme } = await getSettings();
  return (
    <>
      <div className="a-head"><div><h1>Appearance</h1><p>Choose your website&apos;s colors, fonts and first-screen layout. Everything updates instantly after saving.</p></div><a href="/" target="_blank" rel="noopener" className="a-btn">Open website</a></div>
      <ThemeEditor initial={theme} action={saveTheme} />
    </>
  );
}
