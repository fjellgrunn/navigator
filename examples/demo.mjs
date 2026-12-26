import { plan } from "../src/index.mjs";
import task from "./entries.json" with { type: "json" };
const answer = plan(task);
console.log(answer.outcome, answer.database);
for (const part of answer.components) {
  console.log(
    part.evidence.package,
    part.evidence.version,
    part.evidence.distribution,
  );
  console.log(part.why, part.limit, part.probe);
}
