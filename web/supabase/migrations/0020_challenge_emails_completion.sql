-- Erweitert challenge_emails um die Daten, die für die "Challenge wurde
-- angenommen"-Benachrichtigung an die herausfordernde Person gebraucht
-- werden: wer/was wurde herausgefordert (für den E-Mail-Text), und -- sobald
-- die herausgeforderte Person fertig gespielt hat -- deren Ergebnis.
-- `id` wird beim Versand jetzt clientseitig erzeugt (crypto.randomUUID())
-- und sowohl in den Challenge-Link als auch in diese Zeile geschrieben,
-- damit die Spiel-Seite beim Abschluss genau diese Zeile wiederfindet.

alter table challenge_emails
  add column if not exists game_title text,
  add column if not exists from_name text,
  add column if not exists from_email text,
  add column if not exists challenger_points integer,
  add column if not exists challenger_seconds integer,
  add column if not exists completed_at timestamptz,
  add column if not exists opponent_points integer,
  add column if not exists opponent_seconds integer;
