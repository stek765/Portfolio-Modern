"use client";
// Solo telefono: i puntini sotto una fila da sfogliare, quello acceso segue la carta che hai davanti.
import { useEffect, useState } from "react";
import s from "@/app/page.module.css";

export default function SwipeDots({ target, count }: { target: string; count: number }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    const el = document.getElementById(target);
    if (!el) return;
    const on = () => setI(Math.min(count - 1, Math.round(el.scrollLeft / Math.max(1, (el.scrollWidth - el.clientWidth) / (count - 1)))));
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, [target, count]);
  return <div className={s.dots} aria-hidden="true">{Array.from({ length: count }, (_, k) => <i key={k} data-on={k === i || undefined} />)}</div>;
}
