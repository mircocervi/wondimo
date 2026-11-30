# apple-ai — prova del modello locale di Apple

Strumento **di sviluppo**, non fa parte dell'app. Serve a misurare se il modello linguistico che Apple installa sui dispositivi (framework `FoundationModels`, Apple Intelligence) è adatto alla chat dei bambini.

## Perché non è collegato all'app
- Wondimo è una PWA e resta tale. Il modello di Apple è disponibile solo alle app native: Safari non lo espone alle pagine web (WebKit è contraria alla Prompt API). Fonti in `docs/research/apple-ai-e-vincoli.md` §3.
- Nelle prove del 29/11/2026 il modello ha sbagliato calcoli semplici e spiegazioni scientifiche, e come classificatore di sicurezza ha mancato frasi importanti. Dettagli in `docs/compliance/subprocessors.md`, sezione "AI locale di Apple".

## Uso (solo su un Mac con Apple Intelligence accesa)
```
swift build -c release
.build/release/wondimo-ai-bridge --selftest   # 3 prove
.build/release/wondimo-ai-bridge --eval       # valutazione completa, da rifare a ogni aggiornamento di macOS
.build/release/wondimo-ai-bridge              # server di prova su http://127.0.0.1:5620
```
Il server ascolta solo su `127.0.0.1`, accetta richieste solo da `http://localhost:5600` e non scrive nei log il contenuto dei messaggi. Non usarlo con dati di bambini veri.
