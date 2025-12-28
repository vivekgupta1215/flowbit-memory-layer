import { initMemoryStore } from "./memory/memoryStore.js";
import humanCorrections from "./data/human_corrections.json" assert { type: "json" };
import { learnFromCorrections } from "./engine/learn.js";

async function main() {
  initMemoryStore();

  for (const correction of humanCorrections) {
    learnFromCorrections(correction);
  }

  console.log("Learning complete. Memory updated.");
}

main();
