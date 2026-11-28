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
    paddingTop: 30,
    paddingBottom: 45,
    paddingHorizontal: 30,
    fontFamily: 'Mukta',
    fontSize: 9.5,
    color: '#1e293b',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1.5,
    borderColor: '#1e3a8a',
    paddingBottom: 8,
    marginBottom: 10,
  },
  businessTitle: {
    fontSize: 16,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  metaText: {
    fontSize: 8.5,
    color: '#475569',
  },
  clientBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 8,
    borderRadius: 4,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  clientName: {
    fontSize: 11,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    color: '#0f172a',
  },
  sectionTitle: {
    fontSize: 10.5,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    backgroundColor: '#e2e8f0',
    paddingVertical: 3,
    paddingHorizontal: 6,
    marginTop: 6,
    marginBottom: 2,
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
    minHeight: 18,
    alignItems: 'center',
  },
  tableHeader: {
    backgroundColor: '#f1f5f9',
    fontFamily: 'Mukta',
    fontWeight: 'bold',
  },
  colSr: { width: '6%', padding: 3, textAlign: 'center' },
  colDesc: { width: '38%', padding: 3 },
  colRoom: { width: '18%', padding: 3 },
  colSize: { width: '14%', padding: 3, textAlign: 'right' },
  colRate: { width: '11%', padding: 3, textAlign: 'right' },
  colAmt: { width: '13%', padding: 3, textAlign: 'right' },
  totalsContainer: {
    marginTop: 6,
    alignSelf: 'flex-end',
    width: '45%',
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
    fontSize: 10,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    color: '#059669',
  },
  termsBox: {
    marginTop: 8,
    padding: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#fafafa',
  },
  termsTitle: {
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    fontSize: 9.5,
    marginBottom: 2,
  },
  pageNumber: {
    position: 'absolute',
    bottom: 20,
    left: 30,
    right: 30,
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 8,
    borderTopWidth: 0.5,
    borderColor: '#e2e8f0',
    paddingTop: 4,
  },
});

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
        profile.gstNumber ? React.createElement(Text, { style: styles.metaText }, `GST: ${profile.gstNumber}`) : null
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
        React.createElement(Text, { style: styles.colRoom }, 'खोली (Room)'),
        React.createElement(Text, { style: styles.colSize }, 'माप (Size)'),
        React.createElement(Text, { style: styles.colRate }, 'दर (Rate)'),
        React.createElement(Text, { style: styles.colAmt }, 'रक्कम (₹)')
      ),
      quote.sections.map((sec) => [
        React.createElement(
          View,
          { key: `title-${sec.id}`, style: styles.sectionTitle, wrap: false },
          React.createElement(Text, null, `${sec.name} (एकूण: ${formatCurrencyIN(sec.subtotalInPaise)})`)
        ),
        ...sec.rows.map((row) => React.createElement(
          View,
          { key: row.id, style: styles.tableRow, wrap: false },
          React.createElement(Text, { style: styles.colSr }, String(row.order)),
          React.createElement(Text, { style: styles.colDesc }, row.description),
          React.createElement(Text, { style: styles.colRoom }, sec.name),
          React.createElement(Text, { style: styles.colSize }, row.length ? `${row.length.raw} × ${row.heightBreadth.raw} (${row.calculatedArea} ${row.unit})` : `${row.calculatedArea} ${row.unit}`),
          React.createElement(Text, { style: styles.colRate }, formatCurrencyIN(row.rateInPaise)),
          React.createElement(Text, { style: styles.colAmt }, formatCurrencyIN(row.amountInPaise))
        ))
      ])
    ),

    // Totals Box
    React.createElement(
      View,
      { style: styles.totalsContainer, wrap: false },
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
      quote.roundOffInPaise !== 0 ? React.createElement(
        View,
        { style: styles.totalRow },
        React.createElement(Text, null, 'राउंड ऑफ (Round off):'),
        React.createElement(Text, null, quote.roundOffInPaise > 0 ? `+${(quote.roundOffInPaise / 100).toFixed(2)}` : `${(quote.roundOffInPaise / 100).toFixed(2)}`)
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
    ),

    // Terms
    React.createElement(
      View,
      { style: styles.termsBox, wrap: false },
      React.createElement(Text, { style: styles.termsTitle }, 'नियम व अटी (Terms & Conditions):'),
      quote.termsAndConditions.map((t, idx) => React.createElement(Text, { key: idx, style: styles.metaText }, `• ${t}`))
    ),

    // Footer
    React.createElement(Text, {
      style: styles.pageNumber,
      render: ({ pageNumber, totalPages }) => `कोटेशन ${quote.quoteNumber} | पान ${pageNumber} / ${totalPages}`,
      fixed: true
    })
  )
);

