import { useEffect, useRef, useState } from 'react';
import { initAppearance, mountAppearancePicker, type AppearanceState } from 'web-themes';
import 'web-themes/css';
import 'web-themes/css/base';

const controller = initAppearance({
  namespace: 'react-vite-demo',
  defaults: { theme: 'nordic', mode: 'system', style: 'modern' },
  themes: ['default', 'graphite', 'nordic', 'paper'],
});

export default function App() {
  const pickerRef = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<AppearanceState>(() => controller.getState());

  useEffect(() => {
    const unsubscribe = controller.subscribe(setState);
    const handle = pickerRef.current
      ? mountAppearancePicker(pickerRef.current, { controller, showLabel: true })
      : null;
    return () => {
      unsubscribe();
      handle?.destroy();
    };
  }, []);

  return (
    <div style={{ maxWidth: 680, margin: '3rem auto', padding: '0 1.25rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <h1 style={{ margin: 0 }}>React + Vite</h1>
        <div ref={pickerRef} />
      </header>
      <main className="wt-card">
        <h2 className="wt-card-title">Active: {state.theme} ({state.resolvedMode}) · {state.style}</h2>
        <p className="wt-card-desc">
          Uses a pinned theme whitelist and custom storage namespace without wrapping your app in a Context provider.
        </p>
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
          <button className="wt-btn wt-btn-primary" onClick={() => controller.setMode('dark')}>Force Dark</button>
          <button className="wt-btn" onClick={() => controller.reset()}>Reset</button>
        </div>
      </main>
    </div>
  );
}
