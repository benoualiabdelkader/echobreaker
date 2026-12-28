import { byId, CATS, PLATFORM, POSTS, rank } from "../core/engine";
import { cat, COLOR, ICON } from "../names";
import { L, useApp } from "../state";
import { Icon } from "./kit";
import { ScoreBar } from "./ScoreBar";
import { Strip } from "./Strip";

/** The other side of the feed: what it knows, what it chose, and what it leaves out. */
export function Machine({ at }: { at: number }) {
  const { lang, shown, taste } = useApp(), seen = shown.slice(0, at + 1).map(byId), left = rank(POSTS.filter((p) => !seen.some((s) => s.id === p.id)), taste, PLATFORM, seen), top = Math.max(1, ...Object.values(taste.cats).map((x) => x ?? 0)), known = CATS.map((c) => ({ c, v: taste.cats[c] ?? 0 })).sort((a, b) => b.v - a.v), none = known.every((k) => k.v === 0), fav = known[0].c, hidden = left.filter((r) => !r.post.tricky && r.post.cat !== fav).slice(-3).reverse();
  return (
    <div className="machine">
      <section><h2>{L("What it knows about you", "Ce qu'elle sait de vous", "ماذا تعرف عنك")}</h2>{none ? <p>{L("Nothing yet. So the loudest posts go first.", "Rien encore. Les posts les plus bruyants passent donc en premier.", "لا شيء بعد. لذلك تأتي المنشورات الأعلى صوتا أولا.")}</p> : <ul className="known">{known.map(({ c, v }) => <li key={c}><span><Icon n={ICON[c]} fill />{cat(c)}</span><div><i style={{ width: `${Math.max(0, (v / top) * 100)}%`, background: COLOR[c] }} /></div><b>{v > 0 ? "+" : ""}{Math.round(v * 10) / 10}</b></li>)}</ul>}</section>
      <section><h2>{L("What it served", "Ce qu'elle a servi", "ماذا قدمت لك")}</h2><Strip posts={seen} label={L("Topics so far", "Sujets jusqu'ici", "المواضيع حتى الآن")} /></section>
      {left.length > 0 && <section><h2>{L("What comes next, and why", "La suite, et pourquoi", "ماذا يأتي بعدها ولماذا")}</h2><ol className="next">{left.slice(0, 3).map((r, i) => <li key={r.post.id}><p>{r.post[lang].h}</p><ScoreBar x={r.parts} w={PLATFORM} score={r.score} list={i === 0} /></li>)}</ol></section>}
      {!none && hidden.length > 0 && <section><h2>{L("What you will not see", "Ce que vous ne verrez pas", "ما لن تراه")}</h2><ul className="hidden">{hidden.map((r) => <li key={r.post.id}><Icon n={ICON[r.post.cat]} fill />{r.post[lang].h}</li>)}</ul></section>}
    </div>
  );
}
