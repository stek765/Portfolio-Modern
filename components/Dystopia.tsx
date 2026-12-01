"use client";
// Dystopia (copertina v9 approvata): mentre scorri il vinile esce piano dalla copertina, girando.
import { useEffect, useRef } from "react";
import { asset } from "@/lib/content";
import s from "./Dystopia.module.css";

export default function Dystopia() {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let raf = 0;
    const on = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const r = el.getBoundingClientRect();
        el.style.setProperty("--d", (((r.top + r.height / 2) - innerHeight / 2) / innerHeight).toFixed(3));
        // --p: quanto è uscito il disco. 0 quando l'album entra dal basso, 1 quando la sua cima è a un terzo dello schermo
        el.style.setProperty("--p", Math.min(1, Math.max(0, (innerHeight - r.top) / (innerHeight * 0.67))).toFixed(3));
      });
    };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  const cover = asset("/img/dystopia.webp"), label = asset("/img/dystopia-label.webp");
  return (
    <article ref={ref} className={s.album} data-chapter="Music">
      <div className={s.stage} data-reveal>
        <div className={s.record}>
          <div className={s.disc}><span className={s.label} style={{ backgroundImage: `url(${label})` }} /></div>
          <img className={s.sleeve} src={cover} alt="Dystopia by ASV Project: a ring of people on their phones around the Earth, one of them walking away" loading="lazy" />
        </div>
      </div>
      <div className={s.text} data-reveal>
        <p className={s.kicker}>A music album</p>
        <h3 className={s.title}>Dystopia</h3>
        <p className={s.line}>Piano and music production have been with me for twenty years. So with a few friends I produced and recorded a record. It took us two years.</p>
      </div>
    </article>
  );
}
