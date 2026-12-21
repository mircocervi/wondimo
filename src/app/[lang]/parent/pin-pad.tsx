"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/supabase/client";
import { passkeyCancelled, passkeySupported, passkeyUnlockEnabled } from "@/lib/passkey-client";
import { unlockParent, unlockWithPasskey } from "./actions";

type Props = {
  lang: string;
  userId: string;
  t: { title: string; enterPin: string; wrongPin: string; locked: string; back: string; unlockPasskey: string; passkeyFailed: string };
};

export function PinPad({ lang, userId, t }: Props) {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [canPasskey, setCanPasskey] = useState(false);

  useEffect(() => {
    if (passkeyUnlockEnabled(userId)) passkeySupported().then(setCanPasskey);
  }, [userId]);

  function unlockPasskey() {
    setMessage(null);
    start(async () => {
      const { error } = await supabaseBrowser().auth.signInWithPasskey();
      if (error) {
        if (!passkeyCancelled(error)) setMessage(t.passkeyFailed);
        return;
      }
      if ((await unlockWithPasskey(lang)) === "ok") router.refresh();
      else setMessage(t.passkeyFailed);
    });
  }

  function press(d: string) {
    if (pending) return;
    const next = (pin + d).slice(0, 4);
    setPin(next);
    setMessage(null);
    if (next.length === 4) {
      start(async () => {
        const result = await unlockParent(lang, next);
        if (result === "ok") router.refresh();
        else {
          setPin("");
          setMessage(result === "locked" ? t.locked : t.wrongPin);
        }
      });
    }
  }

  return (
    <main className="safe-area no-select flex min-h-dvh flex-col items-center justify-center gap-8">
      <h1 className="font-display text-3xl font-extrabold">🔒 {t.title}</h1>
      <p className="text-ink-soft">{t.enterPin}</p>
      <div className="flex gap-4" aria-live="polite">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className={`h-5 w-5 rounded-full ${i < pin.length ? "bg-brand" : "bg-line"}`} />
        ))}
      </div>
      <p className="h-6 text-danger">{message}</p>
      <div className="grid grid-cols-3 gap-4">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "⌫"].map((k, i) =>
          k === "" ? (
            <span key={i} />
          ) : (
            <button
              key={i}
              onClick={() => (k === "⌫" ? setPin(pin.slice(0, -1)) : press(k))}
              className="btn btn-ghost !h-20 !w-20 !rounded-full !p-0 !text-3xl"
              disabled={pending}
            >
              {k}
            </button>
          ),
        )}
      </div>
      {canPasskey && (
        <button onClick={unlockPasskey} className="btn btn-primary" disabled={pending}>
          🙂 {t.unlockPasskey}
        </button>
      )}
      <Link href={`/${lang}/play`} className="text-ink-soft underline">{t.back}</Link>
    </main>
  );
}
