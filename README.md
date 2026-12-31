# Around the World New Year's Countdown

My son loves geography, so every New Year's Eve we follow midnight around the world, from Kiribati first thing in the morning (Eastern Time) to American Samoa the next day, shouting "Happy New Year" to each country as it gets there. This puts the whole day on the TV.

## Running it

You need [Bun](https://bun.com) 1.5 (`mise install` picks it up from `.tool-versions`).

```sh
bun start
```

Open <http://localhost:2027>, click **Start the party** (browsers won't play sound without a click), press **F** for full screen and AirPlay it to the TV.

- One minute before each new year an alarm rounds everyone up.
- The last ten seconds are a big countdown with every country to shout.
- Then: fireworks.

## Rehearsing

Pick a new year from the menu on the start screen, or pretend it is any time you like with a unix timestamp (seconds or milliseconds):

<http://localhost:2027/?now=1798740825>

## Working on it

```sh
bun dev       # reloads as you edit
bun verify    # type check, lint, format check and tests
```

Midnights come from the IANA time zone data inside Bun, so upgrade Bun each December. Governments change their clocks more often than you'd think: Morocco, Cuba and four parts of Canada all did in 2026.

## Thanks

- [flaglog.com](https://flaglog.com/country-codes/) for flags; the Syrian and Kyrgyz ones are from Wikimedia Commons (public domain)
- [timeanddate.com](https://www.timeanddate.com/), which we used for the first couple of years
