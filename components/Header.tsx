import { me, asset } from "@/lib/content";
import s from "@/app/page.module.css";
import Tabbar from "./Tabbar";

// Stesso menu su tutte le pagine: i link portano sempre alla sezione giusta, da qualunque pagina.
export default function Header() {
  return (
    <header className={s.bar}>
      <div className={`wrap ${s.barIn}`}>
        <a href={asset("/")} className={s.mark} aria-label={`${me.name}, home`}><span className={s.dot} />{me.name}</a>
        <nav className={s.nav}>
          <a href={asset("/#work")}>Work</a>
          <a href={asset("/#about")}>About</a>
          <a href={asset("/more/")}>Side projects</a>
          <a href={asset("/#contact")}>Contact</a>
        </nav>
      </div>
      <Tabbar />
    </header>
  );
}
