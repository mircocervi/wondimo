"use client";

import { useCallback, useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/client";
import { fmt } from "@/i18n/format";
import {
  deviceName,
  passkeyCancelled,
  passkeySupported,
  passkeyUnlockEnabled,
  setPasskeyUnlock,
} from "@/lib/passkey-client";

export type PasskeyKey =
  | "passkeyTitle"
  | "passkeyText"
  | "passkeyAdd"
  | "passkeyAdded"
  | "passkeyAddFailed"
  | "passkeyUnsupported"
  | "passkeyList"
  | "passkeyNone"
  | "passkeyCreated"
  | "passkeyLastUsed"
  | "passkeyRemove"
  | "passkeyUnlockHere"
  | "passkeyUnlockHint";

type Passkey = { id: string; friendly_name?: string; created_at: string; last_used_at?: string };

/** Attivazione di Face ID / impronta (passkey) dall'area genitori, già sbloccata dal PIN. */
export function PasskeyPanel({ lang, userId, t }: { lang: string; userId: string; t: Record<PasskeyKey, string> }) {
  const [supported, setSupported] = useState<boolean | null>(null);
  const [passkeys, setPasskeys] = useState<Passkey[]>([]);
  const [unlockHere, setUnlockHere] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const load = useCallback(async () => {
    const { data } = await supabaseBrowser().auth.passkey.list();
    setPasskeys(data ?? []);
    return data ?? [];
  }, []);

  useEffect(() => {
    passkeySupported().then((ok) => {
      setSupported(ok);
      setUnlockHere(passkeyUnlockEnabled(userId));
    });
    supabaseBrowser().auth.passkey.list().then(({ data }) => setPasskeys(data ?? []));
  }, [userId]);

  async function add() {
    setBusy(true);
    setMessage(null);
    const auth = supabaseBrowser().auth;
    const { data, error } = await auth.registerPasskey();
    if (error || !data) {
      setBusy(false);
      if (!passkeyCancelled(error)) setMessage({ ok: false, text: t.passkeyAddFailed });
      return;
    }
    await auth.passkey.update({ passkeyId: data.id, friendlyName: deviceName() });
    setPasskeyUnlock(userId, true);
    setUnlockHere(true);
    await load();
    setBusy(false);
    setMessage({ ok: true, text: t.passkeyAdded });
  }

  async function remove(id: string) {
    setBusy(true);
    await supabaseBrowser().auth.passkey.delete({ passkeyId: id });
    if (!(await load()).length) toggleUnlock(false);
    setBusy(false);
  }

  function toggleUnlock(on: boolean) {
    setPasskeyUnlock(userId, on);
    setUnlockHere(on);
  }

  const date = (iso: string) => new Date(iso).toLocaleDateString(lang);

  return (
    <section className="card flex flex-col gap-4 p-6">
      <h2 className="font-display text-2xl font-bold">🙂 {t.passkeyTitle}</h2>
      <p className="text-ink-soft">{t.passkeyText}</p>

      {supported === false && <p className="rounded-2xl bg-cream p-3 text-sm">{t.passkeyUnsupported}</p>}
      {supported && (
        <button className="btn btn-primary w-fit" disabled={busy} onClick={add}>
          {t.passkeyAdd}
        </button>
      )}
      {message && (
        <p className={message.ok ? "rounded-2xl bg-mint/15 p-3 text-mint-dark" : "text-danger"}>
          {message.ok ? "✔ " : ""}
          {message.text}
        </p>
      )}

      {supported && passkeys.length > 0 && (
        <label className="flex items-start gap-3 rounded-2xl bg-cream p-4">
          <input
            type="checkbox"
            checked={unlockHere}
            onChange={(e) => toggleUnlock(e.target.checked)}
            className="mt-1 h-5 w-5 accent-brand"
          />
          <span className="flex flex-col gap-1">
            <span className="font-bold">{t.passkeyUnlockHere}</span>
            <span className="text-sm text-ink-soft">{t.passkeyUnlockHint}</span>
          </span>
        </label>
      )}

      <div className="flex flex-col gap-2">
        <h3 className="font-bold">{t.passkeyList}</h3>
        {!passkeys.length ? (
          <p className="text-sm text-ink-soft">{t.passkeyNone}</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {passkeys.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-cream p-3">
                <span className="flex flex-col">
                  <span className="font-bold">{p.friendly_name || "Passkey"}</span>
                  <span className="text-sm text-ink-soft">
                    {fmt(t.passkeyCreated, { date: date(p.created_at) })}
                    {p.last_used_at ? ` · ${fmt(t.passkeyLastUsed, { date: date(p.last_used_at) })}` : ""}
                  </span>
                </span>
                <button className="btn btn-ghost !min-h-11 !text-base" disabled={busy} onClick={() => remove(p.id)}>
                  {t.passkeyRemove}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
