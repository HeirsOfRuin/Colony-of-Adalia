// The desks (docs/FRAME-desks.md). Placeholder words, no art: Phase 2 of docs/DESIGN.md.
// The screens read the colony's view and its derive.ts functions and compute nothing of their own;
// every number shown is one the turn resolves with. Each desk opens with the steward's plan (the
// careful policy) and the player changes what they will.
//
// Hooks for tools/smoke.mjs: [data-act] title and menu actions; .hud .turn the clock; [data-action]
// the one button that ends the half-year (the first on the page); [data-tab] tabs. Every other
// control uses data-set, so the smoke test's "first [data-action]" is always the season's end.
import { useState } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import {
  N, ITEMS, FACTIONS, ROLES, view, ladingOf, purseOf, previewWork, defenceOf, strengthOf, pressing, popOf, companyWants, yearOf, knowOf,
  newSession, begin, advice, finish, afterLife, over, inOffice, verdict, toSessionSave, fromSessionSave,
  type Session, type SummerPlan, type WinterPlan, type Split, type Stance, type Envoy, type Item, type Faction, type Site, type Background, type Charter, type NationView, type Beats, STANDARD_BEATS,
} from '../game/colony';
import { encodeCode, decodeCode } from '@engine/savecode';
import { STORAGE_OK, lsGet, lsSet } from './storage.js';

const KEY = 'colony-of-adalia.session.v1';
const CODE = 'COLA1.';
const r0 = (x: number) => Math.round(x);
const pct = (x: number) => `${Math.round(x * 100)}%`;
const seasonOf = (t: number) => `${t % 2 === 0 ? 'Summer' : 'Winter'}, year ${Math.floor(t / 2) + 1}`;
const tieWord = (rel: number) => (rel <= N.warBelow ? 'at war with you' : rel < -10 ? 'hostile' : rel < 10 ? 'wary' : rel < N.pactAbove ? 'friendly' : 'close');
const griefWord = (g: number) => (g >= N.mutinyAt ? 'near rising' : g >= N.demandAt ? 'demanding' : g >= 30 ? 'grumbling' : 'content');
const FACTION_WORD: Record<Faction, string> = { gent: 'Gentlemen', lab: 'Labourers and servants', sold: 'Soldiers', fam: 'Families' };
const ITEM_WORD: Record<Item, string> = { powder: 'Powder (kegs)', iron: 'Iron', salt: 'Salt', goods: 'Trade goods', food: 'Rations', spec: 'Tradesmen for empty places', lab: 'Labourers', craft: 'Craftsmen', sold: 'Soldiers', fam: 'Families' };
const ITEM_STEP: Record<Item, number> = { powder: 1, iron: 1, salt: 1, goods: 2, food: 10, spec: 1, lab: 2, craft: 1, sold: 1, fam: 1 };
const JOBS: [keyof Split, string][] = [['food', 'Food'], ['walls', 'Walls'], ['cargo', 'Cargo for home'], ['range', 'Ranging the country'], ['watch', 'The watch']];

function loadSaved(): Session | null {
  const raw = lsGet(KEY);
  if (!raw) return null;
  try { return fromSessionSave(JSON.parse(raw)); } catch { return null; }
}
const save = (x: Session) => lsSet(KEY, JSON.stringify(toSessionSave(x)));
// ?seed=N fixes the colony's seed: the phone smoke test plays a known life with it
const randomSeed = () => { const q = Number(new URLSearchParams(location.search).get('seed')); if (Number.isInteger(q) && q > 0) return q; const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0]! >>> 0; };

// ---- small parts -------------------------------------------------------------------------------
/** a tie, -100..100, drawn from the middle */
function TieMeter({ rel }: { rel: number }) {
  const w = Math.min(50, Math.abs(rel) / 2), left = rel >= 0 ? 50 : 50 - w;
  return <div class="meter tie" role="img" aria-label={`tie ${r0(rel)} of 100`}><span style={{ left: `${left}%`, width: `${w}%`, background: rel <= N.warBelow ? 'var(--alarm)' : rel < -10 ? 'var(--warn)' : rel < N.pactAbove ? 'var(--good)' : 'var(--accent)' }} /></div>;
}
/** a grievance, 0..100, with the demand and mutiny lines marked */
function GriefMeter({ g }: { g: number }) {
  return <div class="meter" role="img" aria-label={`grievance ${r0(g)} of 100`}><span style={{ left: '0', width: `${Math.min(100, g)}%`, background: g >= N.mutinyAt ? 'var(--alarm)' : g >= N.demandAt ? 'var(--warn)' : 'var(--accent)' }} />
    <i class="mark" style={{ left: `${N.demandAt}%` }} /><i class="mark" style={{ left: `${N.mutinyAt}%` }} /></div>;
}
const cardClass = (rel: number) => `card ${rel <= N.warBelow ? 'war' : rel < -10 ? 'hostile' : rel < N.pactAbove ? 'friend' : 'close'}`;
function Row({ k, v, hint }: { k: ComponentChildren; v: ComponentChildren; hint?: ComponentChildren }) {
  return <tr><td>{k}{hint && <small class="hint"> {hint}</small>}</td><td class="num">{v}</td></tr>;
}
function Row2({ k, v, hint }: { k: ComponentChildren; v: ComponentChildren; hint?: ComponentChildren }) {
  return <table class="ledger" style={{ marginBottom: 0 }}><Row k={k} v={v} hint={hint} /></table>;
}
function Stepper({ label, value, onDec, onInc, decOff, incOff, note }: { label: string; value: string; onDec: () => void; onInc: () => void; decOff?: boolean; incOff?: boolean; note?: string }) {
  return <div class="stepper"><span class="lab">{label}{note && <small>{note}</small>}</span>
    <button data-set="dec" aria-label={`less ${label}`} disabled={decOff} onClick={onDec}>−</button><span class="val">{value}</span>
    <button data-set="inc" aria-label={`more ${label}`} disabled={incOff} onClick={onInc}>+</button></div>;
}
function Choice<T extends string>({ value, options, onPick }: { value: T; options: [T, string, string?][]; onPick: (t: T) => void }) {
  return <div class="choices">{options.map(([id, label, why]) => <button data-set={id} class={value === id ? 'on' : ''} disabled={!!why} title={why} onClick={() => onPick(id)}>{label}{why && <small>{why}</small>}</button>)}</div>;
}

