# STICKY KEYS — Design

One page. If a feature doesn't serve something on this page, it doesn't ship.

---

## The fantasy

You are **minuscule** — the last lowercase letter left — on a page that is being retyped in all caps.

The thing retyping it is **the Majuscule**. It isn't a person; it's a *state* — the page deciding everything on it should be Important and permanent and loud. Caps Lock has always been a state, never an action. That's the joke, and the horror.

Pressing **Shift** is the same act as on a real typewriter: the type basket lifts and the capital face strikes the paper. Here it lifts *you*. You stretch into a capital **I** — taller, heavier, slower — and you spring upward doing it. Let go and you snap back to lowercase, small enough to slip through gaps a capital can't.

Behind you the page is already retyped: black capitals, taller than they were, safe to stand on. Ahead of you the text is still soft and lowercase. Somewhere to the right is the margin. The Majuscule is coming.

**Dying means being capitalised.** Big, permanent, Important, and dead.

---

## The name

**STICKY KEYS.** Because the game is played by pressing Shift five hundred times, and on Windows that summons a dialogue box asking whether you'd like your keyboard to stick. Players will meet the game's title as an operating system interrupt, about ninety seconds in. It is the single best marketing accident available to us: the joke arrives whether or not they read the page.

Pair the title with the tagline **"one button. only Shift."** — because the title alone doesn't say *letters*, and the tagline doesn't need to.


---

## The three rules

1. **Shift is your jump.** One button plus left/right. No jump key. Every bit of height is paid for out of the meter.
2. **Capital is dangerous.** The meter drains while you hold it. Empty it and you LOCK — permanently capital, unable to move, dead. Being capital also makes you slow, so you cannot outrun the front while wearing it.
3. **The front chases from behind.** Only the moving red edge kills. Text it has already passed is solid, safe, and taller — it becomes terrain you can use.

---

## The pillars

| Pillar | What it means in practice |
|---|---|
| **One button** | If a feature needs a second key, it needs a redesign. Ship the version with three inputs. |
| **The theme is the fail state** | You don't die to spikes. You die to becoming uppercase. Every hazard should be an expression of that. |
| **Readable in a screenshot** | Every room must be understandable as a still image: a blue `i`, black lines of type, a red edge. If it needs explaining, it's too complex. |
| **Fair death** | You die because you wasted time or misjudged a height. Never because something spawned on you or the camera hid it. |
| **Short rooms** | ≤40 seconds. Restart is instant and total. A death costs you seconds, not minutes. |

---

## What a room must do

Every room must be describable in **one** sentence of the form:

> *"You need to be tall to ______, but small to ______, and the front is ______."*

If you can't fill that in, the room is a corridor, not a puzzle. Cut it.

Each room introduces **exactly one** new idea, and the first 8 seconds of the room must make that idea unavoidable. No tutorials, no text boxes after room 1.

---

## Tone

- **Warm paper, cold mechanism.** Cream page, black ink, one blue body, one red threat.
- **Typewriter, not computer.** The sound world is keys, hammers, bells, and paper. There is no synth pad, no UI blip.
- **Funny and slightly cruel.** The premise is absurd. The tone shouldn't wink at the player about it.
- **Quiet.** Understated text. Lowercase where possible, including in the death messages.

---

## What the game is *not*

- Not a metroidvania. No upgrades, no backtracking, no map.
- Not a narrative game. No dialogue, no cutscenes, no characters besides you and the machine.
- Not endless. It ends, deliberately, in about eight minutes.
- Not a typing game. The keyboard is a setting, not a verb.
