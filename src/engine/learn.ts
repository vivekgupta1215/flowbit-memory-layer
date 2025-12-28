import { saveVendorMemory } from "../memory/vendorMemory.js";
import {
  saveCorrectionMemory,
  updateCorrectionConfidence
} from "../memory/correctionMemory.js";
import { saveResolution } from "../memory/resolutionMemory.js";
import { savePOMemory } from "../memory/poMemory.js";

export function learnFromCorrections(correction: any) {
  const { invoiceId, vendor, corrections, finalDecision } = correction;

  
  // Always store human decision outcome
  saveResolution(invoiceId, vendor, finalDecision);

  // Loop over all corrections applied by a human
  for (const c of corrections) {
    
    // Vendor Memory — Service Date Mapping
    if (c.field === "serviceDate") {
      saveVendorMemory(vendor, "Leistungsdatum", "serviceDate", 0.7);
    }

    // VAT Included Rule
    if (c.field === "taxTotal") {
      saveCorrectionMemory(vendor, "taxTotal", "VAT included rule", 0.7);
    }

    // Currency Recovery Rule
    if (c.field === "currency") {
      saveCorrectionMemory(vendor, "currency", "currency from rawText", 0.7);
    }

    // Skonto Terms
    if (c.field === "discountTerms") {
      saveCorrectionMemory(vendor, "discountTerms", "skonto terms", 0.7);
    }

    // Freight Description → SKU Memory
    if (c.field === "sku") {
      saveCorrectionMemory(
        vendor,
        "sku",
        "freight description mapping",
        0.7
      );
    }

    // PO Suggestion Memory
    if (c.field === "poNumber" && c.sku) {
      savePOMemory(vendor, c.sku, c.value, 0.7);
    }

    // Apply Reinforcement ONLY WHEN APPROVED
    if (finalDecision === "approved") {
      if (c.field === "taxTotal") {
        updateCorrectionConfidence(
          vendor,
          "taxTotal",
          "VAT included rule",
          0.05
        );
      }

      if (c.field === "currency") {
        updateCorrectionConfidence(
          vendor,
          "currency",
          "currency from rawText",
          0.05
        );
      }

      if (c.field === "discountTerms") {
        updateCorrectionConfidence(
          vendor,
          "discountTerms",
          "skonto terms",
          0.05
        );
      }

      if (c.field === "sku") {
        updateCorrectionConfidence(
          vendor,
          "sku",
          "freight description mapping",
          0.05
        );
      }

      if (c.field === "poNumber") {
        updateCorrectionConfidence(
          vendor,
          "poNumber",
          "po suggestion rule",
          0.05
        );
      }
    }
  }
}
