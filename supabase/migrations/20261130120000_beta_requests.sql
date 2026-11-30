-- Lista d'attesa della beta: chi prova a registrarsi senza invito lascia la propria email,
-- l'amministratore viene avvisato e decide dall'area admin. Si scrive e si legge solo dal server.
-- Conservazione minima: la richiesta sparisce quando viene decisa (approvata → passa in beta_invites;
-- rifiutata → cancellata) e comunque dopo 90 giorni.

create table public.beta_requests (
  email text primary key check (email = lower(email)),
  locale text not null default 'it',
  created_at timestamptz not null default now(),
  notified_at timestamptz                     -- quando è partita l'email all'amministratore
);

alter table public.beta_requests enable row level security;
revoke all on public.beta_requests from anon, authenticated;

select cron.schedule(
  'purge-beta-requests',
  '30 3 * * *',
  $$ delete from public.beta_requests where created_at < now() - interval '90 days'; $$
);
