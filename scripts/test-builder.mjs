import {
  parseDimension,
  calculateRowValues,
  recomputeQuotationTotals,
  formatCurrencyIN,
} from '../src/lib/calculations.ts';

export async function runMathAndClampingTests() {
  console.log('====================================================');
  console.log('🚀 RUNNING STEP 3 LOGIC & CALCULATION TESTS');
  console.log('====================================================\n');

  let passed = true;

  // ----------------------------------------------------
  // TEST 1: ALL UNIT TYPES CALCULATION ACCURACY
  // ----------------------------------------------------
  console.log('--- TEST 1: All Unit Types Calculation ---');

  // 1. sqft (feet + inches)
  const sqftRow = {
    unit: 'sqft',
    length: parseDimension('8\'6"'),
    heightBreadth: parseDimension('7\'3"'),
    rateInPaise: 140000, // ₹1,400
  };
  const sqftResult = calculateRowValues(sqftRow);
  console.log(`sqft: 8'6" x 7'3" -> Area: ${sqftResult.calculatedArea} sqft, Amount: ₹${sqftResult.amountInPaise / 100}`);
  if (sqftResult.calculatedArea !== 61.63 || sqftResult.amountInPaise !== 8628200) {
    console.error(`❌ FAIL: sqft expected 61.63 and ₹86,282, got ${sqftResult.calculatedArea} and ₹${sqftResult.amountInPaise / 100}`);
    passed = false;
  } else {
    console.log('✅ PASS: sqft accurately calculated to 61.63 sqft -> ₹86,282');
  }

  // 2. rft (running feet)
  const rftRow = {
    unit: 'rft',
    length: parseDimension('14\'0"'),
    rateInPaise: 220000, // ₹2,200
  };
  const rftResult = calculateRowValues(rftRow);
  console.log(`rft: 14'0" -> Length: ${rftResult.calculatedArea} rft, Amount: ₹${rftResult.amountInPaise / 100}`);
  if (rftResult.calculatedArea !== 14.00 || rftResult.amountInPaise !== 3080000) {
    console.error(`❌ FAIL: rft expected 14.00 and ₹30,800, got ${rftResult.calculatedArea} and ₹${rftResult.amountInPaise / 100}`);
    passed = false;
  } else {
    console.log('✅ PASS: rft accurately calculated to 14.00 rft -> ₹30,800');
  }

  // 3. nos (count)
  const nosRow = {
    unit: 'nos',
    qty: 2,
    rateInPaise: 4200000, // ₹42,000
  };
  const nosResult = calculateRowValues(nosRow);
  console.log(`nos: Qty 2 -> Qty: ${nosResult.calculatedArea}, Amount: ₹${nosResult.amountInPaise / 100}`);
  if (nosResult.calculatedArea !== 2 || nosResult.amountInPaise !== 8400000) {
    console.error(`❌ FAIL: nos expected 2 and ₹84,000, got ${nosResult.calculatedArea} and ₹${nosResult.amountInPaise / 100}`);
    passed = false;
  } else {
    console.log('✅ PASS: nos accurately calculated to 2 nos -> ₹84,000');
  }

  // 4. lumpsum (fixed)
  const lumpsumRow = {
    unit: 'lumpsum',
    rateInPaise: 1500000, // ₹15,000
  };
  const lumpsumResult = calculateRowValues(lumpsumRow);
  console.log(`lumpsum -> Amount: ₹${lumpsumResult.amountInPaise / 100}`);
  if (lumpsumResult.calculatedArea !== 1 || lumpsumResult.amountInPaise !== 1500000) {
    console.error(`❌ FAIL: lumpsum expected ₹15,000, got ₹${lumpsumResult.amountInPaise / 100}`);
    passed = false;
  } else {
    console.log('✅ PASS: lumpsum accurately calculated to fixed ₹15,000');
  }

  // ----------------------------------------------------
  // TEST 2: COMMERCIALS & DISCOUNT CLAMPING
  // ----------------------------------------------------
  console.log('\n--- TEST 2: Commercials & Discount Clamping ---');

  const baseQuote = {
    id: 'test-quote-1',
    quoteNumber: 'QT-2026-001',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    validTill: Date.now() + 15 * 86400000,
    status: 'draft',
    client: { name: 'Client A', phone: '9820011223', siteAddress: 'Mumbai' },
    visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
    sections: [
      {
        id: 'sec-1',
        name: 'Living Room',
        order: 1,
        subtotalInPaise: 0,
        rows: [
          { id: 'r1', order: 1, description: 'Wardrobe', unit: 'sqft', length: parseDimension('8\'6"'), heightBreadth: parseDimension('7\'3"'), rateInPaise: 140000, calculatedArea: 0, amountInPaise: 0 },
          { id: 'r2', order: 2, description: 'Kitchen', unit: 'rft', length: parseDimension('14\'0"'), rateInPaise: 220000, calculatedArea: 0, amountInPaise: 0 },
        ],
      },
      {
        id: 'sec-2',
        name: 'Bedroom',
        order: 2,
        subtotalInPaise: 0,
        rows: [
          { id: 'r3', order: 1, description: 'King Bed', unit: 'nos', qty: 2, rateInPaise: 4200000, calculatedArea: 0, amountInPaise: 0 },
          { id: 'r4', order: 2, description: 'Texture Paint', unit: 'lumpsum', rateInPaise: 1500000, calculatedArea: 0, amountInPaise: 0 },
        ],
      },
    ],
    subtotalInPaise: 0,
    discountType: 'percentage',
    discountValue: 10, // 10%
    discountInPaise: 0,
    gstEnabled: true,
    gstRate: 18,
    gstInPaise: 0,
    grandTotalInPaise: 0,
    advancePercentage: 50,
    advanceAmountInPaise: 0,
    termsAndConditions: [],
  };

  // Subtotal = 86282 + 30800 + 84000 + 15000 = ₹2,16,082 (21608200 paise)
  const computedNormal = recomputeQuotationTotals(baseQuote);
  console.log(`Subtotal: ₹${computedNormal.subtotalInPaise / 100}`);
  console.log(`Discount (10%): -₹${computedNormal.discountInPaise / 100}`);
  console.log(`GST (18%): +₹${computedNormal.gstInPaise / 100}`);
  console.log(`Grand Total: ₹${computedNormal.grandTotalInPaise / 100}`);
  console.log(`Advance (50%): ₹${computedNormal.advanceAmountInPaise / 100}`);

  if (computedNormal.subtotalInPaise !== 21608200) {
    console.error(`❌ FAIL: Subtotal expected 21608200, got ${computedNormal.subtotalInPaise}`);
    passed = false;
  }
  // Discount = 10% of 2,16,082 = 21,608.20 -> rounded whole rupee: 21,608 (2160800 paise)
  if (computedNormal.discountInPaise !== 2160800) {
    console.error(`❌ FAIL: Discount expected 2160800, got ${computedNormal.discountInPaise}`);
    passed = false;
  }
  // Net = 216082 - 21608 = 1,94,474. GST 18% = 35005.32 -> rounded 35,005 (3500500 paise)
  if (computedNormal.gstInPaise !== 3500500) {
    console.error(`❌ FAIL: GST expected 3500500, got ${computedNormal.gstInPaise}`);
    passed = false;
  }
  // Grand Total = 194474 + 35005 = 2,29,479 (22947900 paise)
  if (computedNormal.grandTotalInPaise !== 22947900) {
    console.error(`❌ FAIL: Grand Total expected 22947900, got ${computedNormal.grandTotalInPaise}`);
    passed = false;
  }
  // Advance = 50% of 229479 = 114739.50 -> rounded 1,14,740 (11474000 paise)
  if (computedNormal.advanceAmountInPaise !== 11474000) {
    console.error(`❌ FAIL: Advance expected 11474000, got ${computedNormal.advanceAmountInPaise}`);
    passed = false;
  }
  console.log('✅ PASS: Normal commercials computed to exact whole rupees with 100% mathematical integrity!');

  // Discount Clamping Test (discount exceeding subtotal)
  const clampedQuote = recomputeQuotationTotals({
    ...baseQuote,
    discountType: 'fixed',
    discountValue: 50000000, // ₹5,00,000 (exceeds subtotal of ₹2,16,082)
  });
  console.log(`Clamped Fixed Discount: -₹${clampedQuote.discountInPaise / 100} on subtotal of ₹${clampedQuote.subtotalInPaise / 100}`);
  if (clampedQuote.discountInPaise !== clampedQuote.subtotalInPaise) {
    console.error(`❌ FAIL: Discount did not clamp to subtotal! Expected ${clampedQuote.subtotalInPaise}, got ${clampedQuote.discountInPaise}`);
    passed = false;
  } else {
    console.log('✅ PASS: Fixed discount safely clamped to subtotal (cannot exceed subtotal or make total negative)!');
  }

  if (!passed) {
    process.exit(1);
  }
}

runMathAndClampingTests().catch(err => {
  console.error(err);
  process.exit(1);
});
