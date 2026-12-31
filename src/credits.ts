import anthemCredits from "./data/anthem-credits.json";
import { COUNTRIES } from "./data/countries";

interface Credit {
  title: string;
  artist: string;
  license: string;
  url: string;
}

const LICENCE_LINKS: Record<string, string> = {
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  CC0: "https://creativecommons.org/publicdomain/zero/1.0/",
};

const names = new Map(COUNTRIES.map(({ code, name }) => [code, name]));

const link = (url: string, text: string): string =>
  `<a href="${Bun.escapeHTML(url)}">${Bun.escapeHTML(text)}</a>`;

function creditItem([code, credit]: [string, Credit]): string {
  const { title, artist, license, url } = credit;
  const licenceUrl = LICENCE_LINKS[license];
  const parts = [
    link(url, title.replace(/\.\w+$/, "")),
    Bun.escapeHTML(artist),
    licenceUrl ? link(licenceUrl, license) : Bun.escapeHTML(license),
  ];
  const label = names.get(code) ?? "Midnight";
  return `<li><b>${Bun.escapeHTML(label)}</b>: ${parts.filter(Boolean).join(", ")}</li>`;
}

export function creditsPage(): string {
  const items = Object.entries<Credit>(anthemCredits).map(creditItem);
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Credits</title>
    <style>
      body { max-width: 45rem; margin: 2rem auto; padding: 0 1rem; font: 1rem/1.5 system-ui, sans-serif; color: white; background: #0b1030; }
      a { color: #ffd166; }
      li { margin: 0.4rem 0; overflow-wrap: anywhere; }
    </style>
  </head>
  <body>
    <p><a href="./">Back to the countdown</a></p>
    <h1>Credits</h1>
    <p>Flags are from ${link("https://flaglog.com/country-codes/", "flaglog.com")} and Wikimedia Commons, and the map is from ${link("https://www.naturalearthdata.com/", "Natural Earth")}.</p>
    <p>The recordings below are from Wikimedia Commons. Each was trimmed to a short clip and volume-matched; clips of CC BY-SA recordings stay under the same licence. The other anthems were made from MIDI files from ${link("https://www.midiworld.com", "midiworld.com")} and ${link("https://www.hamienet.com", "hamienet.com")}.</p>
    <ul>
      ${items.join("\n      ")}
    </ul>
  </body>
</html>
`;
}
