import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import AccountPanel from './account-panel';

export default async function AccountPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect('/it/auth/login?redirectTo=/it/account');

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();

  return (
    <main className="section">
      <div className="wrap" style={{ maxWidth: 640 }}>
        <h1>Il mio account</h1>
        <AccountPanel
          email={user.email ?? ''}
          fullName={profile?.full_name ?? ''}
          role={profile?.role ?? 'registered'}
          locale={profile?.locale ?? 'it'}
        />
      </div>
    </main>
  );
}
