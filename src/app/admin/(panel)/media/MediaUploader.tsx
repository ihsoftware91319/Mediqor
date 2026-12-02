'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UploadCloud } from 'lucide-react';
import { shrinkImage } from '@/lib/shrink-image';

export default function MediaUploader() {
  const [drag, setDrag] = useState(false);
  const [status, setStatus] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  async function upload(files: FileList | File[]) {
    const list = Array.from(files);
    let done = 0;
    const errors: string[] = [];
    for (const file of list) {
      setStatus(`Uploading ${done + 1} of ${list.length}…`);
      const fd = new FormData();
      fd.append('file', await shrinkImage(file));
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd });
      if (!res.ok) errors.push(`${file.name}: ${(await res.json().catch(() => ({}))).error || (res.status === 413 ? 'file too large' : 'failed')}`);
      done++;
    }
    setStatus(errors.length ? errors.join(' · ') : `${done} file${done === 1 ? '' : 's'} uploaded.`);
    if (input.current) input.current.value = '';
    router.refresh();
  }

  return (
    <div
      className={`dropzone${drag ? ' drag' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files.length) upload(e.dataTransfer.files); }}
    >
      <UploadCloud />
      <p style={{ margin: '0 0 12px' }}>Drag images here, or</p>
      <button type="button" className="a-btn a-btn-primary" onClick={() => input.current?.click()}>Choose images</button>
      <input ref={input} type="file" multiple hidden accept="image/png,image/jpeg,image/webp,image/gif,image/avif" onChange={(e) => e.target.files && upload(e.target.files)} />
      <p className="muted" style={{ margin: '12px 0 0', fontSize: '0.82rem' }}>{status || 'PNG, JPG, WebP, GIF or AVIF up to 10 MB. Large images are resized and optimized automatically.'}</p>
    </div>
  );
}
