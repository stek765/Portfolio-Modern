import Reveal from "@/components/Reveal";
import Guide from "@/components/Guide";
import BackLines from "@/components/BackLines";
import NightDesk from "@/components/NightDesk";
import GoingHome from "@/components/GoingHome";
import Header from "@/components/Header";
import Contact from "@/components/Contact";
import ToolsFlow from "@/components/ToolsFlow";
import SitesRail from "@/components/SitesRail";
import Dystopia from "@/components/Dystopia";
import { blog, books, booksUrl, courses, coursesUrl, smallRepos } from "@/lib/content";
import s from "../page.module.css";

export const metadata = {
  title: "Side projects · Stefano Zanolli",
  description: "Tools for a business, the Stek Blog, websites, the album Dystopia, notes from books and university.",
};

export default function More() {
  return (
    <>
      <Reveal />
      <Header />
      <main>
        <section className={`wrap ${s.pageHero}`}>
          <h1 className={s.pageTitle}>Side projects</h1>
          <div className={s.heroRow}>
  <p className={s.pageLead} data-lead>What I build outside work: tools for a business, a blog, websites, smaller repos, the notes I write while I learn, and an album.</p>
            <GoingHome />
          </div>
        </section>

        <section className={`wrap ${s.otherPage}`}>
          <BackLines className={s.backLines} />
          <Guide from="[data-lead]" />
          <p className={s.step} data-step data-reveal><b>01</b><strong>In use</strong><span>tools and a blog that run every day</span></p>
          <div className={s.exp2} data-chapter="Side projects">
            <article className={s.expCard} data-reveal>
              <div className={s.expMedia}><ToolsFlow /></div>
              <h3 className={`${s.h3} ${s.winTitle}`}>
                <svg className={s.win} viewBox="0 0 16 16" aria-hidden="true"><path d="M0 0h7.5v7.5H0zM8.5 0H16v7.5H8.5zM0 8.5h7.5V16H0zM8.5 8.5H16V16H8.5z" /></svg>
                Windows tools for a business
              </h3>
              <p className={s.body}>Order import and delivery planning, built next to a legacy .NET and SQL Server system without touching it. In use since 2026.</p>
            </article>
            <article className={s.expCard} data-reveal style={{ transitionDelay: "120ms" }}>
              <a className={s.expMedia} href={blog.url} target="_blank" rel="noreferrer"><img src={blog.image} alt="Stek Blog home page" loading="lazy" /></a>
              <h3 className={s.h3}>{blog.title}</h3>
              <p className={s.body}>I test GitHub repos and tools on my homelab and publish the verdict.</p>
              <div className={s.links}>
                <a className="link" href={blog.url} target="_blank" rel="noreferrer">Read the blog</a>
                <a className="link" href={blog.org} target="_blank" rel="noreferrer">github.com/stekblog</a>
              </div>
            </article>
          </div>

          <p className={s.step} data-step data-reveal><b>02</b><strong>Websites</strong><span>sites and templates, hover to stop</span></p>
          <SitesRail />

          <p className={s.step} data-step data-reveal><b>03</b><strong>Code</strong><span>smaller repos, each card opens on GitHub</span></p>
          <h3 className={s.subTitle} data-reveal data-chapter="Repos">Smaller repos</h3>
          <ul className={s.repoGrid}>
            {smallRepos.map((r, i) => (
              <li key={r.title} data-reveal style={{ transitionDelay: `${(i % 4) * 80}ms` }}>
                <a href={r.url} target="_blank" rel="noreferrer" className={s.repoCard}>
                  <div className={`${s.repoCover} ${r.fit ? s[r.fit] : ""}`}>
                    {r.image ? <img src={r.image} alt="" loading="lazy" /> : <span className={s.repoInitial}>{r.title}</span>}
                  </div>
                  <span className={s.cardTitle}>{r.title}</span>
                  <span className={s.cardText}>{r.text}</span>
                </a>
              </li>
            ))}
          </ul>

          <p className={s.step} data-step data-reveal><b>04</b><strong>Study</strong><span>notes from university</span></p>
          <div className={s.subHead} data-reveal>
            <h3 className={s.subTitle} data-chapter="University">University of Verona</h3>
            <p className={s.headNote}>I write my notes for every course and keep them public. Each card opens that course on GitHub.</p>
          </div>
          <ul className={s.courses}>
            {courses.map((c, i) => (
              <li key={c.name} data-reveal style={{ transitionDelay: `${(i % 3) * 80}ms` }}>
                <a href={c.url} target="_blank" rel="noreferrer" className={s.courseCard}>
                  <div className={`${s.courseImg} ${c.fit ? s[c.fit] : ""}`}><img src={c.image} alt="" loading="lazy" /></div>
                  <span className={s.courseName}>{c.name}</span>
                  <span className={s.listText}>{c.detail}</span>
                </a>
              </li>
            ))}
          </ul>
          <a className="link" href={coursesUrl} target="_blank" rel="noreferrer">Course notes on GitHub</a>

          <p className={s.step} data-step data-reveal><b>05</b><strong>Study</strong><span>notes from the books I learned from</span></p>
          {/* la scenetta della scrivania di sera sta sopra la mensola dei libri: è lì che nascono gli appunti */}
          <div className={s.booksHead} data-reveal><h3 className={s.subTitle} data-chapter="Notes">Notes from books</h3><NightDesk /></div>
          <ul className={s.shelf} data-reveal>
            {books.map((b) => (
              <li key={b.what} className={b.now ? s.bookNow : undefined}>
                {b.now && <em className={s.nowTag}>In progress</em>}
                <a href={booksUrl} target="_blank" rel="noreferrer" className={s.book}>
                  <img src={b.cover} alt={`${b.from} cover`} loading="lazy" />
                </a>
                <span className={s.bookName}>{b.what}</span>
              </li>
            ))}
          </ul>
          <a className="link" href={booksUrl} target="_blank" rel="noreferrer">All notes on GitHub</a>


          <p className={s.step} data-step data-reveal><b>06</b><strong>Music</strong><span>an album with friends</span></p>
          <Dystopia />
        </section>


        <Contact variant="more" />
      </main>
    </>
  );
}
