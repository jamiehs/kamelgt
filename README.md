# IMSA Vintage Series/Kamel GT

This site is the official website of the iRacing _IMSA Vintage Series_/_Kamel GT Championship_ community at the [VCR Discord server](https://discord.gg/6arPQbNMbt). We race the "low-participation" iRacing series by the same name and the purpose of this site is to reduce friction for newcomers to the series. This site hosts the community organized race times, car setups, tips, tricks, and past broadcasts.

## Development

The site is React and TypeScript with SCSS, built with [Vite](https://vite.dev) and tested with [Vitest](https://vitest.dev). It needs [Node.js](https://nodejs.org/en) 20 or newer (the deploy builds on 20).

| Command          | What it does                                                                                                                                              |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm install`    | Installs the dependencies, and a git hook that refuses commits with syntax errors in `src/data/` (a bad data file means a blank page, not a build error). |
| `npm start`      | Runs the dev server.                                                                                                                                      |
| `npm test`       | Runs the tests and watches for changes (`npx vitest run` runs them once).                                                                                 |
| `npm run build`  | Builds the site into `build/`.                                                                                                                            |
| `npm run serve`  | Builds, zips the setups and serves the result locally, as it will be deployed.                                                                            |
| `npm run format` | Formats everything with Prettier.                                                                                                                         |

**Deploying:** every push to `master` deploys. A GitHub Actions workflow builds the site, zips the Audi and Nissan setups for download, and publishes `build/` to GitHub Pages.

### Dev query parameters

These only work under `npm start`; production ignores them.

| Parameter          | Example            | Effect                                                                                                                                |
| ------------------ | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `?date=YYYY-MM-DD` | `?date=2026-05-05` | Overrides "today's date" used for week calculations. Useful for testing how the setups page looks mid-season or at season boundaries. |
| `?all_setups`      | `?all_setups`      | Shows all past rounds plus up to 13 upcoming rounds, instead of the default 3. Useful for reviewing the full season layout.           |

## Project Structure

### Timeslots

Timeslots use the `Timeslot` component and render a localized, time-zone accurate "timeslot" card that lets visitors know when the community organized race will be happening in their local time.

In `App.tsx` the timeslots are defined as follows:

```jsx
<Timeslot label="Tuesday Night Race" dayIndex={2} time="19:00" regularity="Steady Participation">
    <p>Description</p>
</Timeslot>
```

`entries`, `gtoSof`, `gtpSof` and `highlight` are optional too.

### Data Sources

Everything the site shows comes from `src/data/`:

- **`track-data.js`**: every track, with its name, layout and setups. The other two files spread these in for their titles. The Broadcasts search reads `alternateTitle` and `aliases` as well as the title, so "Nürburgring" and "Nurburgring" both find the same broadcasts. (Filename shorthands for setups go in `abbreviations`, which the search ignores.)
- **`season-setups.ts`**: the current season only. Each round has some basic info, a setups array for each car and, optionally, notes (long race, you'll need to pit, etc.).
- **`broadcasts.ts`**: every season's rounds, linked to GSRC's YouTube broadcasts.
- **`track-nicknames.txt`**: other names people use for tracks. Nothing reads it; check it when adding a track, and put the names that help searching in that track's `aliases`.

**Each new season** needs only two files updated: `season-setups.ts` and `broadcasts.ts`.

### Broadcasts

We host a searchable list of broadcasts going back several years where each `Broadcast` item is linked to YouTube and shows the video's thumbnail. This is a feature that no one asked for, but has proven to be useful for asking questions like "how often do we race at Suzuka" or "when last have we done an alternate layout at Mid-Ohio?" This file may ultimately become a good source of other historic data if we keep adding broadcasts and detail to it.

When YouTube's own thumbnail is a title card or shows no racing, a broadcast gets a `thumb:` of its own, a frame from the race saved in `public/custom-thumbs/` (see `fix-thumbnails` below).

## Maintenance Scripts

The weekly upkeep is scripted. Every script that takes options explains them with `--help`, after npm's `--`:

```bash
npm run fix-thumbnails help        # or: npm run fix-thumbnails -- --help
```

| Script                   | What it does                                                                                                                                                                                                               | When                                          |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| `npm run fetch-setups`   | Downloads the `.sto` setups posted in `#audi-setups` and `#nissan-setups` on Discord, works out each one's track and car, files them under `public/setups/`, then runs `sync-setups`.                                      | Tuesday, after race day                       |
| `npm run sync-setups`    | Registers setup files already on disk in `track-data.js`: finds new files with git, pairs qual and race setups, shows a preview and asks before writing.                                                                   | Run by `fetch-setups`; by hand for a backfill |
| `npm run add-broadcast`  | Finds the current season's next round without a video, searches YouTube for GSRC's broadcast and writes the URL into `broadcasts.ts`. A stream that hasn't aired yet is left for later. Then checks the thumbnail (below). | After each race airs                          |
| `npm run fix-thumbnails` | Finds broadcasts whose YouTube thumbnail is a title card or shows no cars, and replaces each with a frame from the race.                                                                                                   | Now and then, or with `--season`              |
| `npm run setup-vision`   | Optional: installs the car detector the thumbnail checks use.                                                                                                                                                              | Once                                          |

Full details, including what each script asks and what to watch out for: **[docs/setup-scripts.md](docs/setup-scripts.md)**.

### Setups

`fetch-setups` reads the filename conventions of the regular setup authors to place each file, and asks when it can't tell. To backfill one track from two years of history, name it: `npm run fetch-setups barber`. Discord access comes from a `.env` file; copy `.env.example` to get started.

### Broadcast thumbnails

`add-broadcast` and `fix-thumbnails` share the thumbnail check:

- **Title cards:** a frame that is one vivid colour edge to edge (GSRC's red "starting grid" cards) fails. This is plain colour arithmetic with ffmpeg.
- **No cars:** with the optional car detector (`npm run setup-vision`: about 480 MB, git-ignored, never installed by the deploy), a frame with no cars fails too: commentator webcams, empty track, white grid cards. Without the detector, the scripts say so and check title cards only.
- **Scenic shots:** a no-car thumbnail that shows the track itself (the Road America arch, a wide view of the Nürburgring) is kept anyway when CLIP rates it 0.85 or more for scenery, with the track's name on a sign as a bonus. CLIP comes with the detector and downloads (about 150 MB) the first time it's needed.
- **Picking a replacement:** for a failure, `fix-thumbnails` grabs 12 frames spread over the middle of the race; `add-broadcast` downloads the race at 720p (kept in `working-data/videos/`) and offers up to 20: 4 from the pace lap, then 4 bursts of 4 from the race. Both show a numbered contact sheet. Pick a number, `d` to keep YouTube's (remembered in `scripts/data/thumbnail-keep.json`), `a` to let it choose the frame where cars fill the most of the picture, or `s` to skip. Progress bars show each step.
- **One broadcast at a time:** `fix-thumbnails -- --pick --season 25S4 --round 4`, plus `--force` when the check passed but you disagree (the detector once took flags on poles for a boat).

**The frame archive:** every frame grabbed is also kept at full resolution (up to 2560x1440) in `thumbnail-archive/<season>/<round>/`, named by car count so the busiest sort first, with a contact sheet. It is git-ignored: a ready supply of header images for the quarterly fundraiser.

The scripts need [`yt-dlp`](https://github.com/yt-dlp/yt-dlp) and `ffmpeg` (`brew install yt-dlp ffmpeg`); keep yt-dlp up to date. When YouTube blocks downloads after heavy use, they retry and step down to a lower-quality stream; see [docs/setup-scripts.md](docs/setup-scripts.md#when-youtube-blocks-downloads) for the optional add-on that helps.
