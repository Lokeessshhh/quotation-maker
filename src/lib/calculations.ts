import type { DimensionValue, UnitType, Quotation } from '../types/quotation';

export function parseDimension(input: string | undefined): DimensionValue | undefined {
  if (!input || !input.trim()) return undefined;
  const raw = input.trim();

  // Pattern 1: Feet & inches (e.g. 8'6", 8' 6", 8'6, 8ft 6in, 8 6)
  const ftInRegex = /^(\d+)(?:'|ft|\s+)?(?:\s*(\d+)(?:"|in)?)?$/i;
  const match = raw.match(ftInRegex);

  if (match) {
    const feetPart = parseInt(match[1], 10) || 0;
    const inchPart = match[2] ? parseInt(match[2], 10) : 0;
    const totalInches = (feetPart * 12) + inchPart;
    return {
      raw,
      totalInches,
      feet: Number((totalInches / 12).toFixed(4)),
    };
  }

  // Pattern 2: Decimal feet (e.g. 8.5)
  const decimalVal = parseFloat(raw);
  if (!isNaN(decimalVal) && decimalVal >= 0) {
    const totalInches = Math.round(decimalVal * 12);
    return {
      raw,
      totalInches,
      feet: Number(decimalVal.toFixed(4)),
    };
  }

  return undefined;
}

export function parseFeetInches(input: string | undefined): { totalInches: number; feet: number; raw: string } {
  const parsed = parseDimension(input);
  if (!parsed) {
    return {
      raw: input || '',
      totalInches: 0,
      feet: 0,
    };
  }
  return {
    raw: parsed.raw,
    totalInches: parsed.totalInches,
    feet: parsed.feet,
  };
}

/**
 * EXACT ROW RULE:
 * 1. Area is rounded to 2 decimal places first: Number((L * H).toFixed(2))
 * 2. Amount in paise = Math.round(area2dp * rateInPaise)
 * 3. Both rate and amount are whole rupee numbers (multiples of 100 paise)
 */
export function calculateRowValues(row: {
  unit: UnitType;
  length?: DimensionValue;
  heightBreadth?: DimensionValue;
  qty?: number;
  rateInPaise: number;
}): { calculatedArea: number; amountInPaise: number } {
  let calculatedArea = 0;

  switch (row.unit) {
    case 'sqft': {
      const l = row.length?.feet || 0;
      const h = row.heightBreadth?.feet || 0;
      calculatedArea = Number((l * h).toFixed(2));
      break;
    }
    case 'rft': {
      calculatedArea = Number((row.length?.feet || 0).toFixed(2));
      break;
    }
    case 'nos': {
      calculatedArea = Math.max(0, row.qty || 0);
      break;
    }
    case 'lumpsum': {
      calculatedArea = 1;
      break;
    }
  }

  // Ensure amount is integer paise
  const amountInPaise = Math.round(calculatedArea * (row.rateInPaise || 0));

  return {
    calculatedArea,
    amountInPaise,
  };
}

/**
 * EXACT COMMERCIALS RULE:
 * Every printed financial component is rounded to whole rupees (multiples of 100 paise) INDIVIDUALLY:
 * 1. Subtotal: exact sum of row amounts (always integer paise)
 * 2. Discount: rounded to whole rupees: Math.round(discountVal / 100) * 100
 * 3. Net After Discount: Subtotal - Discount
 * 4. GST: rounded to whole rupees: Math.round((netAfterDiscount * gstRate / 100) / 100) * 100
 * 5. Grand Total: Subtotal - Discount + GST (NO ROUND OFF LINE NEEDED - ALWAYS EXACT INTEGER SUM)
 * 6. Advance: rounded to whole rupees: Math.round((Grand Total * advance% / 100) / 100) * 100
 */
export function recomputeQuotationTotals(quote: Quotation): Quotation {
  if (!quote.sections || quote.sections.length === 0) {
    return {
      ...quote,
      subtotalInPaise: 0,
      discountInPaise: 0,
      gstInPaise: 0,
      grandTotalInPaise: 0,
      advanceAmountInPaise: 0,
      updatedAt: Date.now(),
    };
  }

  let subtotalInPaise = 0;

  const sections = quote.sections.map((section) => {
    let sectionSubtotal = 0;

    const rows = (section.rows || []).map((row) => {
      const { calculatedArea, amountInPaise } = calculateRowValues(row);
      sectionSubtotal += amountInPaise;
      return {
        ...row,
        calculatedArea,
        amountInPaise,
      };
    });

    subtotalInPaise += sectionSubtotal;

    return {
      ...section,
      rows,
      subtotalInPaise: sectionSubtotal,
    };
  });

  // 1. Discount rounded to whole rupees
  let rawDiscount = 0;
  if (quote.discountType === 'percentage') {
    rawDiscount = (subtotalInPaise * (quote.discountValue || 0)) / 100;
  } else {
    rawDiscount = quote.discountValue || 0;
  }
  // Round discount to nearest 100 paise (₹1)
  let discountInPaise = Math.round(rawDiscount / 100) * 100;
  discountInPaise = Math.min(subtotalInPaise, Math.max(0, discountInPaise));

  const afterDiscountInPaise = subtotalInPaise - discountInPaise;

  // 2. GST rounded to whole rupees
  let gstInPaise = 0;
  if (quote.gstEnabled && quote.gstRate > 0) {
    const rawGst = (afterDiscountInPaise * quote.gstRate) / 100;
    gstInPaise = Math.round(rawGst / 100) * 100;
  }

  // 3. Grand Total is the exact arithmetic sum of whole rupee lines
  const grandTotalInPaise = afterDiscountInPaise + gstInPaise;

  // 4. Advance rounded to whole rupees
  const advancePercentage = Math.min(100, Math.max(0, quote.advancePercentage || 0));
  const rawAdvance = (grandTotalInPaise * advancePercentage) / 100;
  const advanceAmountInPaise = Math.round(rawAdvance / 100) * 100;

  return {
    ...quote,
    sections,
    subtotalInPaise,
    discountInPaise,
    gstInPaise,
    grandTotalInPaise,
    advancePercentage,
    advanceAmountInPaise,
    updatedAt: Date.now(),
  };
}

export function formatCurrencyIN(paise: number): string {
  const rupees = Math.round((paise || 0) / 100);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(rupees);
}

export function generateQuoteNumber(prefix: string = 'QT-', sequence: number = 1): string {
  const year = new Date().getFullYear();
  const seqStr = String(sequence).padStart(3, '0');
  return `${prefix}${year}-${seqStr}`;
}
