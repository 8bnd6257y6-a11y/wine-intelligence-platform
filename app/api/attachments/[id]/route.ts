import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Download sicuro di un allegato dal bucket PRIVATO "attachments":
 * 1. la query su `attachments` passa per RLS → se il tier non basta, 404 (no leak);
 * 2. il file vero viene servito solo via signed URL a tempo (1h), generato con
 *    la service role key lato server. Mai un URL pubblico dello storage.
 */
// In demo (export statico) gli allegati privati non esistono: nessuna istanza generata.
export const dynamicParams = false;
export async function generateStaticParams() {
  return [];
}

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (process.env.DEMO_EXPORT === '1') {
    return NextResponse.json({ error: 'non disponibile in versione demo' }, { status: 404 });
  }
  const { id } = await params;

  const supabase = await createClient();
  const { data: attachment } = await supabase
    .from('attachments')
    .select('id, name, storage_path, mime')
    .eq('id', id)
    .maybeSingle();

  if (!attachment) {
    return NextResponse.json({ error: 'allegato non trovato o non accessibile' }, { status: 404 });
  }

  const admin = createAdminClient();
  const { data, error } = await admin.storage
    .from('attachments')
    .createSignedUrl(attachment.storage_path, 3600);

  if (error || !data) {
    return NextResponse.json({ error: 'impossibile generare il link' }, { status: 500 });
  }

  return NextResponse.json({ url: data.signedUrl, name: attachment.name, mime: attachment.mime });
}
