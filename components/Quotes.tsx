"use client";
// Il ponte tra Percorso e Contatti: la linea tratteggiata del futuro scende dal percorso fino alla frase,
// e dietro la frase c'è il sole del tramonto, sfocato. Scorrendo scende in linea retta fino al punto
// esatto in cui il canvas dei contatti disegna il suo sole, con le stesse misure e gli stessi colori;
// lì si nasconde sotto l'orizzonte come quello in pixel e gli passa il testimone.
import { useEffect, useRef, useState } from "react";
import { SUN } from "./PixelGuy";
import s from "./Quotes.module.css";

const { R, K } = SUN;
const DISK: { x: number; y: number; hi: boolean }[] = [];
for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) if (x * x + y * y <= R * R) DISK.push({ x, y, hi: y < -R / 2 });
// posizione sullo schermo senza le trasformazioni: le tappe entrano con translateY (data-reveal),
// e misurarle a metà animazione spostava l'attacco della linea di 14 px
const box = (el: HTMLElement) => {
  let x = 0, y = 0;
  for (let e: HTMLElement | null = el; e; e = e.offsetParent as HTMLElement | null) { x += e.offsetLeft; y += e.offsetTop; }
  return { left: x - scrollX, top: y - scrollY, right: x - scrollX + el.offsetWidth, bottom: y - scrollY + el.offsetHeight };
};
const BOX = 800; // riquadro del sole: abbastanza largo per l'alone ingrandito

const QUOTE = { text: "The best way to predict the future is to invent it.", who: "Alan Kay · 1971" };

