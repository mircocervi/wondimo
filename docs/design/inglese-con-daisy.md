# Parla inglese con Daisy 🐶

Stato: **BOZZA dell'11/10/2026**, da approvare dal titolare. Le parti su microfono e dati vanno riviste dal DPO prima dell'uso con bambini reali.

## L'idea in una riga

Daisy è una cucciola che parla solo inglese. Mostra un disegno, dice la parola piano e chiaro, il bambino la ripete al microfono, Daisy capisce (o chiede di riprovare) e festeggia. Poi si passa a mini dialoghi: Daisy chiede, il bambino risponde.

## Principi (non negoziabili)

1. **Prima la voglia di parlare, poi la perfezione.** Per un bambino di 3–10 anni l'obiettivo è farsi capire e non avere paura di parlare. Daisy controlla di aver *capito* la parola, non dà voti alla pronuncia.
2. **Daisy non dice mai "sbagliato".** Niente suoni negativi, niente croci rosse, niente punteggi per parola. Al massimo tre tentativi, poi si festeggia comunque e si va avanti.
3. **Si gioca anche senza microfono.** Ogni domanda ha sempre i disegni da toccare: se il microfono è spento, non funziona o il bambino è timido, il gioco va avanti uguale.
4. **La voce del bambino non lascia il dispositivo** (vedi §Microfono). Niente registrazioni salvate, niente trascrizioni salvate.
5. **Daisy non fa domande personali.** Mai nome, età, scuola, casa, famiglia, dove sei. Daisy parla del *suo* mondo: colori, cibo, animali, giochi, il tempo.
6. **Tutto è scritto da noi.** Parole, frasi e dialoghi sono testi fissi preparati in anticipo: niente IA generativa nella prima versione, quindi nessun contenuto imprevisto e nessun provider di modelli coinvolto.
7. **I risultati sono suggerimenti al genitore** (vincolo AI Act, vedi `docs/compliance/ai-act.md`): "parole da ripassare", mai "livello di inglese".

## Il personaggio

- **Daisy** 🐶 (in inglese *daisy* = margherita, così il nome è già una parola). Alternative facili da dire in entrambe le lingue: Coco, Penny, Lily.
- Parla **solo inglese**, frasi corte, ritmo lento, tono allegro. Ogni tanto "Woof!".
- Per capire il significato: il disegno (emoji) basta ai più piccoli; dai 6 anni sotto il disegno compare la parola in italiano, piccola.
- Le istruzioni del gioco ("tocca la zampa e parla") le dice il **narratore in italiano**, una volta sola all'inizio, poi solo icone.
- Grafica: emoji 🐶 animata (rimbalza quando parla, orecchie dritte quando ascolta, coda che scodinzola quando capisce) come le altre mascotte. In una fase successiva un disegno SVG nostro.
- Voce: femminile, giovane e allegra, inglese britannico, generata in anticipo sul Mac (vedi §Audio).

## Per chi

| Fascia | Classe | Cosa fa Daisy | Risposta del bambino |
|---|---|---|---|
| Piccoli | 3–5 anni (pre3–pre5) | Parole singole, molto ripetute. Gioco "Daisy says!" senza microfono | Una parola, oppure tocca il disegno |
| Primi lettori | 1ª–2ª elementare | Parole + frasi di 2–3 parole ("a red ball") | Parola o frase corta |
| Grandi | 3ª–5ª elementare | Frasi intere, mini scenette ("At the shop") | Frase intera ("Can I have an apple, please?") |

Medie (11–13 anni): fuori dal pubblico di questo gioco; per loro si valuterà la conversazione libera (fase 3).

## Le attività

Una partita = **una unità tematica** (es. "Animali") = 6–8 parole + 1 dialogo, circa 5 minuti.

### 1. Listen & Say (Ascolta e ripeti)

1. Compare il disegno 🍎. Daisy: *"Apple! Can you say apple?"*
2. Il bambino tocca la grande **zampa** 🐾 e parla. Le orecchie di Daisy si drizzano e una barra mostra che sta ascoltando (si ferma da sola quando il bambino smette, massimo 4 secondi).
3. Esito:
   - **capito** → Daisy scodinzola: *"Yes! Apple! Woof!"*, stellina;
   - **quasi** → *"Almost! Listen: ap-ple"*, la dice più lenta con le sillabe evidenziate sotto il disegno, si riprova;
   - **non capito** → *"Oops, I didn't hear. Again?"* (la colpa è sempre delle orecchie di Daisy, mai del bambino);
   - dopo **3 tentativi** → *"Great try! Let's go on!"*, stellina comunque.

### 2. What's this? (Come si chiama?)

