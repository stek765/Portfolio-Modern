"use client";
// "More projects" in home: un mazzo di carte per ogni sezione di Side projects.
// Si rimescola un mazzo alla volta, a turno e con calma: la carta in cima si ritira dietro e sale la successiva.
// Col mouse sopra il mazzo si ferma e si apre a ventaglio (con un attimo di ritardo), così si vede che dietro ce ne sono altre.
import { useEffect, useState } from "react";
import { stacks } from "@/lib/content";
import DragRow from "./DragRow";
import s from "@/app/page.module.css";

function Stack({ st, turn }: { st: (typeof stacks)[number]; turn: number }) {
  const n = st.cards.length;
  const [top, setTop] = useState(0);
  const [leaving, setLeaving] = useState(-1);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    if (turn === 0 || hover) return;
    setTop((t) => { setLeaving(t); return (t + 1) % n; });
    const off = setTimeout(() => setLeaving(-1), 1400);
    return () => clearTimeout(off);
  }, [turn]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <a href={st.to} className={s.stack} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <div className={`${s.stage} ${st.book ? s.stageBooks : ""}`}>
        {st.cards.map((c, i) => (
          <div key={c.title} className={s.sCard} data-slot={Math.min(3, (i - top + n) % n)} data-leaving={i === leaving || undefined}>
            <img src={c.image} alt="" loading="lazy" draggable={false} />
          </div>
        ))}
      </div>
      <div className={s.stackText}>
        <span className={s.stackKind}>{st.kind}<i>→</i></span>
        <span className={s.stackCount}>{st.count}</span>
        <span className={s.stackNow} key={top}>{st.cards[top].title}</span>
      </div>
    </a>
  );
}

export default function Stacks() {
  // un solo orologio: ogni 3,2 secondi tocca a un mazzo diverso, quindi ognuno si rimescola ogni ~19 secondi
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const iv = setInterval(() => setTick((t) => t + 1), 3200);
    return () => clearInterval(iv);
  }, []);
  return (
    // una fila che scorre (trackpad, trascinando, col dito): a destra spunta il mazzo successivo, in una luce calda
    <DragRow className={s.stacksRow}>
      <div className={s.stacks}>
        {stacks.map((st, i) => <Stack key={st.kind} st={st} turn={tick > 0 && (tick - 1) % stacks.length === i ? tick : 0} />)}
      </div>
    </DragRow>
  );
}
