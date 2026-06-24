// server/triage.js — safety-first triage engine.
// Walks the clinician-reviewable tiers in order (most urgent first) and returns
// the first match. Errs toward caution: an unmatched description routes to ROUTINE
// booking, never silently to "no action".
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const __dirname = dirname(fileURLToPath(import.meta.url));
const RULES = JSON.parse(readFileSync(join(__dirname, "config", "triage-rules.json"), "utf8"));

export function runTriage(intakeText) {
  const text = String(intakeText || "").toLowerCase();
  for (const tier of RULES.tiers) {
    const hit = tier.keywords.find((k) => text.includes(k.toLowerCase()));
    if (hit) {
      return {
        level: tier.level,
        disposition: tier.disposition,
        queue: tier.queue,
        say: tier.say,
        matched: hit,
      };
    }
  }
  const d = RULES.default;
  return { level: d.level, disposition: d.disposition, queue: d.queue, say: d.say, matched: null };
}
