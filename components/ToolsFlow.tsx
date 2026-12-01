// Come lavorano i due strumenti, senza dati dell'azienda: un piccolo desktop Windows su fondo blu.
// Ordine Excel → importazione → bozza nel gestionale → giro di consegna → foglio stampato.
// Un puntino bianco percorre il giro, piano.
const W = ({ x, y, w, h, title, bar, dark = false, children }: { x: number; y: number; w: number; h: number; title: string; bar: string; dark?: boolean; children?: React.ReactNode }) => (
  <g transform={`translate(${x} ${y})`} filter="url(#sh)">
    <rect width={w} height={h} rx="7" fill="#f4f6f9" />
    <path d={`M0 7 a7 7 0 0 1 7 -7 H${w - 7} a7 7 0 0 1 7 7 V20 H0z`} fill={bar} />
    <text x="10" y="14" fontSize="9.5" fontWeight="600" fill={dark ? "#1c2430" : "#fff"}>{title}</text>
    <g stroke={dark ? "#1c2430" : "#fff"} strokeWidth="1" opacity="0.8">
      <path d={`M${w - 44} 10.5 h6`} /><rect x={w - 29} y="7" width="6" height="6" fill="none" /><path d={`M${w - 14} 7 l6 6 m0 -6 l-6 6`} />
    </g>
    {children}
  </g>
);

export default function ToolsFlow() {
  const arrow = { stroke: "rgba(255,255,255,0.75)", strokeWidth: 1.5, fill: "none", markerEnd: "url(#ar)" } as const;
  // un path per freccia: il marker finale va solo sull'ultimo punto di ogni path
  const runs = ["M200 100 H232", "M405 100 H437", "M525 160 V280 H408", "M232 280 H198"];
  return (
    <svg viewBox="0 0 640 400" role="img" aria-label="Excel order, order import, draft in the ERP, delivery routes, printed route sheet" style={{ width: "100%", height: "100%", display: "block", fontFamily: "inherit" }}>
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#0a2342" /><stop offset="1" stopColor="#0f3d73" /></linearGradient>
        <radialGradient id="bloom" cx="0.78" cy="1.05" r="0.75"><stop offset="0" stopColor="#6fb4ff" stopOpacity="0.75" /><stop offset="0.45" stopColor="#2f7ae0" stopOpacity="0.35" /><stop offset="1" stopColor="#2f7ae0" stopOpacity="0" /></radialGradient>
        <radialGradient id="bloom2" cx="0.05" cy="0" r="0.6"><stop offset="0" stopColor="#3d8bff" stopOpacity="0.3" /><stop offset="1" stopColor="#3d8bff" stopOpacity="0" /></radialGradient>
        <filter id="sh" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="8" stdDeviation="9" floodColor="#020a18" floodOpacity="0.55" /></filter>
        <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="rgba(255,255,255,0.8)" /></marker>
      </defs>
      <rect width="640" height="400" fill="url(#bg)" />
      <rect width="640" height="400" fill="url(#bloom)" />
      <rect width="640" height="400" fill="url(#bloom2)" />

      {/* frecce e puntino stanno sotto le finestre: il puntino entra in ogni programma e ne esce */}
      {runs.map((d) => <path key={d} d={d} {...arrow} />)}
      <circle r="3.5" fill="#fff" style={{ filter: "drop-shadow(0 0 4px #9cc8ff)" }}>
        <animateMotion dur="8s" repeatCount="indefinite" path="M114 100 H525 V280 H110" />
      </circle>

      {/* ordine Excel */}
      <W x={28} y={40} w={172} h={120} title="orders.xlsx" bar="#1d7044">
        {[0, 1, 2, 3, 4].map((r) => <line key={r} x1="0" x2="172" y1={36 + r * 17} y2={36 + r * 17} stroke="#d5dbe3" />)}
        {[44, 100].map((c) => <line key={c} x1={c} x2={c} y1="20" y2="120" stroke="#d5dbe3" />)}
        {[0, 1, 2, 3, 4].map((r) => <rect key={r} x={52} y={25 + r * 17} width={r % 2 ? 30 : 40} height="5" rx="1" fill="#9aa6b5" />)}
        {[0, 1, 2, 3, 4].map((r) => <rect key={r} x={108} y={25 + r * 17} width="20" height="5" rx="1" fill="#1d7044" opacity="0.6" />)}
      </W>

      {/* importazione */}
      <W x={235} y={52} w={170} h={96} title="Order import" bar="#2a68d4">
        <text x="12" y="40" fontSize="11" fontWeight="600" fill="#1c2430">Codes mapped</text>
        <text x="12" y="55" fontSize="9" fill="#5b6675">12 rows · test mode</text>
        <rect x="118" y="31" width="38" height="16" rx="8" fill="#2a68d4" /><circle cx="148" cy="39" r="5.5" fill="#fff" />
        <rect x="12" y="68" width="146" height="6" rx="3" fill="#dfe5ee" />
        <rect x="12" y="68" width="104" height="6" rx="3" fill="#2a68d4" />
      </W>

      {/* gestionale */}
      <W x={440} y={40} w={172} h={120} title="ERP · draft order" bar="#dde3eb" dark>
        {[0, 1, 2, 3].map((r) => (
          <g key={r}>
            <rect x="12" y={30 + r * 21} width="36" height="5" rx="1" fill="#9aa6b5" />
            <rect x="56" y={26 + r * 21} width={r === 3 ? 60 : 104} height="13" rx="3" fill="#fff" stroke="#cfd6e0" />
          </g>
        ))}
      </W>

      {/* giro di consegna */}
      <W x={235} y={226} w={170} h={110} title="Delivery routes" bar="#2a68d4">
        <rect x="8" y="27" width="154" height="75" rx="4" fill="#e6edf5" />
        <path d="M8 70 Q60 52 90 78 T162 60" stroke="#fff" strokeWidth="5" fill="none" />
        <path d="M70 27 V102" stroke="#fff" strokeWidth="4" />
        <path d="M24 88 L52 50 L96 66 L128 40 L146 80" stroke="#e8743b" strokeWidth="2.2" fill="none" strokeLinejoin="round" />
        {[[24, 88], [52, 50], [96, 66], [128, 40], [146, 80]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.6" fill="#fff" stroke="#e8743b" strokeWidth="2" />)}
      </W>

      {/* foglio stampato */}
      <g transform="translate(42 214) rotate(-3)" filter="url(#sh)">
        <rect width="150" height="162" rx="2" fill="#fbfaf6" />
        <text x="14" y="24" fontSize="10" fontWeight="700" fill="#1c2430">Route · Tuesday</text>
        <rect x="14" y="34" width="122" height="62" rx="2" fill="#eef1f4" />
        <path d="M24 86 L46 52 L74 68 L100 44 L124 74" stroke="#1c2430" strokeWidth="1.8" fill="none" />
        {[[24, 86], [46, 52], [74, 68], [100, 44], [124, 74]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3" fill="#1c2430" />)}
        {[0, 1, 2, 3].map((r) => <rect key={r} x="14" y={108 + r * 12} width={r === 3 ? 60 : 118} height="4" rx="1" fill="#c3c9d1" />)}
      </g>

    </svg>
  );
}