// ---- the start ----------------------------------------------------------------------------------
function Start({ onBegin, saved, onContinue }: { onBegin: (x: Session) => void; saved: Session | null; onContinue: () => void }) {
  const [house, setHouse] = useState('');
  const [site, setSite] = useState<Site | 'driven'>('contested');
  const [bg, setBg] = useState<Background>('none');
  const [charter, setCharter] = useState<Charter>(bg === 'merchant' ? 'company' : 'company');
  return <main class="title">
    <h1>Colony of Adalia</h1>
    <p class="lede">{document.querySelector('meta[name="description"]')?.getAttribute('content')}</p>
    {!STORAGE_OK && <p class="warn">This browser is refusing to store anything for this page, so progress will not be kept. Menu, then Save code, still works.</p>}
    <div class="stack">{saved && <button class="primary" data-act="continue" onClick={onContinue}>Continue: the house of {saved.house}, {seasonOf(saved.colony.t)}</button>}</div>
    <h2>A new colony</h2>
    <label class="field">The house's name<input value={house} placeholder="Watson" onInput={(e) => setHouse((e.target as HTMLInputElement).value)} /></label>
    <p class="hint">Codes from Knight of Adalia and House of Adalia come in a later build.</p>
    <h3>Where the ship puts in</h3>
    <Choice value={site} onPick={setSite} options={[['sheltered', 'A sheltered bay: both nations on this shore are curious, not hostile'], ['contested', 'A contested river: one nation wants you here, the other does not'], ['palisade', 'The palisade shore: both nations want you gone'], ['driven', 'Where the ship is driven: you will know at landing']]} />
    <h3>Your house</h3>
    <Choice value={bg} onPick={(b) => { setBg(b); setCharter(b === 'soldier' || b === 'oldHouse' ? 'crown' : 'company'); }} options={[['none', 'A plain start'], ['oldHouse', 'A younger child of an old house: standing, little money'], ['merchant', "A merchant's heir: credit, no name"], ['soldier', 'A soldier of the late wars: the men follow you, the backers do not'], ['disgrace', 'A house in disgrace: sent here to be forgotten']]} />
    <h3>Whose colony</h3>
    <Choice value={charter} onPick={setCharter} options={[['company', "A chartered company's: more ships, sooner, while the cargo pays"], ['crown', "The Crown's: soldiers and powder, and a slow court"]]} />
    <div class="stack"><button class="primary" data-act="new" onClick={() => onBegin(newSession({ house, site, background: bg, charter, seed: randomSeed() }))}>Sail</button></div>
  </main>;
}

// ---- the desks --------------------------------------------------------------------------------
type Tab = 'shore' | 'hands' | 'nations' | 'muster' | 'letter' | 'winter' | 'people' | 'more';

