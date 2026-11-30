import type { Locale } from "@/config/app";

/** Quello che ogni gioco riceve dal contenitore della partita. */
export type Play = {
  lang: Locale;
  /** I più piccoli non leggono: le consegne vanno dette ad alta voce. */
  readAloud: boolean;
  /** Una prova è finita: `firstTry` = riuscita al primo colpo (vale una stella). */
  step: (firstTry: boolean) => void;
  /** Tentativo non riuscito: suono morbido e incoraggiamento, mai un "sbagliato". */
  miss: () => void;
  /** Fa parlare il narratore (o Daisy, per l'inglese). */
  say: (text: string, lang?: "it" | "en") => void;
  /** Piccole etichette nella lingua dell'app. */
  ui: {
    ok: string; go: string; undo: string; tooMuch: string; tooLittle: string; total: string; tapToHear: string;
    finished: string; clear: string; roll: string; listenAgain: string; yourTurn: string; listenFirst: string; creative: string; savePicture: string;
  };
};

/** Mescola in modo ripetibile (stesso seme, stesso ordine): serve dove React vuole un calcolo "puro". */
export function seededShuffle<T>(list: readonly T[], seed: number): T[] {
  const out = [...list];
  let s = (seed * 2654435761) >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Attesa prima di passare alla prova successiva, per godersi il "giusto!". */
export const NEXT_MS = 950;
