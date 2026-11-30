"use client";
// Replica nitida dell'uscita del CAN sniffer: LCD 16x2 a sinistra, porta seriale a destra.
// I frame sono esempi nel formato che stampa il firmware, non traffico reale.
import { useEffect, useState } from "react";
import s from "./CanDemo.module.css";

const FRAMES = [
  { id: "0x18DAF110", ext: true, data: "03 41 0C 1A" },
  { id: "0x244", ext: false, data: "FF 00 1B 7E 3C 00 00 10" },
  { id: "0x1A0", ext: false, data: "11 22 33 44 55 66 77 88" },
  { id: "0x18FEF100", ext: true, data: "4A 12 00 FF 00 00 C3 7D" },
  { id: "0x0C9", ext: false, data: "84 0D 3A 00 00 00 12 00" },
  { id: "0x3E8", ext: false, data: "00 7F 01 22" },
];

const dlc = (d: string) => d.split(" ").length;
const line = (f: (typeof FRAMES)[number]) => `ID:${f.id} [${f.ext ? "EXT" : "STD"}] DLC:${dlc(f.data)} DATA:${f.data}`;
const pad16 = (t: string) => (t + " ".repeat(16)).slice(0, 16);

export default function CanDemo() {
  const [n, setN] = useState(3);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setN((v) => v + 1), 900);
    return () => clearInterval(t);
  }, []);
  const cur = FRAMES[n % FRAMES.length];
  const log = Array.from({ length: Math.min(n, 7) }, (_, i) => FRAMES[(n - Math.min(n, 7) + 1 + i) % FRAMES.length]);
  const lcd = [pad16(`${cur.id.replace("0x", "")} ${cur.ext ? "E" : "S"} L${dlc(cur.data)}`), pad16(cur.data.replace(/ /g, ""))];

  return (
    <div className={s.box} role="img" aria-label="Replay of the sniffer output: a 16x2 LCD and the serial log, one CAN frame per line">
      <div className={s.lcd}>
        {lcd.map((row, r) => (
          <div key={r} className={s.row}>
            {[...row].map((ch, i) => <span key={i} className={s.cell}>{ch}</span>)}
          </div>
        ))}
        <span className={s.chip}>MCP2515 over SPI</span>
      </div>
      <div className={s.term}>
        <div className={s.termBar}><i /><i /><i /><span>serial monitor</span></div>
        <div className={s.termBody}>
          <p className={s.dim}>=== CAN Bus Sniffer ===</p>
          {log.map((f, i) => <p key={n + "-" + i}>{line(f)}</p>)}
          <p className={s.cursor}>█</p>
        </div>
      </div>
    </div>
  );
}
