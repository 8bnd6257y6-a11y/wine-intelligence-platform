import { createClient } from '@/lib/supabase/server';
import type { user_role } from '@/lib/database.types';

export type Role = 'visitor' | 'registered' | 'premium' | 'admin';

/** Ruolo dell'utente corrente (lato server). visitor se non loggato. */
export async function getUserRole(): Promise<{ role: Role; userId: string | null }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { role: 'visitor', userId: null };

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  return { role: (profile?.role as Role) ?? 'registered', userId: user.id };
}

/** True se l'utente corrente può leggere contenuti con il livello richiesto. */
export async function canAccess(level: 'public' | 'registered' | 'premium' | 'admin'): Promise<boolean> {
  const { role } = await getUserRole();
  if (level === 'public') return true;
  if (level === 'registered') return role !== 'visitor';
  if (level === 'premium') return role === 'premium' || role === 'admin';
  return role === 'admin';
}
