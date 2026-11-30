import { createClient } from '@supabase/supabase-js';

/**
 * Client admin con SERVICE ROLE KEY: bypassa RLS.
 * Vietato nel browser e nei componenti client: solo Route Handler server-side.
 * Mai committare la chiave: solo variabile d'ambiente SUPABASE_SERVICE_ROLE_KEY.
 */
export function createAdminClient() {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
    throw new Error('SUPABASE_SERVICE_ROLE_KEY non configurata (solo server)');
  }
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
    { auth: { autoRefreshToken: false, persistSession: false } },
  );
}
