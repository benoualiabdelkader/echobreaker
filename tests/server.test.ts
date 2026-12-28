// The real migrations, on a real Postgres that runs inside the test.
import { beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript
import { open } from "../supabase/dev/server.mjs";
import { handle } from "../supabase/functions/echobreaker-ai/handler";

type Person = { id: string }; type Db = { rpc: (who: Person | null, name: string, args?: object) => Promise<any>; as: (who: Person | null, f: (tx: any) => Promise<any>) => Promise<any>; person: (email: string | null, guest?: boolean) => Promise<Person>; db: any };
let s: Db, teacher: Person, other: Person, a: Person, b: Person, id: string, code: string, seat: any; const open_ = (who: Person) => s.rpc(who, "open_round", { cards: ["p1", "p2", "p3"] });
beforeAll(async () => {
  s = await open(); teacher = await s.person("t@example.test"); other = await s.person("o@example.test"); a = await s.person(null, true); b = await s.person(null, true);
  id = await open_(teacher); code = (await s.rpc(teacher, "my_rounds"))[0].code; seat = await s.rpc(a, "enter_round", { code: code.toLowerCase(), name: "Table 1" }); await s.rpc(b, "enter_round", { code, name: "Table 2" });
}, 60000);

describe("a live round", () => {
  it("takes guests in, and gives each group the cards", () => expect(seat).toMatchObject({ name: "Table 1", cards: ["p1", "p2", "p3"], closed: false, answers: {} }));
  it("shows the teacher every answer, and a group only its own", async () => {
    await s.rpc(a, "answer", { grp: seat.grp, card: "p1", plays: false }); expect((await s.rpc(a, "answer", { grp: seat.grp, card: "p1", plays: true })).answers).toEqual({ p1: true });
    expect((await s.rpc(teacher, "my_rounds"))[0].groups.map((g: any) => [g.name, g.answers])).toEqual([["Table 1", { p1: true }], ["Table 2", {}]]); expect(await s.rpc(b, "my_seat", { grp: seat.grp })).toBeNull(); expect(await s.rpc(other, "my_rounds")).toEqual([]);
  });
  it("lets a phone that reloads come back to its place", async () => expect((await s.rpc(a, "enter_round", { code, name: "again" })).grp).toBe(seat.grp));
  it("refuses wrong codes, used names, unknown cards and other groups' places", async () => {
    await expect(s.rpc(other, "enter_round", { code: "ZZZZZZ", name: "x" })).rejects.toThrow("code"); await expect(s.rpc(other, "enter_round", { code, name: "TABLE 1" })).rejects.toThrow("name_taken");
    await expect(s.rpc(a, "answer", { grp: seat.grp, card: "p9", plays: true })).rejects.toThrow("closed"); await expect(s.rpc(b, "answer", { grp: seat.grp, card: "p1", plays: false })).rejects.toThrow("closed");
  });
  it("belongs to its teacher", async () => { for (const f of ["close_round", "delete_round"]) for (const who of [other, a]) await expect(s.rpc(who, f, { round: id })).rejects.toThrow("not_yours"); await expect(open_(a)).rejects.toThrow("signin"); });
  it("takes no answer once it is over", async () => { await s.rpc(teacher, "close_round", { round: id }); await expect(s.rpc(a, "answer", { grp: seat.grp, card: "p2", plays: true })).rejects.toThrow("closed"); await expect(s.rpc(other, "enter_round", { code, name: "Late" })).rejects.toThrow("closed"); expect((await s.rpc(a, "my_seat", { grp: seat.grp })).closed).toBe(true); });
  it("keeps the tables shut", async () => { for (const q of ["select * from echobreaker.answers", "select * from echobreaker.rounds", "insert into echobreaker.groups (round, person, name) values (gen_random_uuid(), gen_random_uuid(), 'x')", "select echobreaker.new_code()"]) await expect(s.as(teacher, (tx) => tx.query(q)), q).rejects.toThrow("permission denied"); await expect(s.rpc(null, "my_rounds")).rejects.toThrow("permission denied"); });
  it("deletes everything on request", async () => { await s.rpc(teacher, "erase"); expect(await s.rpc(a, "my_seat", { grp: seat.grp })).toBeNull(); expect((await s.db.query("select count(*)::int n from echobreaker.answers")).rows[0].n).toBe(0); });
});
describe("the AI function", () => {
  it("counts each person, refuses guests, and never lets the browser choose the model", async () => {
    const p = await s.person("ai@example.test"); expect(await s.rpc(a, "take_ai")).toBe("signin"); let last = ""; for (let i = 0; i < 41; i++) last = await s.rpc(p, "take_ai"); expect(last).toBe("today");
    let sent: any; const net = (left: string) => (async (u: string, o: RequestInit) => (u.startsWith("http://db") ? Response.json(left) : ((sent = JSON.parse(String(o.body))), Response.json({})))) as typeof fetch, ask = () => new Request("http://x/chat/completions", { method: "POST", body: JSON.stringify({ messages: [{ role: "user", content: "hi" }], model: "expensive" }) }), env = { SUPABASE_URL: "http://db", AI_KEY: "k" };
    expect((await handle(ask(), env, net("signin"))).status).toBe(401); expect((await handle(ask(), env, net("today"))).status).toBe(402); expect(sent).toBeUndefined(); expect((await handle(ask(), env, net("ok"))).status).toBe(200); expect(sent.model).toBe("openai/gpt-oss-120b");
  });
});
