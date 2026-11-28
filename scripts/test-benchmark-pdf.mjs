import React from 'react';
import ReactPDF, { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import path from 'path';
import fs from 'fs';
import * as mupdf from 'mupdf';
import { parseDimension, recomputeQuotationTotals, formatCurrencyIN } from '../src/lib/calculations.ts';

// Register Mukta Regular and Mukta Bold
Font.register({
  family: 'Mukta',
  fonts: [
    { src: path.join(process.cwd(), 'public/fonts/Mukta-Regular.ttf'), fontWeight: 'normal' },
    { src: path.join(process.cwd(), 'public/fonts/Mukta-Bold.ttf'), fontWeight: 'bold' },
  ],
});

// Disable hyphenation so Devanagari words are NEVER split mid-word
Font.registerHyphenationCallback((word) => [word]);

const styles = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingBottom: 40,
    paddingHorizontal: 28,
    fontFamily: 'Mukta',
    fontSize: 9,
    color: '#1e293b',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1.5,
    borderColor: '#1e3a8a',
    paddingBottom: 6,
    marginBottom: 8,
  },
  businessTitle: {
    fontSize: 15,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  metaText: {
    fontSize: 8,
    color: '#475569',
  },
  clientBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 6,
    borderRadius: 4,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  clientName: {
    fontSize: 10.5,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    color: '#0f172a',
  },
  sectionHeaderContainer: {
    backgroundColor: '#e2e8f0',
    paddingVertical: 3,
    paddingHorizontal: 6,
    marginTop: 6,
    marginBottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 10,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    color: '#1e293b',
  },
  table: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 6,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#e2e8f0',
    minHeight: 22,
    alignItems: 'center',
  },
  tableHeader: {
    backgroundColor: '#f1f5f9',
    fontFamily: 'Mukta',
    fontWeight: 'bold',
  },
  // Column distribution (Room removed, width given to Description)
  colSr: { width: '6%', padding: 3, textAlign: 'center' },
  colDesc: { width: '46%', padding: 3 },
  colSize: { width: '20%', padding: 3, textAlign: 'right' },
  colRate: { width: '13%', padding: 3, textAlign: 'right' },
  colAmt: { width: '15%', padding: 3, textAlign: 'right' },
  
  sizePrimary: { fontSize: 8.5 },
  sizeSecondary: { fontSize: 7.5, color: '#64748b' },

  bottomSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  leftPaymentCol: {
    width: '50%',
  },
  rightTotalsCol: {
    width: '46%',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    padding: 6,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 1.5,
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1.5,
    borderColor: '#1e3a8a',
    marginTop: 3,
    paddingTop: 3,
  },
  grandTotalText: {
    fontSize: 11,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  advanceText: {
    fontSize: 9.5,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    color: '#059669',
  },
  paymentBox: {
    padding: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    marginBottom: 6,
  },
  paymentTitle: {
    fontSize: 9,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 2,
  },
  termsBox: {
    padding: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#fafafa',
  },
  signatureBox: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 0.5,
    borderColor: '#cbd5e1',
  },
  sigLine: {
    width: '45%',
    textAlign: 'center',
    fontSize: 8,
    color: '#64748b',
  },
  pageNumber: {
    position: 'absolute',
    bottom: 15,
    left: 28,
    right: 28,
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 8,
    borderTopWidth: 0.5,
    borderColor: '#e2e8f0',
    paddingTop: 4,
  },
});

function renderRowMeasurement(row) {
  if (row.unit === 'sqft') {
    return React.createElement(
      View,
      null,
      React.createElement(Text, { style: styles.sizePrimary }, `${row.length?.raw} × ${row.heightBreadth?.raw}`),
      React.createElement(Text, { style: styles.sizeSecondary }, `(${row.calculatedArea} sqft)`)
    );
  }
  if (row.unit === 'rft') {
    return React.createElement(
      View,
      null,
      React.createElement(Text, { style: styles.sizePrimary }, `${row.length?.raw}`),
      React.createElement(Text, { style: styles.sizeSecondary }, `(${row.calculatedArea} rft)`)
    );
  }
  if (row.unit === 'nos') {
    return React.createElement(
      View,
      null,
      React.createElement(Text, { style: styles.sizePrimary }, `${row.qty} nos`),
      React.createElement(Text, { style: styles.sizeSecondary }, '(Pieces)')
    );
  }
  return React.createElement(Text, { style: styles.sizePrimary }, 'Lumpsum');
}

