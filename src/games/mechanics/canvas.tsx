"use client";

import { useEffect, useRef, useState } from "react";
import type { CanvasItem } from "../types";
import { sfx } from "@/lib/sfx";
import { Prompt } from "./choice";
import type { Play } from "./play";

// Il foglio da disegno di Iris: pennello, arcobaleno, gomma, timbri e mandala (il tratto si ripete in cerchio).
// Il disegno resta sul dispositivo: non viene mai inviato né salvato sui nostri server.
// Con "Salva il disegno" il bambino (o il genitore) lo scarica come immagine sul proprio dispositivo.

const COLORS = ["#2b2a4c", "#e5484d", "#ff7a59", "#ffcf4a", "#2bb673", "#4ab3f4", "#5b4bdb", "#ff9ec4", "#8a5a3c", "#ffffff"];
const SIZES = [6, 14, 28];
const PX = 900; // lato del foglio in pixel reali
const SPOKES = 8;

type Tool = "brush" | "rainbow" | "eraser" | "stamp";

export function Canvas({ items, play }: { items: CanvasItem[]; play: Play }) {
  const [index, setIndex] = useState(0);
  const item = items[index] as CanvasItem | undefined;
  if (!item) return null;
  // un foglio nuovo per ogni proposta: con `key` strumenti e disegno ripartono da capo
  return <Sheet key={index} item={item} play={play} onDone={() => setIndex((i) => i + 1)} />;
}

