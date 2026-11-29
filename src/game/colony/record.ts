// The chronicle: what a half-year did, written from its own numbers (game-building rule 8: words
// derive from state). Placeholder words for Phase 2: plain, with the figures, and no names. Nations
// are their ids until the canon sheet names them. Authored scenes replace most of this in Phase 4.
import { ROLES } from './numbers';
import { popOf } from './derive';
import type { ColonyState } from './types';

const n0 = (x: number) => Math.round(x);
const plural = (k: number, one: string, many = one + 's') => `${k} ${k === 1 ? one : many}`;
const ROLE_WORD: Record<(typeof ROLES)[number], string> = {
  surgeon: 'the surgeon', smith: 'the smith', carpenter: 'the master carpenter', captain: 'the captain', interpreter: 'the interpreter',
  minister: 'the minister', husbandman: 'the husbandman', factor: 'the factor',
};

/** Lines for the first half of a turn: the ship, or no ship. `a` is the state before beginTurn. */
export function shipLines(a: ColonyState, b: ColonyState): string[] {
  const L: string[] = [];
  if (b.t === 0) return L;
  const lost = b.stats.lost - a.stats.lost, late = b.inbound.filter((x) => x.late).length - a.inbound.filter((x) => x.late).length;
  if (lost > 0) L.push(lost === 1 ? 'A ship was lost at sea.' : `${lost} ships were lost at sea.`);
  if (late > 0) L.push(late === 1 ? 'A ship is late: she will come next summer, if she comes.' : `${late} ships are late.`);
  if (b.stats.ships > a.stats.ships) {
    const fever = b.stats.feverDead - a.stats.feverDead;
    const came = n0(popOf(b) - popOf(a) + fever);
    const got = (['food', 'powder', 'iron', 'salt', 'goods'] as const).map((k) => [k, n0(b[k] - a[k])] as const).filter(([, q]) => q > 0);
    L.push(`A ship landed${came > 0 ? `: ${plural(came, 'settler')}` : ''}${got.length ? `${came > 0 ? ', and' : ':'} ${got.map(([k, q]) => k === 'food' ? plural(q, 'ration') : k === 'powder' ? `${plural(q, 'keg')} of powder` : `${q} ${k}`).join(', ')}` : ''}.`);
    if (b.stats.namedSent > a.stats.namedSent) L.push(`The backers found ${plural(b.stats.namedSent - a.stats.namedSent, 'settler')} for an empty place.`);
    if (b.stats.feverWaves > a.stats.feverWaves) L.push(`A fever came with her: ${plural(n0(fever), 'death')}.`);
  } else if (!lost) L.push('No ship came.');
  if (b.ended?.why === 'starved') L.push('There are too few left to hold the place.');
  return L;
}

/** Lines for the second half: what the plan and the season did. `a` is the state before endTurn. */
export function seasonLines(a: ColonyState, b: ColonyState): string[] {
  const L: string[] = [], d = (k: keyof ColonyState['stats']) => (b.stats[k] as number) - (a.stats[k] as number);
  const summer = a.t % 2 === 0;
  if (d('starved') >= 0.5) L.push(`${plural(n0(d('starved')), 'person', 'people')} starved.`);
  if (d('feverDead') >= 0.5) L.push(`Fever: ${plural(n0(d('feverDead')), 'death')}.`);
  if (d('nationWaves') > 0) L.push(`Sickness among the nations: ${b.stats.nationWaves - a.stats.nationWaves} struck.`);
  if (summer) {
    const fields = b.fields - a.fields; if (fields > 0) L.push(`New fields broken: ${fields} (now ${b.fields}).`);
    if (b.store > a.store) L.push('A storehouse is finished.');
    if (b.mill && !a.mill) L.push('The powder mill is working: the colony makes its own powder now.');
    if (b.landFree > a.landFree) L.push(`Land ${b.stats.landTaken > a.stats.landTaken ? 'taken' : 'bought'}: room now for ${n0(b.landFree)} people.`);
    if (d('raids') > 0) L.push('The colony raided for corn.');
    if (d('parleys') > 0) L.push(d('truces') > 0 ? 'The envoy won a truce.' : 'The envoy asked for a truce and was refused.');
    if (d('incites') > 0) L.push(`The envoy set one nation against another${d('incitedFights') > 0 ? ', and they fought' : ''}.${d('incitesFound') > 0 ? ' It was found out.' : ''}`);
    if (d('mediations') > 0) L.push('The envoy cooled a feud between two friends.');
    if (d('feudFights') - d('incitedFights') > 0) L.push(`The nations fought among themselves: ${plural(d('feudFights') - d('incitedFights'), 'battle')}.`);
    if (d('calls') > 0) L.push(d('callsRefused') > 0 ? 'The ally called the colony out and was refused.' : 'The ally called the colony out, and was answered.');
    if (!a.pact && b.pact) L.push(`A pact with ${b.pact}${b.pactKind === 'client' ? ', as your client' : ', as equals'}.`);
    if (a.pact && !b.pact) L.push(`The pact with ${a.pact} is broken.`);
    if (d('expeditions') > 0) L.push(d('carried') > 0 ? 'The march carried the town.' : d('routs') > 0 ? 'The march was routed.' : 'The march was stood off.');
    if (b.ended?.why === 'recalled') L.push('The backers have recalled the governor.');
    if (b.ended?.why === 'abandoned') L.push(b.stats.sailedHome ? 'After the dying, they took the ship home. The colony is abandoned.' : 'They took the ship home. The colony is abandoned.');
  } else {
    if (d('kegsHunted') >= 0.5) L.push(`Hunting: ${plural(n0(d('kegsHunted')), 'keg')} of powder spent.`);
    if (d('attacks') > 0) L.push(d('breaches') > 0 ? `An attack broke the wall.` : d('bloody') > 0 ? 'An attack was thrown back with great loss to them.' : 'An attack was thrown back.');
    if (d('killed') >= 0.5) L.push(`Killed this winter: ${n0(d('killed'))}.`);
    if (d('hungryWinters') > 0) L.push('A hungry winter.');
    if (d('demands') > 0) L.push(d('conceded') > 0 ? 'A faction came with a demand, and was given it.' : 'A faction came with a demand, and was refused.');
    if (a.govAlive && !b.govAlive) L.push(b.laidDown ? 'The governor laid down the office.' : 'The governor is dead.');
    if (b.ended?.why === 'mutiny') L.push(`The ${({ gent: 'gentlemen', lab: 'labourers and servants', sold: 'soldiers', fam: 'families' } as const)[b.stats.mutinyBy ?? 'lab']} have risen. ${b.govAlive ? 'The governor is removed.' : 'The successor is removed.'}`);
    if (b.ended?.why === 'overrun') L.push('The colony is overrun.');
  }
  for (const r of ROLES) if (a.named[r] && !b.named[r]) L.push(`Dead: ${ROLE_WORD[r]}.`);
  if (b.ended?.why === 'starved' && !L.some((x) => x.startsWith('There are too few'))) L.push('There are too few left to hold the place.');
  return L;
}
