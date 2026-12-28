import { useSyncExternalStore } from "react";
import { learn, next, NOTHING, PLATFORM, byId, type Lang, type Signal, type Taste, type Weights } from "./core/engine";
import type { Seat } from "./cloud/live";
export type Tab = "feed" | "lab" | "judge" | "back" | "class";
interface State { lang: Lang; tab: Tab; shown: string[]; did: Record<string, Signal[]>; taste: Taste; closedAt: number | null; weights: Weights; judged: Record<string, boolean>; order: string[]; done: string[]; ai: boolean; account: boolean; /** a code waiting to be used */ enter: string | null; /** this group's place in a live round */ seat: Seat | null; msg: { text: string; undo?: () => void } | null }
const KEY = "echobreaker.v2", old = ((): Partial<State> => { try { return JSON.parse(localStorage.getItem(KEY) ?? "{}"); } catch { return {}; } })(), start = () => next([], NOTHING, PLATFORM, 3), kept = old.shown?.every((id) => byId(id)) && old.shown.length ? old : { ...old, shown: undefined, did: undefined, taste: undefined, closedAt: undefined };
const enter = new URLSearchParams(location.search).get("round");
let state: State = { lang: old.lang ?? (/^ar/.test(navigator.language) ? "ar" : /^fr/.test(navigator.language) ? "fr" : "en"), tab: enter || old.seat ? "judge" : "feed", shown: kept.shown ?? start(), did: kept.did ?? {}, taste: kept.taste ?? NOTHING, closedAt: kept.closedAt ?? null, weights: { ...PLATFORM, ...old.weights }, judged: old.judged ?? {}, order: old.order ?? [], done: old.done ?? [], ai: false, account: false, enter, seat: old.seat ?? null, msg: null };
const subs = new Set<() => void>(); export const get = () => state;
export function put(p: Partial<State>) { state = { ...state, ...p }; const { ai: _, msg: __, tab: ___, account: ____, enter: _____, ...keep } = state; try { localStorage.setItem(KEY, JSON.stringify(keep)); } catch { /* storage is off: the app still works */ } subs.forEach((f) => f()); }
export const useApp = () => useSyncExternalStore((f) => { subs.add(f); return () => { subs.delete(f); }; }, get);
export const L = (en: string, fr: string, ar: string) => ({ en, fr, ar })[state.lang];
let timer = 0; export function say(text: string, undo?: () => void) { clearTimeout(timer); put({ msg: { text, undo } }); timer = window.setTimeout(() => put({ msg: null }), 6000); }

/** Tells the feed something about you, and lets it choose again what you have not reached yet. */
export function signal(id: string, s: Signal, reached: number) {
  const had = state.did[id] ?? [], off = had.includes(s); if (off && s === "linger") return; const other = s === "like" ? "skip" : s === "skip" ? "like" : null, p = byId(id);
  let taste = learn(state.taste, p, s, off ? -1 : 1), mine = off ? had.filter((x) => x !== s) : [...had, s]; if (other && !off && had.includes(other)) { taste = learn(taste, p, other, -1); mine = mine.filter((x) => x !== other); }
  const seen = state.shown.slice(0, Math.max(reached + 1, state.shown.indexOf(id) + 1)); put({ taste, did: { ...state.did, [id]: mine }, shown: next(seen, taste, PLATFORM, 2) });
}
export const more = () => { const shown = next(state.shown, state.taste, PLATFORM, 2); if (shown.length > state.shown.length) put({ shown }); };
export const restart = () => { const { shown, did, taste, closedAt } = state; put({ shown: start(), did: {}, taste: NOTHING, closedAt: null }); say(L("A new feed. It knows nothing about you.", "Un nouveau fil. Il ne sait rien de vous.", "خلاصة جديدة. لا تعرف عنك شيئا."), () => put({ shown, did, taste, closedAt, msg: null })); };
