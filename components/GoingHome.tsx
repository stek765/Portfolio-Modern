"use client";
// Hero di Side projects: l'omino torna a casa con la valigetta; sull'uscio lo aspetta la sua ragazza,
// gli dà un bacio (un cuoricino che sale e si disperde) ed entrano insieme. La finestra si accende
// e lo si vede di schiena che si siede al computer, col tè sulla scrivania; dal camino esce il fumo.
// La lampada sulla porta è già accesa. Succede una volta sola, quando la scena entra nello schermo,
// e poi resta così.
import { useEffect, useRef } from "react";
import { PAL } from "./PixelGuy";
import st from "@/app/page.module.css";

const K = 4, W = 480, H = 150;
const pal = (ch: string) => PAL[ch] ?? null;
const ground = H - 8;
const house = { x: 296, w: 148, wallTop: ground - 66 };
const door = { x: 310, w: 24, y: ground - 46 };
const lamp = { x: 342, y: ground - 52 };
const win = { x: 362, y: house.wallTop + 12, w: 62, h: 38 };
const chim = { x: 410, y: house.wallTop - 52 };
// tempi in ms dall'inizio
const T = { door: 2100, kiss: 2700, herIn: 3100, himIn: 2850, inside: 3400, lit: 3700, walkIn: 4600, sat: 5000, screen: 5200 };
const HIM = 313, HER = 338, KISS = HIM + 17; // lui si ferma qui; lei lo aspetta davanti alla porta e gli salta incontro
const ease = (p: number) => { const q = Math.min(1, Math.max(0, p)); return q * q * (3 - 2 * q); };
const warm = (a: number) => `rgba(255,178,104,${a})`;

function pool(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, a: number) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, warm(a)); g.addColorStop(1, warm(0));
  ctx.fillStyle = g; ctx.fillRect(-rx, -rx, rx * 2, rx * 2); ctx.restore();
}

// omino di profilo verso destra, disegnato a mano a quadretti da 2 px: alto 38 px, la porta 46.
// Ciclo di passo in 4 pose (appoggio, passaggio, appoggio con l'altra gamba, passaggio);
// la valigetta è nella mano lontana, dietro le gambe; il braccio vicino oscilla.
const TOP = [
  ".....HHHH.....",
  "....HHHHHH....",
  "....HHHSSSS...",
  "....HHSSHSS...",
  "....HSSSSSS....",
  ".....SSSSS....",
  "......SS......",
  "....CCWWCC....",
  "...DCCCWCCC...",
  "...DCCCCCCC...",
  "...DCCCCCCC...",
  "...DCCCCCC....",
  "....CCCCCC....",
];
const LEGS4 = [
  [".....PPPP.....", ".....PP.PP....", "....QP...PP...", "....QQ....PP..", "...QQ.....PP..", "..KKK.....KKK."],
  [".....PPPP.....", ".....PPPP.....", ".....PPPQ.....", ".....PP.QQ....", ".....PP..Q....", ".....KKK.KK..."],
  [".....PPPP.....", ".....PQ.QQ....", "....PP...QQ...", "....PP....QQ..", "...PP......QQ.", "..KKK......KKK"],
  [".....PPPP.....", ".....PPPP.....", ".....QPPP.....", "....QQ.PP.....", "....Q..PP.....", "...KK..KKK...."],
];
// braccio vicino: avanti, in mezzo, indietro, in mezzo (colonna, riga) + mano
const ARM4 = [
  [[8, 8], [9, 9], [9, 10], [10, 11], [10, 12, "S"]],
  [[8, 8], [8, 9], [8, 10], [8, 11], [8, 12, "S"]],
  [[7, 8], [7, 9], [6, 10], [6, 11], [5, 12, "S"]],
  [[8, 8], [8, 9], [8, 10], [8, 11], [8, 12, "S"]],
] as (number | string)[][][];
const WPAL: Record<string, string> = { H: "#1b1a1f", S: "#d1a682", C: "#3b4f75", D: "#2c3b59", W: "#e9e4da", P: "#2c313e", Q: "#1f232b", K: "#111214", A: "#33466a" };

