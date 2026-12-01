"use client";
// Accanto al titolo di Side projects: l'omino del sito, di sera, alla scrivania. Batte sul portatile
// con la luce blu dello schermo in faccia, il tè fuma, dalla finestra si vede la luna.
// Cliccando (o con Invio) passa una stella cadente: lui smette di scrivere e alza la testa a guardarla.
import { useEffect, useRef } from "react";
import { sprite, SIT, PAL } from "./PixelGuy";
import st from "@/app/page.module.css";

const K = 4, W = 220, H = 150;
const pal = (ch: string) => PAL[ch] ?? null;

export default function NightDesk() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext("2d")!;
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0, visible = true, star = -1e9, nextStar = 9000;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(cv);
    const shoot = () => { if (performance.now() - star > 1800) star = performance.now(); };
    const key = (e: KeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); shoot(); } };
    cv.addEventListener("pointerdown", shoot); cv.addEventListener("keydown", key);

    const floor = H - 6, gx = 74, gy = floor - SIT.length * K, desk = gy + 8 * K;
    const win = { x: 10, y: 10, w: 56, h: 48 };
    const STARS = [[16, 18], [30, 40], [48, 16], [58, 34], [22, 50]];

    const draw = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      // finestra con luna e stelle
      ctx.fillStyle = "rgba(40,56,92,0.35)"; ctx.fillRect(win.x, win.y, win.w, win.h);
      ctx.fillStyle = "rgba(242,242,242,0.5)";
      STARS.forEach(([x, y], i) => { if (still || Math.sin(t / 900 + i * 2) > -0.6) ctx.fillRect(x, y, 2, 2); });
      ctx.fillStyle = "#dcdad4"; ctx.beginPath(); ctx.arc(46, 26, 7, 0, 7); ctx.fill();
      ctx.fillStyle = "rgb(24,30,44)"; ctx.beginPath(); ctx.arc(50, 23, 6.5, 0, 7); ctx.fill();
      // stella cadente
      const sa = (t - star) / 1100;
      if (sa >= 0 && sa < 1) {
        ctx.save(); ctx.beginPath(); ctx.rect(win.x, win.y, win.w, win.h); ctx.clip();
        const sx = win.x + win.w + 6 - sa * (win.w + 24), sy = win.y + 4 + sa * 30;
        const g = ctx.createLinearGradient(sx, sy, sx + 16, sy - 8);
        g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.strokeStyle = g; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 16, sy - 8); ctx.stroke();
        ctx.restore();
      }
      ctx.strokeStyle = "rgba(242,242,242,0.22)"; ctx.lineWidth = 1;
      ctx.strokeRect(win.x + 0.5, win.y + 0.5, win.w, win.h);
      ctx.beginPath(); ctx.moveTo(win.x + win.w / 2 + 0.5, win.y); ctx.lineTo(win.x + win.w / 2 + 0.5, win.y + win.h); ctx.stroke();

      // luce dello schermo sulla faccia
      const flick = 0.85 + 0.15 * Math.sin(t / 230) * Math.sin(t / 610);
      const lg = ctx.createRadialGradient(gx + 15 * K, desk - 4 * K, 0, gx + 15 * K, desk - 4 * K, 46);
      lg.addColorStop(0, `rgba(110,165,255,${0.28 * flick})`); lg.addColorStop(1, "rgba(110,165,255,0)");
      ctx.fillStyle = lg; ctx.fillRect(gx - 10, desk - 60, 120, 80);

      // sedia
      ctx.fillStyle = "#23262e";
      ctx.fillRect(gx - K, gy + 5 * K, K, 6 * K); ctx.fillRect(gx - K, gy + 10 * K, 6 * K, K); ctx.fillRect(gx + K, gy + 11 * K, K, floor - gy - 11 * K);
      // lui: testa alzata mentre passa la stella
      const look = sa >= -0.1 && sa < 1.4 ? -K : 0;
      sprite(ctx, SIT.slice(0, 5), gx, gy + look, pal);
      sprite(ctx, SIT.slice(5), gx, gy + 5 * K, pal);
      // mani sulla tastiera: battono, ogni tanto si fermano a pensare
      const typing = !still && look === 0 && Math.sin(t / 2300) > -0.55;
      ctx.fillStyle = PAL.s;
      ctx.fillRect(gx + 9 * K + (typing && Math.floor(t / 120) % 2 ? K : 0), desk - K, K, K);

      // scrivania, portatile, tazza
      ctx.fillStyle = "#3a3f4a"; ctx.fillRect(gx + 7 * K, desk, W - gx - 7 * K - 8, K);
      ctx.fillRect(gx + 8 * K, desk + K, K, floor - desk - K); ctx.fillRect(W - 8 - 2 * K, desk + K, K, floor - desk - K);
      ctx.fillStyle = "#8a909b"; ctx.fillRect(gx + 9 * K, desk - K, 8 * K, K);
      ctx.fillStyle = "#5b616d"; ctx.fillRect(gx + 17 * K, desk - 7 * K, K, 7 * K);
      ctx.fillStyle = `rgba(150,195,255,${0.55 * flick})`; ctx.fillRect(gx + 16 * K, desk - 7 * K, 2, 6 * K);
      const mx = W - 34;
      ctx.fillStyle = "#c9c4ba"; ctx.fillRect(mx, desk - 3 * K, 3 * K, 3 * K); ctx.fillRect(mx + 3 * K, desk - 2 * K, K, K);
      for (let i = 0; i < 3; i++) {
        const p = ((t / 1800 + i / 3) % 1);
        ctx.fillStyle = `rgba(220,220,220,${0.35 * (1 - p)})`;
        ctx.fillRect(Math.round(mx + 4 + Math.sin(p * 6 + i) * 3), Math.round(desk - 3 * K - 4 - p * 22), 2, 2);
      }
      // pavimento
      ctx.fillStyle = "rgba(242,242,242,0.12)"; ctx.fillRect(0, floor, W, 1);

      // ogni tanto una stella passa da sola
      if (!still && t > nextStar) { shoot(); nextStar = t + 14000 + Math.random() * 8000; }
    };
    const loop = (t: number) => { raf = requestAnimationFrame(loop); if (visible && t - last >= 33) { last = t; draw(t); } };
    if (still) draw(0); else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); cv.removeEventListener("pointerdown", shoot); cv.removeEventListener("keydown", key); };
  }, []);
  return <canvas ref={ref} className={st.nightDesk} tabIndex={0} title="Make a wish" aria-label="Pixel art: me at my desk at night. Click, or press Enter, for a shooting star" />;
}
