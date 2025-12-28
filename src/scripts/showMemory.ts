import { db } from "../memory/memoryStore.js";

db.all(
  "SELECT vendor, field, rule, confidence FROM correction_memory",
  (err: any, rows: any[]) => {
    if (err) {
      console.error("DB Error:", err);
    } else {
      console.log("\n Correction Memory Snapshot:\n");
      console.table(rows);
    }

    process.exit();
  }
);
