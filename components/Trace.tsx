"use client";
// Sul bordo sinistro: una traccia che si riempie mentre scorri, col punto giallo dove sei.
// Ogni sezione [data-chapter] lascia una tacca; accanto al punto c'è il nome della sezione in cui ti trovi.
import { useEffect, useRef, useState } from "react";

type Mark = { name: string; at: number };

export default function Trace() {
  const ref = useRef<HTMLDivElement>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [here, setHere] = useState("");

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

  return (
    <div ref={ref} className="trace" aria-hidden="true">
      {marks.map((m) => <i key={m.name} style={{ top: `${m.at * 100}%` }} />)}
      <span><b key={here}>{here}</b></span>
    </div>
  );
}
