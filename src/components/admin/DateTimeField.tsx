'use client';

import { useEffect, useState } from 'react';

/** "2026-12-15T09:30" in the browser's own time zone. */
function toLocalInput(iso: string): string {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
}

/**
 * Date and time picker that works in the editor's own time zone. The picker
 * itself has no time zone, and the server runs in UTC, so the browser converts
 * the chosen time to an exact moment (ISO string) in a hidden field. Without
 * this, "9:00" typed in Karachi would be saved as 9:00 UTC, five hours late.
 */
export default function DateTimeField({ id, name, value }: { id: string; name: string; value: string }) {
  const [iso, setIso] = useState(value);
  const [local, setLocal] = useState('');
  const [zone, setZone] = useState('');
  // Fill in after mounting: the server does not know the editor's time zone.
  useEffect(() => {
    setLocal(toLocalInput(value));
    setZone(Intl.DateTimeFormat().resolvedOptions().timeZone || '');
  }, [value]);
  return (
    <>
      <input type="hidden" name={name} value={iso} />
      <input
        id={id}
        type="datetime-local"
        value={local}
        style={{ maxWidth: 260 }}
        onChange={(e) => {
          setLocal(e.target.value);
          const d = e.target.value ? new Date(e.target.value) : null;
          setIso(d && !Number.isNaN(d.getTime()) ? d.toISOString() : '');
        }}
      />
      {zone && <div className="help">Time zone: {zone.replace(/_/g, ' ')}</div>}
    </>
  );
}
