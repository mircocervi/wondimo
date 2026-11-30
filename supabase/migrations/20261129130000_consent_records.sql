-- Registro dei consensi: una riga per ogni accettazione del genitore, con la versione dei testi
-- e l'elenco delle singole conferme spuntate. Serve a dimostrare CHE COSA è stato accettato e QUANDO
-- (art. 7(1) GDPR), anche dopo che i testi cambiano. Si scrive solo dal server; il genitore la può leggere.

create table public.consent_records (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents (id) on delete cascade,
  version text not null,                         -- versione di informativa e condizioni d'uso accettata
  items text[] not null,                         -- le conferme spuntate, una per una
  locale text not null,                          -- lingua in cui i testi sono stati mostrati
  country text,
  created_at timestamptz not null default now()
);
create index on public.consent_records (parent_id, created_at desc);

alter table public.consent_records enable row level security;
create policy "parent reads own consents" on public.consent_records
  for select using ((select auth.uid()) = parent_id);
revoke insert, update, delete on public.consent_records from anon, authenticated;
