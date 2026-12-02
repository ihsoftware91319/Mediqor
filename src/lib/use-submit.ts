'use client';

import { startTransition, type FormEvent } from 'react';

/**
 * React 19 resets uncontrolled form fields after a form action finishes.
 * Submitting through this handler keeps what the user typed when the
 * server returns a validation error.
 */
export function submitWith(action: (fd: FormData) => void) {
  return (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    startTransition(() => action(fd));
  };
}
