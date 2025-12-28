# Flowbit AI Agent — Memory Learning Layer (Invoice Automation)

This project implements a **Memory-Driven Learning Layer** on top of an invoice extraction pipeline.

Instead of treating every invoice as new, the system:

✔ learns from human reviewers  
✔ remembers vendor-specific rules  
✔ improves correction accuracy over time  
✔ stores confidence scores  
✔ keeps learning explainable & auditable  

Persistence is handled using **SQLite**, so learning survives restarts.

This assignment was built using:

✅ Node.js  
✅ TypeScript (strict mode)  
✅ SQLite  

---

##  What Problem Does This Solve?

Companies process thousands of invoices daily.  
Many corrections repeat:

- VAT already included  
- missing service date  
- wrong PO number  
- freight description → SKU  
- duplicate invoices

Today these corrections are often **lost knowledge**.

 This project **stores & reuses them safely**.

---

#  Core Features

| Feature | Description |
|--------|-------------|
| Vendor Memory | Learns vendor-specific fields |
| Correction Memory | Remembers repeated corrections |
| PO Memory | Suggests PO based on SKU |
| Duplicate Detection | Flags risky duplicate invoices |
| Human Reinforcement | Confidence increases when approved |
| Auditability | Every action is explainable |

---

#  System Architecture



RAW INVOICE
⬇
MEMORY RECALL
⬇
APPLY MEMORY RULES
⬇
AI DECISION
• Auto-Approve OR
• Human Review
⬇
HUMAN INPUT
⬇
MEMORY UPDATE & CONFIDENCE REINFORCEMENT

---

#  Project Structure
src/
index.ts → main test runner
demoRunner.ts → learning demo
demoReinforcement.ts → confidence demo
train.ts → preload memory (optional)

data/
invoices.json
human_corrections.json

engine/
recall.ts
apply.ts
decide.ts
learn.ts
duplicateCheck.ts

memory/
memoryStore.ts
correctionMemory.ts
vendorMemory.ts
poMemory.ts
resolutionMemory.ts

---

#  Database Schema (SQLite)

| Table | Purpose |
|------|--------|
| `vendor_memory` | Vendor-specific field mapping |
| `correction_memory` | Learned correction rules |
| `po_memory` | SKU → PO relationships |
| `resolution_memory` | Human decisions |
| `duplicate_memory` | Prevents duplicates |

---

#  Decision Policy

| Case | Result |
|------|--------|
| Duplicate risk | ALWAYS human review |
| Correction confidence < threshold | Human review |
| No corrections needed | Auto-approve |

---

#  Reinforcement Learning

When humans approve corrections:
confidence += 0.05 (max 0.95)


So the system becomes **safer & smarter** over time.

---

#  Code Explained (Beginner-Friendly)

We have **4 main engines**:

---

## 1️⃣ recall.ts — Fetch learned memory

```ts
/**
 * Loads memory from SQLite for this vendor.
 * Runs BEFORE processing invoice.
 */
```

## 2️⃣ apply.ts — Apply rules to invoice
/**
 * Applies memory to normalize or correct invoice:
 *  - VAT included rule
 *  - currency recovery
 *  - Skonto detection
 *  - freight description → SKU
 *  - PO suggestion
 *  - duplicate detection
 */

## 3️⃣ decide.ts — Risk decision
/**
 * Determines whether:
 *  - invoice can auto-approve
 *  - or needs human review
 *  - calculates confidence score
 */


## 4️⃣ learn.ts — Memory updates
/**
 * Stores human-verified corrections.
 * Reinforces confidence when approved.
 */

How To Run (Step-By-Step)
1️⃣ Install Node packages
npm install

2️⃣ Run Main Engine Test
npm run demo

This shows:
✔ system suggestion BEFORE learning
✔ human correction
✔ system improvement AFTER learning

3️⃣ Run Reinforcement Demo
npm run reinforce

This shows:
✔ confidence increasing when approved

4️⃣ Optional — Run index test
node --loader ts-node/esm src/index.ts

This runs a single invoice through pipeline.

#  BONUS — Add These Scripts To `package.json`

So beginners can run easily:

```json
"scripts": {
  "demo": "node --loader ts-node/esm src/demoRunner.ts",
  "reinforce": "node --loader ts-node/esm src/demoReinforcement.ts",
  "start": "node --loader ts-node/esm src/index.ts"
}