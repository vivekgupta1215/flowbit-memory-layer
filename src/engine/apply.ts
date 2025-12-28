import { isPotentialDuplicate } from "./duplicateCheck.js";
import { getPOMemory } from "../memory/poMemory.js";

export interface AppliedResult {
  normalized: any;
  proposedCorrections: string[];
  duplicate?: boolean;
}

export async function applyMemory(invoice: any, memory: any): Promise<AppliedResult> {

  const proposedCorrections: string[] = [];
  const normalized = structuredClone(invoice.fields);

  // DUPLICATE CHECK — runs BEFORE anything else
  const dup = isPotentialDuplicate(invoice);

  if (dup) {
    proposedCorrections.push(
      `Potential duplicate of ${dup.duplicateOf} — ${dup.reason}`
    );

    return {
      normalized,
      proposedCorrections,
      duplicate: true
    };
  }

  // Vendor Memory Rules (Service Date)
  for (const rule of memory.vendorRules) {
    if (
      rule.pattern === "Leistungsdatum" &&
      rule.meaning === "serviceDate" &&
      !normalized.serviceDate
    ) {
      const match = invoice.rawText.match(
        /Leistungsdatum.*?(\d{2}\.\d{2}\.\d{4})/
      );

      if (match) {
        normalized.serviceDate = match[1];

        proposedCorrections.push(
          `serviceDate auto-filled from vendor rule (confidence ${rule.confidence})`
        );
      }
    }
  }

  // VAT Included Rules (Parts AG)
  for (const rule of memory.correctionRules) {
    if (rule.rule === "VAT included rule") {
      const txt = invoice.rawText.toLowerCase();

      if (
        txt.includes("mwst") ||
        txt.includes("vat") ||
        txt.includes("incl")
      ) {
        const gross = normalized.grossTotal;
        const rate = normalized.taxRate;

        const net = +(gross / (1 + rate)).toFixed(2);
        const tax = +(gross - net).toFixed(2);

        if (tax !== normalized.taxTotal) {
          normalized.taxTotal = tax;

          proposedCorrections.push(
            `Adjusted taxTotal using VAT-included memory rule (confidence ${rule.confidence})`
          );
        }
      }
    }
  }

  // Missing Currency Recovery
  for (const rule of memory.correctionRules) {
    if (
      rule.field === "currency" &&
      rule.rule === "currency from rawText" &&
      !normalized.currency
    ) {
      const match = invoice.rawText.match(/currency:\s*([A-Z]{3})/i);

      if (match) {
        normalized.currency = match[1];

        proposedCorrections.push(
          `Recovered currency from rawText using correction memory (confidence ${rule.confidence})`
        );
      }
    }
  }

  // Skonto
  for (const rule of memory.correctionRules) {
    if (
      rule.field === "discountTerms" &&
      rule.rule === "skonto terms"
    ) {
      const match = invoice.rawText.match(/(\d+%)\s+skonto.*?(\d+)\s+days/i);

      if (match) {
        const discount = `${match[1]} Skonto within ${match[2]} days`;

        if (!normalized.discountTerms) {
          normalized.discountTerms = discount;

          proposedCorrections.push(
            `Detected Skonto payment terms using correction memory (confidence ${rule.confidence})`
          );
        }
      }
    }
  }

  // Freight SKU mapping
  for (const rule of memory.correctionRules) {
    if (
      rule.field === "sku" &&
      rule.rule === "freight description mapping"
    ) {
      const desc =
        invoice.fields?.lineItems?.[0]?.description?.toLowerCase() || "";

      if (
        desc.includes("seefracht") ||
        desc.includes("shipping")
      ) {
        if (!normalized.lineItems[0].sku) {
          normalized.lineItems[0].sku = "FREIGHT";

          proposedCorrections.push(
            `Mapped description to FREIGHT SKU using correction memory (confidence ${rule.confidence})`
          );
        }
      }
    }
  }

  // PO Suggestion
  if (invoice.vendor === "Supplier GmbH") {
    const sku = normalized?.lineItems?.[0]?.sku;

    if (sku && !normalized.poNumber) {
      const poRules = await getPOMemory(invoice.vendor, sku);

      if (poRules.length === 1) {
        const rule = poRules[0];

        normalized.poNumber = rule.poNumber;

        proposedCorrections.push(
          `Suggested PO ${rule.poNumber} based on SKU memory (confidence ${rule.confidence})`
        );
      }
    }
  }

  return {
    normalized,
    proposedCorrections,
    duplicate: false
  };
}
