"use client";
// Oscilloscopio nell'hero: da sinistra entra un segnale sporco, i cerchi (le armoniche di Fourier
// del solo segnale, il rumore è scartato) lo ricostruiscono e a destra esce l'onda pulita.
import { useEffect, useRef } from "react";

const BITS = [1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1];
const NB = BITS.length;
const NH = 31; // armoniche tenute: abbastanza per i fronti, poche per non far frullare cerchi minuscoli
const PERIOD = 26000; // ms per un giro completo del pattern: lento di proposito

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const bit = (i: number) => BITS[((i % NB) + NB) % NB];
// segnale ideale: bit NRZ con fronti appena arrotondati, periodo 1
const ideal = (p: number) => {
  const x = p * NB, i = Math.floor(x), f = x - i;
  return bit(i) + (bit(i + 1) - bit(i)) * smooth(0.92, 1, f);
};

// coefficienti di Fourier del pattern, calcolati una volta
const M = 1024;
const AMP: number[] = [], PH: number[] = [];
let A0 = 0;
for (let n = 0; n <= NH; n++) {
  let a = 0, b = 0;
  for (let k = 0; k < M; k++) {
    const u = k / M, v = ideal(u);
    a += v * Math.cos(2 * Math.PI * n * u);
    b += v * Math.sin(2 * Math.PI * n * u);
  }
  a = (2 * a) / M; b = (2 * b) / M;
  if (n === 0) A0 = a / 2;
  AMP[n] = Math.hypot(a, b);
  PH[n] = Math.atan2(b, a);
}
// verso di rotazione di ogni cerchio. Conta solo la proiezione verticale, quindi girarne alcuni al
// contrario non cambia l'onda ma tiene la catena stretta: la punta si sposta di lato di 0.66
// ampiezze invece di 1.11. Segni trovati offline con una ricerca a salita.
const SPIN = [0, 1, -1, 1, 1, -1, 1, 1, -1, 1, 1, -1, -1, -1, -1, -1, 1, 1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1, -1, 1, -1, 1];
let REACH = 0;
for (let q = 0; q < 2000; q++) {
  let x = 0;
  for (let n = 1; n <= NH; n++) x += SPIN[n] * AMP[n] * Math.sin(2 * Math.PI * n * (q / 2000) - PH[n]);
  REACH = Math.max(REACH, Math.abs(x));
}
const fourier = (p: number) => {
  let v = A0;
  for (let n = 1; n <= NH; n++) v += AMP[n] * Math.cos(2 * Math.PI * n * p - PH[n]);
  return v;
};

// rumore che scorre col segnale (non ritirato a caso a ogni fotogramma: niente sfarfallio)
const hash = (i: number) => { const s = Math.sin(i * 127.1) * 43758.5453; return (s - Math.floor(s)) * 2 - 1; };
const vnoise = (x: number) => { const i = Math.floor(x), f = x - i; return hash(i) + (hash(i + 1) - hash(i)) * smooth(0, 1, f); };
const fbm = (x: number) => { let s = 0, a = 0.3; for (let k = 0; k < 5; k++) { s += a * vnoise(x * 2 ** k + k * 31.7); a *= 0.7; } return s; };