// frame -1 = fermo: gambe del passaggio ma senza il saltello del passo, i piedi restano a terra
function drawWalker(ctx: CanvasRenderingContext2D, x: number, feet: number, frame: number, bag = true) {
  const still = frame < 0; if (still) frame = 1;
  const P = 2, ox = Math.round(x / P) * P - 7 * P, bob = frame % 2 && !still ? -P : 0, oy = feet - 19 * P + bob;
  const dot = (c: number, r: number, col: string) => { ctx.fillStyle = col; ctx.fillRect(ox + c * P, oy + r * P, P, P); };
  // valigetta nella mano lontana, dietro a tutto
  if (bag) {
    ctx.fillStyle = "#5e3f2a"; ctx.fillRect(ox + 3 * P, oy + 12 * P, 5 * P, 4 * P);
    ctx.fillStyle = "#3e2a1c"; ctx.fillRect(ox + 4 * P, oy + 11 * P, 3 * P, P);
  }
  [...TOP, ...LEGS4[frame]].forEach((row, r) => [...row].forEach((ch, c) => { if (WPAL[ch]) dot(c, r, WPAL[ch]); }));
  ARM4[frame].forEach(([c, r, k]) => dot(c as number, r as number, WPAL[(k as string) ?? "A"]));
}

// lei: guarda a sinistra (verso di lui). Capelli lunghi ricci scuri, fiore rosso, occhiali, rossetto,
// maglia nera aderente con la vita stretta, gonna corta color vino. Disegnata verso destra come lui
// e specchiata; una riga più bassa di lui (36 px). Le righe 0-10 sono il busto (oscilla), 11+ i fianchi.
const GTOP = [
  "...hhcchhh....",
  "..hhhhhSSSS...",
  ".hhRRhhSGGS...",
  ".cRRRhhSSpS...",
  "hhhRhhhSSL....",
  "hhchhhh.SS....",
  "hhhhhBBBBB....",
  "hhchhBBBBBB...",
  ".hhhhBBBBBB...",
  "..chhBBBBB....",
  "...hhBBBB.....",
  "....VVVVVV....",
];
const SKIRT = "...VVVVVVVV...";
// gambina alzata all'indietro (la gamba lontana piegata, il piede su), l'altra dritta
const POP = [SKIRT, ".....QQPP.....", "....QQ.PP.....", "..KQQ..PP.....", ".......PP.....", ".......KKK...."];
// lei di schiena, quando entra dalla porta: solo capelli e fiore, braccia lungo i fianchi; due pose del passo
const GBACK = [
  "...hhcchhh....",
  "..hhhhhhhhh...",
  "..hhhhhhRRh...",
  "..hhchhRRRh...",
  ".hhhhhhhhhhh..",
  ".hhhchhhhchh..",
  ".AhhhhhhhhhA..",
  ".AhhhhchhhhA..",
  ".AhhhhhhhhhA..",
  ".S.hhhhhhh.S..",
  "...BBBBBBB....",
  "...VVVVVVV....",
];
const BACKLEGS = [
  ["..VVVVVVVVV...", "....PP..PP....", "....PP..PP....", "....PP..PP....", "....PP..PP....", "....KK..KK...."],
  ["..VVVVVVVVV...", "....PP..PP....", "....PP..PP....", "....PP..QQ....", "....PP..KK....", "....KK........"],
];
const GPAL: Record<string, string> = { h: "#3d2419", c: "#5c3828", R: "#d0303a", G: "#0e0a09", S: "#dcae8e", p: "#e8848a", L: "#c2323f", B: "#25242b", V: "#7a2a3a", P: "#d9ab8b", Q: "#c19474", K: "#121215", A: "#4a4853" };
// braccio vicino piegato dietro la schiena, colonna e riga nella griglia di lei
// le mani unite (2x2 quadretti di pelle) spuntano dietro la schiena, sopra i capelli, così si leggono
const BEHIND = [[6, 6], [5, 7], [5, 8], [4, 8], [2, 9, "S"], [3, 9, "S"], [2, 10, "S"], [3, 10, "S"], [1, 10, "S"]] as (number | string)[][];

