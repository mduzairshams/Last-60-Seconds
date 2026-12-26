# Last 60 Seconds
Setup (Node 18+): `npm ci`, then `npm run dev`. Production: `npm run build`, upload the contents of `dist/`.

Vercel uses `npm ci` and `npm run build` to generate the static site in `dist/`. The Vite build keeps relative asset paths for static hosting.

## Features
4 arenas with obstacles (hazards in Toxic Wasteland); 15 upgrades in 4 rarities; Credits, Shards and Tokens;
4 characters, permanent upgrades, skins, 7 achievements; Space/Esc/button pause.

8 weapons with their own firing behaviour; animated results and a golden personal-best celebration.


## Assets and licences
Pixel art and sounds are generated in code (no third-party asset files). Fonts are system fonts.
Phaser and Vite are MIT licensed.

## Known limitations
- Not yet built or play-tested.
- No bosses, dash, explosive shots or death/projectile effect cosmetics.
- Restarting or quitting a run forfeits its rewards.
- No CrazyGames SDK (ads, gameplay events, cloud save) and no music.
- All enemies share one sprite shape, differing in colour and size.

## CrazyGames checklist
- [ ] Play-test on desktop Chrome/Edge and a real phone, portrait and landscape
- [ ] Check restart and saved progress after reload
- [ ] Add the SDK and follow their current developer requirements
- [ ] Check build size and relative paths in `dist/`
- [ ] Prepare title, description and cover images
