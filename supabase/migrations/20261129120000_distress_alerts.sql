-- Escalation al genitore: nuova categoria "malessere" (tristezza, paura, dolore, pericolo)
-- e traccia dell'email di avviso inviata (per non mandarne troppe di fila).

alter type public.safety_category add value if not exists 'distress';

alter table public.safety_alerts
  add column notified_at timestamptz,          -- quando è partita l'email al genitore (null = nessuna email)
  add column source text;                      -- 'rules' (regole fisse) oppure 'model' (classificatore AI)
