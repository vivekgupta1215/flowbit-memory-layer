import { db } from "./memoryStore.js";

export function saveCorrectionMemory(
  vendor: string,
  field: string,
  rule: string,
  confidence: number
) {
  db.run(
    `INSERT INTO correction_memory (vendor, field, rule, confidence)
     VALUES (?, ?, ?, ?)
     ON CONFLICT(vendor, field, rule)
     DO UPDATE SET confidence = excluded.confidence`,
    [vendor, field, rule, confidence]
  );
}

export function getCorrectionMemory(vendor: string): Promise<any[]> {
  return new Promise((resolve, reject) => {
    db.all(
      `SELECT vendor, field, rule, confidence
       FROM correction_memory
       WHERE vendor = ?`,
      [vendor],
      (err, rows) => {
        if (err) reject(err);
        else resolve(rows || []);
      }
    );
  });
}

export function updateCorrectionConfidence(
  vendor: string,
  field: string,
  rule: string,
  delta: number
) {
  db.run(
    `UPDATE correction_memory
     SET confidence = MIN(0.95, MAX(0.1, confidence + ?))
     WHERE vendor = ? AND field = ? AND rule = ?`,
    [delta, vendor, field, rule]
  );
}
