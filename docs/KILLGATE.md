# Kill gate: results

**Where the build is (2026-11-28):** the gate is closed at round 4b and its
model is now the game's own rules. `docs/DESIGN.md` is approved and Phase 1 is
built: the prototype was ported to `src/game/colony/`, proved to play the same
(5,000 of 5,000 runs; the tables below identical at 67,000 runs), and retired.
`npm run gate` now measures the game, not a model of it, and prints the round
4b tables. Phase 2 (the desks, 2026-11-29) is built on those rules without
changing them: the fingerprint did not move. No scene is written.

The kill gate is a numbers-only model of one governor's colony: ships on a new
route, a land not yet known, hands, food, powder, four nations and their
feuds, the envoy, war, two kinds of pact, sickness, four factions, eight named
settlers, the backers, the governor's death and the ten years after it. No
names of places or peoples, no prose, no UI.

Round 4b is the current verdict; `npm run gate` reproduces it exactly from the
game's own rules. Round 4 below stands where 4b does not change it. Rounds
3, 2 and 1 are the record, in `docs/archive/KILLGATE-rounds-1-3.md`; their
tables are from the model as it was then.

## Fault C: the gentlemen rise (2026-11-29)

Round 4b's fault C: every mutiny measured was the labourers'; the gentlemen
who came to get rich and will not dig were a grievance with no teeth. Three
numbers changed (`numbers.yaml`): their grievance grows 3 a turn idle (was 2);
the backers' disfavour stings them below 50 (was 35); and a gentlemen's rising
needs half as many of them as any other faction's (`gentLead: 2`), because they
lead the others. The labourers still rise most, as a starving colony's would.

1,000 seeds an arm, ±1 SE:

| | Before | After |
|---|---|---|
| Careful governor (hears the angriest faction) | 49.3 ±1.6% win; mutinies: labourers 63, gentlemen 0 | **47.8 ±1.6%**; labourers 69, **gentlemen 4** |
| Hears the colony as a whole | 45.1%; labourers 118 | 44.0%; labourers 107, **gentlemen 20** |
| Hears no one, grants nothing | 9.7%; labourers 637, gentlemen 0 | 6.3%; labourers 581, **gentlemen 100** |
| Granting a demand (careful minus never) | +1.5 ±0.5 | +1.7 ±0.5 (fault D stands) |
| Sites, careful: sheltered / contested / palisade | 55.9 / 45.5 / 25.8 | 55.6 / 43.8 / 23.8 |
| Perfect ships at year ten; losses in the first ten years | +15.9; 51.9% | +15.9 (unchanged); 50.4% |
| Crown, careful | 47.4 | 47.4 (no change: its gentlemen are few) |

## The march in three beats (2026-11-29, Phase 3)

`FRAME-war.md` section 5 and `FRAME-look.md`. The standard beats (in force,
volley and hold, press it) are the one-step march of rounds 2 to 4b: the
fingerprint is unchanged with the new statistic set aside (25 arms x 30 seeds),
and every table of round 4b below prints identically (79 arms x 1,000 seeds =
79,000 runs; the twelve new arms are this table).

Win %, 1,000 seeds each, ±1 SE, paired against the standard march:

| Order | Random landing, equal pact that marches | Palisade, Crown, a soldier, fortress |
|---|---|---|
| Standard: in force, volley, press it | 57.1 ±1.6 | 43.9 ±1.6 |
| By stealth | 56.5 (-0.6 ±0.4 `~`) | 43.9 (0.0) |
| Close with steel | 57.5 (+0.4 ±1.3 `~`) | **2.5 (-41.4 ±1.6)** |
| Offer terms | 56.2 (-0.9 ±1.3 `~`) | 23.7 (-20.2 ±1.4) |
| Withdraw | 53.7 (-3.4 ±1.2) | 21.9 (-22.0 ±1.4) |
| Fall back | 50.8 (-6.3 ±1.5) | 8.0 (-35.9 ±1.6) |

**Fault F1: the standard march is never beaten.** Every other order is noise or
worse. Why, as far as the numbers show:

- **Steel** saves 3 kegs, but the bot marches only with 10 kegs or more, so the
  saving never matters; on the palisade the Crown's soldiers, short-armed, are
  routed (2.89 routs a life against 0.22). A policy that marches *because*
  steel lets it march short of powder has not been measured.
- **Stealth** changes nothing on the palisade because the fortress already
  marches with a margin no roll can lose; found out 0.93 times in 3.72.
- **Terms and withdraw** give up the corn, and the palisade colony lives on
  plunder. Their gain (a shorter grudge) is long-term, and the win measures
  survival. Offer terms does win the most bloodless victories: 1.6 a life.

Not tuned. The choice is put to the author in `FRAME-look.md`.

## Round 4b (2026-11-28): the cargo floor; the current numbers

The author, shown round 4: "Go ahead with your recommendations." The
recommendation for fault A was a floor on cargo in the careful rule, measured
before blaming the jobs. Done: the company's governor keeps a tenth of his
hands on the backers' cargo every year, whatever else is short. The Crown's
keeps none, because its backers barely weigh cargo (with a tenth, the Crown won
31.5% against 44.5% without, 400 seeds).

67 arms × 1,000 seeds, the same seeds as round 4. Everything below in round 4
that this changes is listed here; the rest of round 4 stands as written.

| | Round 4 | Round 4b |
|---|---|---|
| Careful, company | 41.4 ±1.6% (recalled 9%) | **49.3 ±1.6%** (recalled 1%) |
| Careful, Crown | 47.4 ±1.6% | 47.4 ±1.6% (unchanged: no floor) |
| Claim 4: a fixed 60% on food | beat the careful rule, 46.2% against 41.4% | **loses to it,** 46.2% against 49.3%. Still the best *fixed* split on 58% of seeds, and best of all on 45% of seeds against the careful rule's 32% |
| Claim 1, perfect ships, at ten years | +12.6 ±1.6 | **+15.9 ±1.5**; 51.9 ±2.2% of careful losses inside the first ten years |
| Sites, careful | 53.2 / 35.3 / 14.2 | **55.9 / 45.5 / 25.8** (sheltered / contested / palisade) |
| Palisade, play them off | 36.2 | 40.5 (+14.7 ±1.8 over careful) |
| Equal pact / client pact | 47.7 / 36.8 | 57.1 / 48.1 (client -9.0 ±1.6; holds 211 land against 160; near nations 329 against 412) |
| Factions ignored | 7.4% win, 64.6% mutiny | 9.7% win, 64.1% mutiny; careful 6.3% |
| Starts, company | merchant's heir best, 47.7 | old house 54.8, merchant's heir 54.1 |

**Fault A is closed** as far as the bot goes: the careful rule beats every
fixed split. Food-first remains the best thing to do without thinking, which
is acceptable for a game about a starving first decade.