// legs: righe delle gambe; arm: braccio (null = dietro la schiena); sway: busto spostato di ±1 quadretto; lift: px da terra
function drawGirl(ctx: CanvasRenderingContext2D, x: number, feet: number, legs: string[], arm: (number | string)[][], sway = 0, lift = 0, top = GTOP) {
  const P = 2, ox = Math.round(x / P) * P - 7 * P, oy = feet - 18 * P - Math.round(lift / P) * P;
  const dot = (c: number, r: number, col: string) => { ctx.fillStyle = col; ctx.fillRect(ox + (13 - c - (r < 11 ? sway : 0)) * P, oy + r * P, P, P); };
  [...top, ...legs].forEach((row, r) => [...row].forEach((ch, c) => { if (GPAL[ch]) dot(c, r, GPAL[ch]); }));
  arm.forEach(([c, r, k]) => dot(c as number, r as number, k ? GPAL.S : GPAL.A));
}
const gLegs = (f: number) => LEGS4[f].map((row, r) => (r === 0 ? SKIRT : row));
const gArm = (f: number) => ARM4[f].map(([c, r, k]) => [c, (r as number) - 1, k ?? ""]);

// il bacio: un cuoricino che sale e poi si sbriciola in pixel che si perdono nell'aria
const HEART = [".XX.XX.", "XXXXXXX", "XXXXXXX", ".XXXXX.", "..XXX..", "...X..."];
function drawKiss(ctx: CanvasRenderingContext2D, x: number, y: number, p: number) {
  const s = Math.max(0, (p - 0.35) / 0.65);
  let i = 0;
  HEART.forEach((row, r) => [...row].forEach((ch, c) => {
    i++;
    if (ch !== "X") return;
    const dx = (c - 3) * (1 + s * 4) + Math.sin(i * 12.9) * s * 10, dy = r - p * 24 + Math.cos(i * 7.3) * s * 9 - s * s * 8;
    ctx.fillStyle = `rgba(255,${120 + 10 * (r % 2)},150,${Math.min(1, p * 6) * (1 - s)})`;
    ctx.fillRect(Math.round(x + dx), Math.round(y + dy), 1, 1);
  }));
}

