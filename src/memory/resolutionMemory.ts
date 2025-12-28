import { db } from "./memoryStore.js";

export function saveResolution(
  invoiceId: string,
  vendor: string,
  decision: string
) {
  db.run(
    `INSERT INTO resolution_memory (invoiceId, vendor, decision)
     VALUES (?, ?, ?)`,
    [invoiceId, vendor, decision]
  );
}
