import { db } from "./memoryStore.js";

export function savePOMemory(
  vendor: string,
  sku: string,
  poNumber: string,
  confidence: number
) {
  db.run(
    `INSERT INTO po_memory (vendor, sku, poNumber, confidence)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(vendor, sku, poNumber)
     DO UPDATE SET confidence = excluded.confidence`,
    [vendor, sku, poNumber, confidence]
  );
}

export function getPOMemory(vendor: string, sku: string): Promise<any[]> {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT vendor, sku, poNumber, confidence
       FROM po_memory
       WHERE vendor = ? AND sku = ?`,
      [vendor, sku],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      }
    );
  });
}
