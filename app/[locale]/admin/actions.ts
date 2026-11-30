'use server';

import { revalidatePath } from 'next/cache';
import { createAdminClient } from '@/lib/supabase/admin';
import { getUserRole } from '@/lib/roles';

/**
 * Server actions admin: ogni azione verifica il ruolo lato server (RLS + check
 * esplicito) e scrive una riga minima in admin_audit_log.
 */

async function requireAdmin() {
  const { role, userId } = await getUserRole();
  if (role !== 'admin' || !userId) throw new Error('Accesso negato: ruolo admin richiesto');
  return userId;
}

async function audit(actor: string, action: string, target: string, meta?: Record<string, unknown>) {
  const admin = createAdminClient();
  await admin.from('admin_audit_log').insert({ actor, action, target, meta: meta ?? {} });
}

export async function setReportStatus(formData: FormData) {
  const actor = await requireAdmin();
  const id = String(formData.get('id'));
  const status = String(formData.get('status')) as 'draft' | 'published' | 'archived';
  const admin = createAdminClient();
  await admin
    .from('reports')
    .update({ status, published_at: status === 'published' ? new Date().toISOString() : null, updated_at: new Date().toISOString() })
    .eq('id', id);
  await audit(actor, `report.${status}`, `reports:${id}`);
  revalidatePath('/it/reports');
  revalidatePath('/en/reports');
}

export async function setUserRole(formData: FormData) {
  const actor = await requireAdmin();
  const userId = String(formData.get('userId'));
  const role = String(formData.get('role'));
  if (!['registered', 'premium', 'admin'].includes(role)) throw new Error('Ruolo non valido');
  if (userId === actor && role !== 'admin') throw new Error('Non puoi retrocedere te stesso');
  const admin = createAdminClient();
  await admin.from('profiles').update({ role, updated_at: new Date().toISOString() }).eq('id', userId);
  await audit(actor, 'user.role_change', `profiles:${userId}`, { role });
  revalidatePath('/it/admin');
}

export async function toggleAdSlot(formData: FormData) {
  const actor = await requireAdmin();
  const id = String(formData.get('id'));
  const active = String(formData.get('active')) === 'true';
  const admin = createAdminClient();
  await admin.from('ad_slots').update({ active }).eq('id', id);
  await audit(actor, `ad_slot.${active ? 'activate' : 'deactivate'}`, `ad_slots:${id}`);
  revalidatePath('/it');
  revalidatePath('/en');
}
