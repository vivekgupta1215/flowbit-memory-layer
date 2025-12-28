import invoices from "./data/invoices.json" assert { type: "json" };
import humanCorrections from "./data/human_corrections.json" assert { type: "json" };

import { recallMemory } from "./engine/recall.js";
import { applyMemory } from "./engine/apply.js";
import { decide } from "./engine/decide.js";
import { learnFromCorrections } from "./engine/learn.js";

console.log("\n SUPPLIER GMBH DEMO\n");

async function runDemo() {

  //
  // ---------- PHASE 1 ----------
  //
  const invoice1 = invoices.find((i: any) => i.invoiceId === "INV-A-001");

  if (!invoice1) {
    console.log(" Invoice INV-A-001 not found");
    return;
  }

  console.log("\n FIRST INVOICE (Before Learning)\n");
  console.dir(invoice1, { depth: null });

  const memory1 = await recallMemory(invoice1);
  const applied1 = await applyMemory(invoice1, memory1);
  const decision1 = decide(applied1);

  console.log("\n SYSTEM DECISION (Before Learning)\n");
  console.dir(decision1, { depth: null });

  //
  // ---------- PHASE 2 ----------
  //
  console.log("\n HUMAN TEACHES SYSTEM (Service Date)\n");

  const correction = humanCorrections.find(
    (c: any) => c.invoiceId === "INV-A-001"
  );

  if (!correction) {
    console.log(" No matching correction entry found.");
    return;
  }

  console.log("\n HUMAN CORRECTION\n");
  console.dir(correction, { depth: null });

  learnFromCorrections(correction);

  console.log("\n MEMORY UPDATED\n");

  //
  // ---------- PHASE 3 ----------
  //
  const invoice2 = invoices.find((i: any) => i.invoiceId === "INV-A-003");

  if (!invoice2) {
    console.log(" Invoice INV-A-003 not found");
    return;
  }

  console.log("\n SECOND INVOICE (After Learning)\n");
  console.dir(invoice2, { depth: null });

  const memory2 = await recallMemory(invoice2);
  const applied2 = await applyMemory(invoice2, memory2);
  const decision2 = decide(applied2);

  console.log("\n SYSTEM DECISION (After Learning)\n");
  console.dir(decision2, { depth: null });

  console.log("\n DEMO COMPLETE — Supplier GmbH learned service date & PO mapping\n");
}

runDemo().catch(err => console.error(err));
