# Frame: the look, and calibration without scenes (Phase 3, part one)

Status: **built on the author's "Go ahead" (2026-11-29)**, for the author's
verdict. Phase 3 in `DESIGN.md` is a style tile, three scenes at full polish,
one fight in three beats and the letter screen, ending in "the author's verdict
on voice, look, density, option count". The scenes wait for the canon sheet
(nothing is named before it), so this part does what can be done without
names: the look, the fight in three beats, and the two desks the Phase 2 frame
said were too long.

## The request

The author, 2026-11-29, shown Phase 2 and the recommendation "the look first,
so no scene has to be rewritten": "Go ahead".

## The look: the ship's log

**Rule: it must look nothing like Knight of Adalia,** whose engine it shares.
Knight of Adalia is warm parchment (`#f4efe4`), a book serif, a rust accent.

| | Colony of Adalia |
|---|---|
| Idea | A ship's log and a sea chart: cool, ruled, figures first |
| Night (the default) | Sea-slate `#0e1a1f`, panels `#142329`, ink `#dfe7e4` |
| Day (follows the phone's setting) | Chart paper `#e6edef`, ink `#0f242c` |
| Chosen | Verdigris `#3f9184`, with a tick |
| The season's end | Brass `#c7a24e`: the one brass button, and a brass rule over the header |
| Signals | War `#d0553b`, hostile or demanding `#d39a35`, friendly or content `#5fae7b` |
| Type | The phone's own sans for words; its monospace for every figure, so columns line up. No web fonts: the game works offline |
| Headings | Desk titles in small capitals with a rule under them, like a log's columns |
| State at a glance | A nation's card carries its tie in the colour of its left rule, and a meter drawn from the middle (-100 to 100); a faction carries a meter with the demand line (50) and the mutiny line (70) marked |

Every colour is a token on `:root` (`src/ui/styles.css`), so the look is one
block to change.

## The fight in three beats

`FRAME-war.md` section 5, now in the rules (`src/game/colony/turn.ts`,
`expedition`). Each order says what it does and what it costs, never what will
happen.

| Beat | Orders |
|---|---|
| The approach | **In force** (far outmatched, a town may ask terms before a shot, if terms are what you came for) · **By stealth** (surprise counts 1.3 times, unless found on the way, one time in four, when it counts 0.85; needs the country half ranged or an ally's guide) |
| The meeting | **Volley and hold** (5 kegs) · **Close with steel** (2 kegs, twice the dead) · **Fall back** (the object given up, the men kept, the tie down 3) |
| The morning after, if carried | **Press it** (up to 30 rations of their corn, the full grudge) · **Offer terms** (4 goods of tribute, half the grudge) · **Withdraw** (no plunder, a third of the grudge, half their dead) |

**The standard beats (in force, volley, press it) are the one-step march of
rounds 2 to 4b exactly.** The new orders draw from a stream of their own, so
the standard march takes the draws it always took. Proved: with the new
statistic set aside, all 25 fingerprint arms x 30 seeds are identical.

## The two long desks

- **The envoy** was a list of every pair the colony could set against each
  other: up to twelve buttons. Now two steps: the errand, then whom (and
  against whom, and paid with what). Every greyed choice says why.
- **The muster** shows the three beats under a march, once a town is chosen.

## What was measured

See `KILLGATE.md`, "The march in three beats", 1,000 seeds an arm.

## For the author

1. **The look** (`docs/look/`: the start, the shore and the muster by night, the nations with the envoy, the people by day): keep, or mark what is wrong.
2. **Density:** a summer has five desks and a winter three. Too many, too few?
3. **The beats are not yet worth choosing** (`KILLGATE.md`): the standard march
   is never beaten. Tune them, or leave the fight as it is until the scenes give
   the other orders a reason (a captain's temper, hostages, a marriage as terms)?
4. **The canon sheet** is still the gate to the scenes.
