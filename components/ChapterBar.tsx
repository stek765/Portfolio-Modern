"use client";
// Sotto un video registrato: una barra divisa in capitoli, il capitolo in corso acceso e il tempo.
// Così si capisce subito da dove parte la registrazione e a che punto è; cliccando un capitolo si salta lì.
// Il video è il fratello precedente nel DOM (la barra non lo possiede, lo segue).
import { useEffect, useRef, useState } from "react";
import s from "@/app/page.module.css";

const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

export default function ChapterBar({ chapters }: { chapters: [number, string][] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const video = () => ref.current?.parentElement?.querySelector("video") ?? null;
  useEffect(() => {
    const v = video();
    if (!v) return;
    let raf = 0;
    const tick = () => { raf = requestAnimationFrame(tick); setT(v.currentTime); if (v.duration && v.duration !== dur) setDur(v.duration); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const end = dur || chapters[chapters.length - 1][0] + 6;
  const now = chapters.reduce((k, c, i) => (t >= c[0] ? i : k), 0);
  return (
    <div ref={ref} className={s.chapters}>
      <div className={s.chapterRow}>
        {chapters.map(([at, label], i) => {
          const to = chapters[i + 1]?.[0] ?? end;
          const fill = Math.min(1, Math.max(0, (t - at) / (to - at)));
          return (
            <button key={label} type="button" className={s.chapter} data-on={i === now || undefined} style={{ flexGrow: to - at }}
              onClick={() => { const v = video(); if (v) { v.currentTime = at + 0.05; v.play().catch(() => {}); } }}>
              <span className={s.chapterTrack}><i style={{ transform: `scaleX(${fill})` }} /></span>
              <span className={s.chapterLabel}>{label}</span>
            </button>
          );
        })}
      </div>
      <span className={s.chapterTime}>{fmt(t)} / {fmt(end)}</span>
    </div>
  );
}
