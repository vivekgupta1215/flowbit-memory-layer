import { initMemoryStore } from "./memory/memoryStore.js";
import invoices from "./data/invoices.json" assert { type: "json" };
import { recallMemory } from "./engine/recall.js";
import { applyMemory } from "./engine/apply.js";
import { decide } from "./engine/decide.js";

console.log("index.ts running…");

async function main() {
  try {
    initMemoryStore();

    const invoice = invoices[3];

    const memory = await recallMemory(invoice);

    const applied = await applyMemory(invoice, memory);

    const decision = decide(applied);

    console.log("FINAL OUTPUT:");
    console.dir(
      {
        normalizedInvoice: applied.normalized,
        proposedCorrections: applied.proposedCorrections,
        requiresHumanReview: decision.requiresHumanReview,
        reasoning: decision.reasoning,
        confidenceScore: decision.confidenceScore
      },
      { depth: 10 }
    );

  } catch (err) {
    console.error("🔥 UNCAUGHT ERROR IN MAIN()");
    console.error(err);
  }
}

main().catch((e) => console.error(e));
