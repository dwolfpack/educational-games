# Workshop games

Games made with **Game Workshop** (the Claude artifact that builds games from a prompt).

To publish one on the site:

1. In Game Workshop, open the Library and press **Download** on the game.
2. From the repo root run:

   ```bash
   node scripts/add-workshop-game.mjs ~/Downloads/<file>.html "<Title>" <emoji> "<Subject>"
   ```

3. Commit and push. The game appears in the "Made in the Workshop" section of the hub.

Each game is a single self-contained HTML file in `workshop/<slug>/index.html`.
