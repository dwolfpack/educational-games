# Improvement plan: all games

Status after the shared-kit update. "Kit" means the new shared layer in `kit/` that every page loads.

## Done for every game (via the kit)
- 🏠 **Back to the main menu** from every game (dock tab on the side of the screen). The trading games and
  Sky Rescue used to go back to the trading page; their own 🏠 now goes to the main menu too.
- 👤 **Players and login:** each child picks an avatar, a grade and an optional 4-digit code. One login works
  across all games. Stored on this device only.
- 🔊 **Read aloud:** tap 🔊, then tap any text to hear it (Hebrew or English voice on the device). Options:
  read automatically, read slowly.
- 🏆 **Trophy room** (`/trophies/`): awards from all games per child, plus cross-game awards (3 games tried,
  3-day streak, 30 minutes, 10 awards…), and minutes played per game.
- ⏱️ **Playtime** per child per game per day, shown on the home screen.
- 🗺️ **New home screen:** animated map of learning islands, "picked for you" by grade, weekly stats.
- ✨ **Animations:** page fade-in, card entrance, island bobbing, award toasts.

## Per game: what's next

| Game | Today | Next improvements |
|---|---|---|
| 🚀 Orbit Command | Nebula, solar-system map, effects, awards → trophy room | Short animated explainer clip for each mission, narrated (Big Bang, planet order, star life) |
| 🕎 Candles of Letters | Speech, stickers, star jar, awards → trophy room | Recorded voice (more reliable than device voices); after Hanukkah, a winter theme with the same reading levels |
| 🧭 Around the World (geo-kids) | Own profiles, stickers, maps | Send its stickers to the trophy room; replace its own profile picker with the shared login |
| 🗺️ Map of Israel | Drag places on a map | Add awards (accuracy medals per region), read place names aloud, an Inbar-level mode (grade 5 curriculum) |
| 👑 Kingdom of Numbers | Own profiles, stickers, coins | Shared login; stickers → trophy room; read word problems aloud for grade 1 |
| 🏝️ Word Islands | Own profiles, English speech | Shared login; stickers → trophy room |
| 🏴‍☠️🐫🍋🏪📈 Trading games | Goals and milestones | Milestones → trophy room; animated trade routes on the map; short "how markets work" clips |
| 🚁 Sky Rescue | 3D flying, 7 levels | Level medals → trophy room; read mission briefings aloud |
| 🐸 Flag Hop (Workshop) | Simple starter | Replace with a richer workshop game |

## New games planned
- **Inbar (grade 5):** a Hebrew reading and language game. Waiting to hear what the tutoring focuses on:
  reading fluency, spelling or comprehension.
- **Ofer (grade 8):** after the 2.12 test, the next unit from the school's syllabus.

## Login across devices
Today players live on each device. Logging in on another device (school laptop, a phone) needs a small online
service to store accounts. That is a decision for the family: it means an account provider, a privacy policy for
children's data, and possibly a monthly cost. Options are listed in the session notes.
