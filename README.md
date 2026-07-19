# משחק הגיאוגרפיה של ישראל (Geo Game IL)

A Hebrew, mobile-first geography game for kids aged 6/10/13. Drag geographic
features (cities, seas, lakes, rivers, mountains, roads, landmarks) onto a
silent map of Israel; placement is scored by real-world distance to the true
location, with tolerance scaled to age.

## Development

```bash
npm install
npm run dev      # local dev server
npm test         # unit tests
npm run build    # production build to dist/
```

## Deployment

Pushing to `main` triggers `.github/workflows/deploy.yml`, which builds and
publishes `dist/` to GitHub Pages. Enable Pages (Settings → Pages → Source:
GitHub Actions) on the GitHub repo after the first push.
