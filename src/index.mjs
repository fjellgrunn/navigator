import { readFileSync } from "node:fs";
import { choose, describe, readingPath, lookupRecipe } from "./engine.mjs";
export {
  languages,
  goals,
  policies,
  databases,
  frontends,
  selectionSchema,
  capabilities,
} from "./engine.mjs";
function freeze(value) {
  if (value && typeof value === "object") {
    for (const field of Object.values(value)) freeze(field);
    Object.freeze(value);
  }
  return value;
}
export const catalog = freeze(
  JSON.parse(readFileSync(new URL("../catalog.json", import.meta.url), "utf8")),
);
export const plan = (request) => choose(catalog, request);
export const explain = (role, language) => describe(catalog, role, language);

export const recipe = (role, language) => lookupRecipe(catalog, role, language);

export const topics = freeze(
  Object.fromEntries(
    Object.entries(catalog.library.routes).map(([key, route]) => [
      key,
      route.question,
    ]),
  ),
);
export const reading = (topic) => readingPath(catalog, topic);
