# Wondimo: punto della situazione (passaggio a Cursor)

Aggiornato il 1° dicembre 2026. In produzione c'è il commit `5342f27` (branch `main` = `dev`).

Wondimo è una PWA educativa per bambini dai 3 ai 13 anni. Ha giochi legati al programma della scuola italiana, sette personaggi e una chat con AI protetta da regole per età. Il genitore ha un'area con PIN, la beta è su invito.

Leggi prima `CLAUDE.md` e `AGENTS.md`: valgono anche in Cursor. Le regole più importanti sono riassunte in `.cursor/rules/wondimo.mdc`.

---

## 1. Come si avvia

```bash
npx supabase start          # Supabase locale: API 5610, DB 5611, Studio 5612, Mailpit 5613
npm run dev                 # app su http://localhost:5600
```

- Test, lint, tipi e build: `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`. Al momento i test sono 430 e passano tutti; lint e build sono puliti.
- Account di prova locali, con PIN `2468`:
  - `genitore.test@example.com`
  - `genitore.due@example.com`, con la figlia "Giulia" in 2ª elementare
- Le variabili d'ambiente sono elencate in `.env.example`. Il file `.env` vero non va mai in git, perché il repo è **pubblico**.

## 2. Pubblicare

- Il deploy su Vercel è **manuale**: Git non è collegato a Vercel. Regione `fra1`.
  ```bash
  git push origin dev:main          # solo con un via libera esplicito
  npx -y vercel@68.0.0 deploy --prod --yes
  npx -y vercel@68.0.0 inspect <url-del-deploy>   # deve dire Ready
  ```
- Il Supabase di produzione è collegato con `npx supabase link`. La password del database sta in `.env` come `SUPABASE_DB_PASSWORD_PROD`.
  - Per portare in produzione le migrazioni nuove: `npx supabase db push`.
  - Dopo ogni modifica allo schema: nuova migrazione in `supabase/migrations/`, poi `npx supabase migration up` in locale e `npm run db:types`.
- Variabili su Vercel (produzione): `ADMIN_EMAILS`, `BETA_EMAILS=on`, `BREVO_API_KEY`, più le chiavi Supabase e OpenRouter.
  - `ALERT_EMAILS` **non** è impostata, quindi le email di allerta ai genitori sono spente.
- Il sito è `https://wondimo.com`. Il dominio è su Register.it. Il progetto GCP `wondimo` esiste, ma l'app gira su Vercel.

## 3. Mappa del codice