function Shore({ x }: { x: Session }) {
  const s = x.colony, v = view(s), p = pressing(s);
  const now = x.chronicle.filter((c) => c.t === s.t);
  const press: string[] = [];
  if (p.food) press.push('food: less than a turn and a half in the store');
  if (p.war) press.push('a nation is near war with you');
  if (p.land) press.push('the colony is near the edge of the land it may use');
  if (p.backers) press.push("the backers' patience is short");
  if (p.powder) press.push('the magazine is low');
  if (p.temper) press.push('the colony is in a bad temper');
  if (p.fever) press.push('fever');
  return <>
    <h2>The shore{x.chosenSite === 'driven' && s.t === 0 ? `: the ship put in on the ${s.site === 'palisade' ? 'palisade shore' : s.site === 'sheltered' ? 'sheltered bay' : 'contested river'}` : ''}</h2>
    {now.length > 0 ? now.map((c) => c.lines.map((l) => <p>{l}</p>)) : <p class="hint">{s.t === 0 ? 'The ship that brought you rides at anchor. It will carry your first letter home.' : 'Nothing new this season yet.'}</p>}
    <table class="ledger">
      <Row k="People" v={r0(v.pop)} hint={`${r0(v.lab)} labourers, ${r0(v.craft)} craftsmen, ${r0(v.sold)} soldiers, ${r0(v.gent)} gentlemen, ${r0(v.fam)} family`} />
      <Row k="Food" v={r0(v.food)} hint={`rations; the colony eats ${r0(v.pop)} a season`} />
      <Row k="Powder" v={r0(v.powder)} hint="kegs" />
      <Row k="Iron, salt, goods" v={`${r0(v.iron)} · ${r0(v.salt)} · ${r0(v.goods)}`} />
      <Row k="The wall" v={v.walls.toFixed(1)} hint={`stands off ${r0(v.defence)}`} />
      <Row k="Fields" v={v.fields} hint={`the land known: ${pct(knowOf(s))}`} />
      <Row k="The backers' favour" v={r0(v.favour)} hint={`recalled below ${N.recallBelow}, two years running`} />
      <Row k="Morale" v={r0(v.morale)} />
    </table>
    <h3>The nations</h3>
    <table class="ledger">{v.nations.map((n) => <Row k={`${n.id}${n.near ? ' (near)' : ''}`} v={r0(n.rel)} hint={`${tieWord(n.rel)}${n.engaged ? '; at war with a neighbour' : ''}${n.truce ? '; truce' : ''}${s.pact === n.id ? `; your ${s.pactKind === 'client' ? 'client' : 'ally'}` : ''}`} />)}</table>
    <h3>Pressing</h3>
    {press.length ? <ul>{press.map((t) => <li>{t}</li>)}</ul> : <p class="empty">Nothing pressing.</p>}
  </>;
}

function Hands({ x, plan, set }: { x: Session; plan: SummerPlan; set: (p: SummerPlan) => void }) {
  const s = x.colony, sp = plan.split, w = previewWork(s, sp, plan.press);
  const others = (k: keyof Split) => JOBS.filter(([j]) => j !== k).reduce((q, [j]) => q + (sp[j] || 0), 0);
  const adj = (k: keyof Split, d: number) => {
    const val = Math.max(0, Math.min(1 - others(k), (sp[k] || 0) + d));
    const next = { ...sp, [k]: val }; next.build = Math.max(0, 1 - JOBS.reduce((q, [j]) => q + (next[j] || 0), 0));
    set({ ...plan, split: next });
  };
  const eat = popOf(s), after = s.food - eat + w.food, want = companyWants(yearOf(s), popOf(s));
  return <>
    <h2>The hands</h2>
    <p class="hint">{r0(w.hands)} hands this summer. The steward's shares are set; building takes what is left. Figures are for an ordinary summer.</p>
    {JOBS.map(([k, label]) => <Stepper label={label} value={pct(sp[k] || 0)} onDec={() => adj(k, -0.05)} onInc={() => adj(k, 0.05)} decOff={(sp[k] || 0) <= 0} incOff={(sp.build || 0) <= 0} />)}
    <p>Building: {pct(sp.build)} of the hands, {w.build.toFixed(1)} points.</p>
    {(sp.build || 0) <= 0 && <p class="hint">Every hand is spoken for, so no job can be raised: lower one first, and the hands go to building until you set them elsewhere.</p>}
    <table class="ledger">
      <Row k="Food grown" v={r0(w.food)} hint={`the store after the summer's eating: about ${r0(after)}; the winter needs ${r0(eat)}`} />
      <Row k="The wall after" v={w.walls.toFixed(1)} />
      <Row k="Cargo for home" v={r0(s.cargo + w.cargo)} hint={`the company wants ${r0(want)} this year`} />
      <Row k="The country ranged" v={pct(w.range)} />
      {s.nations.some((n) => n.rel < N.warBelow && !n.truce && !n.engaged) && <Row k="The field covered" v={pct(w.cover)} hint="a hostile neighbour picks off hands at the plough where the watch is thin" />}
    </table>
    {w.overworked && <p class="warn">More than a third of the hands on walls and watch: the labourers will grumble.</p>}
    <h3>What to build</h3>
    <Choice value={plan.build} onPick={(b) => set({ ...plan, build: b })} options={[['fields', 'Fields'], ['store', 'A storehouse', s.store >= N.storeMax ? 'there are enough' : undefined], ['mill', 'A powder mill', s.mill ? 'it is built' : s.craft < N.millCraft ? `needs ${N.millCraft} craftsmen` : undefined]]} />
    <h3>The gentlemen</h3>
    <Choice value={plan.press ? 'yes' : 'no'} onPick={(c) => set({ ...plan, press: c === 'yes' })} options={[['no', 'Leave them be'], ['yes', 'Press them to dig: more hands, and their grievance']]} />
  </>;
}

