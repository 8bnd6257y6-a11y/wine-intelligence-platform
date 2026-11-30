import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Eliminazione account (GDPR: diritto alla cancellazione).
 * Verifica la sessione, logga l'azione in admin_audit_log, elimina l'utente auth
 * (la riga profiles cade in cascade) e invalida la sessione.
 */
export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'non autenticato' }, { status: 401 });

  const admin = createAdminClient();

  await admin.from('admin_audit_log').insert({
    actor: user.id,
    action: 'account.delete',
    target: user.id,
    meta: { email: user.email },
  });

  const { error } = await admin.auth.admin.deleteUser(user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await supabase.auth.signOut();
  return NextResponse.json({ ok: true });
}
