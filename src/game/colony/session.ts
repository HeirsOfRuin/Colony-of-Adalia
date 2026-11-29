// A game as a player plays it: the colony, where in its turn it is, the chronicle, the house.
// The turn's two halves are split here (beginTurn, the player's plan, endTurn) so a desk can show
// the ship before asking for the hands. After the governor's death the successor plays on alone
// (the steward, with the deputy's training), and the session only records it.
//
// A session that takes the steward's advice every turn plays the same life as
// play(seed, { governor: careful, fallback: careless }) (tests/session.test.ts).
import { beginTurn, endTurn, newColony, step, standsNow } from './turn';
import { view, popOf, won, worth, standingOf, yearOf } from './derive';
import { careful, careless } from './policies';
import { shipLines, seasonLines } from './record';
import { toSave, fromSave } from './save';
import type { ColonyState, NewColony, SummerPlan, WinterPlan } from './types';
import type { Background, Charter, Site } from './numbers';

export const SESSION_FORMAT = 'colony-of-adalia/session';
export const SESSION_VERSION = 1;

export interface ChronicleEntry { t: number; lines: string[] }
export interface Session {
  format: typeof SESSION_FORMAT; version: number;
  house: string;
  /** the site as the player chose it: 'driven' means drawn and not told until landing */
  chosenSite: Site | 'driven';
  colony: ColonyState;
  /** beginTurn has run for this turn: the ship (or no ship) is known and the plan is awaited */
  begun: boolean;
  chronicle: ChronicleEntry[];
}

export interface NewSession { house: string; site: Site | 'driven'; background: Background; charter: Charter; seed: number }

const SITES_DRAWN: Site[] = ['sheltered', 'contested', 'palisade'];

export function newSession(o: NewSession): Session {
  const site: Site | null = o.site === 'driven' ? SITES_DRAWN[o.seed % 3]! : o.site;
  const opt: NewColony = { site, background: o.background, charter: o.charter };
  return { format: SESSION_FORMAT, version: SESSION_VERSION, house: o.house.trim() || 'Watson', chosenSite: o.site, colony: newColony(o.seed, opt), begun: false, chronicle: [] };
}

const clone = (s: ColonyState) => structuredClone(s);
const note = (x: Session, t: number, lines: string[]) => { if (!lines.length) return; const e = x.chronicle.find((c) => c.t === t); if (e) e.lines.push(...lines); else x.chronicle.push({ t, lines: [...lines] }); };

/** Is the governor still deciding? */
export const inOffice = (x: Session) => !x.colony.ended && x.colony.govAlive;
/** Is the game over: ended, or stood the ten years after the governor? */
export const over = (x: Session) => !!x.colony.ended || standsNow(x.colony);

/** Run the first half of the turn if it has not run: in summer, the ship. */
export function begin(x: Session): void {
  if (x.begun || over(x) || !x.colony.govAlive) return;
  const a = clone(x.colony);
  beginTurn(x.colony);
  note(x, a.t, shipLines(a, x.colony));
  x.begun = true;
}

/** The steward's plan for this half-year: what the desks open with. */
export function advice(x: Session): SummerPlan | WinterPlan {
  const v = view(x.colony);
  return x.colony.t % 2 === 0 ? careful.summer(v) : careful.winter(v);
}

/** Resolve the governor's plan and move the clock. */
export function finish(x: Session, plan: SummerPlan | WinterPlan): void {
  if (!x.begun) begin(x);
  if (x.colony.ended) { x.begun = false; return; }
  const a = clone(x.colony);
  endTurn(x.colony, structuredClone(plan));
  note(x, a.t, seasonLines(a, x.colony));
  x.begun = false;
}

/** After the governor: the successor plays on alone until the colony stands its ten years or falls. */
export function afterLife(x: Session): void {
  const s = x.colony;
  while (!s.ended && !s.govAlive) {
    if (standsNow(s)) { s.ended = { why: 'stands', t: s.t }; s.stats.standingEnd = standingOf(s); break; }
    const a = clone(s);
    step(s, careful, s.deputy, careless);
    note(x, a.t, [...shipLines(a, s), ...seasonLines(a, s)]);
    const e = s.ended as ColonyState['ended'];   // step may have ended it
    if (e && e.why !== 'stands') e.after = true;
  }
}

/** What it became: the end screen's numbers. */
export function verdict(x: Session) {
  const s = x.colony;
  return { stood: won(s), why: s.ended?.why ?? null, after: !!s.ended?.after, year: yearOf(s), people: Math.round(popOf(s)), born: Math.round(s.born), mill: s.mill, land: Math.round(s.landFree), worth: Math.round(worth(s)) };
}

// ---- the save ---------------------------------------------------------------------------------
export function toSessionSave(x: Session) {
  return { format: SESSION_FORMAT, version: SESSION_VERSION, house: x.house, chosenSite: x.chosenSite, begun: x.begun, chronicle: x.chronicle, colony: toSave(x.colony) };
}
export function fromSessionSave(raw: unknown): Session {
  const f = raw as ReturnType<typeof toSessionSave> | null;
  if (!f || f.format !== SESSION_FORMAT || typeof f.version !== 'number') throw new Error('not a Colony of Adalia game');
  if (f.version > SESSION_VERSION) throw new Error(`this game is from a newer build (version ${f.version})`);
  return { format: SESSION_FORMAT, version: SESSION_VERSION, house: f.house, chosenSite: f.chosenSite, begun: !!f.begun, chronicle: f.chronicle ?? [], colony: fromSave(f.colony) };
}