function Nations({ x, plan, set }: { x: Session; plan: SummerPlan; set: (p: SummerPlan) => void }) {
  const s = x.colony, v = view(s);
  const stance = (n: NationView, st: Stance) => set({ ...plan, stance: { ...plan.stance, [n.id]: st } });
  // the envoy in two steps: which errand, then whom (Phase 3: the list of every pair was twelve buttons)
  const e = plan.envoy;
  const kind = e?.kind ?? 'none';
  const setEnvoy = (n: Envoy | undefined) => set({ ...plan, envoy: n });
  const payWith = (): 'goods' | 'powder' => (s.goods >= N.inciteGoods ? 'goods' : 'powder');
  const parleyWhy = (n: NationView) => (n.rel >= N.warBelow + 10 ? 'not at or near war with you' : n.truce ? 'a truce holds' : s.goods < N.parleyGoods ? `needs ${N.parleyGoods} goods` : undefined);
  const inciteWhy = (n: NationView) => (n.rel < N.inciteAbove ? 'will not receive your envoy' : s.goods < N.inciteGoods && s.powder < N.inciteKegs ? 'nothing to pay with' : undefined);
  const mediateWhy = (n: NationView) => (n.rel < 0 ? 'does not trust you enough' : s.goods < N.mediateGoods ? `needs ${N.mediateGoods} goods` : undefined);
  const others = (a: string) => v.nations.filter((n) => n.id !== a);
  const firstOK = (why: (n: NationView) => string | undefined) => v.nations.find((n) => !why(n));
  const pickKind = (k: string) => {
    if (k === 'none') return setEnvoy(undefined);
    if (k === 'parley') { const n = firstOK(parleyWhy); return setEnvoy(n ? { kind: 'parley', a: n.id } : undefined); }
    if (k === 'incite') { const b = [...v.nations].sort((p, q) => p.rel - q.rel)[0]!, a = others(b.id).find((n) => !inciteWhy(n)); return setEnvoy(a ? { kind: 'incite', a: a.id, b: b.id, pay: payWith() } : undefined); }
    const a = firstOK(mediateWhy), b = a && others(a.id).find((n) => !mediateWhy(n)); setEnvoy(a && b ? { kind: 'mediate', a: a.id, b: b.id } : undefined);
  };
  return <>
    <h2>The nations</h2>
    {v.nations.map((n) => <section class={cardClass(n.rel)}>
      <h3>{n.id} <small>{n.near ? 'on your doorstep' : 'a few days inland'}</small></h3>
      <TieMeter rel={n.rel} />
      <p>Tie {r0(n.rel)}: {tieWord(n.rel)}. {r0(n.pop)} people{n.grudge >= 1 ? `, a grudge of ${r0(n.grudge)}` : ''}{n.guns >= 1 ? `, ${r0(n.guns)} kegs of your powder` : ''}. They could send {r0(n.strength)} against your wall.</p>
      <p class="hint">Feuds: {Object.entries(n.feuds).map(([o, f]) => `${o} ${r0(f)}`).join(', ')}{n.engaged ? '. At war with a neighbour now.' : ''}{n.truce ? '. A truce with you holds.' : ''}</p>
      <Choice value={plan.stance[n.id] ?? 'ignore'} onPick={(st) => stance(n, st)} options={[
        ['trade', n.rel < N.tradeAbove ? `Trade: they will not yet, so a gift (${N.giftCost} goods)` : 'Trade'],
        ['ally', s.pact === n.id ? 'Keep the pact' : 'A pact', s.pact && s.pact !== n.id ? 'you have a pact already' : !s.pact && n.rel < N.pactAbove ? `needs a tie of ${N.pactAbove}` : undefined],
        ['raid', 'Raid for corn: they will not forget'],
        ['ignore', 'Leave them be']]} />
    </section>)}
    <Stepper label="Goods to each nation you trade with" value={plan.tradeGoods.toFixed(1)} onDec={() => set({ ...plan, tradeGoods: Math.max(0, plan.tradeGoods - 1) })} onInc={() => set({ ...plan, tradeGoods: plan.tradeGoods + 1 })} note={`a season wins a tie only if it keeps pace with the colony: ${v.friendshipPrice.toFixed(1)} a year, shared`} />
    <h3>A pact, when you make one</h3>
    <Choice value={plan.pactKind} onPick={(k) => set({ ...plan, pactKind: k })} options={[['equal', 'As equals: answer their calls, and they march for you in turn'], ['client', 'As your client: arm them, send them in front, take the land. They resent it']]} />
    <h3>Their sick</h3>
    <Choice value={plan.share ? 'yes' : 'no'} onPick={(c) => set({ ...plan, share: c === 'yes' })} options={[['yes', 'Nurse them, and ask for their healers'], ['no', 'Keep to your own']]} />
    <h3>The envoy: one errand this summer</h3>
    <Choice value={kind} onPick={pickKind} options={[['none', 'No errand'],
      ['parley', `Parley for a truce (${N.parleyGoods} goods)`, firstOK(parleyWhy) ? undefined : v.nations.some((n) => n.rel < N.warBelow + 10 && !n.truce) ? `needs ${N.parleyGoods} goods` : 'no nation is at or near war with you'],
      ['incite', `Set one nation against another (${N.inciteGoods} goods or ${N.inciteKegs} kegs)`, v.nations.some((n) => !inciteWhy(n)) ? undefined : v.nations.some((n) => n.rel >= N.inciteAbove) ? `nothing to pay with: needs ${N.inciteGoods} goods or ${N.inciteKegs} kegs` : 'no nation will receive your envoy'],
      ['mediate', `Make peace between two friends (${N.mediateGoods} goods)`, v.nations.filter((n) => !mediateWhy(n)).length >= 2 ? undefined : v.nations.filter((n) => n.rel >= 0).length < 2 ? 'needs two nations that trust you' : `needs ${N.mediateGoods} goods`]]} />
    {e?.kind === 'parley' && <><p class="hint">With whom?</p><Choice value={e.a} onPick={(a) => setEnvoy({ kind: 'parley', a })} options={v.nations.map((n) => [n.id, `${n.id} (tie ${r0(n.rel)}${n.grudge >= 1 ? `, grudge ${r0(n.grudge)}` : ''}${n.beaten ? ', lately beaten: they will listen' : ''})`, parleyWhy(n)] as [string, string, string?])} /></>}
    {e?.kind === 'incite' && <><p class="hint">Against whom?</p><Choice value={e.b} onPick={(b) => { const a = e.a === b ? others(b).find((n) => !inciteWhy(n))?.id : e.a; setEnvoy(a ? { ...e, a, b } : undefined); }} options={v.nations.map((n) => [n.id, `${n.id} (tie ${r0(n.rel)}; could send ${r0(n.strength)})`] as [string, string])} />
      <p class="hint">Whom do you send the envoy to, with gifts and tales about {e.b}?</p><Choice value={e.a} onPick={(a) => setEnvoy({ ...e, a })} options={others(e.b).map((n) => [n.id, `${n.id} (their feud with ${e.b}: ${r0(n.feuds[e.b]!)}${n.rel < -10 ? '; another enemy of yours' : ''})`, inciteWhy(n)] as [string, string, string?])} />
      <Choice value={e.pay} onPick={(pay) => setEnvoy({ ...e, pay })} options={[['goods', `Pay in goods (${N.inciteGoods})`, s.goods < N.inciteGoods ? 'not enough goods' : undefined], ['powder', `Pay in powder (${N.inciteKegs} kegs): it arms them`, s.powder < N.inciteKegs ? 'not enough powder' : undefined]]} />
      <p class="hint">A hot feud makes a fight likelier this summer. Found out, {e.b} turns harder against you.</p></>}
    {e?.kind === 'mediate' && <><p class="hint">Between whom?</p><Choice value={e.a} onPick={(a) => setEnvoy({ ...e, a, b: e.b === a ? others(a).find((n) => !mediateWhy(n))?.id ?? e.b : e.b })} options={v.nations.map((n) => [n.id, n.id, mediateWhy(n)] as [string, string, string?])} />
      <Choice value={e.b} onPick={(b) => setEnvoy({ ...e, b })} options={others(e.a).map((n) => [n.id, `${n.id} (their feud with ${e.a}: ${r0(n.feuds[e.a]!)})`, mediateWhy(n)] as [string, string, string?])} /></>}
  </>;
}

