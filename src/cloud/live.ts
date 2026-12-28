/* Live rounds. The server holds the answers; this file asks for them while someone is looking. */
import { useEffect, useState } from "react";
import { getMe, call, CloudError, signOut } from "./client";
import { get, put } from "../state";

export interface Group { id: string; name: string; answers: Record<string, boolean> }
export interface Round { id: string; code: string; cards: string[]; closed: boolean; made: string; groups: Group[] }
export interface Seat { grp: string; name: string; cards: string[]; closed: boolean; answers: Record<string, boolean> }

/** Asks now, then every few seconds while the page is visible. */
export function useAsk<T>(ask: () => Promise<T>, every: number, key: string) {
  const [got, setGot] = useState<T | null>(null), [bad, setBad] = useState(""), [n, setN] = useState(0);
  useEffect(() => { if (!key) return; let on = true, timer = 0; const go = async () => { if (document.visibilityState === "visible") try { const r = await ask(); if (on) { setGot(r); setBad(""); } } catch (e) { if (on) setBad(e instanceof CloudError ? e.kind : "bad"); } if (on) timer = window.setTimeout(go, every); }; void go(); return () => { on = false; clearTimeout(timer); }; }, [key, n]);
  return { got: key ? got : null, bad, again: () => setN((x) => x + 1), set: setGot };
}
export const askSeat = () => call<Seat | null>("my_seat", { grp: get().seat!.grp }).then((s) => { if (get().seat) put({ seat: s }); return s; });
export async function leave(): Promise<boolean> { await signOut(); put({ seat: null }); return true; }
export async function eraseAll() { await call("erase"); await leave(); }
export const guestOut = async () => { put({ seat: null }); if (getMe()?.guest) await signOut(); };
