import Link from 'next/link';

export default function VerifyEmailPage() {
  return (
    <main className="section">
      <div className="wrap" style={{ maxWidth: 460 }}>
        <h1>Email verificata ✅</h1>
        <p>Il tuo account è attivo. Puoi <Link href="/it/auth/login">accedere</Link>.</p>
      </div>
    </main>
  );
}