function Muster({ x, plan, set }: { x: Session; plan: SummerPlan; set: (p: SummerPlan) => void }) {
  const s = x.colony, v = view(s);
  const targets = v.nations.filter((n) => n.rel < N.warBelow);
  return <>
    <h2>The muster</h2>
    <p>Behind the wall the colony can stand off {r0(defenceOf(s))}{s.pact ? ', with your ally\'s men besides' : ''}. In the field it can put up {r0(v.force)}.</p>
    <table class="ledger">{s.nations.map((n) => <Row k={n.id} v={r0(strengthOf(n))} hint={n.rel < N.warBelow ? 'at war with you: this is what could come' : 'what they could send, if they turned'} />)}</table>
    <h3>A march (5 kegs)</h3>
    {targets.length === 0 && <p class="empty">No nation is at war with you, so there is no one to march on.</p>}
    <Choice value={plan.expedition ?? 'none'} onPick={(t) => set({ ...plan, expedition: t === 'none' ? undefined : t })} options={[['none', 'No march'], ...targets.map((n) => [n.id, `March on a town of ${n.id}: you ${r0(v.force)}${n.allyMarch ? ` and your ally ${r0(n.allyMarch)}` : ''}, they about ${r0(n.home)}${s.range < 1 ? ' (as you reckon it: the country is not all ranged)' : ''}`, s.powder < N.expeditionKegs ? `needs ${N.expeditionKegs} kegs` : undefined] as [string, string, string?])]} />
    {plan.expedition && <Beats3 x={x} plan={plan} set={set} />}
    {s.pact && s.pactKind !== 'client' && <><h3>If your ally calls you out</h3><Choice value={plan.answerCall ? 'yes' : 'no'} onPick={(c) => set({ ...plan, answerCall: c === 'yes' })} options={[['yes', `Answer: ${N.callKegs} kegs and men; they owe you a march`], ['no', 'Refuse: the pact ends']]} /></>}
    {s.pact && s.pactKind !== 'client' && <><h3>If your ally names a tribute</h3><Choice value={plan.payTribute ? 'yes' : 'no'} onPick={(c) => set({ ...plan, payTribute: c === 'yes' })} options={[['yes', `Pay it (${N.tribute} goods)`], ['no', 'Refuse it']]} /></>}
  </>;
}

