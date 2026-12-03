import { me, asset } from "@/lib/content";
import s from "@/app/page.module.css";
import PixelGuy from "./PixelGuy";
import Privacy from "./Privacy";

// Home: finale al tramonto. Side projects: chiusura breve, che rimanda al lavoro.
export default function Contact({ variant }: { variant: "home" | "more" }) {
  if (variant === "more") {
    return (
      <footer id="end" className={`wrap ${s.moreEnd}`} data-chapter="The end">
        <a className={s.backLink} href={asset("/#work")} data-reveal data-end-title>Back to work</a>
        <div className={s.endRow} data-reveal>
          <a className="link" href={`mailto:${me.email}`}>{me.email}</a>
          <a className="link" href={me.cv}>CV</a>
          {me.links.map((l) => <a key={l.label} className="link" href={l.url} target="_blank" rel="noreferrer">{l.label}</a>)}
        </div>
        <div className={s.endFoot}><span>{me.name}</span><Privacy id={`privacy-${variant}`} /><span>Italy</span></div>
      </footer>
    );
  }
  return (
    <div className={s.sunset}>
      <section className={`wrap ${s.contact}`} data-chapter="Contact">
        <div className={s.contactText}>
          <h2 className={s.closing} data-reveal data-end-title>Looking for firmware and embedded security work after graduation in 2027.</h2>
          <div className={s.contactRow} data-reveal>
            <a className="btn" href={`mailto:${me.email}`}>Write to me</a>
            <a className="link" href={me.cv}>CV</a>
            {me.links.map((l) => <a key={l.label} className="link" href={l.url} target="_blank" rel="noreferrer">{l.label}</a>)}
          </div>
          <p className={s.mail}>{me.email}</p>
        </div>
        <PixelGuy mode="sunset" className={s.sunsetScene} />
      </section>
      <footer className={`wrap ${s.foot}`}>
        <span>{me.name}</span>
        <Privacy id={`privacy-${variant}`} />
        <span>Italy</span>
      </footer>
      {/* "Contact" porta qui, in fondo: il tramonto si vede finito, col sole già sceso nel disegno */}
      <span id="contact" aria-hidden="true" />
    </div>
  );
}
