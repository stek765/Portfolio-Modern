"use client";
// L'omino in pixel art del profilo GitHub, in tre scene:
//  chase   → corre dietro a un'idea che gli scappa davanti (About)
//  lantern → fermo sul presente, lanterna in mano, guarda il tratto ancora da fare (Path)
//  sunset  → seduto su uno scoglio a guardare il sole che scende (fondo pagina)
import { useEffect, useRef } from "react";

const K = 4;
// Il sole del tramonto, misure condivise con Quotes: la luce dietro la citazione atterra esattamente qui.
// x = fx * larghezza del canvas; y = hz - lift; il disco è un cerchio di raggio R blocchi da K px.
export const SUN = { fx: 0.68, H: 300, hz: 230, lift: 26, R: 15, K, halo: 170 };
export const BODY = ["...hhh...", "..hhhhh..", "..hhhss..", "..hhsss..", "...sss...", ".bbcccc..", ".bbccccca", ".bbcccc.a", ".bbcccc..", ".bbcccc..", "..ccccc.."];
export const LEGS = {
  a: ["..ll.ll..", ".ll...ll.", "ll.....l.", "l.......l", "kk.....kk"],
  b: ["...lll...", "...ll....", "..ll.....", "..l.l....", ".kk.kk..."],
  stand: ["..ll.ll..", "..ll.ll..", "..ll.ll..", "..ll.ll..", ".kkk.kkk."],
};
// seduto sul bordo, di profilo verso destra: cosce in avanti, gambe che pendono oltre il bordo
export const SIT = ["...hhh....", "..hhhhh...", "..hhhss...", "..hhsss...", "...sss....", ".bbcccc...", ".bbccccc..", ".bbccccca.", ".bbcccc.a.", "..ccllllll", "........ll", "........ll", "........kkk"];
export const PAL: Record<string, string> = { h: "#18161a", s: "#c9a27e", b: "#5a4430", c: "#3b4f75", a: "#3b4f75", l: "#2a2f3c", k: "#0e0e10" };

export const IDEAS = [
  ["..#.#.#..", ".#######.", "##ooooo##", ".#ooooo#.", "##ooooo##", ".#ooooo#.", "##ooooo##", ".#######.", "..#.#.#.."],
  ["...###...", "..#...#..", "..#...#..", ".#######.", ".#ooooo#.", ".#oo#oo#.", ".#oo#oo#.", ".#ooooo#.", ".#######."],
  [".....###.", "....####.", "....#..#.", "....#..#.", "....#..#.", ".###...#.", "####..##.", "####.###.", ".##..##.."],
  ["#########", "#ooooooo#", "#o#oo#oo#", "#ooo#ooo#", "#ooooooo#", "#########", "...###...", "..#####..", "........."],
  ["...###...", "..#ooo#..", ".#ooooo#.", ".#ooooo#.", ".#ooooo#.", "..#ooo#..", "...###...", "...###...", "....#...."],
  // l'ultima idea che rincorre: una casetta
  ["....#....", "...###...", "..#ooo#..", ".#ooooo#.", "#########", ".#ooooo#.", ".#o##oo#.", ".#o##oo#.", ".#######."],
];