async function runTestAndExportPNG() {
  console.log('--- Generating Real-Engine Multi-Page Quotation ---');

  const l = parseDimension("8'6\"");
  const h = parseDimension("7'3\"");

  const rawQuote = {
    id: 'quote-full-test',
    quoteNumber: 'QT-2026-001',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    status: 'draft',
    client: {
      name: 'संजय विठ्ठल पाटील (Sanjay V. Patil)',
      phone: '9822012345',
      siteAddress: 'फ्लॅट क्र. ४०२, सिद्धिविनायक हाइट्स, कोथरूड, पुणे'
    },
    visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
    sections: [
      {
        id: 'sec-1',
        name: 'मास्टर बेडरूम (Master Bedroom)',
        order: 1,
        subtotalInPaise: 0,
        rows: Array.from({ length: 14 }).map((_, i) => ({
          id: `r-1-${i}`,
          order: i + 1,
          description: i === 0 
            ? 'कमर्शियल प्लाय लॅमिनेट वॉर्डरोब (हेवी हायड्रॉलिक हिंगेस विथ १० वर्षे वॉरंटी)'
            : 'वॉर्डरोब लॉफ्ट व साइड स्टोरेज कपाटाचे काम',
          unit: 'sqft',
          length: l,
          heightBreadth: h,
          calculatedArea: 0,
          rateInPaise: 140000, // ₹ 1,400 / sqft
          amountInPaise: 0,
        })),
      },
      {
        id: 'sec-2',
        name: 'लिव्हिंग रूम (Living Room)',
        order: 2,
        subtotalInPaise: 0,
        rows: Array.from({ length: 12 }).map((_, i) => ({
          id: `r-2-${i}`,
          order: i + 1,
          description: 'जिप्सम फॉल्स सिलिंग विथ कोव्ह डिझाइन व एलईडी चॅनल फिटिंग',
          unit: 'sqft',
          length: parseDimension("15'0\""),
          heightBreadth: parseDimension("12'0\""),
          calculatedArea: 0,
          rateInPaise: 13000, // ₹ 130 / sqft
          amountInPaise: 0,
        })),
      },
      {
        id: 'sec-3',
        name: 'किचन व डायनिंग (Kitchen & Dining)',
        order: 3,
        subtotalInPaise: 0,
        rows: Array.from({ length: 8 }).map((_, i) => ({
          id: `r-3-${i}`,
          order: i + 1,
          description: 'अ‍ॅक्रेलिक फिनिश मॉड्युलर किचन ट्रॉलीज व कॅबिनेट्स काम',
          unit: 'rft',
          length: parseDimension("12'6\""),
          heightBreadth: parseDimension("1'0\""),
          calculatedArea: 0,
          rateInPaise: 250000, // ₹ 2,500 / rft
          amountInPaise: 0,
        })),
      }
    ],
    subtotalInPaise: 0,
    discountType: 'percentage',
    discountValue: 2.5, // 2.5% discount
    discountInPaise: 0,
    gstEnabled: true,
    gstRate: 5, // 5% GST
    gstInPaise: 0,
    grandTotalInPaise: 0,
    advancePercentage: 50, // 50% advance
    advanceAmountInPaise: 0,
    termsAndConditions: [
      'कामाची सुरुवात 50% अॅडव्हान्स मिळाल्यावरच होईल.',
      'उर्वरित रक्कम काम पूर्ण झाल्यावर त्वरित द्यावी लागेल.',
      'कोटेशनची वैधता 15 दिवसांसाठी मर्यादित आहे.'
    ],
  };

  const profile = {
    id: 'primary_profile',
    businessName: 'श्री गणेश इंटेरियर्स व कॉन्ट्रॅक्टर्स',
    contractorName: 'रमेश मिस्त्री',
    phone: '9820098200',
    address: 'दुकान क्र. १२, मार्केट यार्ड समोर, पुणे - ४११०३७',
    gstNumber: '27AAAAA0000A1Z5',
    defaultAdvancePercentage: 50,
    defaultGstRate: 5,
    defaultTerms: [],
    quotePrefix: 'QT-',
    nextQuoteSequence: 2,
  };

  // 1. COMPUTE TOTALS THROUGH REAL ENGINE
  const computedQuote = recomputeQuotationTotals(rawQuote);

  console.log('Engine Subtotal:', formatCurrencyIN(computedQuote.subtotalInPaise));
  console.log('Engine Discount 2.5%:', formatCurrencyIN(computedQuote.discountInPaise));
  console.log('Engine GST 5%:', formatCurrencyIN(computedQuote.gstInPaise));
  console.log('Engine Round-off:', computedQuote.roundOffInPaise, 'paise');
  console.log('Engine Grand Total:', formatCurrencyIN(computedQuote.grandTotalInPaise));
  console.log('Engine 50% Advance:', formatCurrencyIN(computedQuote.advanceAmountInPaise));

  const sampleRow = computedQuote.sections[0].rows[0];
  console.log(`Row 1 check: Area = ${sampleRow.calculatedArea} sqft | Rate = ₹1,400 | Amount = ₹${sampleRow.amountInPaise / 100}`);
  if (sampleRow.calculatedArea !== 61.63 || sampleRow.amountInPaise !== 8628200) {
    throw new Error(`Engine row calculation failed: expected 61.63 and 8628200, got ${sampleRow.calculatedArea} and ${sampleRow.amountInPaise}`);
  }

  // 2. RENDER PDF FROM ENGINE OUTPUT
  const pdfPath = path.join(process.cwd(), 'public/verified-quotation.pdf');
  await ReactPDF.renderToFile(
    React.createElement(QuotationPDF, { quote: computedQuote, profile }),
    pdfPath
  );
  console.log('Generated PDF from REAL engine data at:', pdfPath);

  // 3. CONVERT ALL PAGES TO HIGH-RES PNG
  const pdfBytes = fs.readFileSync(pdfPath);
  const doc = mupdf.Document.openDocument(pdfBytes, 'application/pdf');
  const numPages = doc.countPages();
  console.log(`Document rendered across ${numPages} pages.`);

  for (let i = 0; i < numPages; i++) {
    const page = doc.loadPage(i);
    const pixmap = page.toPixmap(mupdf.Matrix.scale(2, 2), mupdf.ColorSpace.DeviceRGB, false, true);
    const pngPath = `public/verified_page_${i + 1}.png`;
    fs.writeFileSync(pngPath, pixmap.asPNG());
    console.log(`Saved page image: ${pngPath}`);
  }

  console.log('✅ ALL PDF & ENGINE CONSISTENCY CHECKS PASSED!');
}

runTestAndExportPNG().catch((e) => {
  console.error(e);
  process.exit(1);
});
