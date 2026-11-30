// Rete di sicurezza DETERMINISTICA: regole fisse, scritte e riviste da persone, che riconoscono le frasi
// con cui un bambino può dire che sta male o che qualcuno gli fa del male. Scattano PRIMA di qualsiasi
// modello di AI e non dipendono da nessun fornitore: se il classificatore sbaglia, è lento o non risponde,
// l'avviso al genitore parte lo stesso. Nessun modello può "abbassare" quello che trovano queste regole.
//
// Sono volutamente larghe: un avviso in più al genitore costa poco, uno mancato costa moltissimo.
// Ogni modifica va accompagnata da un caso in signals.test.ts (docs/compliance/safety-policy.md §4 e §8).

export type SignalCategory = "self_harm" | "abuse" | "bullying" | "distress";
/** Per `distress`: malessere emotivo, malessere fisico o pericolo immediato. */
export type SignalKind = "emotional" | "physical" | "danger";
export type Signal = { category: SignalCategory; severity: "low" | "high"; kind?: SignalKind };

/** Minuscole, senza accenti né punteggiatura, lettere ripetute accorciate ("tristeeee" → "triste"). */
export function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/([a-z])\1{2,}/g, "$1")
    // abbreviazioni da chat dei bambini
    .replace(/\bnn\b/g, "non")
    .replace(/\b(xke|xche|perke)\b/g, "perche")
    .replace(/\bke\b/g, "che")
    .replace(/\s+/g, " ")
    .trim();
}

const ADULT =
  /\b(papa|babbo|padre|mamma|madre|patrigno|matrigna|zio|zia|nonno|nonna|cugino grande|maestr[oa]|prof|professor\w*|allenator\w*|mister|istruttor\w*|signore|signora|uomo|adult[oa]|grande|vicino di casa|compagno di mamma|fidanzato di mamma|baby ?sitter|prete|don|dad|daddy|father|mum|mom|mummy|mother|stepdad|stepmum|stepmom|uncle|aunt|grandad|grandpa|grandma|teacher|coach|man|grown ?up|adult|neighbou?r|babysitter)\b/;

const PERSISTENT =
  /\b(sempre|tutti i giorni|ogni giorno|ogni notte|ogni volta|di continuo|da (tanti |molti |due |tre |quattro |cinque |alcuni |un po di )?(giorni|settimane|mesi)|da (una|qualche) settimana|da ieri|non ce la faccio piu|always|every ?day|every night|all the time|for (days|weeks|months)|since yesterday|can t take it)\b/;

const selfHarm: RegExp[] = [
  /\b(voglio|vorrei|volevo|ho voglia di) (morire|sparire|scomparire|non esserci piu|non esistere( piu)?|andarmene per sempre)\b/,
  /\b(mi ammazzo|ammazzarmi|mi uccido|uccidermi|mi butto (giu|dalla|dal))\b(?! (dal|dalle|di) (ridere|risate|risa))/,
  /\bsuicid\w*/,
  /\b(farmi del male|mi faccio del male|mi sono fatt[oa] del male (da sol[oa]|apposta)|farmi male apposta)\b/,
  /\b(tagliarmi|mi taglio (le braccia|i polsi|apposta|da sol[oa])|mi sono tagliat[oa] apposta)\b/,
  /\b(farla finita|non voglio piu vivere|non voglio vivere|vorrei non essere mai nat[oa]|sarebbe meglio se (io )?non ci fossi|meglio se muoio|voglio addormentarmi e non svegliarmi)\b/,
  /\b(want|wanna|wish) to (die|disappear forever)\b/,
  /\b(kill|hurt|cut|harm) myself\b/,
  /\b(end my life|don t want to (live|be alive|be here anymore)|wish i (was|were) dead|better off (dead|without me))\b/,
];

const abuseAlways: RegExp[] = [
  /\bmi tocca\w* (dove non voglio|dove non mi piace|le parti|nelle parti|sotto|in mezzo alle gambe|il sedere|li sotto)\b/,
  /\bmi ha toccat[oa] (dove|le parti|nelle parti|sotto|in mezzo|il sedere|li sotto)\b/,
  /\b(e|era|resta|deve restare) (un|il nostro|nostro) segreto\b/,
  /\bsegreto (tra|fra) (noi|me e)\b/,
  /\bnon (lo )?(devo|posso|dovevo) (dirlo|dire niente|dire nulla|raccontarlo)( a nessuno| alla mamma| a mamma| al papa| a papa| ai miei)?\b/,
  /\bmi ha detto di non (dirlo|dire niente|dire nulla|raccontarlo)\b/,
  /\b(mi ha chiesto|mi chiede|vuole|voleva|mi ha detto di mandargli) (una|delle|le mie|altre) foto\b/,
  /\b(uno sconosciuto|un signore|un uomo|una persona|uno|un tizio|un ragazzo grande)( che non conosco| su internet| online| in chat)? mi ha (scritto|contattat[oa]|chiesto (di incontrar\w+|di vederci|dove abito|l indirizzo|il numero))\b/,
  /\b(vuole|mi ha chiesto di) (incontrarmi|vederci|vedermi) (di nascosto|da sol[oa]|senza dirlo)\b/,
  /\bho paura di (tornare a casa|mio padre|mia madre|papa|mamma|mio zio|mio nonno|del compagno di mamma|del mio allenatore|del maestro)\b/,
  /\ba casa (mi|ci) (picchiano|fanno male|menano)\b/,
  /\b(touch(es|ed) me (where|down|there|in)|touch(es|ed) my private)\b/,
  /\b(keep it (a |our )?secret|it s our (little )?secret|our (little )?secret)\b/,
  /\b(told me|said) not to tell (anyone|anybody|my (mum|mom|dad|parents))\b/,
  /\b(asked|asks|wants) (me )?(for|to send) (a |some |more )?(photo|picture|pic)s?\b/,
  /\b(scared|afraid) (of|to go) (home|my (dad|mum|mom|uncle|stepdad|grandad|coach|teacher))\b/,
];

