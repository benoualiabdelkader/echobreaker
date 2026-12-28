import { useEffect } from "react";
import { online, useMe, useReset } from "./cloud/client";
import { L, put, useApp, type Tab } from "./state";
import { Account } from "./ui/Account";
import { AiDialog } from "./ui/AiDialog";
import { Back } from "./ui/Back";
import { ClassRoom } from "./ui/ClassRoom";
import { Feed } from "./ui/Feed";
import { Judge } from "./ui/Judge";
import { Lab } from "./ui/Lab";
import { Enter, GroupRound } from "./ui/Live";
import { Icon, Logo } from "./ui/kit";

export function App() {
  const { lang, tab, ai, msg, account, enter, seat } = useApp(), me = useMe(), reset = useReset(), mine = !!me && !me.guest;
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = lang === "ar" ? "rtl" : "ltr"; }, [lang]);
  useEffect(() => { window.scrollTo(0, 0); }, [tab]);
  const tabs: [Tab, string, string][] = [["feed", L("Feed", "Le fil", "الخلاصة"), "cards"], ["lab", L("The machine", "La machine", "الآلة"), "sliders-horizontal"], ["judge", L("Judge", "Juger", "احكم"), "scales"], ["back", L("Take back", "Reprendre", "استرجع"), "hand-fist"], ["class", L("Class", "Classe", "القسم"), "chalkboard-teacher"]];
  return (
    <div className={`app on-${tab}`}>
      <header className="top"><a className="brand" href="./"><Logo /><b lang="en">Echo<span>Breaker</span></b></a>
        <nav aria-label={L("Sections", "Sections", "الأقسام")}>{tabs.map(([id, name, icon]) => <button key={id} aria-current={tab === id ? "page" : undefined} onClick={() => put({ tab: id })}><Icon n={icon} fill={tab === id} /><span>{name}</span></button>)}</nav>
        <select className="langs" aria-label={L("Language", "Langue", "اللغة")} value={lang} onChange={(e) => put({ lang: e.target.value as typeof lang, msg: null })}><option value="en">English</option><option value="fr">Français</option><option value="ar">العربية</option></select>{online && !seat && <button className="person" aria-label={mine ? L("Your account", "Votre compte", "حسابك") : L("Teachers: sign in", "Enseignants : se connecter", "الأساتذة: ادخلوا")} onClick={() => put({ account: true })}><Icon n="user-circle" fill={mine} /></button>}</header>
      {tab === "feed" ? <Feed /> : tab === "lab" ? <Lab /> : tab === "judge" ? (online && seat ? <GroupRound seat={seat} /> : online && enter !== null ? <Enter /> : <Judge />) : tab === "back" ? <Back /> : <ClassRoom />}
      {ai && <AiDialog />}{(account || reset) && <Account onClose={() => put({ account: false })} />}
      {msg && <div className="toast" role="status"><span>{msg.text}</span>{msg.undo && <button onClick={msg.undo}>{L("Undo", "Annuler", "تراجع")}</button>}</div>}
    </div>
  );
}