export default function Quotes() {
  const ref = useRef<HTMLElement>(null);
  const qRef = useRef<HTMLQuoteElement>(null);
  const sunRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [line, setLine] = useState({ d: "", dash: "", corners: "", top: 0, h: 0 });

  useEffect(() => {
    const sec = ref.current!, q = qRef.current!;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(q);

    // la linea parte dalla fine dell'ultima tappa futura del percorso e arriva sopra la frase
    let geo = { y0: 0, y1: 0 };
    const measure = () => {
      const stops = document.querySelectorAll<HTMLElement>("[data-future]");
      const last = stops[stops.length - 1];
      if (!last) return;
      const sr = sec.getBoundingClientRect(), lr = box(last), qr = q.getBoundingClientRect();
      const pathEnd = last.closest("section")!.getBoundingClientRect().bottom;
      const vertical = matchMedia("(max-width: 860px)").matches;
      const x0 = vertical ? lr.left + 1 : lr.right - 1, y0 = (vertical ? lr.bottom : lr.top + 1) - sr.top;
      const cx = qr.left + qr.width / 2 - sr.left, y1 = qr.top - sr.top - 14, mid = (pathEnd + qr.top) / 2 - sr.top;
      // tratti dritti tratteggiati, angoli pieni e arrotondati: così il tratteggio non si spezza negli angoli.
      // Il primo angolo riprende la fine del bordo tratteggiato dell'ultima tappa e lo piega verso il basso.
      const r = 12, dir = cx < x0 ? -1 : 1, top = Math.min(y0, 0);
      const Y = (v: number) => v - top;
      const A = vertical ? "" : `M${x0 - r} ${Y(y0)} Q${x0} ${Y(y0)} ${x0} ${Y(y0 + r)}`;
      const B = `M${x0} ${Y(mid - r)} Q${x0} ${Y(mid)} ${x0 + dir * r} ${Y(mid)}`;
      const C = `M${cx - dir * r} ${Y(mid)} Q${cx} ${Y(mid)} ${cx} ${Y(mid + r)}`;
      const dash = `M${x0} ${Y(vertical ? y0 : y0 + r)} V${Y(mid - r)} M${x0 + dir * r} ${Y(mid)} H${cx - dir * r} M${cx} ${Y(mid + r)} V${Y(y1)}`;
      const full = `M${vertical ? x0 : x0 - r} ${Y(y0)}${vertical ? "" : ` Q${x0} ${Y(y0)} ${x0} ${Y(y0 + r)}`} V${Y(mid - r)} Q${x0} ${Y(mid)} ${x0 + dir * r} ${Y(mid)} H${cx - dir * r} Q${cx} ${Y(mid)} ${cx} ${Y(mid + r)} V${Y(y1)}`;
      geo = { y0: lr.top + scrollY, y1: qr.top + scrollY };
      setLine({ d: full, dash, corners: `${A} ${B} ${C}`, top, h: y1 - top + 2 });
    };
    let raf = 0;
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    let layerH = 0;
    const tick = () => {
      raf = 0;
      const vh = innerHeight, sy = scrollY;
      const cv = document.querySelector<HTMLCanvasElement>("[data-sunset]"), sun = sunRef.current;
      // prima tutte le letture di layout, poi tutte le scritture: niente layout forzati a ogni frame
      const sr = sec.getBoundingClientRect(), tr = q.querySelector("p")!.getBoundingClientRect();
      const cr = cv?.getBoundingClientRect();
      const maxS = document.documentElement.scrollHeight - vh;

      // disegno della linea: la riga al 75% dello schermo va dalla tappa alla frase
      sec.style.setProperty("--draw", clamp((sy + vh * 0.75 - geo.y0) / Math.max(1, geo.y1 - geo.y0)).toFixed(3));
      if (!cv || !cr || !sun) return;

      // la corsa: da frase a metà schermo (s0) a sole del canvas al 60% dello schermo, o fine pagina (s1)
      const sunPageY = sy + cr.top + SUN.hz - SUN.lift;
      const s0 = sy + tr.top + tr.height / 2 - vh * 0.5;
      const s1 = Math.min(sunPageY - vh * 0.6, maxS - 90); // finisce un po' prima del fondo: arrivando con "Contact" è già tramontato
      const p = clamp((sy - s0) / Math.max(1, s1 - s0));
      const e = p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2;

      // traiettoria sullo schermo: un arco come quello del sole nel cielo, sale un poco verso destra
      // e poi scende sull'orizzonte. Fuori dalla corsa il sole sta fermo sulla pagina (dietro la frase,
      // o sul canvas), quindi agli estremi non c'è nessuno scatto.
      const ax = tr.left + tr.width * 0.62, bx = cr.left + cr.width * SUN.fx;
      let vx: number, vy: number;
      if (p <= 0) { vx = ax; vy = tr.top + tr.height / 2; }
      else if (p >= 1) { vx = bx; vy = cr.top + SUN.hz - SUN.lift; }
      else {
        const ay = vh * 0.5, by = sunPageY - s1;
        const cx = ax + (bx - ax) * 0.7, cy = Math.min(ay, by) - vh * 0.14;
        const u = 1 - p;
        vx = u * u * ax + 2 * u * p * cx + p * p * bx;
        vy = u * u * ay + 2 * u * p * cy + p * p * by;
      }
      const x = vx - sr.left, y = vy - sr.top;
      const hzY = cr.top + SUN.hz + 2 - sr.top; // ultima riga di blocchi disegnata dal canvas
      // passaggio di testimone negli ultimi 6%: posizione identica, quindi è solo una dissolvenza
      const hand = clamp((p - 0.94) / 0.06);

      const h = Math.round(cr.bottom - sr.top);
      if (Math.abs(h - layerH) > 2) { layerH = h; layerRef.current!.style.height = `${h}px`; } // soglia: niente ritocchi da mezzo pixel
      sun.style.translate = `${x}px ${y}px`;
      sun.style.setProperty("--e", e.toFixed(3));
      sun.style.setProperty("--a", (1 - hand).toFixed(3));
      sun.style.clipPath = `inset(0 0 ${Math.max(0, BOX / 2 - (hzY - y))}px 0)`;
      cv.dataset.sun = p >= 1 ? "1" : hand.toFixed(3);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
    const re = () => { measure(); onScroll(); };
    re();
    const late = setTimeout(re, 1500);
    // "Contact" porta in fondo alla pagina: col link dal menu e arrivando da un'altra pagina con #contact.
    // La pagina si allunga mentre caricano font e immagini, quindi si riprova finché il fondo non è fermo.
    let stop = false; // se scorri tu, smette di riportarti in fondo
    const mine = () => { stop = true; };
    addEventListener("wheel", mine, { passive: true }); addEventListener("touchstart", mine, { passive: true }); addEventListener("keydown", mine);
    const toEnd = (smooth: boolean) => {
      let last = -1, n = 0; stop = false;
      const go = () => {
        if (stop) return;
        const end = document.documentElement.scrollHeight - innerHeight;
        scrollTo({ top: end, behavior: smooth && n === 0 ? "smooth" : "auto" });
        if (n++ < 14) { last = end; setTimeout(go, smooth && n === 1 ? 1200 : 300); }
      };
      go();
    };
    if (location.hash === "#contact") toEnd(false);
    const click = (e: MouseEvent) => {
      const a = (e.target as HTMLElement).closest?.('a[href$="#contact"]');
      if (a) { e.preventDefault(); history.replaceState(null, "", "#contact"); toEnd(true); }
    };
    document.addEventListener("click", click);
    addEventListener("scroll", onScroll, { passive: true });
    const ro = new ResizeObserver(re); ro.observe(document.body);
    addEventListener("resize", re);
    return () => { io.disconnect(); clearTimeout(late); document.removeEventListener("click", click); removeEventListener("wheel", mine); removeEventListener("touchstart", mine); removeEventListener("keydown", mine); removeEventListener("scroll", onScroll); removeEventListener("resize", re); ro.disconnect(); };
  }, []);

  return (
    <section ref={ref} className={s.sec} aria-label="Quote">
      {line.d && (
        <svg className={s.thread} style={{ top: line.top, height: line.h }} aria-hidden="true">
          <defs>
            <mask id="draw"><path d={line.d} pathLength={1} className={s.drawMask} /></mask>
          </defs>
          <g mask="url(#draw)">
            <path d={line.dash} className={s.dash} />
            <path d={line.corners} className={s.corner} />
          </g>
        </svg>
      )}
      {/* strato ritagliato: il riquadro del sole non deve allungare la pagina */}
      <div ref={layerRef} className={s.sunLayer} aria-hidden="true">
      <div ref={sunRef} className={s.sun} data-on={on || undefined}>
        <span className={s.ember} />
        <span className={s.halo} />
        <svg className={s.disk} viewBox={`${-R} ${-R} ${2 * R + 1} ${2 * R + 1}`} width={(2 * R + 1) * K} height={(2 * R + 1) * K}>
          {DISK.map((c) => <rect key={`${c.x},${c.y}`} x={c.x} y={c.y} width="1" height="1" fill={c.hi ? "#ffe9a8" : "#ffd27a"} />)}
        </svg>
      </div>
      </div>
      <blockquote ref={qRef} className={`wrap ${s.q}`} data-on={on || undefined}>
        <p>{QUOTE.text.split(" ").map((w, k) => <span key={k} className={s.w} style={{ animationDelay: `${k * 110}ms` }}>{w} </span>)}</p>
        <cite>{QUOTE.who}</cite>
      </blockquote>
    </section>
  );
}
