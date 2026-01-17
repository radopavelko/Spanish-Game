import { WORDS } from "../src/words.js";

const ids = new Set();

WORDS.forEach(({ id, es, icon, en }) => {
  if (!es) {
    throw new Error(`Missing Spanish word for id ${id}`);
  }
  if (en) {
    throw new Error(`Unexpected English word for id ${id}`);
  }
  if (!icon) {
    throw new Error(`Missing icon for id ${id}`);
  }
  if (ids.has(id)) {
    throw new Error(`Duplicate id ${id}`);
  }
  ids.add(id);
});

if (WORDS.length < 240) {
  throw new Error("Expected at least 240 Spanish words for the expanded list.");
}

console.log(`Smoke test passed with ${WORDS.length} Spanish words.`);
