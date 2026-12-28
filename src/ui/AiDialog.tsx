import { useState } from "react";
import { AiError, aiReady, loadAi, models, PROVIDERS, saveAi, type AiFail } from "../ai";
import { L, put, say } from "../state";
import { Dialog } from "./kit";

export const failed = (k: AiFail) => ({ refused: L("The provider refused this key. Copy it again from your account.", "Le fournisseur refuse cette clé. Copiez-la à nouveau depuis votre compte.", "المزوّد رفض المفتاح. انسخه من جديد من حسابك."), busy: L("The limit is reached for now. Wait a minute, then try again.", "Limite atteinte. Attendez une minute, puis réessayez.", "بلغت الحد المسموح الآن. انتظر دقيقة ثم أعد."), offline: L("No answer. Check your connection, then try again.", "Pas de réponse. Vérifiez votre connexion, puis réessayez.", "لا يوجد رد. تحقق من الاتصال ثم أعد."), bad: L("The AI's answer could not be read. Try again.", "La réponse de l'IA est illisible. Réessayez.", "لم نفهم رد الذكاء الاصطناعي. أعد المحاولة."), stopped: L("Stopped.", "Arrêté.", "أوقفته.") })[k];
export function AiDialog() {
  const [ai, setAi] = useState(loadAi), [list, setList] = useState<string[]>([]), [busy, setBusy] = useState(false), [err, setErr] = useState(""), p = PROVIDERS.find((x) => x.id === ai.provider), close = () => put({ ai: false }), keep = (x: Partial<typeof ai>) => { const n = { ...ai, ...x }; setAi(n); saveAi(n); };
  const link = async () => { setBusy(true); setErr(""); try { const m = await models(ai); if (!m.length) throw new AiError("bad"); setList(m); keep({ model: m.includes(ai.model) ? ai.model : m[0] }); } catch (e) { setErr(failed(e instanceof AiError ? e.kind : "bad")); } setBusy(false); };
  const ready = aiReady(ai) && (list.length > 0 || p?.keyless);
  return <Dialog title={L("Read posts with AI", "Lire les posts avec l'IA", "قراءة المنشورات بالذكاء الاصطناعي")} onClose={close}>
    <p>{L("Optional. It labels a post you write, and proposes a calmer version. The key stays in this browser, and your text goes to the provider you choose.", "Facultatif. Elle étiquette le post que vous écrivez et propose une version plus calme. La clé reste dans ce navigateur, et votre texte va au fournisseur choisi.", "اختياري. يصنف المنشور الذي تكتبه ويقترح نسخة أهدأ. المفتاح يبقى في هذا المتصفح، ونصك يذهب إلى المزوّد الذي تختاره.")}</p>
    <form onSubmit={(e) => { e.preventDefault(); if (ready) { say(L("The AI is ready.", "L'IA est prête.", "الذكاء الاصطناعي جاهز.")); close(); } else link(); }}>
      <label>{L("Provider", "Fournisseur", "المزوّد")}<select value={ai.provider} onChange={(e) => { keep({ provider: e.target.value, key: "", model: "" }); setList([]); }}>{PROVIDERS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select></label>
      {!p?.keyless && <label>{L("Key", "Clé", "المفتاح")}<input type="password" autoComplete="off" value={ai.key} onChange={(e) => { keep({ key: e.target.value, model: "" }); setList([]); }} /></label>}
      {ai.model && <label>{L("Model", "Modèle", "النموذج")}<select value={ai.model} onChange={(e) => keep({ model: e.target.value })}>{(list.length ? list : [ai.model]).map((m) => <option key={m}>{m}</option>)}</select></label>}
      {err && <p className="redtext" role="alert">{err}</p>}
      <div className="ends">{ai.key && <button type="button" className="link" onClick={() => { keep({ key: "", model: "" }); setList([]); }}>{L("Remove the key", "Supprimer la clé", "احذف المفتاح")}</button>}<button type="button" className="quiet" onClick={close}>{L("Not now", "Pas maintenant", "ليس الآن")}</button><button className="act" disabled={busy || (!p?.keyless && !ai.key)}>{busy ? L("Checking", "Vérification", "نتحقق") : ready ? L("Start", "Commencer", "ابدأ") : L("Connect", "Connecter", "اربط")}</button></div>
    </form></Dialog>;
}
