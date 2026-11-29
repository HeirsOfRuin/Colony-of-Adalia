# Frame: the desks (Phase 2)

Status: **built on the author's "Go ahead" (2026-11-29)** to `DESIGN.md`
section 13, Phase 2: "the screens of section 7 with placeholder words, no art".
It draws the approved screen list (section 7) and adds nothing to the game's
scope. The look is not designed here; that is Phase 3 (calibration).

## The request

The author, 2026-11-29, shown Phase 1 and the recommendation that Phase 2 is
next: "Go ahead". The exit `DESIGN.md` set: "The bot and a person can each play
a whole life on a phone; smoke clean".

## The problem

The colony's rules ask a governor for about twenty decisions a summer and five
a winter: the hands, a stance to each of four nations, the envoy, a march, the
letter, the building, whom to hear, what to grant. Asked one by one, that is
the micromanagement the author ruled out ("real threats, but not to the point
of micromanagement"). Left out, the player is not governing.

## The design rule

**The steward proposes, the governor disposes.** Every desk opens already
filled with the plan the reference governor (the careful policy the gate
measures) would make this half-year, and says so. The player changes what they
care about and ends the season. A player who changes nothing plays exactly the
careful policy's life (a test proves it); a player who changes everything plays
their own. The steward is the bot, not a second rule.

And the rules of the workshop that this phase is built on:

- **One derivation.** Every number on a desk comes from `src/game/colony/derive.ts`,
  the same function the turn resolves with: what the ship will carry
  (`ladingOf`), what the hands will grow and build (`yieldsOf`), what the wall
  can stand off (`defenceOf`), what a nation can send (`strengthOf`), what a town
  can put up as the governor reckons it (`reckonedHome`).
- **Correct but silent is broken.** Every empty or locked choice says why and
  what would open it.
- **Words derive from state.** The chronicle's lines are written from the
  turn's own numbers. No authored prose, no names: nations are `n1`, `n2`, `f1`,
  `f2` until the canon sheet exists.

## The desks

Summer (the sailing season), in the order the turn takes them:

| Desk | Shows | Decides |
|---|---|---|
| **Shore** | Season, year, people by class, stores, magazine, wall, the backers' favour, the four nations' ties, what is pressing | (nothing: the summary) |
| **Ship** | What landed against what was asked, or that no ship came; who came; what is still at sea | (nothing) |
| **Hands** | Six jobs as shares; building takes what is left. The expected harvest (with an ordinary summer), walls, cargo against what the backers want | Shares; what to build; whether to press the gentlemen |
| **Neighbours** | Each nation: tie, grudge, people, whether near, its feuds, what it can send | A stance to each; goods to trade; the envoy's errand; whether to nurse their sick; the pact's kind |
| **Muster** | The wall against each nation; the field force and an ally's men against a town as reckoned | A march, or none; whether to answer an ally's call; whether to pay a tribute |
| **Letter** | Each item asked for, its price, the purse, and what the backers will load (the same function the ship uses) | Quantities |

Winter (nothing comes): **Shore**, **Winter** (hunting, corn, rations, whom to
hear, what to grant a faction that comes with a demand), **People** (the eight
named places, the four factions' grievances, the deputy).

Always: **Chronicle** (what happened, by turn, written from the numbers) and
**Menu** (save code, load, title, the notes: the statement that sickness here
is softer than it was).

After the governor's death: **the ten years after**, played by his successor
(the steward with the deputy's training), year by year, as chronicle. Then the
end: whether it stood, and what it became.

The start: the house's name, the landing site (sheltered, contested, palisade,
or where the ship is driven), the background, the charter. Codes from the
earlier games are Phase 5.

## What will be measured

- A session that takes every piece of the steward's advice plays the same life
  as `play()` with the careful policy, end state for end state (a test).
- The fingerprint does not move: the turn's split into begin and end is a
  neutral refactor.
- The phone smoke test plays a whole life through the page at 390 px, every
  tab renders with no raw tokens and no sideways scroll, and a reload keeps the
  game.

## What was measured (2026-11-29)

- **The steward's life is the bot's life.** A session that takes every piece of
  the steward's advice ends in the same state as `play()` with the careful
  policy, compared as JSON, on six seeds (`tests/session.test.ts`); with a save
  and reload in the middle of every turn as well, on one.
- **The split is neutral.** The turn's begin and end, the move of the ship's
  lading and the summer's work into `derive.ts`, and the move of the policies
  into the game: `npm run fingerprint` unchanged (25 arms x 30 seeds) after each.
- **A whole life on a phone.** The smoke test plays seed 42 on the contested
  river through the page at 390 px: 10 seasons, every summer desk checked (no
  sideways scroll, no raw tokens), a reload, then on to the end screen: 61
  clicks in all, "It stood" in year 41.
- **Looked at.** Every desk, summer and winter, screenshotted at phone size and
  read. Three faults found and fixed that no test had caught: six tabs needed
  461 px, so the phone zoomed out and the tab bar fell off the screen; figures
  wrapped mid-number; the hands' + buttons were all off when every hand was
  spoken for, with no word why.

## Known, not fixed in Phase 2

- The envoy lists every pair it could set against each other: up to twelve
  buttons. A picker in two steps (whom, against whom) belongs to the
  calibration round, with the look.
- No scene is shown: the chronicle's plain lines stand where scenes will go
  (Phase 4, after the canon sheet).
- The start offers no codes yet (Phase 5).
