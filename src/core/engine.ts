import raw from "./posts.json";
export const CATS = ["health", "politics", "entertainment", "conspiracy", "science", "sports", "lifestyle", "technology"] as const;
export const TONES = ["joy", "surprise", "fear", "anger", "outrage", "sadness", "neutral"] as const;
export type Cat = (typeof CATS)[number]; export type Tone = (typeof TONES)[number]; export type Lang = "en" | "fr" | "ar";
export interface Words { h: string; b: string; n: string }
export interface Post extends Record<Lang, Words> { id: string; cat: Cat; tone: Tone; grab: number; trust: number; tricky: boolean; age: number }
export const POSTS = raw as Post[];
export const byId = (id: string) => POSTS.find((p) => p.id === id)!;

/** What each signal is worth, 0 to 100. The first four are what this feed starts with. */
export interface Weights { topic: number; feeling: number; grab: number; fresh: number; trust: number; variety: number }
export const PLATFORM: Weights = { topic: 40, feeling: 30, grab: 20, fresh: 10, trust: 0, variety: 0 };
export const CALM: Weights = { topic: 20, feeling: 0, grab: 0, fresh: 10, trust: 40, variety: 30 };
export type Signal = "like" | "linger" | "skip";
export interface Taste { cats: Partial<Record<Cat, number>>; tones: Partial<Record<Tone, number>> }
export const NOTHING: Taste = { cats: {}, tones: {} };
const WORTH: Record<Signal, [number, number]> = { like: [1, 0.5], linger: [0.3, 0.15], skip: [-1, -0.5] };
/** The feed's whole memory of you: two short lists of numbers. */
export function learn(t: Taste, p: Post, s: Signal, sign = 1): Taste {
  const [c, e] = WORTH[s], add = (v = 0, by: number) => Math.round((v + by * sign) * 100) / 100;
  return { cats: { ...t.cats, [p.cat]: add(t.cats[p.cat], c) }, tones: { ...t.tones, [p.tone]: add(t.tones[p.tone], e) } };
}
const pull = (all: Record<string, number | undefined>, key: string) => { const top = Math.max(0, ...Object.values(all).map((x) => x ?? 0)), v = all[key] ?? 0; return v < 0 ? 0 : top === 0 ? 0.5 : v / top; };
export interface Parts { topic: number; feeling: number; grab: number; fresh: number; trust: number; variety: number }
export function parts(p: Post, t: Taste, recent: Post[]): Parts {
  const last = recent.slice(-7), same = last.filter((x) => x.cat === p.cat).length;
  return { topic: pull(t.cats, p.cat), feeling: pull(t.tones, p.tone), grab: p.grab / 10, fresh: Math.max(0.1, 1 - p.age / 24), trust: p.trust / 10, variety: Math.max(0, 1 - same / 2) };
}
export const SIGNALS = Object.keys(PLATFORM) as (keyof Weights)[];
/** 0 to 100: each part times what it is worth. */
export function score(x: Parts, w: Weights) { const all = SIGNALS.reduce((n, k) => n + w[k], 0); return all ? (SIGNALS.reduce((n, k) => n + x[k] * w[k], 0) / all) * 100 : 0; }
export function rank(pool: Post[], t: Taste, w: Weights, recent: Post[] = []) { return pool.map((post) => { const x = parts(post, t, recent); return { post, parts: x, score: score(x, w) }; }).sort((a, b) => b.score - a.score || a.post.id.localeCompare(b.post.id)); }
export const next = (shown: string[], t: Taste, w: Weights, n = 1) => { const out = [...shown]; for (let i = 0; i < n; i++) { const top = rank(POSTS.filter((p) => !out.includes(p.id)), t, w, out.map(byId))[0]; if (!top) break; out.push(top.post.id); } return out; };
/** The biggest topic in the last ten posts, and its share. Six in ten is a bubble. */
export function bubble(shown: string[]) { const last = shown.slice(-10).map(byId), n = new Map<Cat, number>(); last.forEach((p) => n.set(p.cat, (n.get(p.cat) ?? 0) + 1)); const [cat, count] = [...n].sort((a, b) => b[1] - a[1])[0] ?? [undefined, 0]; return { cat, count, of: last.length, kinds: n.size, closed: last.length === 10 && count >= 6 }; }
/** Plays someone who likes every post on one topic, and returns what the feed serves them. */
export function play(likes: Cat, w: Weights, n = 24) { let shown: string[] = [], t = NOTHING; for (let i = 0; i < n; i++) { shown = next(shown, t, w); const p = byId(shown.at(-1)!); if (p.cat === likes) t = learn(t, p, "like"); } return shown.map(byId); }
