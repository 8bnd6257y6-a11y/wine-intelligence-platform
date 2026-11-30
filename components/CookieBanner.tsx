'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { p } from '@/lib/paths';

const KEY = 'wi-consent-v1';

/**
 * Banner cookie minimale: registra il consenso in localStorage e, se l'utente
 * è loggato, anche nella tabella `consents` (analytics/newsletter/marketing separati).
 */
export default function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  async function accept(analytics: boolean) {
    const value = { analytics, ts: new Date().toISOString() };
    try {
      localStorage.setItem(KEY, JSON.stringify(value));
    } catch {}
    setVisible(false);
    try {
      const supabase = createClient();
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from('consents').upsert({
          user_id: user.id,
          analytics,
          updated_at: new Date().toISOString(),
        });
      }
    } catch {}
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Informativa cookie"
      style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 50,
        background: 'var(--ink)', color: 'var(--sand)', padding: '16px 24px',
        display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap',
      }}
    >
      <span style={{ flex: 1, minWidth: 240, fontSize: 14 }}>
        Usiamo solo cookie tecnici e, con il tuo consenso, analytics anonimi (nessun IP, nessun tracciamento di terze parti).
        Leggi l&apos;<a href={p('/it/legal/cookie')} style={{ color: 'var(--gold)' }}>informativa cookie</a> e la{' '}
        <a href={p('/it/legal/privacy')} style={{ color: 'var(--gold)' }}>privacy policy</a>.
      </span>
      <button onClick={() => accept(true)} className="badge" style={{ border: 0, padding: '10px 16px', cursor: 'pointer' }}>
        Accetta tutti
      </button>
      <button
        onClick={() => accept(false)}
        style={{ padding: '10px 16px', borderRadius: 999, border: '1px solid var(--sand)', background: 'transparent', color: 'var(--sand)', cursor: 'pointer' }}
      >
        Solo tecnici
      </button>
    </div>
  );
}