export function sprite(ctx: CanvasRenderingContext2D, rows: string[], x: number, y: number, pal: (ch: string) => string | null) {
  rows.forEach((r, j) => [...r].forEach((ch, i) => {
    const c = pal(ch);
    if (c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x + i * K), Math.round(y + j * K), K, K); }
  }));
}
export const yellow = (ch: string) => (ch === "#" ? "#ffcc00" : ch === "o" ? "rgba(255,204,0,0.28)" : null);
export function glow(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, a: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(255,204,0,${a})`); g.addColorStop(1, "rgba(255,204,0,0)");
  ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

export default function PixelGuy({ mode, className }: { mode: "chase" | "lantern" | "sunset"; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, W = 0, visible = true;
    const H = mode === "sunset" ? SUN.H : 18 * K + 26;
    const size = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.clientWidth;
      cv.width = W * dpr; cv.height = H * dpr; cv.style.height = `${H}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(cv);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(cv);
    const ground = H - 6;

    const draw = (t: number) => {
      ctx.clearRect(0, 0, W, H);
      if (mode === "chase") {
        ctx.fillStyle = "rgba(242,242,242,0.14)";
        for (let x = 0; x < W; x += 12) ctx.fillRect(x, ground, 6, 1);
        const LAP = 5200, lap = Math.floor(t / LAP), u = (t % LAP) / LAP;
        const wx = -60 + u * (W + 160);
        const ix = wx + 70 + 30 * Math.sin(u * Math.PI * 3);
        const iy = ground - 9 * K - 22 - Math.abs(Math.sin(t / 260)) * 14;
        glow(ctx, ix + 18, iy + 18, 40, 0.18);
        sprite(ctx, IDEAS[lap % IDEAS.length], ix, iy, yellow);
        const step = Math.floor(t / 110) % 2 ? "a" : "b";
        sprite(ctx, [...BODY, ...LEGS[step]], wx, ground - 16 * K + (step === "b" ? -K : 0), (ch) => PAL[ch] ?? null);
      } else if (mode === "lantern") {
        // fermo al centro, respiro lento, lanterna che tremola davanti
        const x = W / 2 - 18;
        const breathe = Math.sin(t / 900) > 0.6 ? -1 : 0;
        const flick = 0.75 + 0.25 * Math.sin(t / 140) * Math.sin(t / 370);
        glow(ctx, x + 44, ground - 32, 32, 0.2 * flick); // raggio che resta dentro i 120x98 px del canvas
        sprite(ctx, [...BODY, ...LEGS.stand], x, ground - 16 * K + breathe, (ch) => PAL[ch] ?? null);
        ctx.fillStyle = "#5a5f6a"; ctx.fillRect(x + 9 * K, ground - 9 * K + breathe, K, K);
        ctx.fillStyle = `rgba(255,213,138,${flick})`; ctx.fillRect(x + 8 * K, ground - 8 * K + breathe, 3 * K, 2 * K);
      } else {
        // tramonto: il sole scende piano dietro l'orizzonte, lui è seduto sul bordo e lo guarda
        // il sole è fermo: arriva dall'alto (Quotes) e qui prende il testimone; data-sun = quanto è visibile
        const hz = SUN.hz, sunY = hz - SUN.lift, sx = W * SUN.fx, R = SUN.R;
        const a = Math.max(0, Math.min(1, parseFloat(cv.dataset.sun ?? "1")));
        ctx.globalAlpha = a;
        const halo = ctx.createRadialGradient(sx, sunY, 0, sx, sunY, SUN.halo);
        halo.addColorStop(0, "rgba(255,214,140,0.55)"); halo.addColorStop(1, "rgba(255,214,140,0)");
        ctx.fillStyle = halo; ctx.fillRect(0, 0, W, hz);
        for (let y = -R; y <= R; y++) for (let x = -R; x <= R; x++) {
          const py = sunY + y * K;
          if (x * x + y * y <= R * R && py < hz) { ctx.fillStyle = y < -R / 2 ? "#ffe9a8" : "#ffd27a"; ctx.fillRect(sx + x * K, py, K, K); }
        }
        ctx.globalAlpha = 1;
        // orizzonte, riflessi a righe, scoglio
        const water = ctx.createLinearGradient(0, 0, W, 0);
        water.addColorStop(0, "rgba(60,40,70,0)"); water.addColorStop(0.25, "rgba(60,40,70,0.5)"); water.addColorStop(0.85, "rgba(60,40,70,0.5)"); water.addColorStop(1, "rgba(60,40,70,0)");
        ctx.fillStyle = water; ctx.fillRect(0, hz, W, H - hz);
        ctx.fillStyle = "rgba(255,214,140,0.35)"; ctx.fillRect(W * 0.18, hz, W * 0.72, 1);
        for (let i = 0; i < 6; i++) {
          const w = (R * 2 - i * 4) * K * (0.9 + 0.1 * Math.sin(t / 700 + i));
          ctx.fillStyle = `rgba(255,214,140,${0.5 - i * 0.07})`;
          ctx.fillRect(sx - w / 2, hz + 8 + i * 9, w, K);
        }
        // scoglio: piatto in cima dove è seduto, si allarga verso l'acqua; le gambe pendono oltre il bordo destro
        const gx = Math.round(W * 0.1) + 6 * K, seat = hz - 7 * K;
        ctx.fillStyle = "#1c1722";
        for (let i = 0; i <= 11; i++) {
          const left = gx - 6 * K - Math.round(i * 0.8) * K, right = gx + 8 * K + Math.max(0, i - 4) * K;
          ctx.fillRect(left, seat + i * K, right - left, K);
        }
        ctx.fillStyle = "rgba(255,214,140,0.3)"; ctx.fillRect(gx - 6 * K, seat, 14 * K, 1);
        // uccelli lontani
        const bx = (t / 60) % (W + 200) - 100;
        ctx.fillStyle = "#3a2c40";
        [[0, 0], [18, 8], [34, -4]].forEach(([dx, dy]) => {
          const f = Math.floor(t / 300 + dx) % 2;
          ctx.fillRect(bx + dx, 60 + dy, K, K); ctx.fillRect(bx + dx - K, 60 + dy - f * K, K, K); ctx.fillRect(bx + dx + K, 60 + dy - f * K, K, K);
        });
        // lui, seduto sul bordo verso il sole; ogni tanto alza la testa
        const look = Math.sin(t / 2600) > 0.65 ? -K : 0, gy = seat - 10 * K;
        sprite(ctx, SIT.slice(0, 5), gx, gy + look, (ch) => PAL[ch] ?? null);
        sprite(ctx, SIT.slice(5), gx, gy + 5 * K, (ch) => PAL[ch] ?? null);
      }
    };
    // ponytail: 30 fps per la pixel art, metà lavoro e a occhio non cambia nulla
    let last = 0;
    // "Riduci movimento": sempre lo stesso fotogramma, ma ridisegnato. Disegnato una volta sola sparirebbe
    // al primo resize (che svuota il canvas) e il sole non seguirebbe lo scroll (data-sun da Quotes).
    const loop = (t: number) => { raf = requestAnimationFrame(loop); if (visible && t - last >= 33) { last = t; draw(still ? 1800 : t); } };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
  }, [mode]);
  return <canvas ref={ref} className={className ?? "pixelGuy"} data-sunset={mode === "sunset" || undefined} aria-hidden="true" />;
}