export default function Scope() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0, H = 0, raf = 0, visible = true;

    const size = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth; H = cv.clientHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (still) draw(8000);
    };

    const grid = () => {
      ctx.fillStyle = "#0b0c0d";
      ctx.fillRect(0, 0, W, H);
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
    };

    const curve = (x0: number, x1: number, f: (x: number) => number) => {
      ctx.beginPath();
      for (let x = x0; x <= x1; x++) x === x0 ? ctx.moveTo(x, f(x)) : ctx.lineTo(x, f(x));
    };

    const draw = (t: number) => {
      grid();
      // misure dal riquadro, così regge sia il 5:4 del desktop sia il 16:10 del telefono
      const amp = Math.min(H * 0.42, W * 0.27);
      const Y = (v: number) => H / 2 + amp * (0.5 - v);
      const xe = W * 0.18;                // fine del rumore in ingresso
      const cx = xe + REACH * amp;        // centro dei cerchi: la punta non torna mai sul rumore
      const x0 = cx + REACH * amp + 6;    // inizio dell'onda: la punta non ci arriva mai sopra
      const span = (W - x0) / (amp * 0.55 * NB); // periodi visibili: un bit largo ~0.55·amp
      const k = span / (W - x0);          // periodo per pixel, uguale a destra e a sinistra
      const ph = t / PERIOD;

      // epicicli
      let px = cx, py = Y(A0);
      const joints: [number, number][] = [];
      for (let n = 1; n <= NH; n++) {
        const r = AMP[n] * amp;
        if (r < 0.4) continue;
        const th = 2 * Math.PI * n * ph - PH[n];
        if (r > 2.5) {
          ctx.lineWidth = 1;
          ctx.strokeStyle = `rgba(242,242,242,${Math.min(0.18, 0.04 + r / 400)})`;
          ctx.beginPath(); ctx.arc(px, py, r, 0, 2 * Math.PI); ctx.stroke();
        }
        const nx = px + SPIN[n] * r * Math.sin(th), ny = py - r * Math.cos(th);
        ctx.lineWidth = 1.2;
        ctx.strokeStyle = "rgba(255,204,0,0.55)";
        ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(nx, ny); ctx.stroke();
        joints.push([px, py]);
        px = nx; py = ny;
      }
      ctx.fillStyle = "rgba(255,204,0,0.6)";
      for (const [jx, jy] of joints) { ctx.beginPath(); ctx.arc(jx, jy, 1.4, 0, 2 * Math.PI); ctx.fill(); }

      // dalla punta all'onda
      ctx.strokeStyle = "rgba(255,204,0,0.3)";
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 5]);
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(x0, py); ctx.stroke();
      ctx.setLineDash([]);

      // onda pulita: esce dalla punta e scorre a destra, sfumando
      const g = ctx.createLinearGradient(x0, 0, W, 0);
      g.addColorStop(0, "rgba(255,204,0,1)");
      g.addColorStop(1, "rgba(255,204,0,0.25)");
      ctx.strokeStyle = g;
      ctx.lineWidth = 1.8;
      ctx.shadowColor = "rgba(255,204,0,0.5)";
      ctx.shadowBlur = 10;
      curve(x0, W, (x) => Y(fourier(ph - (x - x0) * k)));
      ctx.stroke();
      ctx.fillStyle = "#ffcc00";
      ctx.shadowBlur = 14;
      ctx.beginPath(); ctx.arc(px, py, 3.5, 0, 2 * Math.PI); ctx.fill();
      ctx.beginPath(); ctx.arc(x0, py, 2.5, 0, 2 * Math.PI); ctx.fill();
      ctx.shadowBlur = 0;

      // rumore in ingresso: lo stesso segnale che deve ancora arrivare, sporco, che scorre verso i cerchi
      const gi = ctx.createLinearGradient(0, 0, xe, 0);
      gi.addColorStop(0, "rgba(255,204,0,0)");
      gi.addColorStop(0.25, "rgba(255,204,0,0.6)");
      gi.addColorStop(0.8, "rgba(255,204,0,0.45)");
      gi.addColorStop(1, "rgba(255,204,0,0)");
      ctx.strokeStyle = gi;
      ctx.lineWidth = 1.1;
      curve(0, xe, (x) => {
        const p = ph + (xe - x) * k + 0.03;
        return Y(ideal(p) * 0.6 + 0.2 + fbm(p * 60) * 1.1 + fbm(p * 170) * 0.5);
      });
      ctx.stroke();
    };

    size();
    const ro = new ResizeObserver(size);
    ro.observe(cv);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);
    if (!still) {
      const loop = (t: number) => {
        raf = requestAnimationFrame(loop);
        if (visible) draw(t);
      };
      raf = requestAnimationFrame(loop);
    }
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, []);

  return <canvas ref={ref} className="scope" aria-hidden="true" />;
}
