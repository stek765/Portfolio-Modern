"use client";
// Fila di siti che scorre di lato fino al bordo dello schermo, come un carosello: l'ultima scheda
// visibile è tagliata dal bordo e sfuma. Sopra la sfumatura una freccetta rimbalza; in fondo sparisce.
import { useEffect, useRef, useState } from "react";
import { sites } from "@/lib/content";
import s from "@/app/page.module.css";

export default function SitesRail() {
  const ref = useRef<HTMLUListElement>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [end, setEnd] = useState(false);
  useEffect(() => {
    const el = ref.current!;
    const on = () => setEnd(el.scrollLeft >= el.scrollWidth - el.clientWidth - 4);
    const place = () => {
      const shot = el.querySelector<HTMLElement>("img")?.parentElement;
      if (shot) wrap.current!.style.setProperty("--mid", `${shot.offsetTop + shot.offsetHeight / 2}px`);
      // spazio tra la fila e il bordo destro dello schermo: la fila ci si allarga dentro
      const right = wrap.current!.getBoundingClientRect().right;
      wrap.current!.style.setProperty("--bleed", `${Math.max(0, document.documentElement.clientWidth - right)}px`);
      on();
    };
    place();
    const ro = new ResizeObserver(place); ro.observe(el);
    el.addEventListener("scroll", on, { passive: true });
    return () => { el.removeEventListener("scroll", on); ro.disconnect(); };
  }, []);
  const next = () => {
    const el = ref.current!, card = el.firstElementChild as HTMLElement | null;
    el.scrollBy({ left: card ? card.offsetWidth + 20 : 300, behavior: "smooth" });
  };
  return (
    <div className={s.railBox}>
      <h3 className={s.subTitle} data-chapter="Websites">Websites</h3>
      <div ref={wrap} className={s.railWrap}>
        <button className={s.railArrow} data-hide={end || undefined} onClick={next} aria-label="More sites">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg>
        </button>
        <ul ref={ref} className={`${s.rail} ${end ? s.railEnd : ""}`}>
          {sites.map((w) => (
            <li key={w.title} className={s.site}>
              <a href={w.url} target="_blank" rel="noreferrer" className={s.siteLink}>
                <div className={s.siteShot}><img src={w.image} alt={`${w.title} home page`} loading="lazy" /></div>
                <span className={s.cardTitle}>{w.title}</span>
                <span className={s.cardText}>{w.text}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
