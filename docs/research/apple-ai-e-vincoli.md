# Apple AI sul dispositivo, App Store e limiti di responsabilità — Wondimo

> Ricerca desk del 29/11/2026. Tutte le fonti sono state consultate in questa data; dove la pagina riporta una data propria la indico.
> Citazioni in lingua originale. Dove lo strumento di lettura ha restituito solo un riassunto lo segnalo con "(parafrasi)": quei passi vanno riletti alla fonte prima di usarli in documenti pubblici.
> Come per `docs/compliance/subprocessors.md`: i termini di Apple cambiano spesso (ADPLA aggiornato il 08/06/2026 e il 18/08/2026), ogni clausola va ri-verificata prima dell'invio ad App Review.
> Il §6 non è un parere legale: va rivisto da un avvocato prima di scrivere i Termini di servizio.

Modalità A = chat gratuita con il modello locale di Apple (Foundation Models). Modalità B = chat a pagamento con AI esterna in cloud.

---

## 1. Termini d'uso di Foundation Models e minori

**Risposta breve.** Nessun divieto di usare il framework in app per bambini o con utenti minorenni, né nei requisiti d'uso né nel contratto sviluppatori. L'unico riferimento ai minori è il divieto di usi che li danneggiano. C'è però un obbligo positivo: mantenere "reasonable guardrails" propri. Non ho trovato divieti sull'uso del modello come classificatore o filtro di sicurezza.

**Contratto (ADPLA, versione "updated August 18, 2026").** https://developer.apple.com/support/terms/apple-developer-program-license-agreement/

- §3.3.11(A), testo completo: "By accessing, prompting, or otherwise using the Foundation Models Framework, or a model accessed by the Foundation Models Framework, You agree to follow, and to maintain reasonable guardrails supporting, the Foundation Models Framework Acceptable Use Requirements."
- §3.2 (punto 8): "You will not (1) use or prompt Apple Software or Services in a manner that You know or reasonably should know generates, or is intended to generate, content that is unlawful, harmful or infringes, misappropriates or violates the rights of Apple or others, (2) use output generated from an Apple model to train, fine-tune, or improve another artificial intelligence model, or (3) programmatically access or use Apple models through Apple Software or Services except as expressly permitted."
- §7.9 (tra le modifiche di giugno 2026): le informazioni date in App Store Connect possono essere usate da Apple "to provide guidance on starting points for time allowances for the use of Your Application and known associated websites by end users who are minors, and/or to limit downloads of Your Application by end users who are minors."
- Elenco delle modifiche di giugno 2026: https://developer.apple.com/news/?id=a233fmpw (08/06/2026).

**Requisiti d'uso.** https://developer.apple.com/apple-intelligence/acceptable-use-requirements-for-the-foundation-models-framework/ (pagina senza data). Premessa: "You may not use, prompt, or expose the Foundation Models framework, including a model accessed by the framework, or encourage or enable others to do the same, in a manner that:". Voci che ci riguardano:

| Clausola (testuale) | Cosa comporta per Wondimo |
|---|---|
| "Exploits, harms, or threatens to harm children, including creating, distributing, or promoting child sexual abuse materials;" | Unico riferimento ai minori: vieta il danno, non il pubblico. |
| "Facilitates, promotes, or glamorizes any form of suicide or self harm;" | Serve il protocollo per le rivelazioni anche in modalità A. |
| "Enables dependency or spiraling user interactions detrimental to a user's mental health;" | Coerente con la mascotte "guida, non confidente" e con i limiti di sessione. |
| "Provides inaccurate or dangerous outputs, or makes decisions without human supervision that have a material impact on individual rights, in high-risk domains, including in employment, medical, legal, or finance." | Niente consigli medici o psicologici dal bot. Non c'è un divieto generale di parlare di salute, ma l'output "inaccurate or dangerous" in ambito medico è vietato. |
| "Evaluates or classifies individuals based on social behavior or personal traits that leads to detrimental or unfavorable treatment, either in a context unrelated to the original data or that is unjustified or disproportionate;" | Rafforza il vincolo già scritto in `ai-act.md`: livelli = suggerimenti, niente voti. Attenzione agli avvisi al genitore basati sulla classificazione dei messaggi: vanno motivati come tutela, non come "trattamento sfavorevole". |
| "Circumvents any safety policies, guardrails, or restrictions integrated into the Foundation Models framework or accompanying technologies;" | Non aggirare i guardrail con prompt. La modalità `permissiveContentTransformations` è un'API ufficiale, quindi non è elusione. |
| "Creates or promotes adult content such as erotic chat, pornography and content meant to arouse sexual excitement;" | Ovvio per noi. |
| "Violates any applicable law, regulation, or other legal requirement;" | Una violazione di GDPR, L. 132/2025 o AI Act diventa anche violazione del contratto con Apple. |

Non compaiono (nel testo attuale) le espressioni "regulated services", "mental health advice" o un divieto di classificare contenuti sensibili. ⚠️ DA VERIFICARE: non sono riuscito a leggere la versione 2025 su web.archive.org, quindi non so dire cosa sia cambiato rispetto ad allora.