/** The march in three beats (docs/FRAME-war.md section 5). Each order says what it does and costs, never what will happen. */
function Beats3({ x, plan, set }: { x: Session; plan: SummerPlan; set: (p: SummerPlan) => void }) {
  const s = x.colony, b: Beats = plan.beats ?? STANDARD_BEATS, n = view(s).nations.find((q) => q.id === plan.expedition);
  const put = (p: Partial<Beats>) => set({ ...plan, beats: { ...b, ...p } });
  const canStealth = s.range >= N.stealthRange || (n?.allyMarch ?? 0) > 0;
  return <>
    <h3>The approach</h3>
    <Choice value={b.approach} onPick={(approach) => put({ approach })} options={[['force', 'In force: drums and colours, no surprise. Far outmatched, they may ask terms before a shot, if terms are what you came for'], ['stealth', 'By stealth: surprise counts for much, unless you are found on the way', canStealth ? undefined : `needs the country ${pct(N.stealthRange)} ranged, or an ally's guide`]]} />
    <h3>The meeting</h3>
    <Choice value={b.meeting} onPick={(meeting) => put({ meeting })} options={[['volley', `Volley and hold: ${N.expeditionKegs} kegs, few dead`], ['steel', `Close with steel: ${N.steelKegs} kegs, twice the dead`], ['fallBack', 'Fall back: give up the object and keep the men; they will have seen you flinch']]} />
    <h3>The morning after, if it is carried</h3>
    <Choice value={b.after} onPick={(after) => put({ after })} options={[['press', `Press it: burn the corn, take up to ${N.carriedCorn} rations; the grudge is long`], ['terms', `Offer terms: a tribute of ${N.termsGoods} goods, no corn; half the grudge`], ['withdraw', 'Withdraw: no plunder, the least grudge']]} />
  </>;
}

function Letter({ x, plan, set }: { x: Session; plan: SummerPlan; set: (p: SummerPlan) => void }) {
  const s = x.colony, price = N.price[s.charter], L = plan.letter;
  const load = ladingOf(s, s.shipHere ? L : null);
  const cost = ITEMS.reduce((q, k) => q + Math.max(0, L[k] || 0) * price[k], 0);
  const budget = purseOf(s);
  const adj = (k: Item, d: number) => set({ ...plan, letter: { ...L, [k]: Math.max(0, (L[k] || 0) + d) } });
  return <>
    <h2>The letter home</h2>
    {!s.shipHere && <p class="warn">No ship is here to carry a letter. The backers will load what they think fit.</p>}
    <p class="hint">What you ask for lands a year from now at the soonest. The purse this year: {r0(budget)}; asked: {r0(cost)}. The backers fill the letter in this order until the money is gone.</p>
    {ITEMS.map((k) => <Stepper label={ITEM_WORD[k]} value={`${r0(L[k] || 0)}`} note={`${price[k]} each; they will load ${r0(load[k] || 0)}`} onDec={() => adj(k, -ITEM_STEP[k])} onInc={() => adj(k, ITEM_STEP[k])} decOff={!(L[k]! > 0)} />)}
    <p class="hint">Gentlemen come unasked, and craftsmen asked for are found one time in {r0(1 / N.craftFound * 10) / 10}: they will load {r0(load.gent || 0)} gentlemen.</p>
  </>;
}