Come sopra, ma Daisy non dice la parola: chiede *"What's this?"*. È il ripasso delle parole già imparate. Pulsante **aiutino**: Daisy sussurra la prima sillaba (*"ap…"*).

### 3. Let's talk! (Chiacchiere con Daisy)

Dialoghi brevi scritti da noi, con poche risposte accettate e i disegni come riserva. Daisy reagisce alla risposta scelta, così sembra una vera conversazione. Esempi:

**Piccoli — "Snack time"**
> Daisy: *Hello! I'm Daisy! Say hello!* → "hello" / "hi"
> Daisy: *I'm hungry! Apple or banana?* (🍎 🍌) → "apple" oppure "banana" (vanno bene tutte e due: è una scelta)
> Daisy: *Banana! Yummy! Thank you!* → (nessuna risposta richiesta)
> Daisy: *Bye bye!* → "bye" / "bye bye" / "goodbye"

**Primi lettori — "The ball"**
> Daisy: *Look! A ball! What colour is it?* (🔴) → "red" / "it's red"
> Daisy: *Yes, a red ball! Do you like balls?* → "yes" / "no" / "yes I do"
> Daisy (se sì): *Me too! Let's play!* — (se no): *Oh! I love balls!*

**Grandi — "At the shop"**
> Daisy (negoziante): *Hello! What would you like?* → "can I have an apple please" / "an apple please" / "I'd like an apple"
> Daisy: *Here you are! One apple. Anything else?* → "no thank you" / "yes, a banana please"
> Daisy: *That's two pounds, please!* → "here you are" / "thank you"

Regola di scrittura: le risposte non contengono mai dati personali e non dipendono da chi è il bambino. Domande sul gusto ("Do you like…?", "Apple or banana?") sì; domande sulla persona no.

### 4. Daisy says! (solo 3–5 anni, senza microfono)

Ascolto puro (metodo TPR, *Total Physical Response*): *"Touch the dog!"*, *"Where's the red ball?"*, *"Find the banana!"*. Il bambino tocca il disegno giusto. Serve a chi ancora non parla volentieri, ed è l'attività di riserva quando il microfono è spento.

## Come Daisy "capisce": la correzione gentile

Per ogni parola prepariamo a mano:

| Campo | Esempio (`apple`) | A cosa serve |
|---|---|---|
| risposte accettate | apple, an apple, apples, it's an apple | "capito" |
| suoni simili | a pole, apples, happle | "quasi" (errori tipici di un bambino italiano) |
| sillabe | ap-ple | il modello lento |
| aiutino | ap… | attività 2 |
| consiglio (solo grandi, fase 2) | "La A di apple è aperta, quasi una E: èpol" | spiegato in italiano dal narratore |

Il testo riconosciuto viene ripulito (minuscole, punteggiatura, numeri in lettere, "a/an/the/it's" ignorati) e confrontato: uguale a una risposta accettata → **capito**; abbastanza simile (distanza di modifica + somiglianza fonetica) → **quasi**; altrimenti → **non capito**. La soglia è volutamente **permissiva**: un "no" sbagliato a un bambino che ha detto bene costa molto più di un "sì" regalato.

Errori tipici degli italiani da coprire nei "suoni simili": H muta (*house* → "ouse"), TH (*three* → "tri"), vocale finale aggiunta (*dog* → "doghe"), vocali corte/lunghe (*ship/sheep*), W e V.

Dagli 8 anni Daisy può mostrare *"I heard: …"* quando non capisce, così il bambino vede cosa è arrivato. Sotto gli 8 anni no: confonde e scoraggia.

## Microfono

Push-to-talk: il microfono si accende solo quando il bambino tocca la zampa e si spegne da solo dopo il silenzio o dopo 4 secondi. Nessun ascolto continuo, indicatore visivo sempre presente.

Il genitore attiva il microfono dall'area genitore (interruttore "Microfono nel gioco di inglese", **spento di default**, con una riga di spiegazione: "la voce resta su questo dispositivo, non viene registrata né inviata"). Da spento: il gioco funziona con i disegni da toccare.

*(La scelta della tecnologia di riconoscimento è al paragrafo successivo.)*

## Riconoscimento vocale: la scelta

Verifica dell'11/10/2026 (fonti linkate sotto). Requisito: la voce del bambino non lascia il dispositivo; in subordine endpoint UE, zero conservazione, e termini del fornitore che **non vietino** i dati dei minori.

