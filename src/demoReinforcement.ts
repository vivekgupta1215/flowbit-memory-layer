import { db } from "./memory/memoryStore.js";
import { learnFromCorrections } from "./engine/learn.js";
import humanCorrections from "./data/human_corrections.json" assert { type: "json" };

function showRules(vendor: string) {
  return new Promise<void>((resolve) => {
    db.all(
      `SELECT vendor, field, rule, confidence 
       FROM correction_memory 
       WHERE vendor = ?`,
      [vendor],
      (err, rows) => {
        console.log(`\n MEMORY FOR ${vendor}\n`);
        console.table(rows);
        resolve();
      }
    );
  });
}

async function run() {

  console.log("\n REINFORCEMENT LEARNING DEMO\n");

  const vendor = "Parts AG";

  console.log("\n BEFORE APPROVAL\n");
  await showRules(vendor);

  //
  // Pick a correction the HUMAN approved
  //
  const correction = humanCorrections.find(
    (c: any) => c.invoiceId === "INV-B-001"
  );

  console.log("\n HUMAN APPROVES SYSTEM BEHAVIOUR\n");
  console.dir(correction, { depth: null });

  learnFromCorrections(correction);

  console.log("\n MEMORY UPDATED (Confidence Reinforced)\n");

  console.log("\n AFTER APPROVAL\n");
  await showRules(vendor);

  console.log("\n REINFORCEMENT COMPLETE\n");
}

run();
