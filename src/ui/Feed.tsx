import { Fragment, useEffect, useRef, useState } from "react";
import { bubble, byId, parts, PLATFORM, POSTS, score } from "../core/engine";
import { cat, COLOR, ICON } from "../names";
import { get, L, more, put, restart, signal, useApp } from "../state";
import { Icon } from "./kit";
import { Machine } from "./Machine";
import { ScoreBar } from "./ScoreBar";
import { Strip } from "./Strip";

export function Feed() {
  const { lang, shown, did, taste, closedAt } = useApp(), [at, setAt] = useState(0), [why, setWhy] = useState<string | null>(null), [open, setOpen] = useState(false), list = useRef<HTMLDivElement>(null), far = useRef(0), end = shown.length === POSTS.length;
  useEffect(() => { if (shown.length <= 3) { far.current = 0; setAt(0); } }, [shown.length]);
  useEffect(() => {
    const timers = new Map<string, number>(), io = new IntersectionObserver((es) => es.forEach((e) => {
      const id = (e.target as HTMLElement).dataset.id!, i = get().shown.indexOf(id); clearTimeout(timers.get(id)); if (!e.isIntersecting || i < 0) return;
      if (i > far.current) { far.current = i; setAt(i); const b = bubble(get().shown.slice(0, i + 1)); if (b.closed && get().closedAt === null) put({ closedAt: i }); }
      if (i >= get().shown.length - 1) more(); timers.set(id, window.setTimeout(() => { if (!get().did[id]?.length) signal(id, "linger", far.current); }, 2500));
    }), { threshold: 0.6 });
    list.current?.querySelectorAll("[data-id]").forEach((x) => io.observe(x)); return () => { io.disconnect(); timers.forEach((t) => clearTimeout(t)); };
  }, [shown]);
  const at2 = Math.min(at, shown.length - 1), b = bubble(shown.slice(0, (closedAt ?? 0) + 1));
  return (
    <main className="split"><div className="news"><div className="lead"><h1>{L("Scroll. Like what you like.", "Faites défiler. Aimez ce que vous aimez.", "مرّر، وأعجب بما تحب.")}</h1><p>{L("The machine beside you is watching. Every post here is invented.", "La machine à côté vous observe. Tous les posts sont inventés.", "الآلة بجانبك تراقب. كل المنشورات هنا مخترعة.")}</p></div>
      <div className="feed" ref={list}>{shown.map((id, i) => { const p = byId(id), mine = did[id] ?? [], x = parts(p, taste, shown.slice(0, i).map(byId)); return <Fragment key={id}>
        <article className="post" data-id={id}><img src={`./img/${id}.webp`} alt="" loading={i > 2 ? "lazy" : undefined} width="760" height="430" />
          <div className="words"><span className="cat" style={{ color: COLOR[p.cat] }}><Icon n={ICON[p.cat]} fill />{cat(p.cat)}</span><h2>{p[lang].h}</h2><p>{p[lang].b}</p>
            <div className="acts"><button aria-pressed={mine.includes("like")} className="like" onClick={() => signal(id, "like", far.current)}><Icon n="heart" fill={mine.includes("like")} />{L("Like", "J'aime", "أعجبني")}</button><button aria-pressed={mine.includes("skip")} onClick={() => signal(id, "skip", far.current)}><Icon n="eye-slash" fill={mine.includes("skip")} />{L("Not for me", "Pas pour moi", "لا يهمني")}</button><button aria-expanded={why === id} onClick={() => setWhy(why === id ? null : id)}><Icon n="question" />{L("Why this?", "Pourquoi ça ?", "لماذا هذا؟")}</button></div>
            {why === id && <div className="whybox"><ScoreBar x={x} w={PLATFORM} score={score(x, PLATFORM)} list /></div>}</div></article>
        {closedAt === i && b.cat && <aside className="closed" role="status"><Icon n="circles-three" duo /><div><h2>{L(`Your bubble closed after ${i + 1} posts.`, `Votre bulle s'est fermée après ${i + 1} posts.`, `انغلقت فقاعتك بعد ${i + 1} منشورا.`)}</h2><p>{L(`${b.count} of the last 10 are about one topic: ${cat(b.cat)}.`, `${b.count} des 10 derniers parlent d'un seul sujet : ${cat(b.cat)}.`, `${b.count} من آخر 10 عن موضوع واحد: ${cat(b.cat)}.`)}</p><Strip posts={shown.slice(0, i + 1).map(byId)} label={L("Topics", "Sujets", "المواضيع")} /><div className="row"><button className="act" onClick={() => put({ tab: "lab" })}>{L("Change the machine", "Changer la machine", "غيّر الآلة")}</button><button className="quiet" onClick={() => { restart(); scrollTo(0, 0); }}>{L("Start again", "Recommencer", "ابدأ من جديد")}</button></div></div></aside>}
      </Fragment>; })}</div>
      {end && <p className="end">{L("That was every post.", "C'étaient tous les posts.", "هذه كل المنشورات.")}</p>}<button className="quiet restart" onClick={() => { restart(); scrollTo(0, 0); }}><Icon n="arrow-counter-clockwise" />{L("Forget me and start again", "Oubliez-moi et recommencez", "انسَني وابدأ من جديد")}</button></div>
      <aside className={`side ${open ? "open" : ""}`} aria-label={L("The machine", "La machine", "الآلة")}><button className="peek" aria-expanded={open} onClick={() => setOpen(!open)}><Strip posts={shown.slice(Math.max(0, at2 - 9), at2 + 1).map(byId)} label={L("Last topics", "Derniers sujets", "آخر المواضيع")} /><span>{open ? L("Close", "Fermer", "أغلق") : L("Look behind", "Voir derrière", "انظر خلفها")}<Icon n={open ? "caret-down" : "caret-up"} /></span></button><Machine at={at2} /></aside>
    </main>
  );
}
