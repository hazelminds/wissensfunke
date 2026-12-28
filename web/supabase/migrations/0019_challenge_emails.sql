-- Protokolliert jede per E-Mail verschickte Spiel-Herausforderung -- einzig
-- fürs serverseitige Rate-Limit (max. X Mails/Tag pro Person), damit das
-- "Freund per E-Mail herausfordern"-Feature nicht zum Spam-Versand über
-- unseren Account/unsere Domain missbraucht werden kann. Kein Nutzer-Zugriff
-- nötig (Lesen/Schreiben läuft ausschließlich über den Service-Role-Client
-- in der Server-Action), deshalb RLS ohne eigene Policies -- komplett
-- verriegelt für anon/authenticated, wie bei den meisten anderen Tabellen
-- dieses Projekts.

create table if not exists challenge_emails (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  sent_to_email text not null,
  created_at timestamptz not null default now()
);

create index if not exists challenge_emails_user_created_idx
  on challenge_emails (user_id, created_at);

alter table challenge_emails enable row level security;
