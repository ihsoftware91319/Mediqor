import { getSession } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { saveImage } from '@/lib/storage';
import { logActivity } from '@/lib/activity';

export async function POST(req: Request) {
  const me = await getSession();
  if (!me) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  const fd = await req.formData();
  const file = fd.get('file');
  if (!(file instanceof File)) return Response.json({ error: 'No file received.' }, { status: 400 });
  try {
    const saved = await saveImage(file);
    const media = await prisma.media.create({
      data: { url: saved.url, filename: saved.filename, mime: saved.mime, size: saved.size, width: saved.width, height: saved.height, alt: String(fd.get('alt') || '') },
    });
    await logActivity(me, 'Uploaded image', 'Media', media.id, media.filename);
    return Response.json({ url: media.url, id: media.id, width: media.width, height: media.height });
  } catch (e) {
    return Response.json({ error: (e as Error).message || 'Upload failed.' }, { status: 400 });
  }
}