const QuotationPDF = ({ quote, profile }) => React.createElement(
  Document,
  null,
  React.createElement(
    Page,
    { size: 'A4', style: styles.page, wrap: true },
    
    // Header
    React.createElement(
      View,
      { style: styles.header },
      React.createElement(
        View,
        null,
        React.createElement(Text, { style: styles.businessTitle }, profile.businessName),
        React.createElement(Text, { style: styles.metaText }, `${profile.contractorName} | मो.: ${profile.phone}`),
        React.createElement(Text, { style: styles.metaText }, profile.address)
      ),
      React.createElement(
        View,
        { style: { alignItems: 'flex-end' } },
        React.createElement(Text, { style: [styles.metaText, { fontFamily: 'Mukta', fontWeight: 'bold' }] }, `कोटेशन क्रमांक: ${quote.quoteNumber}`),
        React.createElement(Text, { style: styles.metaText }, `दिनांक: ${new Date(quote.createdAt).toLocaleDateString('en-IN')}`),
        profile.gstNumber ? React.createElement(Text, { style: styles.metaText }, `GST: ${profile.gstNumber}`) : null,
        React.createElement(Text, { style: [styles.metaText, { color: '#b91c1c' }] }, 'वैधता: 15 दिवस (Valid till 15 days)')
      )
    ),

    // Client Info
    React.createElement(
      View,
      { style: styles.clientBox },
      React.createElement(
        View,
        null,
        React.createElement(Text, { style: styles.clientName }, `ग्राहक (Client): ${quote.client.name}`),
        React.createElement(Text, { style: styles.metaText }, `साइट पत्ता (Site): ${quote.client.siteAddress}`)
      ),
      React.createElement(
        View,
        { style: { alignItems: 'flex-end' } },
        React.createElement(Text, { style: styles.metaText }, `फोन: ${quote.client.phone}`)
      )
    ),

    // Items Table with fixed header
    React.createElement(
      View,
      { style: styles.table },
      React.createElement(
        View,
        { style: [styles.tableRow, styles.tableHeader], fixed: true },
        React.createElement(Text, { style: styles.colSr }, 'क्र.'),
        React.createElement(Text, { style: styles.colDesc }, 'विवरण (Description)'),
        React.createElement(Text, { style: styles.colSize }, 'माप / क्षेत्र (Size & Area)'),
        React.createElement(Text, { style: styles.colRate }, 'दर (Rate)'),
        React.createElement(Text, { style: styles.colAmt }, 'रक्कम (₹)')
      ),
      quote.sections.map((sec) => [
        // Section Header
        React.createElement(
          View,
          { key: `title-${sec.id}`, style: styles.sectionHeaderContainer, wrap: false },
          React.createElement(Text, { style: styles.sectionTitle }, `${sec.name}`),
          React.createElement(Text, { style: styles.sectionTitle }, `उपएकूण: ${formatCurrencyIN(sec.subtotalInPaise)}`)
        ),
        // Rows
        ...sec.rows.map((row, rIdx) => React.createElement(
          View,
          {
            key: row.id,
            style: styles.tableRow,
            wrap: rIdx === 0 ? false : undefined
          },
          React.createElement(Text, { style: styles.colSr }, String(row.order)),
          React.createElement(Text, { style: styles.colDesc }, row.description),
          React.createElement(View, { style: styles.colSize }, renderRowMeasurement(row)),
          React.createElement(Text, { style: styles.colRate }, formatCurrencyIN(row.rateInPaise)),
          React.createElement(Text, { style: styles.colAmt }, formatCurrencyIN(row.amountInPaise))
        ))
      ])
    ),

    // Bottom Summary & Payment Section
    React.createElement(
      View,
      { style: styles.bottomSection, wrap: false },
      
      // Left: Payment & Bank Details + Terms
      React.createElement(
        View,
        { style: styles.leftPaymentCol },
        React.createElement(
          View,
          { style: styles.paymentBox },
          React.createElement(Text, { style: styles.paymentTitle }, 'बँक व UPI तपशील (Bank & UPI Details):'),
          React.createElement(Text, { style: styles.metaText }, `UPI ID: ${profile.upiId || '९८२००९८२००@okaxis'}`),
          React.createElement(Text, { style: styles.metaText }, 'बँक: HDFC Bank | खाते क्र.: 50200012345678'),
          React.createElement(Text, { style: styles.metaText }, 'IFSC: HDFC0000123 | खातेदार: रमेश मिस्त्री')
        ),
        React.createElement(
          View,
          { style: styles.termsBox },
          React.createElement(Text, { style: styles.paymentTitle }, 'नियम व अटी (Terms & Conditions):'),
          quote.termsAndConditions.map((t, idx) => React.createElement(Text, { key: idx, style: styles.metaText }, `• ${t}`))
        )
      ),

      // Right: Exact Arithmetic Totals (No Round Off line!)
      React.createElement(
        View,
        { style: styles.rightTotalsCol },
        React.createElement(
          View,
          { style: styles.totalRow },
          React.createElement(Text, null, 'उपएकूण (Subtotal):'),
          React.createElement(Text, null, formatCurrencyIN(quote.subtotalInPaise))
        ),
        quote.discountInPaise > 0 ? React.createElement(
          View,
          { style: styles.totalRow },
          React.createElement(Text, null, `सूट (Discount ${quote.discountValue}%):`),
          React.createElement(Text, null, `-${formatCurrencyIN(quote.discountInPaise)}`)
        ) : null,
        quote.gstEnabled ? React.createElement(
          View,
          { style: styles.totalRow },
          React.createElement(Text, null, `GST (${quote.gstRate}%):`),
          React.createElement(Text, null, `+${formatCurrencyIN(quote.gstInPaise)}`)
        ) : null,
        React.createElement(
          View,
          { style: styles.grandTotalRow },
          React.createElement(Text, { style: styles.grandTotalText }, 'एकूण रक्कम (Grand Total):'),
          React.createElement(Text, { style: styles.grandTotalText }, formatCurrencyIN(quote.grandTotalInPaise))
        ),
        React.createElement(
          View,
          { style: [styles.totalRow, { marginTop: 4 }] },
          React.createElement(Text, { style: styles.advanceText }, `अॅडव्हान्स (${quote.advancePercentage}%):`),
          React.createElement(Text, { style: styles.advanceText }, formatCurrencyIN(quote.advanceAmountInPaise))
        )
      )
    ),

    // Signature Area
    React.createElement(
      View,
      { style: styles.signatureBox, wrap: false },
      React.createElement(Text, { style: styles.sigLine }, 'ग्राहकाची सही (Client Signature)'),
      React.createElement(Text, { style: styles.sigLine }, 'कॉन्ट्रॅक्टर सही व शिक्का (Authorized Signature)')
    ),

    // Footer
    React.createElement(Text, {
      style: styles.pageNumber,
      render: ({ pageNumber, totalPages }) => `कोटेशन ${quote.quoteNumber} | पान ${pageNumber} / ${totalPages}`,
      fixed: true
    })
  )
);

