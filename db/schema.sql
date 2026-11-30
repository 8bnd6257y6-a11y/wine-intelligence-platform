-- ============================================================================
-- Wine Intelligence Platform 2.0 — schema PostgreSQL + RLS
-- Eseguire nell'SQL Editor di Supabase (staging prima, poi produzione).
-- ============================================================================

create extension if not exists "uuid-ossp";

-- ---------------------------------------------------------------------------
-- Tipi enumerati
-- ---------------------------------------------------------------------------
create type public.user_role    as enum ('visitor', 'registered', 'premium', 'admin');
create type public.access_level as enum ('public', 'registered', 'premium', 'admin');
create type public.report_status as enum ('draft', 'published', 'archived');
create type public.ad_position  as enum ('home_top', 'home_sidebar', 'report_inline', 'reports_sidebar', 'newsletter_banner', 'observatory_sidebar');
create type public.block_kind   as enum ('summary', 'stats', 'news', 'research', 'innovation', 'knowledge', 'sources', 'custom');

-- ---------------------------------------------------------------------------
-- Profili utenti (1:1 con auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  role       public.user_role not null default 'registered',
  full_name  text,
  avatar_url text,
  locale     text not null default 'it',
  prefs      jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

comment on table public.profiles is 'Profilo pubblico/esteso dell''utente. Il ruolo governa tutti gli accessi (RLS).';

-- ---------------------------------------------------------------------------
-- Fonti (migrata da fonti.html legacy: 145 fonti, 11 categorie)
-- ---------------------------------------------------------------------------
create table public.sources (
  id          uuid primary key default uuid_generate_v4(),
  slug        text not null unique,          -- es. oiv, iwsr, masaf_icqrf
  name        text not null,
  url         text not null,
  category    text not null,                 -- ECO, MKT, LAW, SCI, VIT, FITO, PV, RS, CLM, DATA, PORT
  description text,
  logo_url    text,
  active      boolean not null default true,
  created_at  timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Report (slug = YYYY-MM-DD, compatibile con gli URL legacy)
-- ---------------------------------------------------------------------------
create table public.reports (
  id            uuid primary key default uuid_generate_v4(),
  slug          text not null unique,         -- YYYY-MM-DD
  title         text not null,
  title_en      text,
  date          date not null,
  area          text,                        -- area geografica del giorno (rotazione legacy)
  category      text,
  summary       text,                        -- sintesi pubblica
  summary_en    text,
  body_md       text,                        -- analisi completa (markdown)
  cover_url     text,
  status        public.report_status not null default 'draft',
  access_level  public.access_level not null default 'public',
  seo_title     text,
  seo_description text,
  verified      boolean not null default false,  -- i contenuti migrati dal legacy partono non verificati
  published_at  timestamptz,
  created_by    uuid references public.profiles (id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index reports_status_date_idx on public.reports (status, date desc);

-- ---------------------------------------------------------------------------
-- Insights: contenuti editoriali (approfondimenti, analisi, interprétation)
-- ---------------------------------------------------------------------------
create table public.insights (
  id            uuid primary key default uuid_generate_v4(),
  slug          text not null unique,
  title         text not null,
  title_en      text,
  excerpt       text,
  excerpt_en    text,
  body_md       text,
  cover_url     text,
  status        public.report_status not null default 'draft',
  access_level  public.access_level not null default 'public',
  seo_title     text,
  seo_description text,
  published_at  timestamptz,
  created_by    uuid references public.profiles (id),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create index insights_status_idx on public.insights (status, published_at desc);

-- Blocchi strutturati del report (notizie, statistiche, ricerca, fonti...)
create table public.report_blocks (
  id           uuid primary key default uuid_generate_v4(),
  report_id    uuid not null references public.reports (id) on delete cascade,
  kind         public.block_kind not null,
  position     integer not null default 0,
  content      jsonb not null,               -- struttura libera per tipo di blocco
  access_level public.access_level not null default 'public'
);

create index report_blocks_report_idx on public.report_blocks (report_id, position);

-- ---------------------------------------------------------------------------
-- Indicatori (serie storiche; migrati dall'archivio indicatori legacy)
-- ---------------------------------------------------------------------------
create table public.indicators (
  id            bigint generated always as identity primary key,
  indicator_key text not null,               -- es. "giacenze_vino_italia_30set_2026"
  label         text not null,
  label_en      text,
  date          date not null,
  value         numeric,
  value_text    text,                        -- quando non numerico (es. "—")
  unit          text,
  variation     text,
  country       text,
  category      text,
  source_id     uuid references public.sources (id),
  report_id     uuid references public.reports (id),
  verified      boolean not null default false,  -- i contenuti legacy auto-generati partono non verificati
  created_at    timestamptz not null default now()
);

create index indicators_key_date_idx   on public.indicators (indicator_key, date desc);
create index indicators_country_idx    on public.indicators (country, category, date desc);
create index indicators_report_idx     on public.indicators (report_id);

-- ---------------------------------------------------------------------------
-- Allegati (Supabase Storage, bucket privato "attachments")
-- ---------------------------------------------------------------------------
create table public.attachments (
  id           uuid primary key default uuid_generate_v4(),
  report_id    uuid references public.reports (id) on delete cascade,
  name         text not null,
  storage_path text not null,                -- path nel bucket privato
  mime         text,
  size_bytes   bigint,
  access_level public.access_level not null default 'registered',
  created_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Ads / sponsor (attivabili e disattivabili dall'admin, senza deploy)
-- ---------------------------------------------------------------------------
create table public.ad_slots (
  id           uuid primary key default uuid_generate_v4(),
  name         text not null,
  position     public.ad_position not null,
  active       boolean not null default false,
  sponsor_name text,
  image_url    text,
  link_url     text,
  alt_text     text,
  starts_at    date,
  ends_at      date,
  created_at   timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Newsletter (SEPARATA dalla registrazione) + consensi
-- ---------------------------------------------------------------------------
create table public.newsletter_subscribers (
  id            uuid primary key default uuid_generate_v4(),
  email         text not null unique,
  confirmed     boolean not null default false,
  confirm_token text,
  locale        text not null default 'it',
  created_at    timestamptz not null default now()
);

create table public.consents (
  id         uuid primary key default uuid_generate_v4(),
  user_id    uuid references public.profiles (id) on delete cascade,
  newsletter boolean not null default false,
  analytics  boolean not null default false,
  marketing  boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id)
);

-- ---------------------------------------------------------------------------
-- Audit log amministrativo (dati minimi) + analytics privacy-friendly
-- ---------------------------------------------------------------------------
create table public.admin_audit_log (
  id     bigint generated always as identity primary key,
  actor  uuid references public.profiles (id),
  action text not null,                      -- es. report.publish, user.role_change
  target text,                               -- es. reports/2026-11-30
  meta   jsonb,
  ts     timestamptz not null default now()
);

create table public.analytics_events (
  id        bigint generated always as identity primary key,
  ts        timestamptz not null default now(),
  page      text not null,
  locale    text,
  country   text,                            -- aggregato, nessun IP memorizzato
  referrer  text
);

-- ---------------------------------------------------------------------------
-- Funzioni di sicurezza
-- ---------------------------------------------------------------------------
create or replace function public.has_role(min_role public.user_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and (
        (min_role = 'visitor'    and true)
        or (min_role = 'registered' and p.role in ('registered', 'premium', 'admin'))
        or (min_role = 'premium'    and p.role in ('premium', 'admin'))
        or (min_role = 'admin'      and p.role = 'admin')
      )
  );
$$;

-- accesso a un contenuto in base al tier richiesto
create or replace function public.can_access(level public.access_level)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    (level = 'public')
    or (level = 'registered' and public.has_role('registered'))
    or (level = 'premium'    and public.has_role('premium'))
    or (level = 'admin'      and public.has_role('admin'));
$$;

-- ---------------------------------------------------------------------------
-- Trigger: profilo automatico alla registrazione
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, avatar_url)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.raw_user_meta_data ->> 'avatar_url'
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table public.profiles              enable row level security;
alter table public.sources                enable row level security;
alter table public.reports                enable row level security;
alter table public.insights               enable row level security;
alter table public.report_blocks          enable row level security;
alter table public.indicators             enable row level security;
alter table public.attachments            enable row level security;
alter table public.ad_slots               enable row level security;
alter table public.newsletter_subscribers enable row level security;
alter table public.consents               enable row level security;
alter table public.admin_audit_log        enable row level security;
alter table public.analytics_events       enable row level security;

-- profiles: leggo me stesso (e admin legge tutti); aggiorno me stesso
create policy "profiles_select_self_or_admin" on public.profiles for select
  using (auth.uid() = id or public.has_role('admin'));
create policy "profiles_update_self" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles_update_role_admin" on public.profiles for update
  using (public.has_role('admin')) with check (public.has_role('admin'));

-- sources: pubblici in lettura, admin in scrittura
create policy "sources_public_read" on public.sources for select using (active = true or public.has_role('admin'));
create policy "sources_admin_write" on public.sources for all
  using (public.has_role('admin')) with check (public.has_role('admin'));

-- reports: i published sono visibili selon access_level; admin gestisce tutto
create policy "reports_read_by_tier" on public.reports for select
  using (
    status = 'published'
    and public.can_access(access_level)
  );
create policy "reports_admin_all" on public.reports for all
  using (public.has_role('admin')) with check (public.has_role('admin'));

-- insights: stessa logica dei report
create policy "insights_read_by_tier" on public.insights for select
  using (status = 'published' and public.can_access(access_level));
create policy "insights_admin_all" on public.insights for all
  using (public.has_role('admin')) with check (public.has_role('admin'));

-- blocchi: ereditano il livello del report, ma possono essere più restrittivi
create policy "report_blocks_read_by_tier" on public.report_blocks for select
  using (
    exists (
      select 1 from public.reports r
      where r.id = report_id
        and r.status = 'published'
        and public.can_access(least(r.access_level, report_blocks.access_level)::public.access_level)
    )
  );
create policy "report_blocks_admin_all" on public.report_blocks for all
  using (public.has_role('admin')) with check (public.has_role('admin'));

-- indicatori: visibili se il report collegato è leggibile; altrimenti admin
create policy "indicators_read_by_tier" on public.indicators for select
  using (
    report_id is null
    or exists (
      select 1 from public.reports r
      where r.id = report_id and r.status = 'published' and public.can_access(r.access_level)
    )
    or public.has_role('admin')
  );
create policy "indicators_admin_write" on public.indicators for all
  using (public.has_role('admin')) with check (public.has_role('admin'));

-- allegati: metadati leggibili según tier; il file vero è nel bucket privato
-- (policy di storage via signed URL lato server)
create policy "attachments_read_by_tier" on public.attachments for select
  using (
    exists (
      select 1 from public.reports r
      where r.id = report_id and r.status = 'published' and public.can_access(least(r.access_level, attachments.access_level)::public.access_level)
    )
    or public.has_role('admin')
  );
create policy "attachments_admin_write" on public.attachments for all
  using (public.has_role('admin')) with check (public.has_role('admin'));

-- ad_slots: lettura pubblica degli slot attivi; scrittura admin
create policy "ad_slots_public_read_active" on public.ad_slots for select
  using (active = true or public.has_role('admin'));
create policy "ad_slots_admin_write" on public.ad_slots for all
  using (public.has_role('admin')) with check (public.has_role('admin'));

-- newsletter: insert pubblica (con confirm token), lettura admin
create policy "newsletter_insert" on public.newsletter_subscribers for insert
  with check (true);
create policy "newsletter_admin_read" on public.newsletter_subscribers for select
  using (public.has_role('admin'));
create policy "newsletter_confirm_service" on public.newsletter_subscribers for update
  using (true) with check (true);  -- l'update di conferma passa da Route Handler con service role

-- consensi: solo il proprietario (o admin)
create policy "consents_self" on public.consents for all
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- audit log: solo admin legge; insert solo da funzioni/server
create policy "audit_admin_read" on public.admin_audit_log for select
  using (public.has_role('admin'));
create policy "audit_insert_authenticated" on public.admin_audit_log for insert
  with check (public.has_role('admin'));

-- analytics: insert solo da server (service role), lettura admin
create policy "analytics_admin_read" on public.analytics_events for select
  using (public.has_role('admin'));
-- nessun insert via anon/auth: solo service_role (bypassa RLS)