function Winter({ x, plan, set }: { x: Session; plan: WinterPlan; set: (p: WinterPlan) => void }) {
  const s = x.colony, v = view(s), maxHunt = popOf(s) * N.huntKegsPerHead;
  const top = [...FACTIONS].filter((f) => s[f] >= 3).sort((a, b) => s.griev[b] - s.griev[a])[0];
  return <>
    <h2>The winter</h2>
    <p>The store holds {r0(s.food)} rations; the winter needs {r0(popOf(s) * (plan.ration === 'short' ? N.shortRation : 1))}. The magazine holds {r0(s.powder)} kegs.</p>
    <Stepper label="Kegs to hunting" value={`${r0(Math.min(plan.hunt, maxHunt))}`} note={`each keg brings about ${r0(N.huntFoodPerKeg * (1 + 0.5 * s.range))} rations; at most ${r0(maxHunt)} can be used`} onDec={() => set({ ...plan, hunt: Math.max(0, Math.min(plan.hunt, maxHunt) - 1) })} onInc={() => set({ ...plan, hunt: Math.min(maxHunt, plan.hunt + 1) })} decOff={plan.hunt <= 0} incOff={plan.hunt >= maxHunt} />
    <Stepper label="Corn to buy" value={`${r0(plan.buyCorn)}`} note="from nations above a tie of -10, for goods" onDec={() => set({ ...plan, buyCorn: Math.max(0, plan.buyCorn - 10) })} onInc={() => set({ ...plan, buyCorn: plan.buyCorn + 10 })} decOff={plan.buyCorn <= 0} />
    <h3>Rations</h3>
    <Choice value={plan.ration} onPick={(r) => set({ ...plan, ration: r })} options={[['full', 'Full'], ['short', `Short: a quarter less, and the labourers suffer`]]} />
    <h3>Whom you hear this winter</h3>
    <Choice value={plan.attend} onPick={(a) => set({ ...plan, attend: a })} options={[['colony', 'The colony as a whole'], ...FACTIONS.filter((f) => s[f] >= 1).map((f) => [`faction:${f}`, `${FACTION_WORD[f]} (${griefWord(s.griev[f])})`] as [WinterPlan['attend'], string]), ['deputy', `Your deputy: training ${pct(s.deputy)}`], ['health', 'Your own health']]} />
    <h3>If a faction comes with a demand</h3>
    {top && s.griev[top] >= N.demandAt - 15 ? FACTIONS.filter((f) => s[f] >= 3).map((f) => { const c = N.concede[f]; const ask = [c.goods && `${c.goods} goods`, c.powder && `${c.powder} kegs`, c.land && `land for ${c.land}`].filter(Boolean).join(', ');
      return <><p>{FACTION_WORD[f]}: grievance {r0(s.griev[f])}, would ask {ask}.</p><Choice value={plan.concede[f] ? 'yes' : 'no'} onPick={(c2) => set({ ...plan, concede: { ...plan.concede, [f]: c2 === 'yes' } })} options={[['yes', 'Grant it'], ['no', 'Refuse it']]} /></>; })
      : <p class="empty">No faction is near making a demand (they come at {N.demandAt}).</p>}
    <p class="hint">Nations at war with you come in winter: the wall stands off {r0(v.defence)}.</p>
  </>;
}

function People({ x }: { x: Session }) {
  const s = x.colony;
  return <>
    <h2>The people</h2>
    <h3>The named few</h3>
    <table class="ledger">{ROLES.map((r) => <Row k={r[0]!.toUpperCase() + r.slice(1)} v={s.named[r] ? 'here' : 'empty'} hint={s.named[r] ? undefined : 'ask the letter for tradesmen'} />)}</table>
    <h3>The factions</h3>
    {FACTIONS.map((f) => <div><Row2 k={FACTION_WORD[f]} v={r0(s.griev[f])} hint={`${r0(s[f])} people; ${griefWord(s.griev[f])}`} /><GriefMeter g={s.griev[f]} /></div>)}
    <p class="hint">A faction at {N.demandAt} comes with a demand; at {N.mutinyAt}, if it is {pct(N.mutinyWeight)} of the colony or more, it may rise.</p>
    <h3>Your deputy</h3>
    <p>{s.deputy > 0 ? `Trained ${pct(s.deputy)}. When you are gone, the successor decides as you would that often.` : 'No deputy trained yet. Hear your deputy in winter to train one.'}</p>
  </>;
}

function More({ x, onQuit, onLoad, note }: { x: Session; onQuit: () => void; onLoad: (x: Session) => void; note: (t: string) => void }) {
  return <>
    {x.colony.govAlive && x.colony.t % 2 === 0 && <People x={x} />}
    <h2>The chronicle</h2>
    {x.chronicle.length ? <ol class="journal">{[...x.chronicle].reverse().map((c) => <li><strong>{seasonOf(c.t)}</strong>: {c.lines.join(' ')}</li>)}</ol> : <p class="empty">Empty so far: every season is written here.</p>}
    <h2>Menu</h2>
    <div class="stack">
      <button data-act="code" onClick={async () => { const c = await encodeCode(CODE, toSessionSave(x)); try { await navigator.clipboard.writeText(c); note('Save code copied.'); } catch { note(c); } }}>Save code (copy)</button>
      <button data-act="load-code" onClick={async () => { const t = prompt('Paste a save code'); if (!t) return; try { onLoad(fromSessionSave(await decodeCode(CODE, t.trim()))); } catch (e) { note(`That code did not load: ${(e as Error).message}`); } }}>Load a save code</button>
      <button data-act="quit" onClick={onQuit}>Back to the title</button>
    </div>
    <p class="hint">Saves live in this browser on this device. A save code moves a game to another.</p>
    <h3>Notes</h3>
    <p class="hint">Sickness in this game is softer than it was. In the real colonies of the Americas, new sicknesses emptied whole nations; here they come in waves both ways and end nobody. That is a choice, not history.</p>
    <p class="hint">Every number in the colony is tuned for play, not taken from a source.</p>
  </>;
}

