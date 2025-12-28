import invoices from "../data/invoices.json" assert { type: "json" };

function parseDate(d: string) {
  // Handles formats:
  //  DD.MM.YYYY
  //  DD-MM-YYYY
  //  YYYY-MM-DD

  if (d.includes(".")) {
    const [dd, mm, yyyy] = d.split(".");
    return new Date(`${yyyy}-${mm}-${dd}`);
  }

  if (d.includes("-")) {
    const parts = d.split("-");
    if (parts[0].length === 4) {
      // YYYY-MM-DD
      return new Date(d);
    } else {
      // DD-MM-YYYY
      const [dd, mm, yyyy] = parts;
      return new Date(`${yyyy}-${mm}-${dd}`);
    }
  }

  return new Date(d);
}

export function isPotentialDuplicate(current: any) {
  const sameVendorInvoices = invoices.filter(
    inv => inv.vendor === current.vendor
  );

  for (const inv of sameVendorInvoices) {
    if (inv.invoiceId === current.invoiceId) continue;

    const sameNumber =
      inv.fields.invoiceNumber === current.fields.invoiceNumber;

    if (!sameNumber) continue;

    const date1 = parseDate(inv.fields.invoiceDate);
    const date2 = parseDate(current.fields.invoiceDate);

    const diffDays =
      Math.abs(date2.getTime() - date1.getTime()) / (1000 * 3600 * 24);

    const totalClose =
      Math.abs(inv.fields.grossTotal - current.fields.grossTotal) <= 5;

   const isLater = date2.getTime() > date1.getTime();

    if (diffDays <= 3 && totalClose && isLater) {

      return {
        duplicateOf: inv.invoiceId,
        reason: `Same invoice number & similar total within ${diffDays.toFixed(
          1
        )} days`
      };
    }
  }

  return null;
}
