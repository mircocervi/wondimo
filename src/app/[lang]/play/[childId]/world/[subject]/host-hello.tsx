"use client";

import { useState } from "react";
import type { VoiceId } from "@/config/voices";
import { speak } from "@/lib/speech";
import { Buddy } from "@/components/buddy";

/** Il personaggio saluta: toccandolo dice la sua frase ad alta voce. */
export function HostHello({ hostId, hello, speaks, label }: { hostId: string; hello: string; speaks: string; label: string }) {
  const [mood, setMood] = useState<"idle" | "happy">("idle");
  return (
    <button
      onClick={() => {
        setMood("happy");
        speak(hello, speaks, hostId as VoiceId);
        setTimeout(() => setMood("idle"), 900);
      }}
      className="flex items-center gap-3 text-left"
      aria-label={label}
    >
      <Buddy id={hostId} mood={mood} size={132} />
      <span className="rounded-3xl rounded-bl-md bg-paper px-5 py-3 font-display text-xl leading-snug font-bold shadow-[0_4px_0_rgba(0,0,0,0.08)] sm:text-2xl">
        {hello} <span className="text-base opacity-60">🔊</span>
      </span>
    </button>
  );
}
