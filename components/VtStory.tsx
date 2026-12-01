"use client";
// Accanto al video della console VT100: cosa fa, raccontato con un disegno animato per chi non l'ha mai vista.
// È un flusso continuo, senza fine e senza ripartenze: le schede escono dalla linea una dopo l'altra, entrano
// nella console di provisioning che dà a ognuna un MAC dal pool e un certificato firmato dalla CA, poi vanno
// "in the field" e si collegano al broker MQTT. Ogni tanto una viene revocata e il broker la chiude fuori.
// Quando arriva una scheda nuova, la più vecchia sul campo esce di scena. Sotto, una riga dice cosa succede.
import { useEffect, useRef, useState } from "react";
import s from "@/app/page.module.css";

const P = 13;                     // secondi tra una scheda e la successiva: ogni frase resta il tempo di leggerla
const SLOT = [372, 426, 480];
const IN_CONSOLE = 2.8, MAC = 3.2, CERT = 6.0, OUT = 8.6, LANDED = 9.7, LINKED = 10.0;
const lerp = (a: number, b: number, p: number) => a + (b - a) * Math.min(1, Math.max(0, p));
const ease = (p: number) => { const q = Math.min(1, Math.max(0, p)); return q * q * (3 - 2 * q); };
const revokedOne = (j: number) => j % 4 === 3;  // una scheda su quattro, a un certo punto, viene revocata
// la revoca arriva nel momento calmo: quando la scheda successiva si è appena collegata, mai sopra le frasi del provisioning
const REVOKE_AT = P + OUT + 1.6;

function board(t: number, j: number) {
  const u = t - j * P;
  if (u < 0) return null;
  const slot = SLOT[j % 3];
  // esce di scena quando la scheda che prende il suo posto sta per arrivare
  const leaveAt = 3 * P + OUT - 0.4;
  if (u > leaveAt + 0.9) return null;
  let x: number, y: number, alpha = 1;
  if (u < 2.1) { x = lerp(-30, 96, ease(u / 2.1)); y = 226; }
  else if (u < IN_CONSOLE) { const p = ease((u - 2.1) / (IN_CONSOLE - 2.1)); x = lerp(96, 208, p); y = lerp(226, 152, p); }
  else if (u < OUT) { x = 208; y = 152; }
  else if (u < LANDED) { const p = ease((u - OUT) / (LANDED - OUT)); x = lerp(208, slot, p); y = lerp(152, 230, p); }
  else { x = slot; y = 230; }
  if (u > leaveAt) { const p = ease((u - leaveAt) / 0.9); y -= p * 18; alpha = 1 - p; }
  const revoked = revokedOne(j) && u >= REVOKE_AT;
  return { j, u, x, y, alpha, slot, mac: u >= MAC, cert: u >= CERT, linked: u >= LINKED && u < leaveAt, inside: u >= IN_CONSOLE && u < OUT, revoked };
}

const hex = (j: number) => `AC:1F:6B:00:${String(j % 100).padStart(2, "0")}:${(30 + (j * 7) % 60).toString(16).toUpperCase()}`;

function captionAt(t: number) {
  const j = Math.floor(t / P), u = t - j * P;
  // una revoca recente ha la precedenza per qualche secondo
  for (let k = j; k >= j - 4; k--) { const v = t - k * P; if (k >= 0 && revokedOne(k) && v >= REVOKE_AT && v < REVOKE_AT + 2.8) return "This one is revoked: the broker shuts it out."; }
  if (u < MAC) return "A blank board comes off the line.";
  if (u < CERT) return "The provisioning console gives it a MAC address from the managed pool…";
  if (u < OUT + 0.4) return "…and its own certificate, signed by the company CA.";
  return "It joins the MQTT broker as itself: provisioning complete.";
}

