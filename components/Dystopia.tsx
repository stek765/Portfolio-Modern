"use client";
// Dystopia: il vinile esce dalla copertina e gira; il fumo passa dietro e davanti al disco.
// Lo scroll sposta i tre piani a velocità diverse, così il fumo ha profondità.
import { useEffect, useRef } from "react";
import { asset } from "@/lib/content";
import s from "./Dystopia.module.css";

function puffSprite() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const x = c.getContext("2d")!;
  for (let i = 0; i < 14; i++) {
    const px = 64 + (Math.random() - 0.5) * 50, py = 64 + (Math.random() - 0.5) * 50, r = 18 + Math.random() * 30;
    const g = x.createRadialGradient(px, py, 0, px, py, r);
    g.addColorStop(0, "rgba(214,208,198,0.05)"); g.addColorStop(1, "rgba(214,208,198,0)");
    x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  }
  return c;
}

function Smoke({ className, count, big }: { className: string; count: number; big: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext("2d")!, sprite = puffSprite();
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, raf = 0, visible = true;
    // mezza risoluzione: il fumo è sfocato comunque, e il canvas costa un quarto
    const size = () => { W = cv.width = Math.round(cv.clientWidth / 2); H = cv.height = Math.round(cv.clientHeight / 2); };
    size();
    const spawn = (p: any = {}, fresh = false) => Object.assign(p, {
      x: W * (0.1 + Math.random() * 0.8), y: fresh ? Math.random() * H : H + 30,
      r: big / 2 * (0.6 + Math.random() * 0.8), vx: (Math.random() - 0.4) * 0.25, vy: -(0.15 + Math.random() * 0.3),
      rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.003, a: 0.35 + Math.random() * 0.4,
    });
    const ps = Array.from({ length: count }, () => spawn({}, true));
    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      for (const p of ps) {
        p.x += p.vx; p.y += p.vy; p.r += 0.06; p.rot += p.vr;
        if (p.y < -p.r) spawn(p);
        const fade = Math.min(1, (H + 30 - p.y) / 80) * Math.min(1, (p.y + p.r) / (H * 0.5));
        ctx.globalAlpha = p.a * fade;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.drawImage(sprite, -p.r, -p.r, p.r * 2, p.r * 2); ctx.restore();
      }
    };
    let last = 0;
    const loop = (t: number) => { raf = requestAnimationFrame(loop); if (visible && t - last >= 33) { last = t; draw(); } };
    const ro = new ResizeObserver(size); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(cv);
    if (still) draw(); else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [count, big]);
  return <canvas ref={ref} className={className} aria-hidden="true" />;
}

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
        <Smoke className={s.back} count={12} big={130} />
        <div className={s.record}>
          <div className={s.disc}><span className={s.label} style={{ backgroundImage: `url(${label})` }} /></div>
          <img className={s.sleeve} src={cover} alt="Dystopia album cover: a ring of people on their phones around a planet, one of them walking away" loading="lazy" />
        </div>
        <Smoke className={s.front} count={5} big={200} />
      </div>
      <div className={s.text} data-reveal>
        <p className={s.kicker}>A music album</p>
        <h3 className={s.title}>Dystopia</h3>
        <p className={s.line}>Piano and music production have been with me for twenty years. So with a few friends I produced and recorded a record. It took us two years.</p>
      </div>
    </article>
  );
}