| Area | Dove |
|---|---|
| Rotte (IT/EN) | `src/app/[lang]/`: landing (`page.tsx` + `class-explorer.tsx`), `login`, `onboarding`, `parent`, `play`, `admin`, `trust` |
| Giochi: modello | `src/games/types.ts`. Un gioco è un **argomento** (Skill) giocato con una **meccanica**; l'id è `${skill.id}~${mechanic}` e finisce nel DB, quindi va tenuto **stabile** |
| Giochi: catalogo | `src/games/registry.ts`: `gamesFor`, `gameById` (traduce anche gli id vecchi), `buildRound` (con seme, per le sfide tra amici), `dailyPicks`, `catalogStats` |
| Giochi: contenuti | `src/games/skills/*.ts`, con gli aiuti in `helpers.ts` (quizBank, pairBank, sortBank…). Il test `skills.test.ts` controlla ogni argomento |
| Giochi: meccaniche | `src/games/mechanics/*.tsx`. Ci sono 22 meccaniche: quiz, palloncini, acchiappa, rana, memory, collega, costruttore, cestini, razzo, orologio, negozio, abaco, pizza, linea dei numeri, percorso, tela, mosaico, mescola colori, melodia, puntini, laboratorio, storia |
| Personaggi | `src/config/hosts.ts` (bo, pip, daisy, zuri, luna, iris, otto), `src/components/buddy.tsx` (disegni SVG), `src/config/voices.ts` |
| Classi | `src/config/grades.ts`: le classi vanno da `pre3` a `m3` |
| AI | `src/lib/ai/openrouter.ts` è l'**unico** punto d'uscita. Usa solo Mistral UE, con ZDR e `data_collection: deny` |
| Sicurezza chat | `src/lib/ai/signals.ts` (regole fisse, applicate prima del modello), `safety.ts`, `safe-replies.ts`, `src/lib/alerts.ts` (gravità, avvisi, email al genitore) |
| Consensi | `src/config/app.ts` (`consentVersion`, `consentItems`), tabella `consent_records`; `src/lib/family.ts` chiede di nuovo il consenso quando cambia la versione |
| Beta e admin | `src/lib/beta.ts` (lista d'attesa, approvazione, email via Brevo), `src/lib/admin-stats.ts` (cruscotto, **solo conteggi**), `src/app/[lang]/admin/` |
| Email | `src/lib/mail.ts` (API HTTP di Brevo) |
| Compliance | `docs/compliance/` (ropa, dpia, ai-act, subprocessors, safety-policy, data-retention…) e i testi pubblici in `docs/compliance/public/` |

## 4. Fatto di recente

- **Giochi per classe con sette personaggi e mondi per materia.** C'è la sezione "Oggi per te", la mappa della classe sulla landing e le sfide tra amici sugli stessi giochi.
- **Arte e creatività.** Ci sono il disegno libero, il mandala, i timbri, il mosaico, il mescola colori, la melodia, l'unisci i puntini, il laboratorio e il dado delle storie. I quiz di storia dell'arte coprono finora solo materna, 1ª e 2ª.
- **Segnalazione al genitore.** Frasi come "ho mal di pancia", "sono triste", bullismo, abusi o autolesionismo vengono riconosciute da regole fisse anche se il modello sbaglia. Il genitore riceve un avviso con un campanello nell'area genitori ed, eventualmente, un'email. Anche i messaggi tra amici che segnalano un disagio fanno partire l'avviso.
- **Nove consensi espliciti all'iscrizione, con versione.** C'è una bozza di termini d'uso **senza manleva**: va rivista da un legale.
- **Lista d'attesa della beta.** Chi non è invitato chiede l'accesso, l'admin riceve un'email e approva dall'area admin.
- **Uscita dall'area genitori.** "Esci" ora chiude solo l'area genitori; "Disconnetti l'account" è finito nella sezione dati.
- **Cruscotto amministratore** (`/it/admin`, accessibile solo alle email in `ADMIN_EMAILS`, dopo il PIN). Contiene:
  - gli indicatori principali;
  - l'andamento degli ultimi 14 giorni;
  - le classifiche per classe, materia, argomento, meccanica, Paese e avvisi;
  - l'elenco delle famiglie.

  Non mostra mai i testi delle chat né i soprannomi.

Quanti argomenti ci sono per materia e classe:

| | pre3 | pre4 | pre5 | g1 | g2 | g3 | g4 | g5 | m1 | m2 | m3 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| matematica | 3 | 4 | 6 | 19 | 32 | 37 | 34 | 30 | 22 | 10 | 5 |
| italiano | 5 | 9 | 11 | 19 | 31 | 23 | 18 | **0** | **0** | **0** | **0** |
| inglese | 8 | 8 | 8 | 11 | 24 | 17 | 15 | **0** | **0** | **0** | **0** |
| scienze | 7 | 8 | 8 | 10 | 16 | 10 | 12 | 14 | 14 | 11 | 11 |
| storia/geografia | **0** | **0** | **0** | **0** | **0** | **0** | **0** | **0** | **0** | **0** | **0** |
| arte | 7 | 13 | 15 | 23 | 23 | 11 | 9 | 8 | 6 | 4 | 4 |
| logica | 4 | 7 | 9 | 8 | 7 | 5 | 3 | 3 | 3 | 1 | 1 |

## 5. Da fare (in ordine di priorità)

1. **Contenuti mancanti.** Ogni argomento nuovo va aggiunto al file della sua materia e deve passare `skills.test.ts`.
   - `src/games/skills/world.ts` è vuoto: mancano tutta la storia e tutta la geografia. La personaggia "Luna" 🐱 (`subject: "world"` in `hosts.ts`) è già pronta.
   - Italiano e inglese per la 5ª e le medie.
   - Storia dell'arte e musica dalla 3ª in su, in `art-knowledge.ts`.
2. **Provider AI per i minori di 13 anni: decisione aperta.** I termini di Mistral vietano l'uso con dati di bambini sotto i 13 anni. Finché non si decide, solo dati di prova (dettagli in `docs/compliance/subprocessors.md` e `dpia.md`).
3. **AI locale di Apple.** Da una PWA non si può usare: WebKit non espone la Prompt API. L'esperimento in Swift è in `apple-ai/` (ponte su 127.0.0.1:5620) e la qualità è risultata scarsa. Ricerca in `docs/research/apple-ai-e-vincoli.md`. Resta da scegliere cosa offrire come "modalità locale" nelle impostazioni del genitore.
4. **Email.** Prova reale dell'invio di lista d'attesa e benvenuto da Brevo in produzione, poi la decisione se accendere `ALERT_EMAILS=on`.
5. **Revisione legale.** Termini d'uso, consensi e cruscotto admin vanno ricontrollati con un DPO o un legale. Nei documenti di compliance ci sono punti aperti, segnati "da verificare".
6. **Modalità a pagamento** con l'AI esterna (OpenRouter): ancora da progettare (piani, pagamento, attivazione per famiglia).

## 6. Regole da non rompere

- Ogni chiamata AI passa da `src/lib/ai/openrouter.ts`. Al modello non va **mai** un identificativo del genitore o del bambino, nemmeno il soprannome.
- Se cambiano modelli, provider, dati raccolti o tempi di conservazione, vanno aggiornati `docs/compliance/` e i testi pubblici.
- I livelli dei giochi sono **suggerimenti al genitore**: niente voti automatici né decisioni sulla classe (AI Act, vedi `docs/compliance/ai-act.md`).
- Gli id degli argomenti e dei giochi sono stabili, perché stanno nel DB. Se ne cambi uno, aggiungi la mappatura in `gameById`.
- React 19 e le regole `react-hooks` del lint sono severe: niente `Math.random` durante il render (usa `seededShuffle` o l'inizializzatore di `useState`) e niente `setState` sincrono dentro gli effetti.
- Next.js 16 ha cambiato varie API: prima di toccare rotte o middleware (`src/proxy.ts`) leggi `node_modules/next/dist/docs/`.
- Si lavora su `dev`, con Conventional Commits. Su `main` si va solo con un via libera esplicito.