function End({ x }: { x: Session }) {
  const v = verdict(x);
  const why: Record<string, string> = { stands: 'The colony outlasted you.', recalled: 'The backers recalled you.', mutiny: 'Your own people rose.', abandoned: 'They took the ship home.', starved: 'Too few were left to hold the place.', overrun: 'The colony was overrun.' };
  return <>
    <h2>The end</h2>
    <p class={`verdict ${v.stood ? 'stood' : 'fell'}`}>{v.stood ? 'It stood' : 'It fell'}</p>
    <p>{why[v.why ?? ''] ?? ''}{v.after && !v.stood ? ' It did not outlast you by the ten years.' : ''}</p>
    <table class="ledger"><Row k="Year" v={v.year + 1} /><Row k="People" v={v.people} /><Row k="Born there" v={v.born} /><Row k="Land" v={v.land} hint="people it has leave to hold" /><Row k="Makes its own powder" v={v.mill ? 'yes' : 'no'} /></table>
  </>;
}

// ---- the app ----------------------------------------------------------------------------------
export function App() {
  const [x, setX] = useState<Session | null>(null);
  const [tab, setTab] = useState<Tab>('shore');
  const [plan, setPlan] = useState<SummerPlan | WinterPlan | null>(null);
  const [planT, setPlanT] = useState(-1);
  const [msg, setMsg] = useState<string | null>(null);
  const [, redraw] = useState(0);

  const commit = (n: Session) => { if (inOffice(n)) begin(n); save(n); setX(n); setPlan(null); setPlanT(-1); redraw((k) => k + 1); };

  if (!x) { const saved = loadSaved(); return <Start saved={saved} onContinue={() => saved && commit(saved)} onBegin={(n) => { setTab('shore'); commit(n); }} />; }

  const s = x.colony, summer = s.t % 2 === 0, alive = inOffice(x), done = over(x);
  const tabs: [Tab, string][] = done || !alive ? [['shore', 'Shore'], ['more', 'More']] : summer
    ? [['shore', 'Shore'], ['hands', 'Hands'], ['nations', 'Nations'], ['muster', 'Muster'], ['letter', 'Letter'], ['more', 'More']]
    : [['shore', 'Shore'], ['winter', 'Winter'], ['people', 'People'], ['more', 'More']];
  const cur = tabs.some(([t]) => t === tab) ? tab : 'shore';
  // the plan on the desks: the player's edits for this turn, or else the steward's advice, worked out now
  const live = alive && !done ? (plan && planT === s.t ? plan : advice(x)) : null;
  const setLive = (p: SummerPlan | WinterPlan) => { setPlan(p); setPlanT(s.t); };
  const endSeason = () => { if (!live) return; try { finish(x, live); commit(x); setTab('shore'); window.scrollTo(0, 0); } catch (e) { setMsg((e as Error).message); } };
  const sp = live as SummerPlan, wp = live as WinterPlan;
  const ready = !!live;
  return <>
    <header class="hud"><span class="turn">{done ? `The end, year ${Math.floor(s.t / 2) + 1}` : seasonOf(s.t)}</span><span class="house">The house of {x.house}</span></header>
    {msg && <p class="banner">{msg} <button data-set="ok" onClick={() => setMsg(null)}>OK</button></p>}
    <div class="bar">
      {done ? <button class="primary" data-act="new" onClick={() => setX(null)}>Play again</button>
        : !alive ? <button class="primary" data-action="after" onClick={() => { afterLife(x); commit(x); setTab('shore'); }}>The governor is gone: watch the ten years after</button>
          : <button class="primary" data-action="end" disabled={!ready} onClick={endSeason}>{summer ? 'End the summer' : 'End the winter'}</button>}
      {alive && !done && <small class="hint">The steward's plan is set on every desk; change what you will.</small>}
    </div>
    <main class="panel">
      {done && cur === 'shore' && <End x={x} />}
      {!done && cur === 'shore' && <Shore x={x} />}
      {ready && summer && cur === 'hands' && <Hands x={x} plan={sp} set={setLive} />}
      {ready && summer && cur === 'nations' && <Nations x={x} plan={sp} set={setLive} />}
      {ready && summer && cur === 'muster' && <Muster x={x} plan={sp} set={setLive} />}
      {ready && summer && cur === 'letter' && <Letter x={x} plan={sp} set={setLive} />}
      {ready && !summer && cur === 'winter' && <Winter x={x} plan={wp} set={setLive} />}
      {!summer && cur === 'people' && <People x={x} />}
      {cur === 'more' && <More x={x} note={setMsg} onQuit={() => setX(null)} onLoad={(n) => { commit(n); setTab('shore'); }} />}
    </main>
    <nav class="tabs">{tabs.map(([t, label]) => <button data-tab={t} class={cur === t ? 'on' : ''} onClick={() => setTab(t)}>{label}</button>)}</nav>
  </>;
}
