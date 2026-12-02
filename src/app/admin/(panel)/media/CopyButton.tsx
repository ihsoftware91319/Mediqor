'use client';

import { useState } from 'react';
import { Copy, Check } from 'lucide-react';

export default function CopyButton({ text }: { text: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className="a-btn a-btn-sm"
      onClick={async () => {
        try { await navigator.clipboard.writeText(text); setOk(true); setTimeout(() => setOk(false), 1500); } catch { window.prompt('Copy this URL:', text); }
      }}
    >
      {ok ? <Check /> : <Copy />}{ok ? 'Copied' : 'Copy URL'}
    </button>
  );
}
