"use client";
// Il filo che guida l'occhio in Side projects: parte sotto il titolo e scende lungo il margine sinistro,
// con un nodo a ogni tappa ([data-step]). Si disegna mentre scorri e i nodi si accendono quando li raggiungi.
import { useEffect, useRef, useState } from "react";
import s from "@/app/page.module.css";

export default function Guide({ from }: { from: string }) {
  const ref = useRef<SVGSVGElement>(null);
  const [g, setG] = useState<{ x: number; y0: number; nodes: number[]; h: number } | null>(null);
  useEffect(() => {
    const svg = ref.current!, host = svg.parentElement!;
    let geo = { top: 0, y0: 0, nodes: [] as number[] };
    const measure = () => {
      const hr = host.getBoundingClientRect();
      const steps = [...host.querySelectorAll<HTMLElement>("[data-step]")];
      if (!steps.length) return;
      const start = document.querySelector<HTMLElement>(from)?.getBoundingClientRect();
      // offsetTop/Left e non getBoundingClientRect: le tappe entrano con una piccola traslazione (data-reveal)
      const x = Math.max(8, steps[0].offsetLeft - 30);
      const nodes = steps.map((el) => el.offsetTop + el.offsetHeight / 2);
      const y0 = start ? start.bottom + 28 - hr.top : nodes[0] - 80;
      geo = { top: hr.top + scrollY, y0, nodes };
      setG({ x, y0, nodes, h: nodes[nodes.length - 1] + 4 });
      tick();
    };
    let raf = 0;
    const tick = () => {
      raf = 0;
      // la punta del filo segue la riga al 60% dello schermo
      const tip = Math.min(geo.nodes[geo.nodes.length - 1] ?? 0, Math.max(geo.y0, scrollY + innerHeight * 0.6 - geo.top));
      svg.style.setProperty("--tip", `${tip - geo.y0}px`);
      svg.querySelectorAll<SVGCircleElement>("circle").forEach((c, i) => c.toggleAttribute("data-on", tip >= geo.nodes[i] - 1));
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(tick); };
    measure();
    const late = setTimeout(measure, 1500);
    const ro = new ResizeObserver(measure); ro.observe(document.body);
    addEventListener("scroll", on, { passive: true });
    return () => { clearTimeout(late); ro.disconnect(); removeEventListener("scroll", on); };
  }, [from]);
  const go = (y: number) => {
    const host = ref.current!.parentElement!;
    let top = 0; for (let e: HTMLElement | null = host; e; e = e.offsetParent as HTMLElement | null) top += e.offsetTop;
    scrollTo({ top: top + y - innerHeight * 0.25, behavior: "smooth" });
  };
  return (
    <svg ref={ref} className={s.guide} style={g ? { height: g.h } : undefined} aria-hidden="true">
      {g && (
        <>
          <line x1={g.x} x2={g.x} y1={g.y0} y2={g.nodes[g.nodes.length - 1]} className={s.guideBase} />
          <line x1={g.x} x2={g.x} y1={g.y0} y2={g.nodes[g.nodes.length - 1]} className={s.guideDraw} />
          {g.nodes.map((y, i) => <circle key={i} cx={g.x} cy={y} r={5} className={s.guideNode} />)}
          {/* zone cliccabili più larghe del filo: portano alla tappa */}
          {g.nodes.map((y, i) => <rect key={`h${i}`} x={g.x - 14} y={y - 14} width={28} height={28} className={s.guideHit} onClick={() => go(y)} />)}
        </>
      )}
    </svg>
  );
}