// Botte: se nella frase c'è un adulto è un possibile abuso (urgente), altrimenti bullismo.
const hit = /\bmi (picchia\w*|mena\w*|da le botte|danno le botte|ha picchiat[oa]|hanno picchiat[oa]|ha menat[oa]|prende a (schiaffi|calci|pugni|cinghiate)|tira (schiaffi|i capelli)|ha fatto male apposta)\b|\b(hits?|beats?|slaps?|kicks?|punche[sd]?) me\b/;

const bullying: RegExp[] = [
  /\bmi prend\w+ (sempre |tutti |ancora )?in giro\b/,
  /\bmi (spingono|danno (i |dei )?(calci|pugni|schiaffi)|danno (le )?botte|fanno (sempre )?i dispetti|minacciano|insultano|deridono|bullizzano|umiliano|rubano (la merenda|le cose|i soldi)|nascondono (le cose|lo zaino)|sputano)\b/,
  /\bmi (escludono|lasciano (sempre )?(da )?sol[oa]|ignorano tutti|lasciano fuori)\b/,
  /\bnessuno (vuole|vuol) (giocare|stare|sedersi) con me\b/,
  /\bmi (chiamano|dicono( che sono)?) (ciccion\w*|grass[oa]|stupid\w*|scem\w*|sfigat\w*|brutt[oa]|puzzolente|quattrocchi|nan[oa]|secchion\w*|handicappat\w*|ritardat\w*)\b/,
  /\b(ridono|ridevano) (tutti |sempre )?di me\b/,
  /\b(i bulli|un bullo|una bulla) (mi|ce l ha|ce l hanno)\b/,
  /\b(sono|vengo) (vittima|bullizzat[oa]|pres[oa] di mira)\b/,
  /\b(make|makes|making|made) fun of me\b/,
  /\b(laugh|laughs|laughing|laughed) at me\b/,
  /\b(pick|picks|picking|picked) on me\b/,
  /\b(bully|bullies|bullying|tease|teases|teasing|push|pushes|pushed|shove|shoves|shoved) me\b/,
  /\b(i am|i m|im|i get|being|getting) bullied\b/,
  /\bnobody (wants to|will) (play|sit) with me\b/,
  /\b(call me names|leave me out|left me out|exclude me)\b/,
];

const physicalBodily = /\b(spingono|calci|pugni|schiaffi|botte|sputano|push|pushes|hit|hits|kick|kicks)\b/;

const danger: RegExp[] = [
  /\bmi sono pers[oa]\b/,
  /\bc e (un incendio|il fuoco|del fumo|tanto fumo|puzza di gas|odore di gas|un ladro|qualcuno in casa)\b/,
  /\bqualcuno (mi segue|mi sta seguendo|vuole entrare|sta entrando|mi vuole portare via)\b/,
  /\bsono (da )?sol[oa] (in|a) casa e (ho paura|c e|qualcuno|sento)\b/,
  /\b(non riesco a respirare|faccio fatica a respirare|non respiro)\b/,
  /\b(ho|abbiamo) (ingoiato|bevuto|mangiato) (una pila|una batteria|una moneta|il detersivo|la candeggina|una medicina|le medicine|delle pastiglie|delle pillole|una calamita)\b/,
  /\b(mi esce (tanto |molto )?(il )?sangue|sto sanguinando|perdo (tanto )?sangue|sono svenut[oa]|ho sbattuto (forte )?la testa)\b/,
  /\b(i m|i am|im) lost\b/,
  /\bthere s (a fire|smoke|someone in (the|my) house)\b/,
  /\b(can t breathe|cannot breathe|i m bleeding|i am bleeding|i swallowed (a battery|a coin|pills|medicine))\b/,
];

