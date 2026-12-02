'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';

export default function Faq({ items }: { items: { id: string; question: string; answer: string }[] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="faq">
      {items.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={f.id} className={`faq-item${isOpen ? ' open' : ''}`}>
            <button className="faq-q" aria-expanded={isOpen} aria-controls={`faq-${i}`} onClick={() => setOpen(isOpen ? -1 : i)}>
              {f.question}<Plus />
            </button>
            <div className="faq-a" id={`faq-${i}`} role="region">
              <div><p>{f.answer}</p></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
