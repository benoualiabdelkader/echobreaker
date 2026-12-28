import type { Post } from "../core/engine";
import { cat, COLOR, ICON } from "../names";
import { Icon } from "./kit";
/** One square for each post served, in its topic's colour. A bubble shows as one colour. */
export const Strip = ({ posts, label }: { posts: Post[]; label: string }) => <div className="strip" role="img" aria-label={`${label}: ${posts.map((p) => cat(p.cat)).join(", ")}`}>{posts.map((p, i) => <span key={p.id} title={cat(p.cat)} style={{ background: COLOR[p.cat], animationDelay: `${Math.min(i, 24) * 18}ms` }}><Icon n={ICON[p.cat]} fill /></span>)}</div>;
