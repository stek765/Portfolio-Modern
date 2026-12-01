"use client";
// Contenitore che scorre di lato: col trackpad da solo (overflow-x), e col mouse trascinando.
// Se hai trascinato, il clic sul link sotto non parte.
import { useEffect, useRef } from "react";

export default function DragRow({ className, children }: { className: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    let drag: { x: number; left: number; moved: boolean } | null = null;
    const down = (e: PointerEvent) => { if (e.pointerType === "mouse" && e.button === 0 && getComputedStyle(el).overflowX !== "hidden") drag = { x: e.clientX, left: el.scrollLeft, moved: false }; };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) { drag.moved = true; el.dataset.dragging = ""; }
      if (drag.moved) el.scrollLeft = drag.left - dx;
    };
    const up = () => {
      if (!drag) return;
      if (drag.moved) el.addEventListener("click", (e) => e.preventDefault(), { capture: true, once: true });
      drag = null; delete el.dataset.dragging;
    };
    const noImgDrag = (e: DragEvent) => e.preventDefault();
    el.addEventListener("pointerdown", down); addEventListener("pointermove", move); addEventListener("pointerup", up); el.addEventListener("dragstart", noImgDrag);
    return () => { el.removeEventListener("pointerdown", down); removeEventListener("pointermove", move); removeEventListener("pointerup", up); el.removeEventListener("dragstart", noImgDrag); };
  }, []);
  return <div ref={ref} className={className}>{children}</div>;
}
