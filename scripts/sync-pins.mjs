/**
 * Maintainer-only check. Read the npm lock from an isolated installation
 * of the fifteen exact runtime releases. Keep only public Fjell metadata.
 * No consumer paths, private registries or credentials belong in the catalog.
 */
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const [input] = process.argv.slice(2);
if (!input || process.argv.length !== 3)
  throw new Error("Pass the lockfile from a clean guide installation.");
const root = new URL("../catalog.json", import.meta.url);
const catalog = JSON.parse(readFileSync(root, "utf8"));
const { packages, lockfileVersion } = JSON.parse(readFileSync(input, "utf8"));
assert.equal(lockfileVersion, 3);
const direct = Object.values(catalog.roles)
  .map((r) => r.implementations.typescript)
  .filter(
    (v) => v?.distribution === "npm" && v.package !== "@fjell/common-config",
  );
assert.equal(direct.length, 15);
const relativeName = (name) => name.slice("@fjell/".length);
const exact = /^[0-9]+\.[0-9]+\.[0-9]+$/;
const records = new Map();
for (const [path, row] of Object.entries(packages)) {
  const found = path.match(/(?:^|\/)node_modules\/(@fjell\/[a-z0-9-]+)$/);
  if (!found) continue;
  const [, name] = found;
  assert.ok(direct.some((d) => d.package === name));
  assert.match(row.version, exact);
  assert.equal(
    row.resolved,
    "https://registry.npmjs.org/" +
      name +
      "/-/" +
      relativeName(name) +
      "-" +
      row.version +
      ".tgz",
  );
  assert.match(row.integrity, /^sha512-[A-Za-z0-9+/]{86}==$/);
  const pins = {};
  for (const group of [
    row.dependencies,
    row.peerDependencies,
    row.optionalDependencies,
  ]) {
    for (const [dep, pin] of Object.entries(group ?? {})) {
      if (!dep.startsWith("@fjell/")) continue;
      assert.match(pin, exact);
      if (Object.hasOwn(pins, dep)) assert.equal(pins[dep], pin);
      pins[dep] = pin;
    }
  }
  const id = name + "@" + row.version;
  const record = { integrity: row.integrity, pins };
  if (records.has(id)) assert.deepEqual(records.get(id), record);
  records.set(id, record);
}
const seen = new Set();
for (const impl of direct) {
  const { package: name, version } = impl;
  const row = packages["node_modules/" + name];
  assert.equal(packages[""].dependencies[name], version);
  assert.equal(row.version, version);
  assert.equal(row.integrity, impl.integrity);
  const found = new Map();
  function collect(pkg, v) {
    if (found.has(pkg)) {
      assert.equal(
        found.get(pkg),
        v,
        "Review multiple exact pins inside one release",
      );
      return;
    }
    found.set(pkg, v);
    const id = pkg + "@" + v;
    assert.ok(records.has(id), "Missing exact runtime release " + id);
    seen.add(id);
    for (const [dep, pin] of Object.entries(records.get(id).pins))
      collect(dep, pin);
  }
  collect(name, version);
  const immediate = Object.keys(records.get(name + "@" + version).pins)
    .map(relativeName)
    .sort();
  assert.deepEqual(immediate, impl.dependencies);
  found.delete(name);
  impl.runtimePins = Object.fromEntries(
    [...found]
      .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
      .map(([pkg, v]) => [relativeName(pkg), v]),
  );
}
assert.deepEqual(seen, new Set(records.keys()));
writeFileSync(root, JSON.stringify(catalog, null, 2) + "\n");
console.log(
  "Checked",
  direct.length,
  "top-level runtime packages and",
  seen.size,
  "distinct releases.",
);
