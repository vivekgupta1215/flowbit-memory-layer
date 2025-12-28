import { db } from "../memory/memoryStore.js";

db.run("DELETE FROM correction_memory", (err) => {
  if (err) console.error(err);
  else console.log("🧹 correction_memory table cleared");

  process.exit();
});