export default function VtStory() {
  const ref = useRef<HTMLDivElement>(null);
  const [t, setT] = useState(P * 3 + 1);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0, visible = false, last = 0, clock = P * 3 + 1, shown = 0;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting)); io.observe(ref.current!);
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.1, (now - (last || now)) / 1000); last = now;
      if (!visible) return;
      clock += dt;
      if (now - shown >= 33) { shown = now; setT(clock); }
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, []);

  const j0 = Math.floor(t / P);
  const boards = [] as NonNullable<ReturnType<typeof board>>[];
  for (let j = Math.max(0, j0 - 4); j <= j0; j++) { const b = board(t, j); if (b) boards.push(b); }
  const now = boards.find((b) => b.inside);
  const caption = captionAt(t);
  const done = boards.some((b) => b.linked && !b.revoked);

  return (
    <div ref={ref} className={s.vtStory}>
      <svg viewBox="0 0 520 300" role="img" aria-label="Animation: blank boards get a MAC address and a certificate from the provisioning console, connect to the MQTT broker, and some are revoked">
        {/* linea di produzione */}
        <path d="M0 246 H150" stroke="#2c3340" strokeWidth="6" strokeLinecap="round" />
        {[0, 30, 60, 90, 120].map((x) => <circle key={x} cx={(x + t * 18) % 150} cy="246" r="2" fill="#4a5262" />)}
        <text x="2" y="276" fontSize="11" fill="#7d8695">factory line</text>

        {/* broker MQTT */}
        <g transform="translate(426 60)">
          <path d="M-46 14 a18 18 0 0 1 10 -30 a24 24 0 0 1 44 -6 a18 18 0 0 1 30 14 a14 14 0 0 1 -6 26 h-70 a14 14 0 0 1 -8 -4z" fill="#141a24" stroke="#3f4d66" strokeWidth="1.5" />
          <text x="-4" y="6" fontSize="11" fill="#c9d4e6" textAnchor="middle">MQTT broker</text>
        </g>

        {/* collegamenti scheda → broker */}
        {boards.map((b) => {
          if (!b.linked) return null;
          const pulse = (t * 0.55 + b.j * 0.33) % 1;
          const x1 = b.slot, y1 = 214, x2 = 426, y2 = 92;
          const fadeRed = b.revoked ? Math.max(0, 1 - (b.u - REVOKE_AT) / 1.6) : 0.8;
          return (
            <g key={`l${b.j}`} opacity={b.alpha}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={b.revoked ? "#ff6b5e" : "#5b8cff"} strokeWidth="1.6" strokeDasharray={b.revoked ? "4 5" : undefined} opacity={fadeRed} />
              {!b.revoked && <circle cx={lerp(x1, x2, pulse)} cy={lerp(y1, y2, pulse)} r="2.6" fill="#b9ccff" />}
            </g>
          );
        })}

        {/* console di provisioning: la scheda entra a sinistra, a destra si scrive cosa riceve */}
        <rect x="156" y="98" width="178" height="104" rx="8" fill="#12161d" stroke={now ? "#5b8cff" : "#3a4250"} strokeWidth="1.6" />
        <text x="168" y="114" fontSize="10" fill="#8fb1ff" fontFamily="ui-monospace, Menlo, monospace">VT100 Provisioning</text>
        <line x1="156" y1="121" x2="334" y2="121" stroke="#2a313d" />
        {now && (
          <g fontSize="9" fontFamily="ui-monospace, Menlo, monospace">
            {now.u >= MAC && <text x="240" y="146" fill="#c9d4e6">MAC</text>}
            {now.u >= MAC && <text x="240" y="157" fill="#c9d4e6">{hex(now.j).slice(6)}</text>}
            {now.u >= CERT && <text x="240" y="176" fill="#8fb1ff">cert <tspan fill="#4fbf86">✓</tspan></text>}
            {now.u >= CERT && <text x="240" y="187" fill="#8fb1ff">signed by CA</text>}
          </g>
        )}

        {/* in basso a destra: il campo, con la spunta quando c'è almeno una scheda collegata */}
        <g fontSize="11">
          <text x="518" y="276" fill="#7d8695" textAnchor="end">in the field</text>
          <text x="518" y="292" fill={done ? "#8fb1ff" : "#4a5262"} textAnchor="end">provisioning complete {done && <tspan fill="#4fbf86">✓</tspan>}</text>
        </g>

        {/* schede */}
        {boards.map((b) => (
          <g key={b.j} transform={`translate(${b.x - 21} ${b.y - 14})`} opacity={b.alpha}>
            {/* scheda in stile STM32: circuito blu notte, pin dorati, chip QFP, USB, LED di stato */}
            <rect width="42" height="28" rx="3" fill="#0f2c52" stroke="#2a5a96" />
            {[3, 8, 13, 18, 23, 28, 33, 38].map((x) => <rect key={`t${x}`} x={x} y="2" width="2.2" height="2.2" fill="#d9ad4f" />)}
            {[3, 8, 13, 18, 23, 28, 33, 38].map((x) => <rect key={`b${x}`} x={x} y="23.8" width="2.2" height="2.2" fill="#d9ad4f" />)}
            <rect x="-3" y="10" width="6" height="8" rx="1" fill="#c8ccd4" stroke="#8a909b" strokeWidth="0.6" />
            <g transform="translate(21 14) rotate(45)">
              <rect x="-6" y="-6" width="12" height="12" fill="#16181d" stroke="#3a3f4a" strokeWidth="0.6" />
              {[-4, -1.3, 1.3, 4].map((v) => <g key={v} stroke="#9aa1ac" strokeWidth="0.7"><line x1={v} y1="-6" x2={v} y2="-7.6" /><line x1={v} y1="6" x2={v} y2="7.6" /><line x1="-6" y1={v} x2="-7.6" y2={v} /><line x1="6" y1={v} x2="7.6" y2={v} /></g>)}
              <circle cx="-3.6" cy="-3.6" r="0.8" fill="#6b717c" />
            </g>
            <rect x="31" y="17.5" width="7" height="2" rx="0.6" fill="#ffd200" opacity="0.85" />
            <circle cx="36" cy="9" r="1.8" fill={b.revoked ? "#ff5a4f" : b.linked ? (Math.floor(t * 2 + b.j) % 2 ? "#8fb1ff" : "#2f4f8f") : "#3b4250"} />
            {b.mac && <g><rect x="-1" y="-16" width="40" height="12" rx="2" fill="#eef1f6" /><text x="19" y="-7" fontSize="7" fill="#1c2430" textAnchor="middle" fontFamily="ui-monospace, Menlo, monospace">{"…" + hex(b.j).slice(12)}</text></g>}
            {b.cert && (
              <g transform="translate(40 -4)">
                <circle r="8" fill={b.revoked ? "#ff6b5e" : "#4fbf86"} />
                <path d={b.revoked ? "M-3 -3 L3 3 M3 -3 L-3 3" : "M-3.5 0 L-1 2.5 L3.5 -2.5"} stroke="#0c0e12" strokeWidth="2" fill="none" strokeLinecap="round" />
              </g>
            )}
          </g>
        ))}
      </svg>
      <p className={s.vtCaption} key={caption}>{caption}</p>
    </div>
  );
}
