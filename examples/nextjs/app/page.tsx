'use client';

import { useEffect, useRef } from 'react';
import { initAppearance, mountAppearancePicker } from 'web-themes';

export default function HomePage() {
  const hostRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = initAppearance({ namespace: 'my-next-app' });
    const handle = hostRef.current
      ? mountAppearancePicker(hostRef.current, { controller, showLabel: true })
      : null;
    return () => handle?.destroy();
  }, []);

  return (
    <main style={{ maxWidth: 680, margin: '3rem auto', padding: '0 1.25rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0 }}>Next.js App Router</h1>
        <div ref={hostRef} />
      </header>
      <section className="wt-card">
        <h2 className="wt-card-title">CSP-safe FOUC prevention</h2>
        <p className="wt-card-desc">
          <code>beforeInteractive</code> loads the external <code>web-themes-init.js</code> script before hydration—no <code>dangerouslySetInnerHTML</code> required.
        </p>
      </section>
    </main>
  );
}