**Fault B (the win is easy) is closed by the author's own control.** With a
random landing the careful governor wins 49.3%; by site 55.9% sheltered, 45.5%
contested, 25.8% on the palisade. The SPEC's "about one in three" lies between
the contested river and the palisade shore. Difficulty is the site the player
chooses (the author, 2026-11-24: "a visible choice, a good way to control
difficulty"), so no global number is tuned down.

Faults C (the gentlemen never rise), D (granting a demand is worth little:
+1.5 ±0.5 now) and E (the soldier's start is weak except under the Crown on the
palisade) stand.

## Round 4 (2026-11-24): the author's answers, measured

The author, shown round 3 and the design proposal:

> 1. the first 10 years should be the most crucial and just reliant on ships.
> 2. a visible choice, a good way to control difficulty. Also, Make it possible to play the hostile nations off each other. Diplomacy should be very deep and versatile, since war could be near catastrophe given the limited resources. That's not to say don't make it useful, because some players would love to replay Jamestown or others and fight off the natives who swarm the palisade.
> 3. Allies should be useful pawns if handled right, like most colonizers viewed them. Treating them as equals could be good to, but it won't likely lead to you being top dog
> 4. Ties should buy easier trade, diplomacy, and support
> 5. Morale and internal factions should be real threats, but not to the point of micromanagement

67 arms × 1,000 seeds = **67,000 runs**, every arm on the same seeds, ±1 SE.
Paired gaps count as real past twice their error; `~` marks one that does not.

### Verdict

| Answer | Held? | The number |
|---|---|---|
| 1. The first ten years are the crux, and they hang on ships | **Yes** | Perfect ships keep the colony alive at year ten 12.6 ±1.6 points more often (was 4.1) and nearly double its people there (83 against 45). 44% of all careful losses happen inside the first ten years, most by sailing home after a starving winter |
| 2a. The landing site is a visible difficulty | **Yes** | Careful governor: sheltered 53.2%, contested 35.3%, palisade 14.2% |
| 2b. Hostile nations can be played off each other | **Yes** | On the palisade shore, playing them off wins 36.2% against the careful 14.2% (+22.0 ±1.7). Overall the envoy's play-off is worth +13.7 ±1.8 |
| 2c. War near catastrophe, but useful; the palisade can be held | **Yes, under the Crown** | Raiding for food: 3.1%, overrun 59% of the time. On the palisade a Crown fortress with a soldier's background wins 43.9%, the best of eight approaches there. A company fortress wins 3.5%: soldiers are the company's dearest freight |
| 3. Pawns make you top dog; equals do not | **Yes, at a price** | A client pact takes 56 land a life and leaves the near nations a fifth smaller (338 people against 415); its colonies hold 199 land against 146. It wins 10.9 ±1.6 points less often than an equal pact: a client turns on a colony whose governor has died |
| 4. Ties buy trade, diplomacy and support | **Yes** | Nursing the neighbours' sick no longer costs wins (+1.6 ±1.4 `~`, was -4.5). It still improves ties by 8.5 |
| 5. Factions are a real threat, without micromanagement | **Yes** | A governor who hears no faction and grants nothing: 64.6% end in mutiny, wins 7.4%. The careful one, with one lever a winter: 6.7% mutiny, all after his death |

The eight claims of the SPEC:

| # | Claim | Round 4 | The number |
|---|---|---|---|
| 1 | The wait is the game | **Holds** | Perfect ships over real: +12.6 at ten years, +36.6 ±1.9 in wins. Ordering ahead over ordering for today: +39.8 ±1.6 in wins |
| 2 | Powder is a clock | **Holds** | Hunting every winter: 104 starved a life against 137, breaches 0.46 against 0.37, and wins 31.0% against 41.4% |
| 3 | The neighbours are not a hazard table | **Holds** | Best on a seed: play them off 32%, equal pact 20%, mediate 15%, parley 11%, client 11%, keep apart 7%, raid 4% |
| 4 | No best job | **Fails again** | A fixed 60% on food wins 46.2% against the careful rule's 41.4%, and is the best fixed split on 58% of seeds. See fault A below |
| 5 | The middle is not dead | Holds, by the proxy | Years ten to twenty: 6.2% of turns with nothing pressing |
| 6 | Winning is reachable and uncommon | **Holds, a little easy** | Careful 41.4 ±1.6% (target a third); careless 0.3 ±0.2% |
| 7 | Crown and company both worth choosing | **Holds** | Crown 47.4%, company 41.4% (+6.0 ±2.0). Each is best on half the seeds |
| 8 | Sickness both ways, ends nobody | **Holds** | Smallest any nation ever got: 86 people. Sharing cures: ties +8.5 ±0.4 |

### What changed in the model, answer by answer

**1. An unknown land on a new route.** The harvest starts at 35% of what the
same hands will grow once the land is known; ranging and the years teach it
(full by about year ten). Ships on the new route are lost or come short at 2.6
times the settled rate in year one, falling to the settled rate by year ten;
lateness is the backers' own and does not change. Food is dearer in the hold
(0.35 a ration, was 0.2), so a second year of stores is not cheap insurance.
And after a year in which more than a fifth of the colony died, the next ship
may take them home (Jamestown, 1610); the chance fades to nothing by year
twelve. The backers' expectations and their verdict both rise over the first
eight years: in year one an empty hold costs an eighth of what it costs in
year eight.

**2. Sites, the envoy, and war.** Three landing sites fix the two near nations'
temper: sheltered (both friendly), contested (one hostile), palisade (both
hostile). One envoy errand a summer: parley, mediate a feud, or **incite** one
nation against another, paid in goods or in powder, with a chance of being
found out. An incitement told well sets the fight going that summer, and a
nation at war with its neighbour is engaged for three turns: it comes to the
colony's wall a third as often and its men are not in the colony's fields. A
wall that throws back an attack with half as much again to spare is a bloody
repulse: the attacker loses more, every other nation thinks better of the
colony, and the Crown is pleased.

**3. Two kinds of pact.** *Equal*: answer his calls, and each call answered is
a march he owes the colony at full strength. *Client*: arm him (a keg a
summer), set him on the colony's enemies, march him in front. His dead are his;
the land taken from a near nation is the colony's. He resents it, and a
resentful client breaks the pact.

**4. What a tie buys,** read as the tie above nothing out of 100: better furs
for the same goods, cheaper land, a better word at a parley with his friends,
an incitement that lands harder, corn in a hungry winter and a few warriors at
the wall from any friend above 25, not only from an ally.

**5. Four factions.** Gentlemen, labourers and servants, soldiers, families.
Each has a grievance that rises from what happens to it (pressed to dig; idle
and not rich; hungry; burying its own; overworked on walls and watch; landless;
short of powder; unpaid; sick; breached) and settles at an eighth a turn. The
governor has one lever a winter: whom he hears. A faction past 50 comes with a
demand (land, goods, powder) and is answered yes or no. A faction past 70 that
is at least 15% of the colony may rise. Morale is still kept, and still sends a
starving colony home.

**Also:** the Crown's ships carry victuals for its soldiers (the King feeds his
men), and its court no longer drifts against the governor; the Crown expects a
wall that rises from nothing at landing to five feet by year twelve. Backgrounds
(old house, merchant's heir, soldier, disgraced) are in the model.

### Round 4 tables

Endings are % of runs; `+` means after the governor's death.

**The first ten years**

| | Alive at year ten | Win | People at year ten | Endings |
|---|---|---|---|---|
| Careful, real ships | 74.0 ±1.4 | 41.4 ±1.6 | 45 | stands 41, abandoned+ 19, abandoned 15, recalled 9, mutiny+ 7 |
| Careful, perfect ships | 86.6 ±1.1 | 78.0 ±1.3 | 83 | stands 78, abandoned+ 11, abandoned 7 |
| Orders for today | 67.9 ±1.5 | 1.6 ±0.4 | | recalled 53, abandoned 18 |

Of 586 careful lives lost, 44.4 ±2.1% were lost inside the first ten years:
abandoned 59% of those, abandoned after an early death 25%, starved 9%,
overrun 3%.

**Landing sites** (win %)

| Approach | Sheltered | Contested | Palisade |
|---|---|---|---|
| Careful (trade, parley) | 53.2 ±1.6 | 35.3 ±1.5 | 14.2 ±1.1 |
| Play them off | 56.6 ±1.6 | **45.4 ±1.6** | 36.2 ±1.5 |
| Equal pact and march | **60.4 ±1.5** | 44.6 ±1.6 | 24.3 ±1.4 |
| Client pact and march | 45.2 ±1.6 | 32.3 ±1.5 | 21.3 ±1.3 |
| Fortress, company | 41.5 ±1.6 | 21.2 ±1.3 | 3.5 ±0.6 |
| Fortress, Crown | 46.4 ±1.6 | 28.0 ±1.4 | 17.2 ±1.2 |
| Fortress, Crown, a soldier's background | 49.5 ±1.6 | 39.1 ±1.5 | **43.9 ±1.6** |
| Keep apart | 24.8 ±1.4 | 19.8 ±1.3 | 11.6 ±1.0 |

Best on a seed, palisade: Crown soldier's fortress 32%, play them off 30%,
equal pact 10%, client 9%. Sheltered: play them off 24%, equal pact 21%,
careful 15%, Crown soldier's fortress 14%. The site changes which approach is
right, which is what a difficulty choice should do.

**The envoy**

| | Win | Incitements a life (found out; fights set going) | Parleys (truces) |
|---|---|---|---|
| No envoy | 39.3 ±1.5 | | |
| Parley (careful) | 41.4 ±1.6 | | 1.4 (0.63) |
| Play them off | 53.0 ±1.6 | 7.4 (1.06; 5.30) | 3.8 (1.68) |
| Mediate | 42.4 ±1.6 | | 1.8 (0.80) |

Over no envoy: parley +2.1 ±1.2 `~`, play them off **+13.7 ±1.8**, mediate +3.1 ±1.4.

**Pacts**

| | Win | Land held (colonies that stand) | Their people | Near nations' people | Land taken a life | Pact kept to the end |
|---|---|---|---|---|---|---|
| Trade, no pact | 41.4 ±1.6 | 162 | 103 | 454 | 0 | |
| Equal pact, march | 47.7 ±1.6 | 146 | 110 | 415 | 0 | 64.6% |
| Client pact, march | 36.8 ±1.5 | **199** | 95 | **338** | 56 | 46.7% |

**Factions**

| | Win | Mutiny (in office) | Demands a life, granted |
|---|---|---|---|
| Hears the most aggrieved (careful) | 41.4 ±1.6 | 6.7% (0.0%) | 1.6, 0.5 |
| Hears the colony as a whole | 39.7 ±1.5 | 10.1% (0.3%) | 2.1, 0.7 |
| Never grants a demand | 40.6 ±1.6 | 7.3% (0.0%) | 1.7, 0 |
| Hears no one, grants nothing | 7.4 ±0.8 | **64.6% (52.9%)** | 5.0, 0 |

Every mutiny but three in all four rows was the labourers and servants.

**Starts** (careful, win %)

| | None | Old house | Merchant's heir | Soldier | Disgraced |
|---|---|---|---|---|---|
| Company | 41.4 | 47.1 | **47.7** | 34.1 | 37.0 |
| Crown | 47.4 | **60.6** | 51.1 | 45.4 | 33.7 |
| Palisade | 14.2 | 19.7 | **21.5** | 9.8 | 11.3 |

With the Crown's fortress on the palisade, the soldier's background is the
best start measured (43.9%).

### Faults open after round 4

**A. Claim 4 fails again.** A fixed 60% of hands on food wins 46.2% against
the careful rule's 41.4%. It is not the food: a wider food margin in the
careful rule made it *worse* (34% at 300 seeds; more recalls). The fixed split
keeps 15% of hands on cargo every year, so it is almost never recalled (1%),
while the careful rule starves cargo whenever food is short and is recalled 9%
of the time. The fault is the careful rule's cargo, not the game's jobs; the
next round should give it a floor on cargo and measure again before calling
the jobs unbalanced.

**B. The win is a little easy:** 41.4% against a target of a third. Left alone
until A is settled, since A moves it.

**C. The gentlemen never rise.** Every mutiny measured is the labourers'. The
spec's gentlemen who will not dig are a grievance with no teeth yet.

**D. Granting demands is worth little** (+0.8 ±0.5 `~`): hearing a faction does
almost all the work. The demand is a scene with a stake; its numbers want
another look when the scenes are framed.

**E. The soldier's and disgraced backgrounds are the weak starts** except where
they fit (the soldier on the palisade under the Crown). That is probably right
for "disgraced"; for the soldier it should be checked again with the fortress
in more places.

**F. Claim 5 is still a proxy,** and the first ten years now have almost no
quiet turns (1.5%). That fits the author's answer 1.

## Rounds 3, 2 and 1, and what was read in House of Adalia

Moved verbatim to `docs/archive/KILLGATE-rounds-1-3.md` (2026-12-01): the
record of 2026-11-22 to 11-23, with their tables, faults and questions, and
the reading of House of Adalia's code. Read it when the work touches that
history; nothing in it is current.
