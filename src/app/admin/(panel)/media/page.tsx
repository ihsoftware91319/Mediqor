import { ImageIcon } from 'lucide-react';
import { prisma } from '@/lib/db';
import { ConfirmButton } from '@/components/admin/forms';
import { deleteMedia } from '../../actions';
import MediaUploader from './MediaUploader';
import CopyButton from './CopyButton';

export const metadata = { title: 'Media library' };

const kb = (n: number) => (n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`);

export default async function MediaPage() {
  const items = await prisma.media.findMany({ orderBy: { createdAt: 'desc' }, take: 300 });
  return (
    <>
      <div className="a-head"><div><h1>Media library</h1><p>All uploaded images. Copy an image URL to use it anywhere, including inside articles: ![description](URL)</p></div></div>
      <div className="a-card" style={{ marginBottom: 18 }}><div className="a-card-body"><MediaUploader /></div></div>
      {items.length === 0 ? (
        <div className="a-card a-empty"><ImageIcon /><h3>No images yet</h3><p>Uploaded images will appear here.</p></div>
      ) : (
        <div className="media-grid">
          {items.map((m) => (
            <div key={m.id} className="media-item">
              <div className="thumb"><img src={m.url} alt={m.alt} loading="lazy" /></div>
              <div className="meta">
                <span className="name" title={m.filename}>{m.filename}</span>
                <span>{m.width && m.height ? `${m.width}×${m.height} · ` : ''}{kb(m.size)}</span>
                <div className="row">
                  <CopyButton text={m.url} />
                  <ConfirmButton action={deleteMedia.bind(null, m.id)} label="" small confirmText="Delete this image? Pages using it will show a broken image." />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}
