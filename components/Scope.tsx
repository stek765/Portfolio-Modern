"use client";
// Oscilloscopio nell'hero: il canale parte come rumore e si assesta in un segnale digitale pulito,
// con la persistenza dei fosfori. Poi torna rumore e ricomincia, lentamente.
import { useEffect, useRef } from "react";

const CYCLE = 9000; // ms: rumore → segnale → tiene → rumore
const BITS = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1];

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

export default function Scope() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, dpr = 1, raf = 0, visible = true;

    const size = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = "#0b0c0d";
      ctx.fillRect(0, 0, W, H);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);

    // segnale ideale: bit NRZ con fronti un po' arrotondati
    const ideal = (u: number, shift: number) => {
      const x = (u + shift) * BITS.length;
      const i = Math.floor(x), f = x - i;
      const a = BITS[((i % BITS.length) + BITS.length) % BITS.length];
      const b = BITS[(((i + 1) % BITS.length) + BITS.length) % BITS.length];
      const edge = smooth(0.92, 1, f);
      return a + (b - a) * edge;
    };

    const draw = (t: number) => {
      const c = (t % CYCLE) / CYCLE;
      // quanto rumore: alto all'inizio, sparisce, poi risale alla fine del giro
      const noise = still ? 0 : 1 - smooth(0.05, 0.45, c) + smooth(0.88, 1, c);
      const shift = t / 14000;

      // persistenza: invece di cancellare, si vela il fotogramma precedente
      ctx.fillStyle = "rgba(11,12,13,0.22)";
      ctx.fillRect(0, 0, W, H);

      // reticolo
      ctx.strokeStyle = "rgba(242,242,242,0.07)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let i = 1; i < 10; i++) { const x = Math.round((W * i) / 10) + 0.5; ctx.moveTo(x, 0); ctx.lineTo(x, H); }
      for (let i = 1; i < 8; i++) { const y = Math.round((H * i) / 8) + 0.5; ctx.moveTo(0, y); ctx.lineTo(W, y); }
      ctx.stroke();
      ctx.strokeStyle = "rgba(242,242,242,0.16)";
      ctx.beginPath();
      ctx.moveTo(W / 2 + 0.5, 0); ctx.lineTo(W / 2 + 0.5, H);
      ctx.moveTo(0, H / 2 + 0.5); ctx.lineTo(W, H / 2 + 0.5);
      ctx.stroke();

      // traccia
      const hi = H * 0.3, lo = H * 0.7;
      ctx.strokeStyle = "#ffcc00";
      ctx.lineWidth = 1.6;
      ctx.shadowColor = "rgba(255,204,0,0.55)";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      for (let x = 0; x <= W; x += 2) {
        const u = x / W;
        const v = ideal(u, shift);
        const jitter = (Math.random() - 0.5) * 2 * (0.55 * noise) + Math.sin(u * 90 + t / 90) * 0.06 * noise;
        const y = lo + (hi - lo) * (v * (1 - noise * 0.6) + noise * 0.3) + jitter * (lo - hi) * 0.6;
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0;
    };

    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (visible) draw(t);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);

  return <canvas ref={ref} className="scope" aria-hidden="true" />;
}
