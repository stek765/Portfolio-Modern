"use client";
// Solo telefono: il menu in basso. Quando la frase del finale ("Looking for…" o "Back to work") è salita in alto, al 65% dello schermo contando dal basso (35% dall'alto)
// si toglie di mezzo, così il tramonto si guarda intero; risalendo torna.
import { useEffect, useState } from "react";
import { asset } from "@/lib/content";
import s from "@/app/page.module.css";

export default function Tabbar() {
  const [hide, setHide] = useState(false);
  const [here, setHere] = useState(false);
  useEffect(() => {
    setHere(location.pathname.includes("/more"));
    const end = document.querySelector<HTMLElement>("[data-end-title]");
    // il logo in alto c'è solo in cima alla pagina: scorrendo passerebbe sopra ai titoli (la regola CSS vale solo sul telefono)
    const bar = document.querySelector("header");
    let raf = 0;
    const on = () => { if (!raf) raf = requestAnimationFrame(() => {
      raf = 0;
      bar?.toggleAttribute("data-away", scrollY > 40);
      if (end) setHide(end.getBoundingClientRect().top < innerHeight * 0.35);
    }); };
    on();
    addEventListener("scroll", on, { passive: true });
    return () => removeEventListener("scroll", on);
  }, []);
  return (
    <nav className={s.tabbar} aria-label="Sections" data-hide={hide || undefined}>
      <a href={asset("/#work")}>Work</a>
      <a href={asset("/#about")}>About</a>
      <a href={asset("/#contact")}>Contact</a>
      <a href={asset("/more/")} className={s.navSide} aria-current={here ? "page" : undefined}>Side projects</a>
    </nav>
  );
}