| Opzione | Esito | Perché |
|---|---|---|
| **Moonshine Tiny Streaming** sul dispositivo (WASM) | ✅ **proposta** | Licenza MIT, ~43 MB (8 bit), solo inglese, accetta *keyterms* per favorire la parola attesa. Pacchetto `@moonshine-ai/moonshine-wasm` (0.1.5, agosto 2026); la build single-thread SIMD evita gli header COOP/COEP. ⚠️ DA VERIFICARE: latenza su iPad e affidabilità sulle parole singole (segnalate allucinazioni del modello quantizzato su comandi brevi, [issue #167](https://github.com/moonshine-ai/moonshine/issues/167)) |
| sherpa-onnx keyword spotting (WASM) | 🟡 riserva per i 3–5 anni | Apache-2.0, modello inglese ~16 MB, riconosce solo le parole della lista del turno (più robusto con voci piccole). Serve una build nostra |
| Whisper tiny/base sul dispositivo | ❌ | Allucina sulle clip brevi (input riempito a 30 s), 53,8% di errori su voci di bambini senza addestramento ([arXiv 2406.10507](https://arxiv.org/pdf/2406.10507)) |
| Vosk (vosk-browser) con grammatica | ❌ | L'idea è giusta (solo parole ammesse), ma il pacchetto è fermo al 2022 e c'è solo inglese americano |
| `SpeechRecognition` del browser | ❌ | In Chrome l'audio va a Google senza DPA (già escluso, `subprocessors.md` §4) |
| Google Cloud Speech-to-Text (Chirp 3, regione `eu`) | ❌ | Service Specific Terms §20(d): vietato usare un *Generative AI Service* in servizi *"directed towards or likely to be accessed by individuals under the age of 18"*; i *Generative AI Services* comprendono *"any Generally Available generative AI features of a Service"* e Google descrive Chirp come modello generativo |
| Mistral Voxtral | ❌ | Commercial Terms §2.2(c): vietati i dati personali di minori di 13 anni |
| Gladia (FR) | ❌ | Termini §6: solo adulti, vietati i dati di minori di 18 anni |
| **Azure AI Speech – Pronunciation Assessment** (regione UE) | 🟡 riserva cloud | Supporta en-GB; per il riconoscimento in tempo reale Microsoft dichiara di non conservare i dati; la sua *transparency note* cita proprio i giochi per insegnare l'inglese ai bambini. ⚠️ DA VERIFICARE: clausole sui minori nei Product Terms, DPA, token temporanei dal nostro backend. Nuovo responsabile → aggiornare DPIA, RoPA, subprocessors |

**Proposta:** Moonshine sul dispositivo. File del modello ospitati da noi (non da `download.moonshine.ai`), scaricati **solo dopo che il genitore ha acceso il microfono**, poi in cache. Se il modello non si carica (memoria, dispositivo vecchio) il gioco passa ai disegni da toccare. Limiti iOS da rispettare: WASM SIMD da Safari 16.4; circa 300 MB di memoria affidabile per WASM, oltre Safari chiude la scheda.

**Fase 0 (prima di tutto il resto, 1–2 giorni):** pagina di prova con Moonshine e le 30 parole del gioco `vocabulary`, provata su iPad con le voci dei bambini (la voce resta sul dispositivo). Si misura: quante parole dette bene vengono capite, quante dette male vengono accettate, tempo di risposta. Se il risultato non basta: sherpa-onnx per i piccoli, Azure come ultima scelta (solo dopo la verifica legale).

Fonti: [Moonshine accuracy](https://github.com/moonshine-ai/moonshine/blob/main/docs/models/accuracy.md), [Moonshine WASM](https://github.com/moonshine-ai/moonshine/blob/main/language-bindings/wasm/README.md), [sherpa-onnx KWS](https://github.com/k2-fsa/sherpa-onnx/tree/master/wasm/kws), [Google Service Specific Terms §20](https://cloud.google.com/terms/service-terms), [Google services summary](https://cloud.google.com/terms/services), [Azure Pronunciation Assessment](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/how-to-pronunciation-assessment), [Azure dati in tempo reale](https://learn.microsoft.com/en-us/azure/ai-foundry/responsible-ai/speech-service/speech-to-text/data-privacy-security), [Gladia termini](https://gladia.io/general-terms-of-use), [WebKit memoria WASM](https://bugs.webkit.org/show_bug.cgi?id=269777).

## Audio di Daisy: tutto pre-generato, senza Google

Tutte le frasi di Daisy sono testi fissi, quindi l'audio si genera **una volta sola** e si salva come file statici in `public/audio/daisy/`. Vantaggi:

- durante il gioco **nessuna chiamata esterna**: niente costi per partita, niente latenza;
- funziona offline (il service worker mette in cache l'unità);
- ogni frase esiste in due velocità: normale e lenta (per "Almost! Listen…").

**Non con Google Chirp 3 HD:** la clausola §20(d) sui minori di 18 anni vista sopra vale anche per le voci Chirp, che Google descrive come *"Powered by our latest generation of generative models"* (vedi [doc Chirp 3 HD](https://docs.cloud.google.com/text-to-speech/docs/chirp3-hd)). Generare i file in anticipo non toglie il problema: l'uso resta "parte di" un servizio per bambini.

**Proposta:** modello TTS open source eseguito **sul Mac di sviluppo** (es. Kokoro-82M, Apache-2.0, con voci femminili britanniche) da uno script `scripts/make-daisy-audio.mjs`. Nessun fornitore coinvolto, nessun costo. Alternative: voce umana registrata (madrelingua), oppure voci Google non Chirp (Neural2/WaveNet) solo dopo conferma scritta di Google che non rientrano nella §20. ⚠️ DA VERIFICARE: qualità delle voci britanniche di Kokoro per un personaggio allegro; licenza delle singole voci.

## Dati salvati

| Dato | Dove | Conservazione |
|---|---|---|
| Audio del bambino | Solo memoria del dispositivo, durante il riconoscimento | **0**: mai salvato, mai inviato |
| Testo riconosciuto | Solo memoria del dispositivo, per il confronto | **0**: buttato subito dopo |
| Esito della partita (unità, parole fatte, stelle, durata) | `activity_results`, come gli altri giochi | Come gli altri giochi |
| Fase 2: progresso per parola (vista N volte, ultima volta, "da ripassare") | nuova tabella `english_progress`, senza audio né testo | Fino alla cancellazione del profilo ⚠️ DA DECIDERE |

## Area genitore

- Interruttore microfono (vedi sopra).
- "Questa settimana con Daisy": unità fatte, parole nuove, **parole da ripassare insieme** (quelle che hanno richiesto 3 tentativi), con il pulsante 🔊 per sentirle e ripassarle a voce col bambino. È un suggerimento, non un voto.

## Fasi

| Fase | Contenuto |
|---|---|
| **0 — Prova** | Pagina di prova del riconoscimento sul dispositivo su iPad con voci vere (vedi §Riconoscimento vocale). Si decide se procedere |
| **1 — MVP** | Daisy, 4 unità (Hello & bye, Colours, Animals, Food), attività 1–4, riconoscimento sul dispositivo, audio pre-generato, interruttore microfono, esiti in `activity_results` |
| 2 | Altre unità (Numbers, Body, Toys, Weather, Clothes), ripasso intelligente delle parole difficili, consigli di pronuncia per i grandi, "riascolta la tua voce" (solo in memoria, confronto con Daisy), disegno SVG di Daisy |
| 3 | Conversazione libera con Daisy tramite IA: **bloccata** finché non è chiusa la decisione sul provider dei modelli (termini Mistral sui minori di 13 anni, vedi `docs/compliance/subprocessors.md`) |

## Impatto compliance (sintesi)

- Nuovo trattamento solo se il riconoscimento non avviene sul dispositivo. Con il riconoscimento locale: nessun nuovo destinatario; la voce non è trattata come dato biometrico (nessuna identificazione del parlante, nessuna emozione inferita dalla voce, vedi `ai-act.md` art. 5(1)(f)).
- Aggiornare: `ropa.md` (T5 "Chat vocale" → aggiungere il gioco), `dpia.md` (R13, M22), `data-retention.md` (riga audio), `ai-act.md` (il confronto della parola non è valutazione dell'apprendimento: nessun voto, solo suggerimenti), testi pubblici in `docs/compliance/public/`.
- Pagina di permesso del microfono: testo chiaro per il genitore prima della richiesta del browser.
- ⚠️ **Effetto collaterale scoperto in questa verifica:** la lettura ad alta voce già in uso (`src/app/api/tts/route.ts`, voci Chirp 3 HD) potrebbe ricadere nella §20(d) dei termini Google Cloud. Annotato in `subprocessors.md`; va chiarito con Google o vanno cambiate le voci, indipendentemente da questo gioco.

## Decisioni aperte

1. Nome della cucciola (proposta: Daisy).
2. Tecnologia di riconoscimento: proposta Moonshine sul dispositivo, da confermare con la fase 0.
3. Voce di Daisy: TTS open source sul Mac (proposta), voce umana registrata, o Google non Chirp dopo conferma scritta.
4. Microfono spento di default con attivazione del genitore (proposta) oppure acceso di default.
5. Inglese britannico (proposta, è quello della scuola italiana) o americano.
6. Dove sta il gioco nella home: card grande come la chat (proposta: "Parla con Daisy 🐶") o tra i giochi.
