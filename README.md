# Around the World New Year's Countdown

My son loves geography, so every New Year's Eve we follow midnight around the world, from Kiribati first thing in the morning (Eastern Time) to American Samoa the next day, shouting "Happy New Year" to each country as it gets there. This puts the whole day on the TV.

## Running it

You need [Bun](https://bun.com) 1.5 (`mise install` picks it up from `.tool-versions`).

```sh
bun start
```

Open <http://localhost:2027>, click **Start the party** (browsers won't play sound without a click), press **F** for full screen and AirPlay it to the TV.

- Each country is celebrated once, when its first time zone reaches midnight. Countries with several time zones show when each part gets there.
- Between new years it tours the countries coming up, 30 seconds each, with flags, facts (two at a time, different ones on the next visit), animals, a map and a clip of the anthem (**M** mutes the anthems, never the alarm). The little world map turns gold as countries reach the new year.
- Every fifth turn is a quiz: two questions about the last four countries shown, each with 10 seconds to guess and 5 seconds of answer. Tap or click an answer to see if you were right.
- Click a country (its flag or name in the lists, or either map) to see it in the next 30 seconds, or double-click for two quiz questions about it. Several clicks queue up.
- One minute before each new year an alarm rounds everyone up.
- The last ten seconds are a big countdown with every country to shout.
- Then: fireworks and Auld Lang Syne.

## Rehearsing

Pick a new year from the menu on the start screen, or pretend it is any time you like with a unix timestamp (seconds or milliseconds):

<http://localhost:2027/?now=1798740825>

## Putting it on a website

```sh
bun run build
```

This writes `dist/`, which any static host can serve from any folder. It holds the schedule for one new year, worked out at build time, so build it again each December.

## Working on it

```sh
bun dev       # reloads as you edit
bun verify    # type check, lint, format check and tests
```

Midnights come from the IANA time zone data inside Bun, so upgrade Bun each December. Governments change their clocks more often than you'd think: Morocco, Cuba and four parts of Canada all did in 2026.

## Where the data lives

- `src/data/countries.ts`: countries and their time zones
- `src/data/facts.ts`: facts, greetings and animals
- `public/map.json`: built by `tools/build-map.ts` from Natural Earth's [1:50m countries](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_50m_admin_0_countries.geojson)
- `public/anthems`: built by `tools/fetch-anthems.ts` from the recordings listed in `tools/anthem-sources.json`

## Thanks

- Anthem recordings are from [Wikimedia Commons](https://commons.wikimedia.org), mostly the United States Navy Band's public domain ones. Each clip is trimmed and volume-matched; performers, licences and links are in [`src/data/anthem-credits.json`](src/data/anthem-credits.json), and clips of CC BY-SA recordings stay under the same licence. Countries without a recording there use MIDI files from [midiworld.com](https://www.midiworld.com) and [hamienet.com](https://www.hamienet.com).
- [flaglog.com](https://flaglog.com/country-codes/) for flags; the Syrian and Kyrgyz ones are from Wikimedia Commons (public domain)
- [timeanddate.com](https://www.timeanddate.com/), which we used for the first couple of years
- [Natural Earth](https://www.naturalearthdata.com/) for the map (public domain)
