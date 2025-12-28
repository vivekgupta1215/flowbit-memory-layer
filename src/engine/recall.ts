import { db } from "../memory/memoryStore.js";

export async function recallMemory(invoice: any) {
  const vendor = invoice.vendor;

  return new Promise((resolve, reject) => {

    const memory: any = {
      vendorRules: [],
      correctionRules: []
    };

    //
    // 1️⃣ LOAD VENDOR MEMORY
    //
    db.all(
      `SELECT pattern, meaning, confidence 
       FROM vendor_memory 
       WHERE vendor = ?`,
      [vendor],
      (err, rows) => {
        if (err) return reject(err);

        memory.vendorRules = rows ?? [];

        //
        // 2️⃣ LOAD CORRECTION MEMORY
        //
        db.all(
          `SELECT field, rule, confidence 
           FROM correction_memory 
           WHERE vendor = ?`,
          [vendor],
          (err2, rows2) => {
            if (err2) return reject(err2);

            memory.correctionRules = rows2 ?? [];

            //
            // 🎉 RESOLVE ONLY AFTER BOTH LOADS
            //
            resolve(memory);
          }
        );
      }
    );
  });
}
