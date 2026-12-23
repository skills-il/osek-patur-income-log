'use client';

import { useEffect, useState } from 'react';

/** On a phone the form scrolls away, so this stays at the bottom and leads back to it. */
export function AddButton({ onAdd }: { onAdd: () => void }) {
  const [away, setAway] = useState(false);

  useEffect(() => {
    const form = document.getElementById('entry-form');
    if (!form) return;
    const watch = new IntersectionObserver(([seen]) => setAway(!seen.isIntersecting));
    watch.observe(form);
    return () => watch.disconnect();
  }, []);

  return <button type="button" className="primary add-button" hidden={!away} onClick={onAdd}>הוספת הכנסה</button>;
}