function Sheet({ item, play, onDone }: { item: CanvasItem; play: Play; onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [tool, setTool] = useState<Tool>(item.mode === "stamps" ? "stamp" : "brush");
  const [color, setColor] = useState(COLORS[1]);
  const [size, setSize] = useState(SIZES[1]);
  const [stamp, setStamp] = useState(item.stamps?.[0] ?? "⭐");
  const last = useRef<{ x: number; y: number } | null>(null);
  const hue = useRef(0);
  const undo = useRef<ImageData[]>([]);
  const [undoCount, setUndoCount] = useState(0);
  const paper = item.paper ?? "#ffffff";

  function wipe() {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, PX, PX);
  }

  useEffect(() => {
    wipe();
    if (play.readAloud) play.say(item.prompt);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const point = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * PX, y: ((e.clientY - r.top) / r.height) * PX };
  };

  function remember() {
    const ctx = ref.current?.getContext("2d");
    if (!ctx) return;
    undo.current = [...undo.current.slice(-9), ctx.getImageData(0, 0, PX, PX)];
    setUndoCount(undo.current.length);
  }

  /** Disegna un segmento; nel mandala lo ripete ruotato e specchiato intorno al centro. */
  function stroke(a: { x: number; y: number }, b: { x: number; y: number }) {
    const ctx = ref.current!.getContext("2d")!;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = tool === "eraser" ? size * 2.2 : size;
    if (tool === "rainbow") hue.current = (hue.current + 3) % 360;
    ctx.strokeStyle = tool === "eraser" ? paper : tool === "rainbow" ? `hsl(${hue.current} 90% 55%)` : color;
    const draw = (p: typeof a, q: typeof a) => {
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    };
    if (item.mode !== "mandala") return draw(a, b);
    const c = PX / 2;
    for (let k = 0; k < SPOKES; k++) {
      const angle = (k * 2 * Math.PI) / SPOKES;
      const turn = (p: typeof a, mirror: boolean) => {
        const dx = (mirror ? -1 : 1) * (p.x - c), dy = p.y - c;
        return { x: c + dx * Math.cos(angle) - dy * Math.sin(angle), y: c + dx * Math.sin(angle) + dy * Math.cos(angle) };
      };
      draw(turn(a, false), turn(b, false));
      draw(turn(a, true), turn(b, true));
    }
  }

  function down(e: React.PointerEvent) {
    e.currentTarget.setPointerCapture(e.pointerId);
    remember();
    const p = point(e);
    if (tool === "stamp") {
      const ctx = ref.current!.getContext("2d")!;
      ctx.font = `${size * 5 + 40}px serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(stamp, p.x, p.y);
      sfx.pop();
      return;
    }
    last.current = p;
    stroke(p, { x: p.x + 0.1, y: p.y + 0.1 });
  }

  function move(e: React.PointerEvent) {
    if (!last.current || tool === "stamp") return;
    const p = point(e);
    stroke(last.current, p);
    last.current = p;
  }

  function save() {
    ref.current?.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "wondimo-disegno.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    });
  }

  function finished() {
    play.step(true);
    setTimeout(onDone, 900);
  }

  const toolBtn = (t: Tool, icon: string) => (
    <button key={t} onClick={() => { sfx.tap(); setTool(t); }} className={`tile h-12 w-12 text-2xl ${tool === t ? "!bg-brand !text-white" : ""}`}>{icon}</button>
  );

  return (
    <section className="flex flex-1 flex-col items-center gap-3">
      <Prompt q={{ prompt: item.prompt }} play={play} />
      <div className="relative w-full max-w-[34rem]">
        <canvas
          ref={ref}
          width={PX}
          height={PX}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={() => (last.current = null)}
          onPointerCancel={() => (last.current = null)}
          className="aspect-square w-full touch-none rounded-3xl shadow-[0_5px_0_var(--color-line),0_0_0_3px_var(--color-line)]"
          style={{ background: paper }}
        />
        {item.mode === "mandala" && <span className="pointer-events-none absolute top-1/2 left-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-ink/20" />}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2">
        {toolBtn("brush", "🖌️")}
        {toolBtn("rainbow", "🌈")}
        {toolBtn("eraser", "🧽")}
        {item.stamps && toolBtn("stamp", "⭐")}
        <span className="mx-1 h-8 w-0.5 bg-line" />
        {SIZES.map((s) => (
          <button key={s} onClick={() => { sfx.tap(); setSize(s); }} className={`tile h-12 w-12 ${size === s ? "ring-4 ring-brand" : ""}`} aria-label={`${s}`}>
            <span className="rounded-full bg-ink" style={{ width: s * 0.9 + 4, height: s * 0.9 + 4 }} />
          </button>
        ))}
        <span className="mx-1 h-8 w-0.5 bg-line" />
        <button
          onClick={() => {
            const prev = undo.current.pop();
            if (prev) ref.current?.getContext("2d")?.putImageData(prev, 0, 0);
            setUndoCount(undo.current.length);
          }}
          disabled={undoCount === 0}
          className="tile h-12 w-12 text-2xl disabled:opacity-40"
          aria-label={play.ui.undo}
        >
          ↩️
        </button>
        <button onClick={() => { remember(); wipe(); }} className="tile h-12 w-12 text-2xl" aria-label={play.ui.clear}>🗑️</button>
        <button onClick={save} className="tile h-12 w-12 text-2xl" aria-label={play.ui.savePicture}>💾</button>
      </div>

      {tool === "stamp" && item.stamps ? (
        <div className="flex flex-wrap justify-center gap-2">
          {item.stamps.map((s) => (
            <button key={s} onClick={() => { sfx.tap(); setStamp(s); }} className={`tile h-12 w-12 text-3xl ${stamp === s ? "ring-4 ring-brand" : ""}`}>{s}</button>
          ))}
        </div>
      ) : (
        <div className="flex flex-wrap justify-center gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => { sfx.tap(); setColor(c); if (tool !== "brush") setTool("brush"); }}
              className={`h-11 w-11 rounded-full shadow-[inset_0_0_0_3px_rgba(0,0,0,0.15)] transition ${color === c && tool === "brush" ? "scale-110 ring-4 ring-brand" : ""}`}
              style={{ background: c }}
              aria-label={c}
            />
          ))}
        </div>
      )}
      <button onClick={finished} className="btn btn-coral !min-h-14 !px-8 !text-xl">✔ {play.ui.finished}</button>
    </section>
  );
}
