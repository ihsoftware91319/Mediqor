import { readFile } from 'node:fs/promises';
import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { privatePath } from '@/lib/storage';

const types: Record<string, string> = {
  pdf: 'application/pdf',
  doc: 'application/msword',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
};

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await getSession())) return new Response('Unauthorized', { status: 401 });
  const app = await prisma.application.findUnique({ where: { id: (await params).id } });
  const full = app?.resumeFile ? privatePath(app.resumeFile) : null;
  if (!app || !full) return new Response('Not found', { status: 404 });
  try {
    const data = await readFile(full);
    const ext = full.split('.').pop() || 'pdf';
    const name = (app.resumeName || `resume.${ext}`).replace(/"/g, '');
    return new Response(new Uint8Array(data), {
      headers: {
        'Content-Type': types[ext] || 'application/octet-stream',
        'Content-Disposition': `${ext === 'pdf' ? 'inline' : 'attachment'}; filename="${name}"`,
        'Cache-Control': 'private, no-store',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('File missing', { status: 404 });
  }
}