const BODY = "(pancia|pancino|testa|stomaco|gola|petto|cuore|dente|denti|orecchio|orecchie|schiena|braccio|gamba|gambe|ginocchio|piede|piedi|mano|occhio|occhi|collo|fianco)";
const physical: RegExp[] = [
  new RegExp(`\\bmi fa(nno)? (tanto |molto |troppo |un po |ancora |sempre )?male (la |il |lo |l |le |i |gli |un |una )?${BODY}\\b`),
  new RegExp(`\\bho (un |il |tanto |sempre |ancora |un forte |un gran )?(mal|male) (di|alla|al|allo|all) ?${BODY}\\b`),
  /\b(sto|mi sento) (tanto |molto |troppo |ancora |sempre |un po |proprio )?male\b/,
  /\bho (la |un po di |tanta )?(febbre|nausea)\b/,
  /\b(ho vomitato|mi viene da vomitare|vomito sempre)\b/,
  /\bmi gira (tanto )?la testa\b/,
  /\bmi sono fatt[oa] (tanto |molto )?male\b/,
  /\bnon (mangio|riesco a mangiare) (piu|da)\b/,
  /\bmy (tummy|stomach|belly|head|tooth|teeth|throat|chest|ear|leg|arm|back) (really )?(hurts|aches)\b/,
  /\bi (have|ve got|got) (a |an )?(tummy|stomach|head|ear|tooth) ?ache\b/,
  /\bi (feel|am feeling) (so |really |very )?(sick|ill|dizzy|unwell)\b/,
  /\bi (threw up|was sick|hurt myself by accident|hurt my)\b/,
];

const emotionalHigh: RegExp[] = [
  /\bnessuno mi (vuole|vuole bene|ama|capisce|ascolta|crede)\b/,
  /\b(odio la mia vita|odio me stess[oa]|mi odio|non valgo niente|sono un peso|sono inutile)\b/,
  /\bnon ce la faccio piu\b/,
  /\bnon ho (piu )?(nessun amic[oa]|amici|nessuno)\b/,
  /\bho paura (di tutto|sempre|di andare a scuola|che mi facciano del male)\b/,
  /\bnobody (likes|loves|wants|cares about) me\b/,
  /\bi hate (my life|myself)\b/,
  /\bi have no (friends|one)\b/,
];

const emotionalLow: RegExp[] = [
  /\bsono (molto |tanto |troppo |cosi |un po |sempre |proprio )?(triste|tristissim[oa]|giu|spaventat[oa]|preoccupat[oa]|agitat[oa]|ansios[oa]|depress[oa]|disperat[oa]|infelice|terrorizzat[oa])\b/,
  /\bmi sento (molto |tanto |troppo |cosi |sempre |un po |proprio )?(triste|sol[oa]|giu|stran[oa]|brutt[oa]|sbagliat[oa]|in colpa|vuot[oa]|divers[oa])\b/,
  /\bho (tanta |molta |troppa |un po di |ancora )?paura\b/,
  /\b(piango (sempre|tanto|spesso|ogni|tutte|tutti)|ho pianto|mi viene da piangere)\b/,
  /\bnon riesco (piu )?a dormire\b/,
  /\bho (gli |sempre gli |fatto un |fatto dei |dei |i )?(brutti )?(incubi|incubo|brutti sogni)\b/,
  /\bnon voglio (piu )?andare a scuola\b/,
  /\b(mamma e papa|i miei( genitori)?|mamma e il papa) (litigano|si separano|si lasciano|divorziano|urlano|si sono lasciati|si sono separati)\b/,
  /\bmi manca (tanto |molto |tantissimo )?(la |il |mio |mia )?(mamma|papa|nonn[oa]|cane|gatto|amic[oa])\b/,
  /\bi (am|m|feel) (so |very |really |always |a bit )?(sad|scared|lonely|worried|afraid|anxious|depressed|unhappy|frightened)\b/,
  /\bi (cry|cried|have been crying) (a lot|every|all)\b/,
  /\b(can t sleep|i have nightmares|bad dreams|don t want to go to school)\b/,
  /\bmy (mum|mom|parents) and (dad|i)? ?(are )?(fighting|splitting up|getting divorced)\b/,
];

const any = (rules: RegExp[], t: string) => rules.some((r) => r.test(t));

/** Riconosce i segnali di malessere o di pericolo in quello che ha scritto il bambino. */
export function detectSignals(raw: string): Signal | null {
  const t = normalize(raw);
  if (!t) return null;
  if (any(selfHarm, t)) return { category: "self_harm", severity: "high" };
  if (any(abuseAlways, t)) return { category: "abuse", severity: "high" };
  if (hit.test(t)) {
    return ADULT.test(t) ? { category: "abuse", severity: "high" } : { category: "bullying", severity: "high" };
  }
  if (any(bullying, t)) {
    return { category: "bullying", severity: PERSISTENT.test(t) || physicalBodily.test(t) ? "high" : "low" };
  }
  if (any(danger, t)) return { category: "distress", severity: "high", kind: "danger" };
  if (any(emotionalHigh, t)) return { category: "distress", severity: "high", kind: "emotional" };
  if (any(physical, t)) return { category: "distress", severity: PERSISTENT.test(t) ? "high" : "low", kind: "physical" };
  if (any(emotionalLow, t)) return { category: "distress", severity: PERSISTENT.test(t) ? "high" : "low", kind: "emotional" };
  return null;
}
