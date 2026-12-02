import { me, asset } from "@/lib/content";
import s from "@/app/page.module.css";
import Tabbar from "./Tabbar";
import Logo from "./Logo";

// Stesso menu su tutte le pagine: i link portano sempre alla sezione giusta, da qualunque pagina.
// In Side projects, passando su "Work" si scrive a mano "back to", una lettera alla volta, con una freccina verso Work.
export default function Header({ back = false }: { back?: boolean }) {
  return (
    <header className={s.bar}>
      <div className={`wrap ${s.barIn}`}>
        <a href={asset("/")} className={s.mark} aria-label={`${me.name}, home`}><Logo /></a>
        <nav className={s.nav}>
          <a href={asset("/#work")} className={back ? s.backTo : undefined}>
            {back && (
              <span className={s.backWord} aria-hidden="true">
                {[..."back to"].map((c, i) => <i key={i} style={{ "--i": i } as React.CSSProperties}>{c === " " ? "\u00a0" : c}</i>)}
                <svg viewBox="0 0 26 16"><path pathLength={1} d="M2 11 C 9 4, 16 4, 23 8 M18 4 L23 8 L17 11" /></svg>
              </span>
            )}
            Work
          </a>
          <a href={asset("/#about")}>About</a>
          <a href={asset("/#contact")}>Contact</a>
          <a href={asset("/more/")} className={s.navSide} aria-current={back ? "page" : undefined}>Side projects</a>
        </nav>
      </div>
      <Tabbar />
    </header>
  );
}
