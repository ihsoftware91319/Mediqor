import { readFile, stat } from 'node:fs/promises';
import { uploadPath } from '@/lib/storage';

// Serves images uploaded through the admin panel when they are stored on the local
// disk (Docker / self-hosted). On Vercel images live in Blob storage instead, so
// nothing is ever stored here and requests simply 404.

const types: Record<string, string> = {
  webp: 'image/webp',
  gif: 'image/gif',
  png: 'image/png',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  avif: 'image/avif',
};

export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const parts = (await params).path;
  const ext = parts[parts.length - 1]?.split('.').pop()?.toLowerCase() || '';
  const type = types[ext];
  const full = type ? uploadPath(parts) : null;
  if (!full) return new Response('Not found', { status: 404 });
  try {
    const info = await stat(full);
    if (!info.isFile()) return new Response('Not found', { status: 404 });
    const data = await readFile(full);
    return new Response(new Uint8Array(data), {
      headers: {
        'Content-Type': type,
        'Content-Length': String(data.length),
        // File names are random and never reused, so they can be cached for good.
        'Cache-Control': 'public, max-age=31536000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  } catch {
    return new Response('Not found', { status: 404 });
  }
}
