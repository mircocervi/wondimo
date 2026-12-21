"use client";

// Passkey (Face ID, Touch ID, impronta) con Supabase Auth. Il dato biometrico non lascia mai il
// dispositivo: Supabase conserva solo la chiave pubblica della passkey.

/** true se il dispositivo ha un autenticatore integrato (Face ID, Touch ID, Windows Hello, impronta). */
export async function passkeySupported() {
  if (typeof window === "undefined" || !window.PublicKeyCredential) return false;
  try {
    return await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
  } catch {
    return false;
  }
}

/** L'utente ha chiuso la finestra di Face ID: non è un errore da mostrare. */
export function passkeyCancelled(error: unknown) {
  const e = error as { code?: string; name?: string; cause?: { name?: string } } | null;
  return (
    e?.code === "ERROR_CEREMONY_ABORTED" ||
    e?.name === "NotAllowedError" ||
    e?.name === "AbortError" ||
    e?.cause?.name === "NotAllowedError" ||
    e?.cause?.name === "AbortError"
  );
}

// Lo sblocco dell'area genitori con Face ID vale solo sui dispositivi dove il genitore lo ha scelto
// (non sul tablet dei bambini). La scelta resta nel browser, legata all'account.
const UNLOCK_KEY = "wondimo.passkeyUnlock";

export const passkeyUnlockEnabled = (userId: string) => {
  try {
    return localStorage.getItem(UNLOCK_KEY) === userId;
  } catch {
    return false;
  }
};

export function setPasskeyUnlock(userId: string, on: boolean) {
  try {
    if (on) localStorage.setItem(UNLOCK_KEY, userId);
    else localStorage.removeItem(UNLOCK_KEY);
  } catch {
    /* navigazione privata: nessuna preferenza salvata */
  }
}

/** Nome leggibile del dispositivo, per riconoscere la passkey nell'elenco. */
export function deviceName() {
  const ua = navigator.userAgent;
  if (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return "iPad";
  if (/iPhone/.test(ua)) return "iPhone";
  if (/Android/.test(ua)) return "Android";
  if (/Macintosh/.test(ua)) return "Mac";
  if (/Windows/.test(ua)) return "Windows";
  return "Browser";
}
