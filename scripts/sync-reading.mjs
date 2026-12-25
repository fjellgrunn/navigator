/**
 * Maintainer-only import. Use the checked-out, reviewed books revision.
 * Consume two data files and never execute programs from the input tree.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import assert from "node:assert/strict";
const [path] = process.argv.slice(2);
if (!path || process.argv.length !== 3)
  throw new Error("Pass one books checkout.");
const file = new URL("../catalog.json", import.meta.url);
const catalog = JSON.parse(readFileSync(file, "utf8"));
const fromBooks = (key) => JSON.parse(readFileSync(join(path, key), "utf8"));
const { author, publisher, edition, source, volumes } = fromBooks(
  "output/catalog.json",
);
const routes = fromBooks("docs/routes.json");
assert.equal(edition, 3);
assert.equal(source, "https://github.com/fjellgrunn/books/tree/v0.3.0");
const chapters = {};
const wanted = new Set(Object.values(routes).flatMap((r) => r.chapters));
for (const volume of volumes) {
  for (const { href, ...chapter } of volume.chapters) {
    const id = volume.id + "/" + chapter.number;
    if (!wanted.has(id)) continue;
    assert.equal(
      href,
      "html/" +
        volume.id +
        ".html" +
        (chapter.number ? "#task-" + chapter.number : "#introduction"),
    );
    assert.ok(!Object.hasOwn(chapters, id));
    chapters[id] = {
      ...chapter,
      book: volume.title,
      focus: volume.focus,
      id,
      url: catalog.guide + "library/" + href,
    };
  }
}
assert.deepEqual(new Set(Object.keys(chapters)), wanted);
catalog.library = { author, publisher, edition, source, routes, chapters };
writeFileSync(file, JSON.stringify(catalog, null, 2) + "\n");
console.log(
  Object.keys(routes).length,
  "questions and",
  wanted.size,
  "distinct chapters",
);