export default function GoingHome() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, ctx = cv.getContext("2d")!;
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0, last = 0, visible = false, t0 = -1;
    // parte la prima volta che la scena è davvero sullo schermo
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && t0 < 0) t0 = performance.now(); }, { threshold: 0.6 });
    io.observe(cv);

    const draw = (now: number) => {
      const t = still ? 1e9 : t0 < 0 ? 0 : now - t0;
      const lit = ease((t - T.inside) / (T.lit - T.inside));
      ctx.clearRect(0, 0, W, H);

      // cielo e prato
      ctx.fillStyle = "rgba(242,242,242,0.45)";
      [[40, 20], [96, 46], [150, 14], [214, 34], [262, 58], [460, 30], [24, 62]].forEach(([x, y], i) => { if (still || Math.sin(now / 800 + i * 1.7) > -0.5) ctx.fillRect(x, y, 2, 2); });
      ctx.fillStyle = "#dcdad4"; ctx.beginPath(); ctx.arc(190, 26, 8, 0, 7); ctx.fill();
      ctx.fillStyle = "#0b0c0d"; ctx.beginPath(); ctx.arc(194, 22, 7.5, 0, 7); ctx.fill();
      ctx.fillStyle = "rgba(242,242,242,0.12)"; ctx.fillRect(0, ground, W, 1);
      ctx.fillStyle = "#16201c";
      for (let x = 4; x < W; x += 9) ctx.fillRect(x, ground - 2 - ((x * 7) % 3), 2, 2 + ((x * 7) % 3));

      // luce calda: la lampada della porta è sempre accesa, la finestra si aggiunge quando lui entra
      const flick = 0.92 + 0.08 * Math.sin(now / 170) * Math.sin(now / 430);
      pool(ctx, lamp.x + 2, lamp.y + 4, 70, 70, 0.2 * flick);
      pool(ctx, door.x + 14, ground + 2, 70, 10, 0.22 * flick);
      if (lit > 0) {
        pool(ctx, win.x + win.w / 2, win.y + win.h / 2, 62, 56, 0.24 * lit);
        pool(ctx, win.x + win.w / 2, ground + 2, 80, 10, 0.3 * lit);
      }

      // fumo dal camino, da quando lui è dentro (dietro al tetto)
      if (t > T.inside) {
        const a = Math.min(1, (t - T.inside) / 1500);
        for (let i = 0; i < 6; i++) {
          const p = (now / 2600 + i / 6) % 1, s = 3 + Math.round(p * 4);
          ctx.fillStyle = `rgba(205,200,200,${0.45 * (1 - p) * a})`;
          ctx.fillRect(Math.round(chim.x + 4 + p * 26 + Math.sin(p * 7 + i) * 3), Math.round(chim.y - 4 - p * 44), s, s);
        }
      }
      // casetta: camino, muri, tetto a gradini
      ctx.fillStyle = "#3a3236"; ctx.fillRect(chim.x, chim.y, 12, 40); ctx.fillStyle = "#4a4046"; ctx.fillRect(chim.x - 2, chim.y, 16, 4);
      ctx.fillStyle = "#2a2d35"; ctx.fillRect(house.x, house.wallTop, house.w, ground - house.wallTop);
      ctx.fillStyle = "#4e302a";
      for (let r = 0; r < 10; r++) ctx.fillRect(house.x - 8 + r * K, house.wallTop - (r + 1) * K, house.w + 16 - r * 2 * K, K);
      ctx.fillStyle = "#5e3a32"; ctx.fillRect(house.x - 8, house.wallTop - K, house.w + 16, 2);
      // il muro prende la luce della lampada
      const wg = ctx.createRadialGradient(lamp.x + 2, lamp.y + 4, 0, lamp.x + 2, lamp.y + 4, 40);
      wg.addColorStop(0, warm(0.28 * flick)); wg.addColorStop(1, warm(0));
      ctx.fillStyle = wg; ctx.fillRect(house.x, house.wallTop, 90, ground - house.wallTop);

      // porta e lampada
      const open = t < T.inside + 150; // aperta dall'inizio: lei è uscita sull'uscio ad aspettarlo
      ctx.fillStyle = open ? "#1a1310" : "#4a3324"; ctx.fillRect(door.x, door.y, door.w, ground - door.y);
      if (open) { ctx.fillStyle = warm(0.5); ctx.fillRect(door.x + 2, door.y + 2, door.w - 4, ground - door.y - 2); }
      else { ctx.fillStyle = "#c9a27e"; ctx.fillRect(door.x + door.w - 6, door.y + 20, 2, 2); }
      ctx.fillStyle = "#3a3236"; ctx.fillRect(lamp.x, lamp.y - 2, 4, 2);
      ctx.fillStyle = `rgba(255,214,160,${flick})`; ctx.fillRect(lamp.x, lamp.y, 4, 6);

      // finestra: dentro, una stanza accogliente; lui di schiena si siede al computer
      ctx.fillStyle = "#14161c"; ctx.fillRect(win.x, win.y, win.w, win.h);
      if (lit > 0) {
        const X = win.x, Y = win.y;
        ctx.save(); ctx.beginPath(); ctx.rect(X, Y, win.w, win.h); ctx.clip();
        ctx.globalAlpha = lit;
        const room = ctx.createRadialGradient(X + 10, Y + 18, 0, X + 10, Y + 18, 72);
        room.addColorStop(0, "#f6c08a"); room.addColorStop(1, "#a8613a");
        ctx.fillStyle = room; ctx.fillRect(X, Y, win.w, win.h);
        // lucine in alto che respirano piano
        ["#ffd9a0", "#ff9f80", "#ffe7b8", "#ffb07a", "#ffd9a0", "#ff9f80", "#ffe7b8"].forEach((c, i) => {
          ctx.globalAlpha = lit * (0.6 + 0.4 * Math.sin(now / 700 + i * 1.3));
          ctx.fillStyle = c; ctx.fillRect(X + 4 + i * 9, Y + 2 + (i % 2), 2, 2);
        });
        ctx.globalAlpha = lit;
        // mensola con libri colorati, quadretto con la montagna
        ctx.fillStyle = "#6b4630"; ctx.fillRect(X + 2, Y + 14, 15, 1);
        [["#b8483a", 6], ["#3f6b8f", 7], ["#d9a441", 5], ["#4f7d52", 6], ["#e8dccb", 7]].forEach(([c, h], i) => { ctx.fillStyle = c as string; ctx.fillRect(X + 3 + i * 3, Y + 14 - (h as number), 2, h as number); });
        ctx.fillStyle = "#6b4630"; ctx.fillRect(X + 47, Y + 6, 11, 9);
        ctx.fillStyle = "#cfe3ea"; ctx.fillRect(X + 48, Y + 7, 9, 7);
        ctx.fillStyle = "#5c8a6a"; ctx.beginPath(); ctx.moveTo(X + 48, Y + 14); ctx.lineTo(X + 52, Y + 9); ctx.lineTo(X + 57, Y + 14); ctx.fill();
        // scrivania, lampada col suo cono di luce, pianta
        ctx.fillStyle = "#6e4a34"; ctx.fillRect(X, Y + 26, win.w, 3);
        const cone = ctx.createRadialGradient(X + 9, Y + 22, 0, X + 9, Y + 22, 16);
        cone.addColorStop(0, "rgba(255,236,190,0.7)"); cone.addColorStop(1, "rgba(255,236,190,0)");
        ctx.fillStyle = cone; ctx.fillRect(X - 7, Y + 6, 32, 20);
        ctx.fillStyle = "#2d2420"; ctx.fillRect(X + 8, Y + 19, 1, 7); ctx.fillRect(X + 5, Y + 17, 7, 3);
        ctx.fillStyle = "#b5643c"; ctx.fillRect(X + 51, Y + 22, 5, 4);
        ctx.fillStyle = "#4f8a52"; ctx.fillRect(X + 50, Y + 18, 2, 4); ctx.fillRect(X + 53, Y + 16, 2, 6); ctx.fillRect(X + 55, Y + 19, 2, 3);
        // monitor con il codice colorato che scorre
        const on = ease((t - T.screen) / 500);
        const sg = ctx.createRadialGradient(X + 32, Y + 15, 0, X + 32, Y + 15, 22);
        sg.addColorStop(0, `rgba(140,190,255,${0.35 * on})`); sg.addColorStop(1, "rgba(140,190,255,0)");
        ctx.fillStyle = sg; ctx.fillRect(X + 10, Y, 44, 30);
        ctx.fillStyle = "#1d2026"; ctx.fillRect(X + 21, Y + 7, 22, 16); ctx.fillRect(X + 31, Y + 23, 3, 3);
        ctx.fillStyle = `rgb(${18 + 12 * on},${22 + 18 * on},${34 + 26 * on})`; ctx.fillRect(X + 22, Y + 8, 20, 13);
        if (on > 0) {
          const COLS = ["#c792ea", "#82aaff", "#c3e88d", "#ffcb6b", "#89ddff", "#f78c6c"];
          const scroll = Math.floor(now / 900);
          for (let r = 0; r < 4; r++) {
            const k = (r + scroll) % 6;
            ctx.globalAlpha = lit * on;
            ctx.fillStyle = COLS[k]; ctx.fillRect(X + 24 + (k % 3) * 2, Y + 10 + r * 3, 3 + (k * 5) % 7, 1);
            ctx.fillStyle = "#d6deeb"; ctx.fillRect(X + 30 + (k % 3) * 2, Y + 10 + r * 3, 2 + (k * 3) % 6, 1);
          }
          ctx.globalAlpha = lit;
        }
        // tazza col tè che fuma
        ctx.fillStyle = "#f1ebe0"; ctx.fillRect(X + 44, Y + 22, 4, 4); ctx.fillRect(X + 48, Y + 23, 1, 2);
        for (let i = 0; i < 2; i++) { const p = (now / 1500 + i / 2) % 1; ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - p)})`; ctx.fillRect(X + 45 + Math.round(Math.sin(p * 6) * 1.5), Y + 19 - Math.round(p * 8), 1, 2); }
        // lui entra da sinistra (senza valigetta), arriva alla sedia, si gira e si siede; poi ogni tanto muove la testa
        ctx.fillStyle = "#3b3236"; ctx.fillRect(X + 20, Y + 29, 24, 10);
        const cx = X + 32;
        if (!still && t < T.walkIn) {
          const p = Math.min(1, Math.max(0, (t - T.inside) / (T.walkIn - T.inside)));
          drawWalker(ctx, X - 10 + (cx - X + 10) * p, Y + 46, Math.floor(t / 190) % 4, false);
        } else {
          const dy = -8 * (1 - ease((t - T.walkIn) / (T.sat - T.walkIn)));
          const bob = t > T.screen && !still ? (Math.sin(now / 900) > 0.7 ? 1 : 0) : 0;
          ctx.fillStyle = PAL.c; ctx.fillRect(X + 23, Y + 27 + dy, 18, 14);
          ctx.fillStyle = PAL.s; ctx.fillRect(X + 29, Y + 24 + dy + bob, 6, 3);
          ctx.fillStyle = PAL.h; ctx.fillRect(X + 27, Y + 15 + dy + bob, 10, 10); ctx.fillRect(X + 28, Y + 14 + dy + bob, 8, 1);
        }
        ctx.globalAlpha = 1; ctx.restore();
      }
      ctx.strokeStyle = "#3d3438"; ctx.lineWidth = 2; ctx.strokeRect(win.x - 1, win.y - 1, win.w + 2, win.h + 2);
      ctx.fillStyle = "#4a4046"; ctx.fillRect(win.x - 4, win.y + win.h + 1, win.w + 8, 3);

      // lui torna a casa; lei lo aspetta sull'uscio, si alza in punta di piedi per il bacio, ed entrano
      if (t < T.inside) {
        const walk = (a: number, b: number, t1: number, t2: number) => a + (b - a) * Math.min(1, Math.max(0, (t - t1) / (t2 - t1)));
        const fade = (t1: number, t2: number) => Math.max(0, Math.min(1, 1 - (t - t1) / (t2 - t1)));
        const stop = door.x + door.w / 2;
        // lei: lo aspetta con le mani dietro la schiena dondolando con le spalle; quando lui arriva gli va
        // incontro, nel bacio alza la gambina, poi si gira verso la porta ed entra per prima (di schiena)
        const MEET = T.door - 450;
        let gx: number, legs: string[], arm: (number | string)[][], sway = 0, lift = 0, top = GTOP;
        if (t < MEET) { gx = HER; legs = gLegs(1); arm = BEHIND; sway = Math.round(Math.sin(t / 260)); }
        else if (t < T.door) { gx = walk(HER, KISS, MEET, T.door); const f = Math.floor(t / 150) % 4; legs = gLegs(f); arm = gArm(f); lift = f % 2 ? 2 : 0; }
        else if (t < T.kiss) { gx = KISS; legs = POP; arm = gArm(0); }
        else { gx = walk(KISS, stop, T.kiss, T.herIn); const f = Math.floor(t / 190) % 2; legs = BACKLEGS[f]; arm = []; top = GBACK; }
        ctx.globalAlpha = fade(T.kiss + 150, T.herIn);
        drawGirl(ctx, gx, ground, legs, arm, sway, lift, top);
        // lui: cammina fino a lei, il bacio, poi la segue dentro
        const walking = t < T.door, entering = t > T.himIn;
        const x = walking ? walk(240, HIM, 0, T.door) : walk(HIM, stop, T.himIn, T.inside);
        ctx.globalAlpha = Math.min(1, t / 300, fade(T.himIn + 200, T.inside));
        drawWalker(ctx, x, ground, walking || entering ? Math.floor(t / 190) % 4 : -1);
        ctx.globalAlpha = 1;
      }
      if (t > T.door + 150 && t < T.door + 1750) drawKiss(ctx, HIM + 7, ground - 44, (t - T.door - 150) / 1600);
    };
    const loop = (now: number) => { raf = requestAnimationFrame(loop); if ((visible || t0 < 0) && now - last >= 33) { last = now; draw(now); } };
    if (still) draw(0); else raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);
  return <canvas ref={ref} className={st.offBoard} aria-label="Pixel art: I come home from work with my briefcase, my girlfriend waits at the door and gives me a kiss, we go in together, and through the lit window you see me sit down at the computer with a tea while smoke rises from the chimney" />;
}
