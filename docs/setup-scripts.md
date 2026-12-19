# Setup Scripts

Two scripts manage car setups: `fetch-setups` downloads files from Discord and `sync-setups` registers them in `track-data.js`. In normal use, `fetch-setups` chains into `sync-setups` automatically — you rarely need to run them separately.

`add-broadcast` and `fix-thumbnails` look after the Broadcasts section.

Every one of them lists its options with `--help` (after npm's `--`):

```bash
npm run fix-thumbnails help        # or: npm run fix-thumbnails -- --help
```

## fetch-setups

The normal weekly workflow — run this on Tuesday after race day (or whenever you want to pick up what the community posted):

```bash
npm run fetch-setups
```

This downloads all `.sto` attachments from `#audi-setups` and `#nissan-setups` posted in the last 7 days, places them in the correct `public/setups/<car>/<track>/` folder, then automatically chains into `sync-setups` to register everything in `track-data.js`.

**Override the lookback window:**

```bash
npm run fetch-setups -- --days=14
```

**Backfill setups for a specific track:**

```bash
npm run fetch-setups barber
```

Scans up to 2 years of history in both channels and downloads only files that auto-resolve to that track. Files that can't be matched automatically are silently skipped — the interactive prompt is suppressed in this mode to avoid noise from the large history window.

**Requires:** a `.env` file at the project root. Copy `.env.example` and fill in your Discord bot token and channel IDs. See `.env.example` for instructions on creating a bot with the Message Content Intent enabled.

### How track resolution works

The rules live in `scripts/lib/resolve-attachment.mjs`. Filenames are typed by tired racers (sometimes in VR), so they are rarely clean. Each attachment goes through these stages:

1. **Filename** — the name is split into tokens (`maf_donington_26s2_r2.sto` → `maf`, `donington`, `26s2`, `r2`). Qual/race markers, car words (`audi`, `ngtp`, `nzxt`…) and layout or filler words (`national`, `full`, `classic`, `tire`…) are never treated as track names.
    - Neighbouring tokens are also tried joined, as exact names only: `Road_Atlanta` → "roadatlanta", `atlanta-roval` → "atlantaroval".
    - A token **names** a track when it exactly matches a title, alias, abbreviation, folder or whole word (`RAtlanta`, `WG`, `MIA`). If exactly one track is named, that's the answer.
    - **If two tracks are named, neither is taken.** Racers often build a setup from last week's track and append the new track's name (`Lgo26S3_WG_Classic_Boot_Q41_Turned_BW_Daytona_Q.sto`), so the first name is often the wrong one.
    - If nothing is named exactly, the first token with a single fuzzy match wins (e.g. `Portlmao` → Algarve).
2. **Message text** — used when the filename named nothing. When the filename named two tracks, the message only decides if it mentions exactly one of them ("Donington set with spa gears" mentions both, so it doesn't).
3. **Season schedule** — if still undecided, the track raced the week the file was posted, or the week after, wins if exactly one candidate is on it. The current season comes from `season-setups.ts` and past seasons from `broadcasts.ts` (each season's `startDate` plus one week per listed track), so backfills of old seasons get the same help. This settles retitled setups (`maf_mosport_26s4_q0_zolder`) and layouts a filename can't tell apart (`Silverstone_Hist`, `MexicoH`, `Oulton_NoCh`). A week only counts as "this week" for up to two weeks after it starts, which covers a season's off week 13.
4. **Interactive** — if still unresolved, the script prints the filename and message excerpt and prompts you to type a track name. Tab completion is available over all known folder names. Press Enter to skip the file. Skipped silently in single-track mode.

To teach it a filename abbreviation (`RAtlanta`, `WG`), add it to the track's `abbreviations` array in `track-data.js`. Only the setup scripts read `abbreviations`; `aliases` are search helpers for the Broadcasts section (the scripts read those too). Don't add a bare "Atlanta": it's ambiguous between Road Atlanta and EchoPark. See `src/data/track-nicknames.txt` for real-world nicknames.

### Author deduplication

Discord is fetched newest-first. If the same person uploads a setup for the same track and type (qual or race) more than once within the window, only the most recent file is downloaded. Older uploads from the same author are silently skipped with a `~` log line. This prevents e.g. mid-week tweaks from causing duplicates.

### Sidecar metadata

Each downloaded `.sto` file gets a companion `.sto.meta.json` written alongside it (gitignored). This records the Discord author ID, display name, timestamp, and message ID. The sync script reads these sidecars to use the exact Discord author ID when pairing qual and race setups, rather than relying on filename inference.

### Nissan physics cutoff

iRacing changed the Nissan GT-P physics in the 2026 S2 release (2026-03-10). Setups posted before that date don't pass tech or perform correctly with the current model. The script automatically skips any Nissan attachment older than that date with a `⚠` log line.

### What to watch out for

- **Skipped files:** if a file is skipped interactively (or the track can't be inferred), it won't be downloaded. You can re-run `npm run fetch-setups <track>` to try again with a specific track target, or download manually and use `sync-setups`.
- **New tracks:** if a downloaded file resolves to a folder that doesn't exist in `track-data.js`, `sync-setups` will prompt you to enter a track title and create a new export. Remember to also add it to `season-setups.js` manually.
- **Shared setups** (e.g. two tracks that use identical setup arrays in `track-data.js`): these are flagged and skipped — add them manually to both exports.
- **Orphaned qualifying setups:** if a qual file arrives with no matching race (neither in the new batch nor already in `track-data.js`), it's rejected with a warning. Quals without a race partner aren't useful on their own.

---

## sync-setups

Registers `.sto` files that are already on disk into `track-data.js`. Normally called automatically by `fetch-setups`, but you can run it directly when adding setups manually.

### Adding setups manually

Drop the `.sto` files into the correct folder:

```
public/setups/<car>/<track>/
```

Where `<car>` is `audi90gto` or `nissangtpzxt`, and `<track>` is the kebab-case track folder name (e.g. `summit-point`, `laguna-seca`).

Then run:

```bash
npm run sync-setups
```

This detects new untracked files via git, parses filenames for qualifying/race type and sibling pairing, shows a preview, and surgically inserts the entries into `track-data.js`. Qualifying setups always appear above their race sibling. You confirm per track before anything is written.

### Qual/race pairing

The script pairs files by stem (same filename with the Q/R token removed). If stems don't match exactly — e.g. a qual is versioned `Q00` and its race is `R01`, or Ferran's `2-1_Q` and `2-2` — it falls back to loose matching by author and season. Author identity from sidecar metadata takes priority over filename inference, and the season falls back to the upload season when the filename has none.

### Setup budget

Each car/track combo is soft-capped at 4 race setups. Qualifying setups don't count toward the budget. When adding new setups would exceed the cap, the script flags the oldest race setups for removal and offers three options: skip pruning, accept suggestions, or review interactively. When a race setup is removed, its paired qualifying setup is also removed automatically. Pruned files are deleted from disk, unless another track still lists them: Road America 500 shares the `road-america/` folder with Road America.

Existing and new race setups are ranked together by season: the season in the filename (`26S4`) when there is one (the most recent, if there are several: `JdelOlmoVir22S4E-25S4` was reused in 25S4), otherwise the season the file was uploaded to Discord in (from its `.meta.json` sidecar). Within a season, the newer upload wins; files with neither signal rank last. Before Dec 2026, any filename season outranked every upload date, so a setup posted last month without a season in its name lost to one labelled 23S1.

"Alien" setups (JDelOlmo, Andrius temperature-specific setups) are worth keeping regardless of age — use interactive mode and say no to those.

### Seeding an existing track

If a track already exists in `track-data.js` as a stub (title only, no setups yet) and you have old setups on disk, use:

```bash
npm run sync-setups <track>
```

For example, `npm run sync-setups cota` will scan all `.sto` files in `public/setups/*/cota/`, skip any already registered, and add the rest. This also works for backporting setups from a prior season.

### After running the script

Review with `git diff src/data/track-data.js`, then commit the setup files and the track-data change together.

---

## add-broadcast

Finds the current season's next unfilled broadcast slot in
`src/data/broadcasts.ts`, searches YouTube for the matching video, and
writes a timestamped URL into it:

```bash
npm run add-broadcast
```

To fill a season that has already ended (e.g. rounds missed before the next
season started), name it with `--season`. Each run fills one round:

```bash
npm run add-broadcast -- --season 26S4
```

**Requires:** [`yt-dlp`](https://github.com/yt-dlp/yt-dlp) on your `PATH`
(`brew install yt-dlp`). No YouTube API key needed — it uses `yt-dlp`'s
search support, not the official Data API.

### How it works

1. Picks the season block in `broadcasts.ts` whose date range covers today
   (falling back to the most recent block between seasons), then finds the
   first `youTube` entry without a `url` — that's this week's target. Its
   position in the array is treated as the round number (GSRC's video
   titles are numbered `Round N` in the same order as the season's track
   list).
2. Searches `imsa vintage <year> s<n>` via `yt-dlp` and filters results to
   the `@GSRCBroadcasting` channel with a matching `Round N` in the title.
3. Estimates the pre-show offset as the average of the last 10 `?t=`
   values already in the file, and writes
   `https://youtu.be/<id>?t=<offset>` straight into the entry — there's no
   scrub/verify step, so double-check the timestamp lands in a reasonable
   spot and adjust by hand if it's off.

### What to watch out for

- **Video not posted yet:** if GSRC hasn't uploaded the round yet, the
  script prints a message and exits without changing anything. Safe to
  re-run later.
- **Ambiguous match:** if more than one GSRC video matches the round
  number, you'll be prompted to pick from a numbered list.
- **Offset accuracy:** the estimate is a trailing average, not a measurement
  of the actual video — pre-show length varies stream to stream. Treat it
  as a starting point; edit the `t=` value in `broadcasts.ts` by hand if
  the timestamp is off.
- **Thumbnail:** after writing the URL, the script checks YouTube's
  thumbnail for the new broadcast, as `fix-thumbnails` does (below). If it
  fails, you'll get a contact sheet of frames to pick from.
- **The race video:** the script downloads the broadcast at 720p (video
  only, 330-800 MB, 1½-4 minutes) to `working-data/videos/`, named like
  `26s4-r10-road-america.mp4`. A video that is already there is reused.
  Nothing deletes these; clear the folder whenever you like. If the download
  fails (YouTube blocking, say), the script streams 12 frames as
  `fix-thumbnails` does.
- **Frames from the video:** up to 20, in rows of 4. The first row is the
  pace lap: the script finds where the red "Starting grid" cards end, follows
  the pace lap until the timing tower appears, and keeps the 4 frames where
  cars fill the most of the picture, at least 20 seconds apart (parked cars
  in aerial shots are too small to count). Then 4 bursts of 4 frames, a
  second apart, from the middle of the race. Without the pace lap, the sheet
  has the 16 race frames only. A burst that would start on a title card
  moves 60 s later, then 60 s earlier, then 120 s either way (staying in its
  part of the race); if every try is a card, its row is left out. Each row
  keeps its own line: a frame dropped as a title card leaves a black gap, and
  the numbers skip it.
- **Frame archive:** every new broadcast gets these frames saved in
  `thumbnail-archive/` (below), pass or fail.

---

## fix-thumbnails

The Broadcasts section shows YouTube's own thumbnail for each broadcast.
Some are a GSRC title card instead of racing (the red 26S4 "starting grid"
cards). This script finds those and replaces them with a frame from the race:

```bash
npm run fix-thumbnails                    # every season, automatic picks
npm run fix-thumbnails -- --season 26S4   # one season
npm run fix-thumbnails -- --season 26S4 --round 6   # one broadcast
npm run fix-thumbnails -- --season 26S4 --round 6 --pick --force
    # choose a frame even though the check passed (it can be wrong: flags
    # on poles have been taken for a boat)
npm run fix-thumbnails -- --dry-run       # list the failures, change nothing
npm run fix-thumbnails -- --pick          # choose each one yourself
```

**Requires:** `ffmpeg` and `yt-dlp` on your `PATH` (`brew install ffmpeg yt-dlp`).

### The optional car check

The title-card check is plain colour arithmetic. To also catch thumbnails
showing no cars (commentator webcams, empty track, white grid cards), install
the optional car detector once:

```bash
npm run setup-vision
```

It installs [transformers.js](https://huggingface.co/docs/transformers.js)
into `scripts/vision/` (about 480 MB, git-ignored, never installed by CI) and
downloads a 42 MB object-detection model on first use. Without it, both
scripts print one line saying the car check was skipped and carry on.

`--cars` chooses how strict it is:

| Flag                     | Fails            |
| ------------------------ | ---------------- |
| `--cars empty` (default) | no cars at all   |
| `--cars lonely`          | one car or none  |
| `--cars off`             | title cards only |

### Scenic shots

GSRC's pre-race cameras sometimes show the track itself, with no cars: the
Road America arch, a wide view of the Nürburgring. Those make good thumbnails,
so when YouTube's thumbnail fails only for want of cars, the scripts ask
[CLIP](https://openai.com/research/clip) how scenic it is. At 0.85 or above
it is kept, with a line like:

```
YouTube's thumbnail has no cars but is a scenic shot (0.96): keeping it.
```

The round's track name on a sign counts in its favour. Webcams, results
tables, cockpit views and title cards are never kept this way (title cards
are not even asked). `fix-thumbnails` lists these under "Kept as scenic
shots"; `--force` still offers frames for one.

CLIP runs in the same optional vision package. It is downloaded the first
time a thumbnail needs it (about 150 MB, into the git-ignored
`scripts/vision/models/`); the scripts say so while it loads. If it can't
load, the failure stands and the scripts say why once.

### Picking a replacement

For each failure, the script grabs 12 frames spread at random over the middle
half of the race (from 15 minutes after the URL's `?t=` to the end of the
video), drops any title cards, and, with `--pick` (and always in
`add-broadcast`), opens a numbered contact sheet and asks:

```
Pick 1-12, d = keep YouTube's, a = auto, s = skip:
```

- **1-12:** save that frame to `public/custom-thumbs/` and add `thumb:` to
  the broadcast in `src/data/broadcasts.ts`.
- **d:** keep YouTube's thumbnail. The video is added to
  `scripts/data/thumbnail-keep.json`, so later runs leave it alone.
- **a:** the automatic pick: the frame where cars fill the most of the
  picture (earliest wins a tie), or, without the detector, the middle one.
- **s:** do nothing; the next run asks again.

Without `--pick`, or with no terminal to ask in, every failure gets the
automatic pick. Review with
`git diff src/data/broadcasts.ts scripts/data/thumbnail-keep.json` and look
at the new images before committing.

### The frame archive

Whenever frames are grabbed (every `add-broadcast`, and each failure in
`fix-thumbnails`), they are kept at the best resolution YouTube has, up to
2560x1440 on recent broadcasts, in a git-ignored folder:

```
thumbnail-archive/26S4/r10-road-america/
    cars-14 1h02m15s.jpg     car count first (with the detector), then the time
    cars-09 0h48m40s.jpg
    ...
    sheet.jpg                all of them on one numbered page
```

Title cards are left out. Sort by name, descending, to see the busiest frames
first: handy for a fundraiser header image. Re-running replaces that
broadcast's folder. Expect a few MB per broadcast.

### When YouTube blocks downloads

After heavy use, YouTube sometimes refuses video streams (HTTP 403, or yt-dlp
reporting that only images are available). The scripts retry with a fresh
link, and on the last try step down to the `mweb` client at 360p: plenty for
the 640-wide site thumbnail, smaller frames in the archive.

`mweb` needs a "proof of origin" (PO) token. The
[bgutil-ytdlp-pot-provider](https://github.com/Brainicism/bgutil-ytdlp-pot-provider)
add-on makes one locally, with no sign-in:

- the yt-dlp plugin: `bgutil-ytdlp-pot-provider.zip` from its releases, in
  `~/.config/yt-dlp/plugins/`;
- the token generator: the repo cloned to `~/bgutil-ytdlp-pot-provider`,
  then `npm ci && npx tsc` in its `server/` folder (about 175 MB).

`yt-dlp -v <video URL>` lists `bgutil` under "PO Token Providers" when it is
installed. Keep yt-dlp current (`brew upgrade yt-dlp`): YouTube changes often.
