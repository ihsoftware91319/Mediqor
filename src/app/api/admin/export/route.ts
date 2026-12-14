import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/db';

function csv(rows: Array<Record<string, unknown>>): string {
  if (rows.length === 0) return '';
  const cols = Object.keys(rows[0]);
  const cell = (v: unknown) => {
    let s = v instanceof Date ? v.toISOString() : v == null ? '' : String(v);
    // Prevent spreadsheet formula injection.
    if (/^[=+\-@]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  return [cols.join(','), ...rows.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\r\n');
}

export async function GET(req: Request) {
  const me = await getSession();
  if (!me) return new Response('Unauthorized', { status: 401 });
  // Exports hold every lead's and applicant's personal details, so only administrators may download them.
  if (me.role !== 'ADMIN') return new Response('Forbidden', { status: 403 });
  const type = new URL(req.url).searchParams.get('type');
  let rows: Array<Record<string, unknown>>;
  if (type === 'applications') {
    rows = await prisma.application.findMany({
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true, jobTitle: true, name: true, email: true, phone: true, linkedin: true, status: true, notes: true },
    });
  } else {
    rows = await prisma.lead.findMany({
      orderBy: { createdAt: 'desc' },
      select: { createdAt: true, type: true, name: true, email: true, phone: true, company: true, specialty: true, providers: true, service: true, message: true, status: true, notes: true, source: true },
    });
  }
  const date = new Date().toISOString().slice(0, 10);
  return new Response('﻿' + csv(rows), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${type === 'applications' ? 'applications' : 'leads'}-${date}.csv"`,
      'Cache-Control': 'no-store',
    },
  });
}
