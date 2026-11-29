// The session (what a player plays) against play() (what the gate measures): a player who takes the
// steward's advice every turn lives the careful policy's life, end state for end state.
import { describe, expect, it } from 'vitest';
import { newSession, begin, advice, finish, afterLife, over, inOffice, toSessionSave, fromSessionSave, play, verdict } from '../src/game/colony';
import { careful, careless } from '../src/game/colony/policies';

function playSession(seed: number, viaSave = false) {
  let x = newSession({ house: 'Test', site: 'contested', background: 'none', charter: 'company', seed });
  while (inOffice(x)) {
    begin(x);
    if (viaSave) x = fromSessionSave(JSON.parse(JSON.stringify(toSessionSave(x))));
    if (x.colony.ended) break;
    finish(x, advice(x));
    if (viaSave) x = fromSessionSave(JSON.parse(JSON.stringify(toSessionSave(x))));
  }
  if (!over(x)) afterLife(x);
  return x;
}

describe('the session', () => {
  for (const seed of [1, 7, 7920, 15839, 23758, 31677]) {
    it(`takes the steward's advice and lives the careful life (seed ${seed})`, () => {
      const x = playSession(seed);
      const ref = play(seed, { governor: careful, fallback: careless, site: 'contested' });
      expect(JSON.stringify(x.colony)).toBe(JSON.stringify(ref));
      expect(over(x)).toBe(true);
      expect(x.chronicle.length).toBeGreaterThan(0);
      expect(verdict(x).why).toBe(ref.ended!.why);
    });
  }
  it('survives a save and reload in the middle of every turn', () => {
    expect(JSON.stringify(playSession(7, true).colony)).toBe(JSON.stringify(playSession(7).colony));
  });
  it('writes the chronicle in words, with no raw tokens', () => {
    const text = playSession(15839).chronicle.flatMap((c) => c.lines).join('\n');
    expect(text).not.toMatch(/undefined|NaN|\[object|\{[a-z_.]+\}/);
  });
});
