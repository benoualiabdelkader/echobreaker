import { useEffect } from "react";
import { byId, NOTHING, PLATFORM, POSTS, rank } from "../core/engine";
import { cat, ICON } from "../names";
import { L, put, useApp } from "../state";
import { Icon } from "./kit";

export const some = <T,>(a: T[], n: number) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [x[i], x[j]] = [x[j], x[i]]; } return x.slice(0, n); };
export const deal = () => put({ order: some([...some(POSTS.filter((p) => p.tricky), 6), ...some(POSTS.filter((p) => !p.tricky), 6)], 12).map((p) => p.id), judged: {} });
const LOUD = rank(POSTS, NOTHING, PLATFORM);
export function Judge() {
  const { lang, order, judged } = useApp(), ok = order.length === 12 && order.every(byId); useEffect(() => { if (!ok) deal(); }, [ok]); if (!ok) return null;
  const n = Object.keys(judged).length, last = order[n - 1], fresh = n < 12, right = order.filter((id) => id in judged && judged[id] === byId(id).tricky).length, card = byId(order[Math.min(n, 11)]), prev = last ? byId(last) : null, pos = prev ? LOUD.findIndex((r) => r.post.id === prev.id) + 1 : 0, topTen = LOUD.slice(0, 10).filter((r) => r.post.tricky).length;
  return (
    <main className="wrap judge"><h1>{fresh ? L("Is this post playing you?", "Ce post joue-t-il avec vous ?", "هل يتلاعب بك هذا المنشور؟") : L(`${right} of 12`, `${right} sur 12`, `${right} من 12`)}</h1>
      <div className="progress" role="img" aria-label={`${n} / 12`}>{order.map((id) => <span key={id} className={!(id in judged) ? "" : judged[id] === byId(id).tricky ? "yes" : "no"} />)}</div>
      <div className="table">{fresh ? <article className="post" key={card.id}><img src={`./img/${card.id}.webp`} alt="" width="760" height="430" /><div className="words"><span className="cat"><Icon n={ICON[card.cat]} fill />{cat(card.cat)}</span><h2>{card[lang].h}</h2><p>{card[lang].b}</p><div className="verdicts"><button className="play" onClick={() => put({ judged: { ...judged, [card.id]: true } })}><Icon n="mask-happy" duo />{L("It plays me", "Il joue avec moi", "يتلاعب بي")}</button><button className="fair" onClick={() => put({ judged: { ...judged, [card.id]: false } })}><Icon n="handshake" duo />{L("It is fair", "Il est correct", "منصف")}</button></div></div></article>
        : <div className="sum"><Icon n="megaphone" duo /><p>{L(`The machine's own top 10 holds ${topTen} manipulative posts, before it knows anything about you. It does not check. It counts attention.`, `Le top 10 de la machine contient ${topTen} posts manipulateurs, avant même de vous connaître. Elle ne vérifie pas. Elle compte l'attention.`, `أفضل 10 عند الآلة فيها ${topTen} منشورات متلاعبة، قبل أن تعرف عنك شيئا. هي لا تتحقق، بل تحسب الانتباه.`)}</p><button className="act" onClick={deal}>{L("Twelve new posts", "Douze nouveaux posts", "اثنا عشر منشورا جديدا")}</button></div>}
        <div aria-live="polite">{prev && <aside className={`after ${judged[prev.id] === prev.tricky ? "yes" : "no"}`} key={prev.id}><h2><Icon n={judged[prev.id] === prev.tricky ? "check-circle" : "x-circle"} fill />{prev.tricky ? L("It plays you", "Il joue avec vous", "يتلاعب بك") : L("It is fair", "Il est correct", "منصف")}</h2><blockquote>{prev[lang].h}</blockquote><p>{prev[lang].n}</p><p className="mono">{L(`The machine puts it ${pos} of ${POSTS.length}`, `La machine le classe ${pos} sur ${POSTS.length}`, `الآلة تضعه في المرتبة ${pos} من ${POSTS.length}`)}</p></aside>}</div></div>
    </main>
  );
}
