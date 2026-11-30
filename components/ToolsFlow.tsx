// Disegno di come lavorano i due strumenti, senza mostrare dati dell'azienda:
// ordine Excel → importazione → bozza nel gestionale → giro di consegna stampato.
export default function ToolsFlow() {
  const box = { fill: "#16181b", stroke: "rgba(242,242,242,0.25)", strokeWidth: 1.5 } as const;
  const t = { fill: "#f2f2f2", fontSize: 15, fontFamily: "inherit" } as const;
  const sub = { fill: "rgba(242,242,242,0.55)", fontSize: 12, fontFamily: "inherit" } as const;
  return (
    <svg viewBox="0 0 640 400" role="img" aria-label="Excel order, order import, draft in the ERP, printed delivery route" style={{ width: "100%", height: "100%", display: "block", background: "#0f1113" }}>
      <defs>
        <marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="rgba(242,242,242,0.5)" /></marker>
      </defs>
      {/* ordine Excel */}
      <rect x="36" y="60" width="150" height="104" rx="6" {...box} />
      {[0, 1, 2, 3].map((r) => <line key={r} x1="52" x2="170" y1={92 + r * 18} y2={92 + r * 18} stroke="rgba(120,200,140,0.5)" />)}
      <line x1="94" x2="94" y1="80" y2="150" stroke="rgba(120,200,140,0.35)" />
      <text x="36" y="190" {...t}>Customer&apos;s Excel order</text>
      {/* importazione */}
      <rect x="246" y="78" width="150" height="70" rx="6" fill="#1b1d20" stroke="#ffcc00" strokeWidth="1.5" />
      <text x="262" y="110" {...t}>Order import</text>
      <text x="262" y="130" {...sub}>maps codes, test mode</text>
      {/* gestionale */}
      <rect x="456" y="60" width="150" height="104" rx="6" {...box} />
      <rect x="470" y="76" width="122" height="14" rx="3" fill="rgba(242,242,242,0.12)" />
      {[0, 1, 2].map((r) => <rect key={r} x="470" y={100 + r * 18} width={r === 2 ? 70 : 122} height="8" rx="2" fill="rgba(242,242,242,0.08)" />)}
      <text x="456" y="190" {...t}>Draft in the ERP</text>
      <path d="M186 112 H240" stroke="rgba(242,242,242,0.5)" strokeWidth="1.5" markerEnd="url(#ar)" />
      <path d="M396 112 H450" stroke="rgba(242,242,242,0.5)" strokeWidth="1.5" markerEnd="url(#ar)" />
      {/* giro di consegna */}
      <path d="M531 196 V250 H400" stroke="rgba(242,242,242,0.5)" strokeWidth="1.5" fill="none" markerEnd="url(#ar)" strokeDasharray="4 4" />
      <rect x="246" y="222" width="150" height="70" rx="6" fill="#1b1d20" stroke="#ffcc00" strokeWidth="1.5" />
      <text x="262" y="254" {...t}>Delivery routes</text>
      <text x="262" y="274" {...sub}>traffic, opening hours</text>
      <path d="M240 257 H196" stroke="rgba(242,242,242,0.5)" strokeWidth="1.5" markerEnd="url(#ar)" />
      <rect x="40" y="212" width="146" height="150" rx="4" fill="#e9e6df" />
      <path d="M58 300 L84 262 L112 284 L140 246 L166 270" stroke="#0b0c0d" strokeWidth="2" fill="none" />
      {[[58, 300], [84, 262], [112, 284], [140, 246], [166, 270]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4" fill="#0b0c0d" />)}
      {[0, 1, 2].map((r) => <rect key={r} x="56" y={320 + r * 12} width={r === 2 ? 60 : 110} height="5" fill="rgba(11,12,13,0.35)" />)}
      <text x="40" y="384" {...sub}>Printed route sheet with a map</text>
    </svg>
  );
}
