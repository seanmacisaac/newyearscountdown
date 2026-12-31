import { expect, test } from "bun:test";
import { creditsPage } from "../src/credits";
import credits from "../src/data/anthem-credits.json";

test("the credits page links every recording and names its licence", () => {
  const page = creditsPage();
  for (const { url, license } of Object.values(credits)) {
    expect(page).toContain(`href="${Bun.escapeHTML(url)}"`);
    expect(page).toContain(license);
  }
});
