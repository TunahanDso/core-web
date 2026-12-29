import assert from "node:assert/strict";
import test from "node:test";
import rows from "../../lib/atlas/catalog.json" with { type: "json" };
import { render } from "../../lib/atlas/render.mjs";

for (const lang of ["tr", "en"]) {
  test(`Hydronom is the V2 page in ${lang}`, () => {
    const { html } = render(rows, lang, "teknolojiler", "hydronom");
    assert.match(html, /id="tasks"/);
    assert.ok(html.includes(lang === "tr" ? "Beş araç." : "Five vehicles."));
    assert.doesNotMatch(html, /hydronom-yol-haritasi/);
    const home = render(rows, lang).html;
    assert.ok(home.includes(`href="/${lang}/teknolojiler/hydronom"`));
    assert.doesNotMatch(home, /hydronom-yol-haritasi/);
  });
}
