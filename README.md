# ממלכת המספרים והצורות · Kingdom of Numbers & Shapes

A buildless, single-page Hebrew (RTL) math & geometry game for kids, with two age
modes — **הקטנים** (1st grade) and **הגדולים** (5th grade) — and 18 mini-games across
arithmetic, fractions, geometry, and logic.

**Play:** https://dwolfpack.github.io/math-kingdom/

## Features
- **18 games**, one per skill area × age mode (counting, add/subtract, halves & quarters,
  shapes, patterns, comparing, clock, money · order of operations, fractions↔decimals,
  number line, area & perimeter, angles, symmetry, sequences, percentages, missing number,
  and timed speed arithmetic).
- **Rewards:** stars, coins, a sticker book, daily streaks, XP/levels, and a coin shop
  for avatars and color themes.
- **Local name profiles** — each child keeps their own progress on the device. No accounts,
  no backend.
- Self-hosted fonts, works offline. Sound on/off toggle.

## Run locally
ES modules need HTTP (not `file://`):

```
python -m http.server 8000
```

then open http://localhost:8000

## Tech
Plain HTML + CSS + ES modules. No build step, no dependencies.
