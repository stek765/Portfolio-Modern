import { me } from "@/lib/content";
import s from "@/app/page.module.css";

// Nota privacy: popover nativo (sopra la pagina, si chiude cliccando fuori o con Esc).
// Non un <details>: in fondo alla pagina il testo si apriva sotto il bordo dello schermo.
export default function Privacy({ id }: { id: string }) {
  return (
    <>
      <button type="button" className={s.privacyBtn} popoverTarget={id}>Privacy</button>
      <div id={id} popover="auto" className={s.privacy}>
        <p>
          This site sets no cookies, runs no analytics and stores nothing in your browser.
          It is hosted on GitHub Pages, which logs visitors&apos; IP addresses for security
          (<a className="link" href="https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement" target="_blank" rel="noreferrer">GitHub privacy statement</a>).
          If you email me, I use your address only to reply. Questions: <a className="link" href={`mailto:${me.email}`}>{me.email}</a>.
        </p>
        <button type="button" className={s.privacyBtn} popoverTarget={id} popoverTargetAction="hide">Close</button>
      </div>
    </>
  );
}
