// Configurazione di prodotto modificabile dall'admin (via variabili d'ambiente su Vercel).

export const locales = ["en", "it"] as const;
export type Locale = (typeof locales)[number];

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

const envDefault = process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "en";
export const defaultLocale: Locale = isLocale(envDefault) ? envDefault : "en";

export const appName = process.env.NEXT_PUBLIC_APP_NAME ?? "Wondimo";

// Versione di informativa privacy e condizioni d'uso: cambiarla obbliga il genitore a riaccettarle
// (il controllo è in requireFamily e nell'API della chat; ogni accettazione finisce in consent_records).
export const consentVersion = "2026-11-29";

/** Le conferme che il genitore spunta una per una all'iscrizione. Tutte obbligatorie, nessuna preselezionata. */
export const consentItems = ["adult", "terms", "privacy", "childConsent", "aiConsent", "sensitive", "aiLimits", "supervision", "alerts"] as const;

export const chatRetentionDays = 90;
