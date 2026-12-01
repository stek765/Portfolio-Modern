"use client";
// Fila dei siti che scorre da sola, piano e all'infinito. Col mouse sopra si ferma, e allora la si può
// scorrere col trackpad o trascinare tenendo premuto. È una fila a scorrimento vera (overflow-x) con la lista
// ripetuta due volte: superata metà torna indietro di metà, senza scatto. Con "riduci movimento" sta ferma.
import { useEffect, useRef } from "react";
import { sites } from "@/lib/content";
import s from "@/app/page.module.css";

const Card = ({ w, copy }: { w: (typeof sites)[number]; copy: boolean }) => {
  const inner = <>
    <div className={s.siteShot}><img src={w.image} alt={copy ? "" : `${w.title} home page`} loading="lazy" /></div>
    <span className={s.cardTitle}>{w.title}</span>
    <span className={s.cardText}>{w.text}</span>
  </>;
  // i template non sono online: stessa card, senza link
  return w.url
    ? <a href={w.url} target="_blank" rel="noreferrer" className={s.siteLink} tabIndex={copy ? -1 : undefined}>{inner}</a>
    : <div className={s.siteLink}>{inner}</div>;
};

export default function SitesRail() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0, hover = false, pos = el.scrollLeft;
    let drag: { x: number; left: number; moved: boolean } | null = null;
    // pos tiene i decimali: lo scrollLeft del browser si arrotonda al pixel, e rileggerlo a ogni frame
    // farebbe andare la fila più veloce del previsto. Si riallinea solo quando la sposta l'utente.
    const wrap = () => {
      // si tiene la posizione in una fascia [q, q + metà) con spazio da tutte e due le parti:
      // così si può scorrere all'infinito sia a destra sia a sinistra
      const h = el.scrollWidth / 2, q = Math.max(1, (h - el.clientWidth) / 2);
      if (Math.abs(el.scrollLeft - pos) > 2) pos = el.scrollLeft;
      if (pos >= q + h) pos -= h; else if (pos < q) pos += h;
      if (Math.abs(el.scrollLeft - pos) > 1) el.scrollLeft = pos;
    };
    const tick = (t: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(64, t - (last || t)); last = t;
      if (hover || drag) return;
      pos += dt * 0.036; // ~36 px al secondo, come il giro da 130 s di prima
      el.scrollLeft = pos; wrap();
    };
    // trascinare col mouse: sposta la fila; se si è mosso, il clic sul link non parte
    const down = (e: PointerEvent) => { if (e.pointerType !== "mouse" || e.button !== 0) return; drag = { x: e.clientX, left: el.scrollLeft, moved: false }; };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) { drag.moved = true; el.dataset.dragging = ""; }
      if (drag.moved) { el.scrollLeft = drag.left - dx; pos = el.scrollLeft; wrap(); drag.left = el.scrollLeft + dx; }
    };
    const up = () => { if (!drag) return; const moved = drag.moved; drag = null; delete el.dataset.dragging; if (moved) el.addEventListener("click", (e) => e.preventDefault(), { capture: true, once: true }); };
    const enter = () => (hover = true), leave = () => (hover = false);
    const noImgDrag = (e: DragEvent) => e.preventDefault();
    el.addEventListener("scroll", wrap, { passive: true });
    el.addEventListener("pointerenter", enter); el.addEventListener("pointerleave", leave);
    el.addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up);
    el.addEventListener("dragstart", noImgDrag);
    // si parte dalla seconda copia: identica alla prima, ma con tutta la prima a disposizione verso sinistra
    pos = el.scrollWidth / 2; el.scrollLeft = pos;
    if (!still) raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", wrap); el.removeEventListener("pointerenter", enter); el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up);
      el.removeEventListener("dragstart", noImgDrag);
    };
  }, []);
  return (
    <div className={s.railBox}>
      <h3 className={s.subTitle} data-chapter="Websites">Websites</h3>
      <div ref={ref} className={s.marquee}>
        <div className={s.track}>
          {[false, true].map((copy) => (
            <ul key={String(copy)} className={s.rail} aria-hidden={copy || undefined}>
              {sites.map((w) => <li key={w.title} className={s.site}><Card w={w} copy={copy} /></li>)}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
