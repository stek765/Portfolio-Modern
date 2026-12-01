import Scope from "@/components/Scope";
import Reveal from "@/components/Reveal";
import CanDemo from "@/components/CanDemo";
import Quotes from "@/components/Quotes";
import Trace from "@/components/Trace";
import Header from "@/components/Header";
import Contact from "@/components/Contact";
import { featured, me, path, asset, type Work } from "@/lib/content";
import Stacks from "@/components/Stacks";
import SwipeDots from "@/components/SwipeDots";
import VtStory from "@/components/VtStory";
import ChapterBar from "@/components/ChapterBar";
import PixelGuy from "@/components/PixelGuy";
import s from "./page.module.css";

const Letters = ({ text, from = 0 }: { text: string; from?: number }) => (
  <span className={s.word}>
    {[...text].map((ch, i) => (
      <span key={i} className={s.ch} style={{ "--i": from + i } as React.CSSProperties}>{ch}</span>
    ))}
  </span>
);

// Media alla sua proporzione vera: niente ritagli, niente ingrandimenti oltre la risoluzione d'origine.
function Media({ w }: { w: Work }) {
  const m = w.media!;
  if (m.kind === "can") return <CanDemo />;
  const style = { aspectRatio: `${m.w} / ${m.h}`, maxWidth: m.w } as React.CSSProperties;
  const frame = (
    <div className={s.frame} style={style}>
      {m.kind === "video" ? (
        <video src={m.src} poster={m.poster} autoPlay muted loop playsInline preload="metadata" aria-label={`${w.title} recording`} />
      ) : (
        <img src={m.src} alt={`${w.title} screenshot`} loading="lazy" />
      )}
    </div>
  );
  // un video con i capitoli ha sotto la sua barra: a che punto è, e da dove parte
  if (m.kind === "video" && m.chapters) return <div className={s.withChapters}>{frame}<ChapterBar chapters={m.chapters} /></div>;
  return frame;
}

const Text = ({ w, n, big = false }: { w: Work; n: number; big?: boolean }) => (
  <div className={big ? s.wideText : s.pairText}>
    <div className={s.titleBox}>
      <span className={s.idx}>{String(n).padStart(2, "0")}<i /></span>
      <h3 className={big ? s.h3big : s.h3}>{w.title}</h3>
    </div>
    <div className={s.textCol}>
      <p className={s.body}>{w.text}</p>
      <p className={s.stack}>{w.stack.join("  /  ")}</p>
      {w.url ? <a className="link" href={w.url} target="_blank" rel="noreferrer">{w.linkLabel ?? "Read the code"}</a> : <p className={s.note}>{w.note}</p>}
    </div>
  </div>
);


export default function Home() {
  const [vt100, can, x509, airdrop] = featured;
  return (
    <>
      <Reveal />
      <Trace />
      <Header />

      <main id="top">
        <section className={`wrap ${s.hero}`} data-chapter="Intro">
          <div className={s.heroText}>
            <h1 className={s.name} aria-label={me.name}>
              <span className={s.line}><Letters text="Stefano" /></span>
              <span className={s.line}><Letters text="Zanolli" from={7} /></span>
            </h1>
            <p className={s.role}>Firmware developer, embedded security.</p>
            <p className={s.lead}>
              C on custom boards, FreeRTOS on ESP32 and STM32, device identity with X.509 and mutual TLS.
              Next: an MSc thesis on the EU Cyber Resilience Act with Brightsight.
            </p>
            <div className={s.cta}>
              <a className="btn" href={me.cv}>Download the CV</a>
              <a className="link" href="#work">See the work</a>
            </div>
          </div>
          <figure className={s.scopeBox}>
            <Scope />
            <div className={s.read}><span>CH1 · 1 V/div</span><span>500 µs/div</span></div>
            <figcaption className={s.poem}>Every clean signal starts out as noise.</figcaption>
          </figure>
        </section>

        <section id="work" className={s.work} data-chapter="Work">
          <div className="wrap">
            <div className={s.head} data-reveal>
              <h2 className={s.h2}>Work</h2>
              <p className={s.headNote}>Firmware, the boards around it, and the security that decides who a device trusts.</p>
            </div>

            {/* sul computer il mazzo non esiste (display: contents); sul telefono diventa una fila da sfogliare */}
            <div className={s.deck} id="work-deck">
            {/* largo */}
            <article className={s.wide} data-reveal>
              <div className={s.wideMedia}><div className={s.vtGrid}><Media w={vt100} /><VtStory /></div></div>
              <Text w={vt100} n={1} big />
            </article>

            {/* coppia */}
            <div className={s.pair}>
              {[x509, airdrop].map((w, i) => (
                <article key={w.title} className={s.pairItem} data-reveal style={{ transitionDelay: `${i * 120}ms` }}>
                  <Media w={w} />
                  <Text w={w} n={i + 2} />
                </article>
              ))}
            </div>

            {/* largo, con la demo viva */}
            <article className={s.wide} data-reveal>
              <div className={s.wideMedia}><Media w={can} /></div>
              <Text w={can} n={4} big />
            </article>
            </div>
            <SwipeDots target="work-deck" count={4} />

            <h3 className={s.moreTitle} data-reveal>More projects</h3>
            {/* anteprima di Side projects: un mazzo per sezione */}
            <div data-reveal><Stacks /></div>
            <div className={s.offRow} data-reveal><a className="btn" href={asset("/more/")} data-side-link>All my side projects</a></div>
          </div>
        </section>

        <section id="about" className={`wrap ${s.about}`} data-chapter="About">
          <figure className={s.photo} data-reveal>
            <span className={s.photoFrame} aria-hidden="true" />
            <img src={asset("/img/me.webp")} alt="Stefano Zanolli taking a photo in the street" loading="lazy" />
            <span className={s.photoLight} aria-hidden="true" />
          </figure>
          <div className={s.aboutText} data-reveal>
            <h2 className={s.aboutTitle}>Always chasing<br />the next project</h2>
            <PixelGuy mode="chase" />
            <div className={s.aboutBody}>
              <p className={s.aboutFirst}>Curiosity is where it starts.</p>
              <p>Study gives it a method, and AI lets me try far more ideas than I could alone.</p>
              <p>I build them, break them, and play with design as much as with code. There is always something new on the desk.</p>
            </div>
          </div>
        </section>

        <section id="path" className={`wrap ${s.pathSec}`} data-chapter="Path">
          <div className={s.head} data-reveal>
            <h2 className={s.h2}>Path</h2>
            <p className={s.headNote}>Where I have been, and the part that is still ahead.</p>
          </div>
          <ol className={s.path}>
            <li className={s.now} aria-hidden="true"><PixelGuy mode="lantern" /><span>Now</span></li>
            {path.map((p, i) => (
              <li key={p.what} className={s.stop} data-reveal data-future={i >= 3 || undefined} style={{ transitionDelay: `${i * 90}ms` }}>
                <span className={s.when}>{p.when}</span>
                <span className={s.what}>{p.what}</span>
                <span className={s.detail}>{p.detail}</span>
              </li>
            ))}
          </ol>
        </section>

        <Quotes />

        <Contact variant="home" />
      </main>
    </>
  );
}
