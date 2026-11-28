import {
  recomputeQuotationTotals,
  calculateRowValues,
  formatCurrencyIN,
} from '../src/lib/calculations.ts';

console.log('====================================================');
console.log('🧪 RUNNING MONEY CROSS-CHECK TEST (20 RANDOM QUOTES)');
console.log('====================================================\n');

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

let allPassed = true;

for (let i = 1; i <= 20; i++) {
  // Generate random sections and rows
  const numSections = getRandomInt(1, 4);
  const sections = [];
  let expectedSubtotalInPaise = 0;

  for (let s = 1; s <= numSections; s++) {
    const numRows = getRandomInt(1, 8);
    const rows = [];
    let sectionSubtotalInPaise = 0;

    for (let r = 1; r <= numRows; r++) {
      const unitTypes = ['sqft', 'rft', 'nos', 'lumpsum'];
      const unit = unitTypes[getRandomInt(0, 3)];
      const rateInPaise = getRandomInt(100, 500000); // ₹1 to ₹5,000

      let length = undefined;
      let heightBreadth = undefined;
      let qty = undefined;
      let calculatedArea = 0;

      if (unit === 'sqft') {
        const lenFeet = getRandomInt(1, 20);
        const lenInches = getRandomInt(0, 11);
        const htFeet = getRandomInt(1, 15);
        const htInches = getRandomInt(0, 11);
        const totalLenInches = lenFeet * 12 + lenInches;
        const totalHtInches = htFeet * 12 + htInches;
        length = { raw: `${lenFeet}'${lenInches}"`, totalInches: totalLenInches, feet: totalLenInches / 12 };
        heightBreadth = { raw: `${htFeet}'${htInches}"`, totalInches: totalHtInches, feet: totalHtInches / 12 };
        calculatedArea = Number(((totalLenInches * totalHtInches) / 144).toFixed(2));
      } else if (unit === 'rft') {
        const lenFeet = getRandomInt(1, 30);
        const totalInches = lenFeet * 12;
        length = { raw: `${lenFeet}'0"`, totalInches, feet: lenFeet };
        calculatedArea = lenFeet;
      } else if (unit === 'nos') {
        qty = getRandomInt(1, 50);
        calculatedArea = qty;
      } else {
        // lumpsum
        calculatedArea = 1;
      }

      const { calculatedArea: rowArea, amountInPaise: rowAmountInPaise } = calculateRowValues({
        unit,
        length,
        heightBreadth,
        qty,
        rateInPaise,
      });

      // Verify row amount is pure integer paise
      if (!Number.isInteger(rowAmountInPaise) || isNaN(rowAmountInPaise) || rowAmountInPaise < 0) {
        throw new Error(`Quote ${i} Row ${r}: Invalid rowAmountInPaise: ${rowAmountInPaise}`);
      }

      sectionSubtotalInPaise += rowAmountInPaise;
      rows.push({
        id: `r-${s}-${r}`,
        order: r,
        description: `Item ${r}`,
        unit,
        length,
        heightBreadth,
        qty,
        calculatedArea,
        rateInPaise,
        amountInPaise: rowAmountInPaise,
      });
    }

    expectedSubtotalInPaise += sectionSubtotalInPaise;
    sections.push({
      id: `sec-${s}`,
      name: `Room ${s}`,
      order: s,
      subtotalInPaise: sectionSubtotalInPaise,
      rows,
    });
  }

  // Random discount & GST
  const discountType = Math.random() > 0.5 ? 'percentage' : 'fixed';
  const discountValue = discountType === 'percentage' ? getRandomInt(0, 25) : getRandomInt(0, 5000);
  const gstEnabled = Math.random() > 0.3;
  const gstRate = gstEnabled ? 18 : 0;
  const advancePercentage = getRandomInt(0, 100);

  const rawQuote = {
    id: `quote-random-${i}`,
    quoteNumber: `QT-RND-${i}`,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    status: 'draft',
    client: { name: `Client ${i}`, phone: '9800000000', siteAddress: `Site ${i}` },
    visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
    sections,
    subtotalInPaise: 0,
    discountType,
    discountValue,
    discountInPaise: 0,
    gstEnabled,
    gstRate,
    gstInPaise: 0,
    grandTotalInPaise: 0,
    advancePercentage,
    advanceAmountInPaise: 0,
    termsAndConditions: [],
  };

  const recomputed = recomputeQuotationTotals(rawQuote);

  // 1. Check Subtotal
  if (recomputed.subtotalInPaise !== expectedSubtotalInPaise) {
    console.error(`❌ Quote ${i}: Subtotal mismatch! Computed: ${recomputed.subtotalInPaise}, Expected: ${expectedSubtotalInPaise}`);
    allPassed = false;
  }

  // 2. Check Discount
  let rawDiscount = 0;
  if (discountType === 'percentage') {
    rawDiscount = (expectedSubtotalInPaise * (discountValue || 0)) / 100;
  } else {
    rawDiscount = discountValue || 0;
  }
  let expectedDiscountPaise = Math.round(rawDiscount / 100) * 100;
  expectedDiscountPaise = Math.min(expectedSubtotalInPaise, Math.max(0, expectedDiscountPaise));

  if (recomputed.discountInPaise !== expectedDiscountPaise) {
    console.error(`❌ Quote ${i}: Discount mismatch! Computed: ${recomputed.discountInPaise}, Expected: ${expectedDiscountPaise}`);
    allPassed = false;
  }

  // 3. Check Taxable & GST
  const taxableInPaise = Math.max(0, expectedSubtotalInPaise - expectedDiscountPaise);
  let expectedGstPaise = 0;
  if (gstEnabled && gstRate > 0) {
    const rawGst = (taxableInPaise * gstRate) / 100;
    expectedGstPaise = Math.round(rawGst / 100) * 100;
  }

  if (recomputed.gstInPaise !== expectedGstPaise) {
    console.error(`❌ Quote ${i}: GST mismatch! Computed: ${recomputed.gstInPaise}, Expected: ${expectedGstPaise}`);
    allPassed = false;
  }

  // 4. Check Grand Total
  const expectedGrandTotal = taxableInPaise + expectedGstPaise;
  if (recomputed.grandTotalInPaise !== expectedGrandTotal) {
    console.error(`❌ Quote ${i}: Grand Total mismatch! Computed: ${recomputed.grandTotalInPaise}, Expected: ${expectedGrandTotal}`);
    allPassed = false;
  }

  // 5. Check Advance
  const clampedAdvancePct = Math.min(100, Math.max(0, advancePercentage));
  const rawAdvance = (expectedGrandTotal * clampedAdvancePct) / 100;
  const expectedAdvancePaise = Math.round(rawAdvance / 100) * 100;
  if (recomputed.advanceAmountInPaise !== expectedAdvancePaise) {
    console.error(`❌ Quote ${i}: Advance mismatch! Computed: ${recomputed.advanceAmountInPaise}, Expected: ${expectedAdvancePaise}`);
    allPassed = false;
  }

  // 6. Check Integer Paise and No NaN
  const fields = ['subtotalInPaise', 'discountInPaise', 'gstInPaise', 'grandTotalInPaise', 'advanceAmountInPaise'];
  for (const f of fields) {
    const val = recomputed[f];
    if (!Number.isInteger(val) || isNaN(val) || val < 0) {
      console.error(`❌ Quote ${i}: Field ${f} is not a valid non-negative integer paise: ${val}`);
      allPassed = false;
    }
  }

  // 7. Verify formatCurrencyIN formatting
  const formattedGrand = formatCurrencyIN(recomputed.grandTotalInPaise);
  if (formattedGrand.includes('NaN') || formattedGrand.includes('undefined')) {
    console.error(`❌ Quote ${i}: formatCurrencyIN returned invalid text: ${formattedGrand}`);
    allPassed = false;
  }

  console.log(`Quote ${i.toString().padStart(2, '0')}: Subtotal ₹${(recomputed.subtotalInPaise/100).toLocaleString('en-IN')}, Disc: ₹${(recomputed.discountInPaise/100).toLocaleString('en-IN')}, GST: ₹${(recomputed.gstInPaise/100).toLocaleString('en-IN')} -> Grand: ${formattedGrand} (Adv: ${recomputed.advancePercentage}%) ✅`);
}

if (!allPassed) {
  console.error('\n❌ Cross-check test failed on one or more quotes!');
  process.exit(1);
} else {
  console.log('\n====================================================');
  console.log('✅ ALL 20 RANDOM QUOTES PASSED MONEY CROSS-CHECK TEST');
  console.log('====================================================\n');
}