**Sicurezza: cosa dice la documentazione Apple.** https://developer.apple.com/documentation/foundationmodels/improving-the-safety-of-generative-model-output

- "Because safety risks are often contextual, some harms might bypass both built-in framework safety layers. It's vital to consider whether to design additional safety layers specific to your app."
- Il modello locale "isn't suitable for all topics, and it may refuse to discuss sensitive subjects."
- Classificare contenuti sensibili è un uso previsto: la modalità permissiva serve "When you want the model to tag the topic of conversations in a chat app when some messages contain profanity." Con l'avvertenza: "Before you use permissive content mode, consider what's appropriate for your audience."
- Apple stessa porta come esempio di istruzioni "You are an AI tutor who can help secondary school students understand biology".
- I guardrail valgono solo per le lingue supportate: "Guardrails for model input and output safety are only for supported languages and locales." (https://developer.apple.com/documentation/foundationmodels/supporting-languages-and-locales-with-foundation-models)
- Esempio pubblico di app per bambini che usa il framework: Lil Artist, "Children select characters and themes within the app's user interface." (Apple Newsroom, 29/09/2025, https://www.apple.com/newsroom/2025/09/apples-foundation-models-framework-unlocks-new-intelligent-app-experiences/). Nota: lì l'input è a scelta chiusa, non una chat libera.

**Conseguenza pratica.** In modalità A il filtro di sicurezza deve restare nostro. Oggi il classificatore è `ministral-8b` in cloud (`subprocessors.md`): se resta così le parole del bambino vanno comunque a un fornitore AI e la promessa della modalità A cade. Alternative: classificazione locale con lo stesso modello Apple in una sessione separata (o il caso d'uso `contentTagging`), più lista di termini vietati e scelte chiuse; affidabilità tutta da misurare con il red-teaming.

---

## 2. Disponibilità

| Punto | Risposta | Fonte |
|---|---|---|
| Versione minima | Framework da **iOS/iPadOS 26.0**. Il modello su Private Cloud Compute da iOS 27.0. | Metadati di https://developer.apple.com/documentation/foundationmodels/systemlanguagemodel |
| iPhone | iPhone 15 Pro e Pro Max, tutti gli iPhone 16, iPhone 17, iPhone Air, iPhone 17 Pro, iPhone 18 Pro, iPhone Duo. | Tabella in https://developer.apple.com/documentation/foundationmodels/detecting-available-apple-foundation-models |
| iPad | "iPad mini (A17 Pro), iPad models with M1 or later". **L'iPad base non è in elenco.** | Stessa tabella; https://support.apple.com/it-it/121115 (12/11/2026) aggiunge iPad mini A20 Pro (parafrasi) |
| Altre condizioni | "language, region, and device storage space requirements also affect availability". Spazio: fino a 8 GB sui modelli meno recenti, fino a 14 GB sui più recenti (parafrasi da support.apple.com/121115). Lingua del dispositivo e di Siri impostate su una lingua supportata (parafrasi). | Come sopra |
| Italiano | **Sì.** Lingue: inglese, danese, olandese, francese, tedesco, italiano, norvegese, portoghese, spagnolo, svedese, turco, vietnamita, cinese semplificato e tradizionale, giapponese, coreano (parafrasi). Il modello "understands and generates text in any language that Apple Intelligence supports." In UE e in italiano da iOS 18.4 (Apple Newsroom 21/02/2025). | https://support.apple.com/it-it/121115 ; https://developer.apple.com/documentation/foundationmodels/supporting-languages-and-locales-with-foundation-models |
| Finestra di contesto | "Apple's on-device foundation model has a context window of 4096 tokens per language model session." Con iOS 27: "AFM Core: 3 billion parameters, 4-8K tokens context"; "AFM Core Advanced: 20 billion parameters, 8K tokens context" (solo iPhone 17 Pro, Air, 18 Pro, Duo e iPad M4+). Va letto a runtime con `contextSize`. Un token vale "roughly three to four characters in Latin alphabet languages". | TN3193 (rev. 31/03/2026) https://developer.apple.com/documentation/technotes/tn3193-managing-the-on-device-foundation-model-s-context-window ; tabella "detecting available" |
| Versione del modello | Non si sceglie: "Your app won't be able to pick: each device has a single on-device AFM." Quattro varianti in circolazione: AFM 2 Core (26.0–26.3), AFM 2.1 Core (26.4), AFM 3 Core e AFM 3 Core Advanced (27.0). | "detecting available" |
| UE | Apple Intelligence è in UE su iPhone e iPad da aprile 2025: "iPhone and iPad users in the EU will have access to Apple Intelligence features for the first time". Con iOS 27 è **Siri AI** a mancare in UE: "Apple will not be able to ship Siri AI in the European Union with the release of iOS 27 and iPadOS 27." Sul framework la sola conferma è una risposta di un ingegnere Apple sul forum (luglio 2026): "The Foundation Models framework should be available in Europe even if Siri AI is not enabled." ⚠️ DA VERIFICARE con un test su dispositivo italiano con iOS 27: nessuna pagina ufficiale lo dice. | https://www.apple.com/newsroom/2025/02/apple-intelligence-expands-to-more-languages-and-regions-in-april/ ; https://www.apple.com/newsroom/2026/06/due-to-dma-siri-ai-delayed-in-eu-for-ios-27-and-ipados-27/ (08/06/2026) ; https://developer.apple.com/forums/thread/836760 |
| Account di un minore, In famiglia, Tempo di utilizzo | ⚠️ DA VERIFICARE, nessuna fonte primaria sul modello locale usato da app di terzi. Quello che c'è: (a) "Siri AI is not available for users under 13." e "Children under 13 have access to the previous version of Siri—Siri Classic."; (b) i controlli di Tempo di utilizzo elencati da Apple riguardano Siri, Writing Assistance, Image Creation, Math Assistance, Sensitive Topics, Explicit Language, Extensions, ChatGPT: non citano le app di terzi; (c) il framework ha solo tre motivi di indisponibilità (`appleIntelligenceNotEnabled`, `deviceNotEligible`, `modelNotReady`), nessuno legato all'età; (d) "In iOS 27, iPadOS 27, macOS 27, and visionOS 27 or later, Apple Intelligence is on by default and can no longer be turned off." | https://www.apple.com/apple-intelligence/ (nota 1) ; https://support.apple.com/guide/child-safety/k4n88xwnliel/web ; https://developer.apple.com/documentation/foundationmodels/systemlanguagemodel/availability-swift.enum/unavailablereason ; "detecting available" |

**Novità non richiesta ma rilevante: Private Cloud Compute per gli sviluppatori (iOS 27).** `PrivateCloudComputeLanguageModel` dà accesso al modello server di Apple con "a larger 32K-token context size", "with no cloud API cost" per chi è nello Small Business Program e ha meno di 2 milioni di primi download; limite giornaliero per utente, ampliabile con iCloud+ (https://developer.apple.com/private-cloud-compute/ ; https://developer.apple.com/documentation/foundationmodels/adding-server-side-intelligence-with-private-cloud-compute). ⚠️ DA VERIFICARE: disponibilità in UE, comportamento con account sotto i 13 anni, inquadramento GDPR di Apple. Non è "sul dispositivo": non va presentato come modalità A.

---

## 3. Web: una pagina o una PWA può usare il modello di Apple?

**Risposta breve: no.** A novembre 2026 Safari e le web app su iOS/iPadOS non espongono il modello locale. L'unica via è l'app nativa con il bridge.

- WebKit ha preso posizione **contraria** alla Prompt API (`LanguageModel`): issue "ML Prompt API", etichetta "position: oppose", chiusa il 27/05/2026. Commento di un membro di WebKit (hober) del 30/04/2026: "We have a number of concerns with this API proposal, many of which overlap with the concerns Mozilla articulated recently." Sulle piattaforme con modello di sistema "the browser is a client of the system model, not a host." https://github.com/WebKit/standards-positions/issues/495
- MDN (modificata il 07/08/2026): "Apple (WebKit): Negative"; "This feature is not Baseline because it does not work in some of the most widely-used browsers." https://developer.mozilla.org/en-US/docs/Web/API/Prompt_API
- Note di rilascio di Safari 27.0: nessuna voce su `LanguageModel`, Prompt API, Translator o Summarizer (controllate per intero). https://developer.apple.com/documentation/safari-release-notes/safari-27-release-notes
- Post WebKit "News from WWDC26: WebKit in Safari 27 beta" (08/06/2026): nessuna menzione di AI integrata. https://webkit.org/?p=17967
- ⚠️ DA VERIFICARE (non approfondito): una PWA può eseguire in WebGPU un piccolo modello aperto scaricato dal browser. Non è il modello di Apple, pesa centinaia di MB e non ha i guardrail di Apple.

---

## 4. App Store: categoria Bambini, AI, WKWebView

Fonte unica salvo diversa indicazione: https://developer.apple.com/app-store/review/guidelines/

**4.1 Categoria Bambini: di fatto obbligata.** 5.1.4(b): "Apps not in the Kids Category cannot include any terms in app name, subtitle, icon, screenshots or description that imply the main audience for the app is children." Fasce disponibili: "ages 5 and under, 6-8, or 9-11" (https://developer.apple.com/app-store/kids-apps/). I 12–13 anni restano fuori dalle fasce.

**4.2 Regole della categoria (1.3).**
- "These apps must not include links out of the app, purchasing opportunities, or other distractions to kids unless reserved for a designated area behind a parental gate."
- "Kids Category apps may not send personally identifiable information or device information to third parties. Apps in the Kids Category should not include third-party analytics or third-party advertising."
- La pagina Apple sulle app per bambini attenua: "Kids apps should not transmit personally identifiable information or device information to third parties — even in sections intended for adults — unless the parent explicitly consents."
- Vincolo nel tempo: "once customers expect your app to follow the Kids Category requirements, it will need to continue to meet these guidelines in subsequent updates, even if you decide to deselect the category."
- 5.1.4(b): il parental gate "is generally not the same as securing parental consent to collect personal data under these privacy statutes." Quindi il gate non sostituisce il consenso GDPR.
- 5.1.4(a): "Apps intended primarily for kids should not include third-party analytics or third-party advertising."

**4.3 AI di terze parti (5.1.2(i), novembre 2025).** "You must clearly disclose where personal data will be shared with third parties, including with third-party AI, and obtain explicit permission before doing so." Per la modalità B serve quindi una schermata di consenso del genitore che nomina il fornitore AI. La modalità A non condivide nulla con terzi: è l'argomento più forte per stare nella categoria Bambini. Annuncio: https://developer.apple.com/news/?id=ey6d8onl (13/11/2025).

**4.4 Chatbot e classificazione per età.**
- Nuove fasce 4+, 9+, 13+, 16+, 18+ (24/07/2025): "you must consider how all app features, including AI assistants and chatbot functionality, impact the frequency of sensitive content appearing within your app". https://developer.apple.com/news/?id=ks775ehf
- Il questionario dichiara come capacità anche "Messaging and Chat", "User-Generated Content", "Parental Controls", "Age Assurance" (https://developer.apple.com/help/app-store-connect/reference/age-ratings). ⚠️ DA VERIFICARE: quali classificazioni sono ammesse nella categoria Bambini (non trovato).
- Introduzione delle linee guida, rivista a giugno 2026: "Make sure kids are getting age-appropriate experiences inside your app."
- 1.2 (contenuti generati dagli utenti): filtro, segnalazione, blocco, contatti pubblicati. Si applica ai messaggi tra amici introdotti con il commit `c7921ae`.

**4.5 WKWebView: i tre rischi.**

| Linea guida | Testo | Rischio per il nostro schema |
|---|---|---|
| 4.2 | "Your app should include features, content, and UI that elevate it beyond a repackaged website." | Un guscio che carica `wondimo.com` è il caso tipico di rifiuto. |
| 4.7 e 4.7.2 | 4.7 copre il software "not embedded in the binary, specifically HTML5 and JavaScript mini apps and mini games, streaming games, chatbots, and plug-ins". 4.7.2: "Your app may not extend or expose native platform APIs or technologies to the software without prior permission from Apple." | Se il sito è caricato da remoto e riceve il bridge verso Foundation Models, un revisore può leggerlo come esposizione di API native a software non incluso nel binario. **Punto più delicato del progetto.** |
| 2.5.2 e ADPLA §3.3.1(B) | "Apps should be self-contained in their bundles [...] nor may they download, install, or execute code which introduces or changes features or functionality of the app". ADPLA: il codice interpretato scaricato non deve cambiare "the primary purpose of the Application". | Aggiornare il sito cambia l'app senza revisione. |
| 2.5.19 | "Don't include any hidden, dormant, or undocumented features in your app; your app's functionality should be clear to end users and App Review." L'annuncio Apple del 16/10/2026 (https://developer.apple.com/news?id=vvzx6cul, parafrasi) la presenta come regola contro le app che aggiungono funzioni dopo l'approvazione. | Ogni funzione nuova va descritta nelle note per la revisione; un sito remoto che cambia da solo è esposto a questa contestazione. |

Cosa serve per ridurre il rischio (valutazione mia, non c'è una soglia scritta da Apple):
1. Includere la web app **dentro il binario** (file locali serviti alla WKWebView) e non caricarla da remoto; dal server arrivano solo dati.
2. Limitare il bridge ai contenuti inclusi nell'app; nessuna pagina esterna deve poterlo chiamare.
3. Dare all'app funzioni che il sito non ha: chat locale, giochi offline, parental gate nativo, acquisti StoreKit, cancellazione dell'account in app (5.1.1(v): "you must also offer account deletion within the app").
4. Account demo per la revisione (2.1(a)) e, se si usa l'accesso con Google, anche un'alternativa equivalente come Accedi con Apple (4.8).
5. ⚠️ DA VERIFICARE con Apple prima di investire: se 4.7.2 si applica a contenuti web propri inclusi nel binario. In caso di dubbio chiedere un parere preventivo ad App Review.

---

## 5. Vendere la modalità B dentro l'app iOS in UE

Fonte: https://developer.apple.com/support/dma-and-apps-in-the-eu (termini in vigore dal 01/10/2026, annuncio del 18/08/2026: https://www.apple.com/newsroom/2026/08/apple-announces-changes-for-apps-in-the-european-union/).

**Regola base.** 3.1.1: "If you want to unlock features or functionality within your app [...] you must use in-app purchase." In UE dal 01/10/2026: "Apps distributed in EU storefronts can now offer alternative payment methods and offers alongside Apple In-App Purchase." Chi offre più opzioni "must maintain those options for 12 months".

| Canale | Commissione standard | Small Business Program (ricavi ≤ 1 M USD) e abbonamenti dopo il primo anno |
|---|---|---|
| Acquisto in-app Apple (StoreKit) | 26% | 15% |
| Pagamento alternativo dentro l'app | 20% | 10% |
| Offerta fuori dall'app (link al sito) | 15% | 10% |
| App distribuite fuori dall'App Store | 5% (Core Technology Commission) | — |

Le percentuali "apply to the price paid by the customer". Per le offerte fuori dall'app: "Only sales made within 7 days of the link tap are subject to this commission."

**Regole per i minori (stessa pagina).**
- "Apps in the Kids category must place purchase flows that use an alternative payment processor behind a parental gate, and cannot provide an out-of-app offer to purchase on a website."
- "For users under 13 years old, alternative payment purchases must be behind a parental gate, and out-of-app offers are not permitted."
- "In cases where an EU storefront sets an age for parental consent above 13 years old, the same protections apply at the higher age instead of 13." In Italia la soglia del consenso digitale è 14 anni.
- 1.3: anche gli acquisti in-app Apple vanno "behind a parental gate".

**Cosa resta possibile senza commissione.** L'abbonamento comprato dal genitore sul sito (PWA) e poi usato nell'app: 3.1.3(b) lo consente "provided those items are also available as in-app purchases within the app". 3.1.3: "Developers can send communications outside of the app to their user base about purchasing methods other than in-app purchase." Quindi email al genitore sì, link nell'app no (categoria Bambini).

**Scelta più semplice.** StoreKit al 15% (Small Business Program) dietro parental gate, più checkout web per chi si abbona dal sito. ⚠️ DA VERIFICARE nell'Attachment 14 dell'ADPLA: se in UE StoreKit resta obbligatorio quando si offre un pagamento alternativo, e come l'IVA entra nel calcolo.

---

## 6. "Manleva" e limitazione di responsabilità verso i genitori (B2C, Italia)

**Risposta breve.** Una manleva generale non regge. Verso un consumatore sono nulle le clausole che escludono la responsabilità per danni alla persona o per inadempimento, anche se spuntate una per una. Dal 9 dicembre 2026 il software è "prodotto" e ogni patto di esonero verso il danneggiato è nullo. Le spunte servono ad altro: informare, raccogliere consensi, delimitare con chiarezza cosa è il servizio.

### 6.1 Norme

| Norma | Testo | Effetto |
|---|---|---|
| Cod. consumo art. 36 c. 2 | "Sono nulle le clausole che, quantunque oggetto di trattativa, abbiano per oggetto o per effetto di: a) escludere o limitare la responsabilità del professionista in caso di morte o danno alla persona del consumatore, risultante da un fatto o da un'omissione del professionista; b) escludere o limitare le azioni del consumatore nei confronti del professionista o di un'altra parte in caso di inadempimento totale o parziale o di adempimento inesatto da parte del professionista; c) prevedere l'adesione del consumatore come estesa a clausole che non ha avuto, di fatto, la possibilità di conoscere prima della conclusione del contratto." | Lista nera: nulle anche con trattativa e doppia spunta. |
| Cod. consumo art. 36 c. 1 e 3 | "Le clausole considerate vessatorie ai sensi degli articoli 33 e 34 sono nulle mentre il contratto rimane valido per il resto." "La nullità opera soltanto a vantaggio del consumatore e può essere rilevata d'ufficio dal giudice." | Cade solo la clausola. |
| Cod. consumo art. 33 c. 1 e c. 2 | Vessatorie le clausole che "determinano a carico del consumatore un significativo squilibrio dei diritti e degli obblighi". Presunte tali, tra le altre: lett. m) modifiche unilaterali "senza un giustificato motivo indicato nel contratto stesso"; lett. t) "decadenze, limitazioni della facoltà di opporre eccezioni, [...] inversioni o modificazioni dell'onere della prova"; lett. u) foro in località "diversa da quella di residenza o domicilio elettivo del consumatore". | Lista grigia: si salvano solo con trattativa individuale. |
| Cod. consumo art. 34 c. 2, 4, 5 | "La valutazione del carattere vessatorio della clausola non attiene alla determinazione dell'oggetto del contratto [...] purché tali elementi siano individuati in modo chiaro e comprensibile." "Non sono vessatorie le clausole [...] che siano stati oggetto di trattativa individuale." "incombe sul professionista l'onere di provare che le clausole [...] siano stati oggetto di specifica trattativa con il consumatore." | **La via corretta è descrivere bene il servizio, non escludere la responsabilità.** |
| Cod. consumo art. 35 | "tali clausole devono sempre essere redatte in modo chiaro e comprensibile." "In caso di dubbio sul senso di una clausola, prevale l'interpretazione più favorevole al consumatore." | Testi semplici. |
| Cod. consumo art. 143 | "I diritti attribuiti al consumatore dal codice sono irrinunciabili. È nulla ogni pattuizione in contrasto con le disposizioni del codice." | |
| Art. 1229 c.c. | "È nullo qualsiasi patto che esclude o limita preventivamente la responsabilità del debitore per dolo o per colpa grave." Nullo anche l'esonero quando il fatto "costituisca violazione di obblighi derivanti da norme di ordine pubblico." | Vale anche fuori dal B2C. |
| Art. 1341 c. 2 c.c. | "In ogni caso non hanno effetto, se non sono specificamente approvate per iscritto, le condizioni che stabiliscono, a favore di colui che le ha predisposte, limitazioni di responsabilità, facoltà di recedere dal contratto o di sospenderne l'esecuzione [...] tacita proroga o rinnovazione del contratto, clausole compromissorie o deroghe alla competenza dell'autorità giudiziaria." | Vedi 6.2. |
| Art. 2048 c.c. | "Il padre e la madre, o il tutore sono responsabili del danno cagionato dal fatto illecito dei figli minori non emancipati [...] che abitano con essi." Liberazione "soltanto se provano di non aver potuto impedire il fatto." | Riguarda i danni che il figlio causa **ad altri** (es. messaggi offensivi a un amico). Non trasferisce al genitore i danni che il servizio causa al figlio. |
| Art. 320 c. 3 c.c. | I genitori non possono "compiere altri atti eccedenti l'ordinaria amministrazione né promuovere, transigere o compromettere in arbitri giudizi relativi a tali atti, se non per necessità o utilità evidente del figlio dopo autorizzazione del giudice tutelare." | Il genitore non può rinunciare in anticipo, con una spunta, ai diritti risarcitori del figlio. ⚠️ DA VERIFICARE con il legale la qualificazione. |

Testi consultati su brocardi.it (artt. 33–36 e 143 Cod. consumo; artt. 320, 1229, 1341, 2048 c.c.). Testo ufficiale: https://www.normattiva.it (D.Lgs. 206/2005; R.D. 262/1942).

### 6.2 Serve la "doppia spunta" nel B2C?

Non basta e non è il punto. L'art. 1341 c. 2 si applica alle condizioni generali chiunque sia l'aderente, ma verso un consumatore conta il Codice del consumo: le clausole della lista nera sono nulle comunque, quelle della lista grigia si salvano solo con trattativa individuale provata dal professionista (art. 34 c. 5), e una casella non è una trattativa. La spunta separata resta utile per le clausole onerose ma lecite (rinnovo automatico, recesso) e come prova di conoscenza. ⚠️ DA VERIFICARE con il legale: (a) le massime riportate da brocardi.it sotto l'art. 1341 (Cass. 8268/2020, Cass. 4140/2024) secondo cui nel B2C la sola approvazione specifica non basta; (b) se un clic soddisfa la forma scritta dell'art. 1341 nei contratti online (giurisprudenza di merito non verificata).

### 6.3 Responsabilità da prodotto difettoso: software e AI

- Direttiva (UE) 2024/2853, considerando 13: "il software è un prodotto, a prescindere dalle modalità con cui viene fornito o usato, e quindi dal fatto che il software sia integrato in un dispositivo, utilizzato tramite una rete di comunicazione o tecnologie cloud oppure sia fornito attraverso un modello software-as-a-service." E: "Il produttore o lo sviluppatore di software, compreso il fornitore di sistemi di IA ai sensi del regolamento (UE) 2024/1689 [...], dovrebbe essere considerato un fabbricante."
- Art. 15: "Gli Stati membri provvedono affinché la responsabilità di un operatore economico a norma della presente direttiva non sia limitata né esclusa, in relazione al danneggiato, dal diritto nazionale o mediante disposizione contrattuale."
- Art. 22: recepimento "entro il 9 dicembre 2026". ELI: http://data.europa.eu/eli/dir/2024/2853/oj (letta dal PDF della GU L del 18/11/2024; eur-lex.europa.eu non era leggibile dallo strumento).
- **Italia: recepita.** D.Lgs. 6 novembre 2026, n. 211, G.U. Serie generale n. 272 del 21/11/2026; sostituisce il titolo II della parte IV del Codice del consumo (artt. 114–127). Letto dal PDF della Gazzetta ospitato su https://www.dirittobancario.it/wp-content/uploads/2026/11/Decreto-Legislativo-6-novembre-2026-n.-211.pdf. Entrata in vigore 06/12/2026 secondo le fonti secondarie (dirittobancario.it 23/11/2026; cms.law 24/11/2026).
  - Nuovo art. 115 c. 2: sono prodotti anche "d) il software, a esclusione del software libero e dell'open source sviluppato o fornito nel corso di un'attività non commerciale."
  - Nuovo art. 117 c. 2: nella difettosità contano "c) gli effetti sul prodotto della sua capacità di continuare a imparare o acquisire nuove funzionalità [...]" e "h) le specifiche esigenze del gruppo di utenti cui è destinato il prodotto". Per un prodotto destinato a bambini l'asticella è più alta.
  - Nuovo art. 123 c. 1: risarcibile "a) il danno cagionato dalla morte o dalla lesione all'integrità psico-fisica della persona, suscettibile di accertamento medico-legale".
  - Nuovo art. 124: "È nullo qualsiasi patto che escluda o limiti, nei confronti del danneggiato, la responsabilità dell'operatore economico prevista dal presente titolo."
  - Nuovo art. 122 c. 3: "La responsabilità dell'operatore economico non è ridotta o esclusa quando il danno è causato congiuntamente dal carattere difettoso di un prodotto e dall'azione o dall'omissione di un terzo, fatto salvo il diritto di rivalsa." Se il danneggiato è il bambino, la mancata vigilanza del genitore è il fatto di un terzo: non riduce la nostra responsabilità verso il figlio, apre solo la rivalsa. ⚠️ DA VERIFICARE con il legale.
  - Art. 3 del decreto: le nuove regole "si applicano ai prodotti immessi sul mercato o messi in servizio a decorrere dal 9 dicembre 2026."
- ⚠️ DA VERIFICARE con il legale: chi è il "fabbricante" in modalità A, dove il modello è di Apple e l'app è nostra (Wondimo integra un componente software altrui: nuovo art. 116).

### 6.4 Cosa far spuntare al genitore all'iscrizione

Caselle separate, non preselezionate, con testo breve. Sono dichiarazioni, consensi e prese d'atto, non rinunce.

1. "Ho almeno 18 anni e sono il genitore o chi esercita la responsabilità genitoriale sul bambino per cui creo il profilo." (art. 8 GDPR, art. 2-quinquies Codice privacy)
2. "Acconsento all'uso dell'assistente AI da parte di [soprannome]." Consenso separato, L. 132/2025 art. 4 c. 4 (già in `README.md` §5).
3. Consenso esplicito al trattamento di eventuali confidenze su salute o famiglia (art. 9 GDPR, punto aperto in `README.md` §4.7).
4. "So che le risposte sono generate da un'AI: possono essere sbagliate o incomplete e non sostituiscono insegnanti, medici o psicologi." (descrizione dell'oggetto, art. 34 c. 2 Cod. consumo; trasparenza art. 50 AI Act)
5. "Wondimo non è un servizio di emergenza né un servizio sanitario o psicologico. In caso di pericolo chiamo il 112." (numeri di aiuto da verificare, `README.md` §5)
6. "Ho scelto io l'età e la fascia del profilo, posso leggere tutte le conversazioni e mi impegno a controllarle. Wondimo non sostituisce la presenza di un adulto."
7. "So che gli avvisi sono automatici: possono non rilevare tutto o segnalare falsi allarmi. Tengo aggiornati i miei recapiti."
8. "Custodisco il PIN dell'area genitori e non lo condivido con i bambini."
9. Se ci sono due genitori: "L'altro genitore è informato." ⚠️ DA VERIFICARE con il legale la formula per i genitori separati.
10. Solo modalità A: "So che la chat gratuita usa il modello di Apple presente sul dispositivo, che cambia con gli aggiornamenti di iOS, e che le conversazioni sono salvate sui server di Wondimo perché io possa leggerle."
11. Solo modalità B: "Acconsento all'invio dei messaggi a [fornitore AI] per generare le risposte." (App Store 5.1.2(i); GDPR)

### 6.5 Cosa NON si può scaricare sul genitore

- Danni alla persona del figlio o del genitore causati dal servizio (art. 36 c. 2 lett. a; nuovo art. 124).
- Dolo e colpa grave nostri, per esempio un filtro di sicurezza spento o mai testato (art. 1229 c.c.).
- Inadempimento del servizio pagato (art. 36 c. 2 lett. b).
- Obblighi di legge del titolare e del fornitore del sistema di AI: sicurezza, DPIA, moderazione, marcatura dell'output, notifica dei data breach, diritto al risarcimento dell'art. 82 GDPR.
- Una manleva "da ogni pretesa di terzi" per fatti nostri: presunta vessatoria (art. 33 c. 1). ⚠️ DA VERIFICARE con il legale, nessuna fonte primaria specifica trovata.
- I diritti risarcitori del minore, rinunciati in anticipo dal genitore (art. 320 c.c.).
- Il foro: resta quello del consumatore (art. 33 c. 2 lett. u).

Resta a carico del genitore, per legge e non per contratto: il danno che il figlio causa ad altri (art. 2048 c.c.) e il concorso di colpa sui propri danni se ignora avvisi e impostazioni (nuovo art. 122 c. 1, che rinvia all'art. 1227 c.c.).

---

## 7. Lingokids: aggiornamento 2026

Solo le novità rispetto a `competitors.md` (04/10/2026).

- **AI per i bambini: ancora nessuna.** Nessuna chat o tutor vocale sulla pagina App Store italiana né tra i comunicati. L'AI resta strumento di produzione (Billy's Lab, già in `competitors.md`). https://apps.apple.com/it/app/lingokids-gioca-e-impara/id1002043426
- **Licenze nuove:** Star Wars: The Mandalorian (versione 26.48.0, novembre 2026: "Per la prima volta su Lingokids, il tuo bambino può divertirsi con attività tutte nuove"), Zootropolis. Personaggi citati in scheda: Mando, Grogu, Judy Hopps, Nick Wilde, oltre a Baby Bot, Blippi, Pocoyo, Disney, Pixar, Marvel.
- **Nuove lingue:** comunicato "Lingokids Just Launched Spanish and Portuguese: Why Families Will Love It" (circa ottobre 2026). Non è più solo inglese. https://lingokids.com/press
- **Altro:** accordo con Hertz per i viaggi in famiglia (circa novembre 2026); Mathias Royer, ex Tilting Point, a capo di Lingokids Studios (circa agosto 2026). Date ricavate dalla pagina stampa, senza giorno.
- **Prezzo in Italia** (acquisti in-app, App Store IT): mensile 14,99 €; annuale 71,99 €; Plus annuale 89,99 €; "Premium Plan" 17,99 €. Classificazione 4+, categoria Istruzione, 4,3 su 5.
- **Privacy:** l'etichetta dichiara ancora "Dati usati per tracciarti: Identificativi" e finalità di "pubblicità o marketing". Resta il loro punto debole verso un genitore europeo.
- ⚠️ DA VERIFICARE: un rilancio del marchio del 05/05/2026 compare solo in un risultato di ricerca, non l'ho letto alla fonte.

---

## Tabella finale

| Tema | Cosa possiamo dire con certezza | Cosa resta da verificare | Impatto sul progetto |
|---|---|---|---|
| Termini Apple e minori | Nessun divieto per app per bambini. Obbligo di "reasonable guardrails". Vietati output medici pericolosi, dipendenza, autolesionismo, classificazioni che penalizzano. | Versione 2025 dei requisiti (non letta). | Modalità A lecita. Il filtro di sicurezza resta nostro e va documentato. |
| Filtro di sicurezza in modalità A | Apple: "some harms might bypass both built-in framework safety layers". Guardrail solo nelle lingue supportate. | Affidabilità di un classificatore locale in italiano. | **Bloccante per la promessa "nessun fornitore AI"**: oggi il classificatore è in cloud. Serve un filtro locale oppure una promessa più stretta. |
| Dispositivi | iOS/iPadOS 26+, iPhone 15 Pro e successivi, iPad mini A17 Pro e iPad M1+. iPad base escluso. Italiano supportato. | Quota reale di famiglie coperte. | **Bloccante commerciale**: la modalità gratuita esiste solo su hardware recente. Va deciso cosa offre il gratuito agli altri. |
| Contesto e versioni | 4.096 token (iOS 26), 4–8K (iOS 27). Quattro varianti del modello, non selezionabili. | Qualità in italiano con bambini. | Istruzioni di sistema corte, sessioni brevi, red-teaming ripetuto per ogni variante e a ogni aggiornamento di iOS. |
| UE | Apple Intelligence c'è in UE. Siri AI su iOS 27 no. | Framework su iOS 27 in Italia: solo una risposta sul forum. | Test su dispositivo reale prima di impegnarsi. |
| Account dei minori | Siri AI vietata sotto i 13 anni. Nessuna regola scritta per il modello locale nelle app di terzi. | Comportamento con account sotto i 14 anni in "In famiglia" e con Tempo di utilizzo. | **Bloccante finché non testato**: è il nostro utente tipico. |
| Web | Safari non espone il modello; WebKit è contraria alla Prompt API. | Nulla. | La PWA non potrà avere la modalità A. Serve l'app nativa. |
| WKWebView | 4.2 chiede più di un "repackaged website". 4.7.2 vieta di esporre API native a software non incluso nel binario senza permesso. | Se 4.7.2 colpisce contenuti web propri inclusi nel binario. | **Bloccante di architettura**: web app dentro il binario, bridge chiuso, funzioni native vere. Chiedere ad App Review prima di costruire. |
| Categoria Bambini | Obbligata se ci presentiamo come app per bambini. Niente analytics o pubblicità di terzi, niente dati a terzi senza consenso esplicito del genitore, link e acquisti dietro parental gate. | Classificazioni per età ammesse; fascia 12–13 anni. | Modalità B: consenso del genitore che nomina il fornitore AI. Messaggi tra amici: requisiti 1.2. |
| Pagamenti UE | Dal 01/10/2026: StoreKit 26% (15% Small Business), pagamento alternativo in app 20% (10%), link esterno 15% (10%). Categoria Bambini: niente link al sito, tutto dietro parental gate. | Attachment 14 dell'ADPLA; IVA. | StoreKit al 15% più checkout web sulla PWA. |
| Responsabilità | Nulle le esclusioni per danni alla persona e inadempimento, anche con spunta. D.Lgs. 211/2026: software = prodotto dal 09/12/2026, patti di esonero nulli. | Rivalsa verso il genitore, "fabbricante" in modalità A, genitori separati, forma online dell'art. 1341. | I Termini descrivono il servizio e raccolgono consensi; non contengono manleve. Valutare una polizza RC prodotto. |
| Lingokids | Nessuna AI per i bambini. Nuove lingue (spagnolo, portoghese), licenza Star Wars. Italia: 14,99 €/mese, 71,99 €/anno. | Rilancio del marchio di maggio 2026. | Il nostro asse "giochi + assistente controllato" resta scoperto da loro. |

Da aggiornare se si procede (regola in `CLAUDE.md`): `docs/compliance/` (subprocessors, ropa, dpia, ai-act) e i testi pubblici, perché cambiano modello, fornitore e flusso dei dati.
