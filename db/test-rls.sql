-- ============================================================================
-- test-rls.sql — Fase 4/8: verifica dei livelli di accesso (eseguire su STAGING)
-- Da SQL Editor come postgres, impersonando ruoli con:
--   set request.jwt.claims = '{"sub":"<user-id>","role":"authenticated"}';
-- ============================================================================

-- 1. Utente anonimo (anon key): vede solo report pubblici publicados
select count(*) as anon_public_reports from public.reports
where status = 'published' and access_level = 'public';  -- atteso: > 0 dopo seed

-- 2. Con JWT di un utente registered: non deve vedere report premium
--    (impostare prima il claim con l'id di un profilo role='registered')
select slug, access_level from public.reports
where status = 'published' and not public.can_access(access_level);  -- atteso: 0 righe

-- 3. Stessa verifica su attachments e report_blocks
select count(*) from public.attachments a
where not exists (select 1 from public.reports r where r.id = a.report_id and r.status='published' and public.can_access(r.access_level));

-- 4. has_role: admin vede tutto
--    (impostare claim con id profilo admin)
select public.has_role('admin') as admin_check;  -- atteso: true solo per admin

-- 5. Nessuna tabella deve restituire righe a anon su dati riservati:
select count(*) as leaked from public.reports where access_level <> 'public' and status = 'published';
-- NB: il filtro RLS si applica al ruolo del JWT; con anon key il conteggio deve dare 0
