import React from 'react';
import ReactPDF from '@react-pdf/renderer';
import path from 'path';
import fs from 'fs';
import { PDFParse } from 'pdf-parse';
import { QuotationPDFDocument } from '../src/components/pdf/QuotationPDFDocument';
import { parseDimension, recomputeQuotationTotals, formatCurrencyIN } from '../src/lib/calculations';
import { generateUpiQrDataUrl } from '../src/lib/media';
// TypeScript types omitted in runtime execution

async function runAutomatedVerification() {
  console.log('=== Step 2 Automated Test: Recompute Totals vs PDF Extraction ===');

  const l = parseDimension("8'6\"");
  const h = parseDimension("7'3\"");

  const testQuote = {
    id: 'verify-q1',
    quoteNumber: 'QT-2026-009',
    createdAt: 1774218600000, // Fixed epoch date
    updatedAt: 1774218600000,
    validTill: 1774218600000 + (15 * 86400000), // 15 days validity
    status: 'draft',
    client: {
      name: 'संजय विठ्ठल पाटील (Sanjay V. Patil)',
      phone: '9822012345',
      siteAddress: 'फ्लॅट क्र. 402, कोथरूड, पुणे'
    },
    visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
    sections: [
      {
        id: 'sec-1',
        name: 'मास्टर बेडरूम (Master Bedroom)',
        order: 1,
        subtotalInPaise: 0,
        rows: [
          {
            id: 'r-1',
            order: 1,
            description: 'कमर्शियल प्लाय लॅमिनेट वॉर्डरोब',
            unit: 'sqft',
            length: l,
            heightBreadth: h,
            calculatedArea: 0,
            rateInPaise: 140000, // ₹ 1,400 / sqft
            amountInPaise: 0,
          },
          {
            id: 'r-2',
            order: 2,
            description: 'किचन ट्रॉलीज व कॅबिनेट्स काम',
            unit: 'rft',
            length: parseDimension("12'6\""),
            calculatedArea: 0,
            rateInPaise: 250000, // ₹ 2,500 / rft
            amountInPaise: 0,
          },
          {
            id: 'r-3',
            order: 3,
            description: 'पॉइंट वायरिंग व स्विचबोर्ड फिटिंग',
            unit: 'nos',
            qty: 10,
            calculatedArea: 0,
            rateInPaise: 65000, // ₹ 650 / नग
            amountInPaise: 0,
          },
          {
            id: 'r-4',
            order: 4,
            description: 'रॉयल लक्झरी इमल्शन पेंटिंग काम',
            unit: 'lumpsum',
            calculatedArea: 0,
            rateInPaise: 4500000, // ₹ 45,000 एकरकमी
            amountInPaise: 0,
          }
        ]
      }
    ],
    subtotalInPaise: 0,
    discountType: 'percentage',
    discountValue: 2.5,
    discountInPaise: 0,
    gstEnabled: true,
    gstRate: 5,
    gstInPaise: 0,
    grandTotalInPaise: 0,
    advancePercentage: 50,
    advanceAmountInPaise: 0,
    termsAndConditions: [
      'कामाची सुरुवात 50% अॅडव्हान्स मिळाल्यावरच होईल.'
    ]
  };

  const testProfile = {
    id: 'primary_profile',
    businessName: 'श्री गणेश इंटेरियर्स व कॉन्ट्रॅक्टर्स',
    contractorName: 'रमेश मिस्त्री',
    phone: '9820098200',
    address: 'दुकान क्र. 12, पुणे - 411037',
    gstNumber: '27AAAAA0000A1Z5',
    upiId: '9820098200@okaxis',
    bankDetails: {
      accountName: 'रमेश मिस्त्री',
      accountNumber: '50200012345678',
      ifscCode: 'HDFC0000123',
      bankName: 'HDFC Bank'
    },
    defaultAdvancePercentage: 50,
    defaultGstRate: 5,
    defaultValidityDays: 15,
    defaultTerms: [],
    quotePrefix: 'QT-',
    nextQuoteSequence: 10,
  };

  // 1. Compute via engine
  const computed = recomputeQuotationTotals(testQuote);
  console.log('--- Engine Computed Commercials ---');
  console.log('Subtotal:', formatCurrencyIN(computed.subtotalInPaise));
  console.log('Discount (2.5%):', formatCurrencyIN(computed.discountInPaise));
  console.log('GST (5%):', formatCurrencyIN(computed.gstInPaise));
  console.log('Grand Total:', formatCurrencyIN(computed.grandTotalInPaise));
  console.log('Advance (50%):', formatCurrencyIN(computed.advanceAmountInPaise));

  // 2. Generate UPI QR code
  const qrDataUrl = await generateUpiQrDataUrl({
    upiId: testProfile.upiId,
    payeeName: testProfile.contractorName,
    amountInPaise: computed.advanceAmountInPaise,
  });

  // 3. Render PDF
  const outPdf = path.join(process.cwd(), 'public/step2-verified-test.pdf');
  await ReactPDF.renderToFile(
    React.createElement(QuotationPDFDocument, { quote: computed, profile: testProfile, upiQrDataUrl: qrDataUrl }),
    outPdf
  );
  console.log('Generated PDF at:', outPdf);

  // 4. Extract PDF text & assert every single number
  const pdfBytes = fs.readFileSync(outPdf);
  const parser = new PDFParse(new Uint8Array(pdfBytes));
  await parser.load();
  const textObj = await parser.getText();
  const pdfText = textObj.text;

  const assertions = [
    { label: 'Quote Number', expected: computed.quoteNumber, pass: pdfText.includes(computed.quoteNumber) },
    { label: 'Subtotal matches engine', expected: formatCurrencyIN(computed.subtotalInPaise), pass: pdfText.includes(formatCurrencyIN(computed.subtotalInPaise)) },
    { label: 'Discount matches engine', expected: formatCurrencyIN(computed.discountInPaise), pass: pdfText.includes(formatCurrencyIN(computed.discountInPaise)) },
    { label: 'GST matches engine', expected: formatCurrencyIN(computed.gstInPaise), pass: pdfText.includes(formatCurrencyIN(computed.gstInPaise)) },
    { label: 'Grand Total matches engine', expected: formatCurrencyIN(computed.grandTotalInPaise), pass: pdfText.includes(formatCurrencyIN(computed.grandTotalInPaise)) },
    { label: 'Advance matches engine', expected: formatCurrencyIN(computed.advanceAmountInPaise), pass: pdfText.includes(formatCurrencyIN(computed.advanceAmountInPaise)) },
    { label: 'Rate with unit (/ sqft)', expected: '1,400 / sqft', pass: pdfText.includes('1,400 / sqft') },
    { label: 'Rate with unit (/ rft)', expected: '2,500 / rft', pass: pdfText.includes('2,500 / rft') },
    { label: 'Lumpsum replaced with एकरकमी', expected: 'एकरकमी', pass: pdfText.includes('एकरकमी') },
    { label: 'UPI ID present', expected: testProfile.upiId, pass: pdfText.includes(testProfile.upiId) },
    { label: 'Bank Account present', expected: testProfile.bankDetails.accountNumber, pass: pdfText.includes(testProfile.bankDetails.accountNumber) }
  ];

  console.log('\n--- Assertion Results ---');
  let allPass = true;
  for (const a of assertions) {
    console.log(`${a.pass ? '✅ PASS' : '❌ FAIL'}: ${a.label} (${a.expected})`);
    if (!a.pass) allPass = false;
  }

  if (!allPass) {
    throw new Error('Some PDF numbers did not match engine calculations!');
  }

  console.log('\n🎉 ALL Step 2 automated PDF consistency assertions PASSED!');
}

runAutomatedVerification().catch((e) => {
  console.error(e);
  process.exit(1);
});
