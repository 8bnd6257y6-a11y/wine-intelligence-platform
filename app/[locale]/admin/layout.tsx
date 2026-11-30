import { notFound, redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

/**
 * Gate UI dell'area admin. Il controllo autorizzativo definitivo è la policy
 * RLS `has_role('admin')` sul database: un admin route handler che legge
 * tabelle riservate fallisce comunque senza il ruolo.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (process.env.DEMO_EXPORT === '1') notFound(); // demo statica: niente backend
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/it/auth/login?redirectTo=/it/admin');

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single();

  if (profile?.role !== 'admin') redirect('/it');

  return <main>{children}</main>;
}