async function runTimingAndRenderTest() {
  console.log('--- Timing 40-Row Quotation PDF Generation ---');

  const l = parseDimension("8'6\"");
  const h = parseDimension("7'3\"");

  // Exactly 40 contractor rows across 4 rooms
  const rawQuote = {
    id: 'quote-40-rows',
    quoteNumber: 'QT-2026-001',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    status: 'draft',
    client: {
      name: 'संजय विठ्ठल पाटील (Sanjay V. Patil)',
      phone: '9822012345',
      siteAddress: 'फ्लॅट क्र. 402, सिद्धिविनायक हाइट्स, कोथरूड, पुणे'
    },
    visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
    sections: [
      {
        id: 's1',
        name: 'मास्टर बेडरूम (Master Bedroom)',
        order: 1,
        subtotalInPaise: 0,
        rows: Array.from({ length: 15 }).map((_, i) => ({
          id: `r-1-${i}`,
          order: i + 1,
          description: i === 0 ? 'कमर्शियल प्लाय लॅमिनेट वॉर्डरोब (हेवी हायड्रॉलिक हिंगेस विथ 10 वर्षे वॉरंटी)' : 'वॉर्डरोब लॉफ्ट व साइड कपाट काम',
          unit: 'sqft',
          length: l,
          heightBreadth: h,
          calculatedArea: 0,
          rateInPaise: 140000,
          amountInPaise: 0,
        }))
      },
      {
        id: 's2',
        name: 'लिव्हिंग रूम (Living Room)',
        order: 2,
        subtotalInPaise: 0,
        rows: Array.from({ length: 12 }).map((_, i) => ({
          id: `r-2-${i}`,
          order: i + 1,
          description: 'जिप्सम फॉल्स सिलिंग विथ कोव्ह डिझाइन व एलईडी चॅनल',
          unit: 'sqft',
          length: parseDimension("15'0\""),
          heightBreadth: parseDimension("12'0\""),
          calculatedArea: 0,
          rateInPaise: 13000,
          amountInPaise: 0,
        }))
      },
      {
        id: 's3',
        name: 'किचन व डायनिंग (Kitchen & Dining)',
        order: 3,
        subtotalInPaise: 0,
        rows: Array.from({ length: 8 }).map((_, i) => ({
          id: `r-3-${i}`,
          order: i + 1,
          description: 'अ‍ॅक्रेलिक मॉड्युलर किचन ट्रॉलीज व कॅबिनेट्स काम',
          unit: 'rft',
          length: parseDimension("12'6\""),
          calculatedArea: 0,
          rateInPaise: 250000,
          amountInPaise: 0,
        }))
      },
      {
        id: 's4',
        name: 'इलेक्ट्रिकल व पेंटिंग (Electrical & Painting)',
        order: 4,
        subtotalInPaise: 0,
        rows: Array.from({ length: 5 }).map((_, i) => ({
          id: `r-4-${i}`,
          order: i + 1,
          description: i === 0 ? 'पॉइंट वायरिंग व स्विचबोर्ड फिटिंग' : 'रॉयल लक्झरी इमल्शन पेंटिंग काम',
          unit: i === 0 ? 'nos' : 'lumpsum',
          qty: i === 0 ? 12 : undefined,
          rateInPaise: i === 0 ? 65000 : 4500000,
          amountInPaise: 0,
        }))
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
      'कामाची सुरुवात 50% अॅडव्हान्स मिळाल्यावरच होईल.',
      'उर्वरित रक्कम काम पूर्ण झाल्यावर त्वरित द्यावी लागेल.',
      'कोटेशनची वैधता 15 दिवसांसाठी मर्यादित आहे.'
    ]
  };

  const profile = {
    id: 'primary_profile',
    businessName: 'श्री गणेश इंटेरियर्स व कॉन्ट्रॅक्टर्स',
    contractorName: 'रमेश मिस्त्री',
    phone: '9820098200',
    address: 'दुकान क्र. 12, मार्केट यार्ड समोर, पुणे - 411037',
    gstNumber: '27AAAAA0000A1Z5',
    upiId: '9820098200@okaxis',
    defaultAdvancePercentage: 50,
    defaultGstRate: 5,
    defaultTerms: [],
    quotePrefix: 'QT-',
    nextQuoteSequence: 2,
  };

  const computedQuote = recomputeQuotationTotals(rawQuote);

  console.log('Subtotal:', formatCurrencyIN(computedQuote.subtotalInPaise));
  console.log('Discount (2.5%):', formatCurrencyIN(computedQuote.discountInPaise));
  console.log('GST (5%):', formatCurrencyIN(computedQuote.gstInPaise));
  console.log('Grand Total:', formatCurrencyIN(computedQuote.grandTotalInPaise));
  console.log('Advance (50%):', formatCurrencyIN(computedQuote.advanceAmountInPaise));

  // Time the PDF generation
  const startTime = Date.now();
  const pdfPath = path.join(process.cwd(), 'public/benchmarked-40row.pdf');
  await ReactPDF.renderToFile(
    React.createElement(QuotationPDF, { quote: computedQuote, profile }),
    pdfPath
  );
  const durationMs = Date.now() - startTime;
  console.log(`⏱️ 40-Row PDF generated in: ${(durationMs / 1000).toFixed(2)} seconds (${durationMs}ms)`);

  // Render PNGs for visual inspection
  const pdfBytes = fs.readFileSync(pdfPath);
  const doc = mupdf.Document.openDocument(pdfBytes, 'application/pdf');
  const numPages = doc.countPages();
  console.log(`Rendered across ${numPages} pages.`);

  for (let i = 0; i < numPages; i++) {
    const page = doc.loadPage(i);
    const pixmap = page.toPixmap(mupdf.Matrix.scale(2, 2), mupdf.ColorSpace.DeviceRGB, false, true);
    const pngPath = `public/benchmark_page_${i + 1}.png`;
    fs.writeFileSync(pngPath, pixmap.asPNG());
    console.log(`Exported page ${i + 1} to ${pngPath}`);
  }
}

runTimingAndRenderTest().catch(e => {
  console.error(e);
  process.exit(1);
});
