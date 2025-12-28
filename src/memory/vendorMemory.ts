import { db } from "./memoryStore.js";

export function getVendorMemories(vendor: string): Promise<any[]> {
  return new Promise((resolve) => {
    db.all(
      "SELECT * FROM vendor_memory WHERE vendor = ?",
      [vendor],
      (_, rows) => resolve(rows)
    );
  });
}

export function saveVendorMemory(
  vendor: string,
  pattern: string,
  meaning: string,
  confidence = 0.6
) {
  db.run(
    `INSERT INTO vendor_memory (vendor, pattern, meaning, confidence)
     VALUES (?, ?, ?, ?)`,
    [vendor, pattern, meaning, confidence]
  );
}
