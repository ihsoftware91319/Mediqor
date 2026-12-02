import Shell from '@/components/admin/Shell';
import { requireUser } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { getSettings } from '@/lib/data';

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const [leads, applications, { general: g }] = await Promise.all([
    prisma.lead.count({ where: { status: 'NEW' } }),
    prisma.application.count({ where: { status: 'NEW' } }),
    getSettings(),
  ]);
  return (
    <Shell user={{ name: user.name, email: user.email, role: user.role }} counts={{ leads, applications }} siteName={g.siteName}>
      {children}
    </Shell>
  );
}
