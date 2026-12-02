import 'server-only';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { put, del } from '@vercel/blob';

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || './uploads');
export const PRIVATE_DIR = path.resolve(process.env.PRIVATE_DIR || './private');

/** On Vercel (or when a Blob token is set) images go to Vercel Blob instead of the local disk. */
export const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN);
/** Resumes are kept in the database where the local disk is not permanent (Vercel). */
export const resumesInDb = () => useBlob() || Boolean(process.env.VERCEL) || process.env.RESUME_STORAGE === 'database';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_RESUME_BYTES = 4 * 1024 * 1024;

function startsWith(buf: Buffer, bytes: number[], offset = 0) {
  return bytes.every((b, i) => buf[offset + i] === b);
}

function detectImage(buf: Buffer): string | null {
  if (startsWith(buf, [0x89, 0x50, 0x4e, 0x47])) return 'png';
  if (startsWith(buf, [0xff, 0xd8, 0xff])) return 'jpg';
  if (startsWith(buf, [0x47, 0x49, 0x46, 0x38])) return 'gif';
  if (startsWith(buf, [0x52, 0x49, 0x46, 0x46]) && startsWith(buf, [0x57, 0x45, 0x42, 0x50], 8)) return 'webp';
  if (buf.slice(4, 12).toString('latin1').includes('ftypavif')) return 'avif';
  return null;
}

function detectDocument(buf: Buffer): 'pdf' | 'docx' | 'doc' | null {
  if (startsWith(buf, [0x25, 0x50, 0x44, 0x46])) return 'pdf';
  if (startsWith(buf, [0x50, 0x4b, 0x03, 0x04])) return 'docx';
  if (startsWith(buf, [0xd0, 0xcf, 0x11, 0xe0])) return 'doc';
  return null;
}

export type SavedImage = { url: string; filename: string; mime: string; size: number; width?: number; height?: number };

/**
 * Validates an uploaded image by its bytes, resizes very large images and
 * stores it as WebP for fast loading. Returns the public URL.
 */
export async function saveImage(file: File): Promise<SavedImage> {
  if (!file || file.size === 0) throw new Error('Please choose an image file.');
  if (file.size > MAX_IMAGE_BYTES) throw new Error('Image is too large. Maximum size is 10 MB.');
  const input = Buffer.from(await file.arrayBuffer());
  const kind = detectImage(input);
  if (!kind) throw new Error('Unsupported file. Please upload a PNG, JPG, WebP, GIF or AVIF image.');

  const now = new Date();
  const dir = path.join(String(now.getFullYear()), String(now.getMonth() + 1).padStart(2, '0'));
  if (!useBlob()) await mkdir(path.join(UPLOAD_DIR, dir), { recursive: true });
  const base = crypto.randomBytes(10).toString('hex');

  let out: Buffer = input;
  let ext = kind;
  let mime = `image/${kind === 'jpg' ? 'jpeg' : kind}`;
  let width: number | undefined;
  let height: number | undefined;

  if (kind !== 'gif') {
    const img = sharp(input, { failOn: 'error' }).rotate();
    out = await img.resize({ width: 2000, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
    ext = 'webp';
    mime = 'image/webp';
    const meta = await sharp(out).metadata();
    width = meta.width;
    height = meta.height;
  }

  const rel = path.join(dir, `${base}.${ext}`);
  const publicPath = rel.split(path.sep).join('/');
  if (useBlob()) {
    const blob = await put(`uploads/${publicPath}`, out, { access: 'public', contentType: mime, addRandomSuffix: false, cacheControlMaxAge: 31536000 });
    return { url: blob.url, filename: file.name.slice(0, 200), mime, size: out.length, width, height };
  }
  await writeFile(path.join(UPLOAD_DIR, rel), out);
  return { url: `/uploads/${publicPath}`, filename: file.name.slice(0, 200), mime, size: out.length, width, height };
}

export async function deleteUpload(url: string) {
  if (/^https:\/\/[^/]+\.blob\.vercel-storage\.com\//.test(url)) {
    if (useBlob()) await del(url).catch(() => {});
    return;
  }
  if (!url.startsWith('/uploads/')) return;
  const full = path.resolve(UPLOAD_DIR, url.slice('/uploads/'.length));
  if (!full.startsWith(UPLOAD_DIR + path.sep)) return;
  await unlink(full).catch(() => {});
}

const docMime = { pdf: 'application/pdf', doc: 'application/msword', docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' };

/** Stores a resume privately: in the database on Vercel, otherwise in the private directory. */
export async function saveResume(file: File): Promise<{ stored: string | null; original: string; data?: Buffer; mime: string }> {
  if (file.size > MAX_RESUME_BYTES) throw new Error('Resume is too large. Maximum size is 4 MB.');
  const buf = Buffer.from(await file.arrayBuffer());
  const kind = detectDocument(buf);
  if (!kind) throw new Error('Please upload your resume as a PDF or Word document.');
  const original = file.name.replace(/[^\w.\- ]+/g, '_').slice(0, 120);
  if (resumesInDb()) return { stored: null, original, data: buf, mime: docMime[kind] };
  await mkdir(path.join(PRIVATE_DIR, 'resumes'), { recursive: true });
  const stored = `resumes/${crypto.randomBytes(12).toString('hex')}.${kind}`;
  await writeFile(path.join(PRIVATE_DIR, stored), buf);
  return { stored, original, mime: docMime[kind] };
}

export function privatePath(rel: string): string | null {
  const full = path.resolve(PRIVATE_DIR, rel);
  return full.startsWith(PRIVATE_DIR + path.sep) ? full : null;
}

export function uploadPath(parts: string[]): string | null {
  const full = path.resolve(UPLOAD_DIR, ...parts);
  return full.startsWith(UPLOAD_DIR + path.sep) ? full : null;
}
