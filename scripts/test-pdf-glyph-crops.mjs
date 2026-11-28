import React from 'react';
import ReactPDF from '@react-pdf/renderer';
import fs from 'fs';
import path from 'path';
import * as mupdf from 'mupdf';
import { QuotationPDFDocument } from '../src/components/pdf/QuotationPDFDocument.tsx';
import { recomputeQuotationTotals, parseDimension } from '../src/lib/calculations.ts';

const DEFAULT_PROFILE = {
  id: 'primary_profile',
  businessName: 'ॐ साई फर्निचर व इंटीरियर',
  contractorName: 'रमेश मिस्त्री',
  phone: '9820098200',
  secondaryPhone: '',
  address: 'दुकान क्र. ४, गोरेगाव, मुंबई',
  gstNumber: '27AAAAA0000A1Z5',
  logoBase64: '',
  upiId: '9820098200@okbizaxis',
  defaultAdvancePercentage: 50,
  defaultGstRate: 18,
  defaultValidityDays: 15,
  defaultTerms: [],
  quotePrefix: 'QT-',
  nextQuoteSequence: 1,
};

async function generateAndCropPDFProof() {
  console.log('=== Generating PDF with Marathi & Hindi Devanagari Glyphs ===');

  const testQuote = {
    id: 'glyph-test-quote',
    quoteNumber: 'QT-2026-088',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    validTill: Date.now() + 15 * 86400000,
    status: 'draft',
    client: {
      // Intentionally type client name with decomposed U+0905 + U+0945 (अ + ॅ)
      name: '\u0905\u0945डव्होकेट राजेश साने (अॅडव्होकेट)',
      phone: '9820011223',
      siteAddress: 'शिवाजी पार्क, दादर पश्चिम, मुंबई',
    },
    visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
    sections: [
      {
        id: 'sec-1',
        name: 'लिव्हिंग रूम (Living Room)',
        order: 1,
        subtotalInPaise: 0,
        rows: [
          {
            id: 'r1',
            order: 1,
            description: 'कमर्शियल प्लाय लॅमिनेट वॉर्डरोब (अॅक्रेलिक फिनिश)',
            unit: 'sqft',
            length: parseDimension('8\'6"'),
            heightBreadth: parseDimension('7\'3"'),
            rateInPaise: 140000,
            calculatedArea: 0,
            amountInPaise: 0,
          },
        ],
      },
    ],
    subtotalInPaise: 0,
    discountType: 'percentage',
    discountValue: 0,
    discountInPaise: 0,
    gstEnabled: true,
    gstRate: 18,
    gstInPaise: 0,
    grandTotalInPaise: 0,
    advancePercentage: 50,
    advanceAmountInPaise: 0,
    termsAndConditions: [],
  };

  const computed = recomputeQuotationTotals(testQuote);

  const profile = {
    ...DEFAULT_PROFILE,
    businessName: 'ॐ साई फर्निचर व इंटीरियर',
    contractorName: 'रमेश मिस्त्री',
    phone: '9820098200',
    address: 'दुकान क्र. ४, गोरेगाव, मुंबई',
    gstNumber: '27AAAAA0000A1Z5',
  };

  // 1. Generate Marathi PDF
  console.log('Rendering Marathi PDF...');
  const mrDoc = React.createElement(QuotationPDFDocument, {
    quote: computed,
    profile,
    lang: 'mr',
  });
  const mrPdfPath = 'public/pdf_proof_marathi.pdf';
  await ReactPDF.renderToFile(mrDoc, mrPdfPath);
  console.log('Saved Marathi PDF:', mrPdfPath);

  // 2. Generate Hindi PDF
  console.log('Rendering Hindi PDF...');
  const hiDoc = React.createElement(QuotationPDFDocument, {
    quote: computed,
    profile,
    lang: 'hi',
  });
  const hiPdfPath = 'public/pdf_proof_hindi.pdf';
  await ReactPDF.renderToFile(hiDoc, hiPdfPath);
  console.log('Saved Hindi PDF:', hiPdfPath);

  // Render to PNG using mupdf
  const docMr = mupdf.Document.openDocument(fs.readFileSync(mrPdfPath), 'application/pdf');
  const pageMr = docMr.loadPage(0);
  const pixmapMr = pageMr.toPixmap(mupdf.Matrix.scale(2, 2), mupdf.ColorSpace.DeviceRGB, false);
  fs.writeFileSync('public/pdf_proof_marathi_page1.png', pixmapMr.asPNG());
  console.log('Saved: public/pdf_proof_marathi_page1.png');

  const docHi = mupdf.Document.openDocument(fs.readFileSync(hiPdfPath), 'application/pdf');
  const pageHi = docHi.loadPage(0);
  const pixmapHi = pageHi.toPixmap(mupdf.Matrix.scale(2, 2), mupdf.ColorSpace.DeviceRGB, false);
  fs.writeFileSync('public/pdf_proof_hindi_page1.png', pixmapHi.asPNG());
  console.log('Saved: public/pdf_proof_hindi_page1.png');

  console.log('🎉 PDF Proof Generation & Rendering Complete!');
}

generateAndCropPDFProof().catch(console.error);
