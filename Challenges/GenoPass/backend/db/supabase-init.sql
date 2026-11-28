-- GenoPass schema for Supabase. Same tables and constraint names Hibernate generates (ddl-auto=update keeps
-- working on top), plus: a unique guard username, an index on the visits -> visitors foreign key, and RLS
-- with no policies so Supabase's public Data API (anon / authenticated keys) can't read or write them.
-- The backend connects as `postgres`, which bypasses RLS.

create table if not exists public.guards (
    id uuid not null constraint guards_pkey primary key,
    hashed_pin varchar(255) not null,
    user_name varchar(255) not null constraint guards_user_name_key unique
);

create table if not exists public.visitors (
    id uuid not null constraint visitors_pkey primary key,
    company varchar(255) not null,
    dni varchar(255) not null constraint uk213nyjqas00eej8nwrl9746pg unique,
    full_name varchar(255) not null,
    photo_url varchar(255) not null,
    sector varchar(255) not null constraint visitors_sector_check check (sector in
        ('Administración', 'Operaciones', 'Logística', 'Almacén', 'Seguridad', 'Recepción', 'Mantenimiento'))
);

create table if not exists public.visits (
    id uuid not null constraint visits_pkey primary key,
    entry_time timestamp(6) without time zone not null,
    exit_time timestamp(6) without time zone,
    qr_token varchar(255) not null constraint ukkstcbpq8jog16g4kfgyxqun5r unique,
    sector varchar(255) not null constraint visits_sector_check check (sector in
        ('Administración', 'Operaciones', 'Logística', 'Almacén', 'Seguridad', 'Recepción', 'Mantenimiento')),
    visitor_id uuid not null constraint fktfumkdqm9bk2e7m5wqx5k1xck references public.visitors (id)
);

create index if not exists visits_visitor_id_idx on public.visits (visitor_id);

alter table public.guards enable row level security;
alter table public.visitors enable row level security;
alter table public.visits enable row level security;

revoke all on public.guards, public.visitors, public.visits from anon, authenticated;

-- Least-privilege login role for the backend. Generate a long random password, put it in DB_PASSWORD
-- (Render / backend/.env) and replace the placeholder; the backend connects as
-- `genopass_app.<project_ref>` through the transaction pooler (aws-1-<region>.pooler.supabase.com:6543).
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'genopass_app') then
    create role genopass_app login password '<generated password or its SCRAM-SHA-256 verifier>';
  end if;
end $$;

grant usage on schema public to genopass_app;
grant select, insert, update, delete on public.guards, public.visitors, public.visits to genopass_app;

create policy genopass_app_all on public.guards for all to genopass_app using (true) with check (true);
create policy genopass_app_all on public.visitors for all to genopass_app using (true) with check (true);
create policy genopass_app_all on public.visits for all to genopass_app using (true) with check (true);

-- Visitor photos bucket: public reads, max 5 MB, images only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('visitors', 'visitors', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

-- The backend uploads with the publishable key: allow only inserts into visitors/ of that bucket.
-- With a sb_secret_ key in SUPABASE_SERVICE_KEY this policy isn't needed.
create policy genopass_visitor_photo_upload on storage.objects for insert to anon
  with check (bucket_id = 'visitors' and (storage.foldername(name))[1] = 'visitors');
