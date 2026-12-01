"use client";
// Sul bordo sinistro: una traccia che si riempie mentre scorri, col punto giallo dove sei.
// Ogni sezione [data-chapter] lascia una tacca; accanto al punto c'è il nome della sezione in cui ti trovi.
// Un punto giallo fisso segna il bottone "All my side projects": cliccato, scende fino al bottone,
// lo preme da solo e apre Side projects, così si capisce da dove si arriva.
import { useEffect, useRef, useState } from "react";

type Mark = { name: string; at: number };

export default function Trace() {
  const ref = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [here, setHere] = useState("");
  const [side, setSide] = useState<number | null>(null);

  useEffect(() => {
    let raf = 0, shown = "";
    let list: { name: string; top: number }[] = [];
    const measure = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      list = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]")).map((el) => ({
        name: el.dataset.chapter!,
        top: el.getBoundingClientRect().top + scrollY,
      }));
      setMarks(list.map((c) => ({ name: c.name, at: max > 0 ? Math.min(1, Math.max(0, (c.top - innerHeight * 0.4) / max)) : 0 })));
      const btn = document.querySelector<HTMLElement>("[data-side-link]");
      setSide(btn && max > 0 ? Math.min(1, Math.max(0, (btn.getBoundingClientRect().top + scrollY - innerHeight * 0.6) / max)) : null);
    };
    const tick = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - innerHeight;
      ref.current?.style.setProperty("--p", String(max > 0 ? scrollY / max : 0));
      const line = scrollY + innerHeight * 0.4;
      let cur = list[0]?.name ?? "";
      for (const c of list) if (c.top <= line) cur = c.name;
      if (cur !== shown) { shown = cur; setHere(cur); }
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    measure(); tick();
    const re = () => { measure(); on(); };
    addEventListener("scroll", on, { passive: true });
    addEventListener("resize", re);
    const late = setTimeout(re, 1500); // dopo il caricamento di font e immagini le altezze cambiano
    return () => { removeEventListener("scroll", on); removeEventListener("resize", re); clearTimeout(late); };
  }, []);

  const jump = (e: React.MouseEvent) => {
    const r = ref.current!.getBoundingClientRect(), f = (e.clientY - r.top) / r.height;
    const max = document.documentElement.scrollHeight - innerHeight;
    // vicino a una tacca: si va all'inizio di quella sezione; altrimenti nel punto corrispondente della pagina
    const near = marks.find((m) => Math.abs(m.at - f) * r.height < 12);
    const el = near && document.querySelector<HTMLElement>(`[data-chapter="${near.name}"]`);
    let top = f * max;
    if (el) { top = 0; for (let n: HTMLElement | null = el; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop; top -= 90; }
    scrollTo({ top, behavior: "smooth" });
  };
  const toSide = (e: React.MouseEvent) => {
    e.stopPropagation();
    const btn = document.querySelector<HTMLAnchorElement>("[data-side-link]");
    if (!btn) return;
    let top = 0; for (let n: HTMLElement | null = btn; n; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
    scrollTo({ top: top - innerHeight * 0.55, behavior: "smooth" });
    // arrivato al bottone: lo preme, poi si apre la pagina
    setTimeout(() => { btn.dataset.press = ""; }, 1100);
    setTimeout(() => { location.href = btn.href; }, 1650);
  };
  return (
    <div ref={ref} className="trace" aria-hidden="true" onClick={jump}>
      {marks.map((m) => <i key={m.name} style={{ top: `${m.at * 100}%` }} />)}
      <span><b key={here}>{here}</b></span>
      {side !== null && <i className="trace-side" style={{ top: `${side * 100}%` }} onClick={toSide} title="Side projects"><em>Side projects ↗</em></i>}
    </div>
  );
}
