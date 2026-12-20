-- Registrazione aperta con attivazione manuale.
-- Chiunque può chiedere il codice e creare l'account; finché l'email non è in public.beta_invites
-- l'account è "in attesa": l'app mostra solo la pagina di attesa, l'amministratore viene avvisato
-- e decide dall'area admin. Il blocco vale anche lato database (policy restrittive qui sotto),
-- quindi chi chiamasse l'API di Supabase direttamente non può scrivere né leggere dati di famiglia.

-- 1. L'hook non blocca più la creazione dell'utente (resta configurato, ma lascia passare tutti).
create or replace function public.hook_before_user_created(event jsonb) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  return '{}'::jsonb;
end $$;

-- 2. Account attivo = email tra gli invitati/approvati.
create function public.is_active_member() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.beta_invites where email = lower(auth.jwt() ->> 'email')
  );
$$;
revoke execute on function public.is_active_member() from public, anon;
grant execute on function public.is_active_member() to authenticated;

-- 3. Policy restrittiva su ogni tabella di famiglia: senza attivazione la RLS non concede nulla.
do $$
declare
  t text;
begin
  foreach t in array array[
    'parents', 'children', 'chat_messages', 'safety_alerts', 'activity_results',
    'friend_invites', 'friendships', 'challenges', 'friend_messages', 'consent_records'
  ] loop
    execute format(
      'create policy "only active members" on public.%I as restrictive for all to authenticated
         using ((select public.is_active_member())) with check ((select public.is_active_member()))',
      t
    );
  end loop;
end $$;

-- 4. La richiesta ricorda l'utente già creato: se l'amministratore rifiuta, l'account viene cancellato.
alter table public.beta_requests
  add column user_id uuid references auth.users (id) on delete cascade;
