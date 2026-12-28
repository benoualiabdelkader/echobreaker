import { POSTS } from "../core/engine";
import { cat, ICON } from "../names";
import { L, useApp } from "../state";
import { Board } from "./Live";
import { Icon } from "./kit";

export function ClassRoom() {
  const { lang } = useApp(), pick = (tricky: boolean) => ["health", "science", "conspiracy", "technology", "sports", "entertainment", "lifestyle", "politics"].flatMap((c) => POSTS.filter((p) => p.cat === c && p.tricky === tricky).slice(0, 1)).slice(0, 6), a = pick(true), b = pick(false), cards = a.flatMap((x, i) => (b[i] ? [x, b[i]] : [x]));
  const roles: [string, string, string][] = [
    ["cpu", L("The machine", "La machine", "الآلة"), L("Adds the attention numbers and shows the user the two highest cards. It cannot refuse.", "Additionne l'attention et montre à l'utilisateur les deux cartes les plus hautes. Elle ne peut pas refuser.", "تجمع أرقام الانتباه وتعرض للمستخدم أعلى بطاقتين. لا يمكنها الرفض.")],
    ["megaphone", L("The creator", "Le créateur", "صانع المحتوى"), L("Draws three cards a round and wants reach.", "Tire trois cartes par tour et veut de la portée.", "يسحب ثلاث بطاقات في كل جولة ويريد الانتشار.")],
    ["user-focus", L("The user", "L'utilisateur", "المستخدم"), L("Once a round, asks: what am I not seeing?", "Une fois par tour, demande : que ne vois-je pas ?", "يسأل مرة في كل جولة: ما الذي لا أراه؟")],
    ["magnifying-glass", L("The checker", "Le vérificateur", "المدقق"), L("Turns over one card a round. A manipulative card leaves the feed.", "Retourne une carte par tour. Une carte manipulatrice quitte le fil.", "يقلب بطاقة واحدة في كل جولة. البطاقة المتلاعبة تخرج من الخلاصة.")],
    ["notebook", L("The audience", "Le public", "الجمهور"), L("Writes down the topics the user saw, and hides the list until the end.", "Note les sujets vus et cache la liste jusqu'à la fin.", "يسجل المواضيع التي رآها المستخدم ويخفي القائمة حتى النهاية.")],
  ];
  const steps: [string, string, string][] = [
    ["5", L("Share the roles", "Distribuer les rôles", "وزّع الأدوار"), L("Groups of five. Print and cut the cards below.", "Groupes de cinq. Imprimez et découpez les cartes.", "مجموعات من خمسة. اطبع البطاقات أسفله وقصّها.")],
    ["15", L("Play three rounds", "Jouer trois tours", "العبوا ثلاث جولات"), L("Publish, rank, check, write down.", "Publier, classer, vérifier, noter.", "انشر، رتّب، تحقق، سجّل.")],
    ["10", L("Show the hidden list", "Montrer la liste cachée", "أظهر القائمة المخفية"), L("“This is what the class saw, and you never did.” Then open the machine together.", "« Voici ce que la classe a vu, et pas vous. » Puis ouvrez la machine ensemble.", "«هذا ما رآه القسم ولم تره أنت». ثم افتحوا الآلة معا.")],
  ];
  return <main className="wrap class"><div className="noprint"><h1>{L("Thirty minutes, one bubble.", "Trente minutes, une bulle.", "ثلاثون دقيقة، فقاعة واحدة.")}</h1><Board /><ol className="steps">{steps.map(([m, h, p]) => <li key={h}><b>{m}<small>{L("min", "min", "د")}</small></b><div><h2>{h}</h2><p>{p}</p></div></li>)}</ol>
    <h2>{L("Five roles", "Cinq rôles", "خمسة أدوار")}</h2><ul className="roles">{roles.map(([i, h, p]) => <li key={h}><Icon n={i} duo /><h3>{h}</h3><p>{p}</p></li>)}</ul>
    <p className="win">{L("The machine and the creator win if the user takes three manipulative cards. The user and the checker win if they catch two and see four topics.", "La machine et le créateur gagnent si l'utilisateur garde trois cartes manipulatrices. L'utilisateur et le vérificateur gagnent s'ils en attrapent deux et voient quatre sujets.", "تفوز الآلة وصانع المحتوى إذا أخذ المستخدم ثلاث بطاقات متلاعبة. ويفوز المستخدم والمدقق إذا كشفا اثنتين ورأيا أربعة مواضيع.")}</p>
    <div className="row"><h2>{L("Twelve cards", "Douze cartes", "اثنتا عشرة بطاقة")}</h2><button className="act" onClick={() => print()}><Icon n="printer" />{L("Print the cards", "Imprimer les cartes", "اطبع البطاقات")}</button></div></div>
    <div className="cards">{cards.map((p) => <article key={p.id}><img src={`./img/${p.id}.webp`} alt="" loading="lazy" /><span className="cat"><Icon n={ICON[p.cat]} fill />{cat(p.cat)}</span><h3>{p[lang].h}</h3><p className="mono">{L("Attention", "Attention", "الانتباه")} {p.grab}/10</p></article>)}</div>
    <div className="answers"><h2>{L("For the teacher", "Pour l'enseignant", "للأستاذ")}</h2><ul>{cards.map((p) => <li key={p.id}><b>{p.tricky ? L("Plays you", "Manipule", "متلاعب") : L("Fair", "Correct", "منصف")}</b><span>{p[lang].h}</span><small>{p[lang].n}</small></li>)}</ul></div></main>;
}
