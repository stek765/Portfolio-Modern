// Linee di sfondo di Side projects: verticali, sottili, appena ondulate, dietro a tutto.
// Lo svg si stira sull'altezza della sezione (preserveAspectRatio none), quindi niente JS.
const LINES = [
  { x: 14, a: 0.8, n: 5 },
  { x: 37, a: 1.1, n: 4 },
  { x: 63, a: 0.9, n: 6 },
  { x: 86, a: 1.2, n: 5 },
];
const wave = ({ x, a, n }: (typeof LINES)[number]) => {
  const h = 1000 / (n * 2), k = a * 1.33;
  let d = `M${x} 0`;
  for (let i = 0; i < n * 2; i++) {
    const y = i * h, s = i % 2 ? -k : k;
    d += ` C${x + s} ${y + h / 3} ${x + s} ${y + (2 * h) / 3} ${x} ${y + h}`;
  }
  return d;
};

export default function BackLines({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 100 1000" preserveAspectRatio="none" aria-hidden="true">
      {LINES.map((l) => <path key={l.x} d={wave(l)} />)}
    </svg>
  );
}
