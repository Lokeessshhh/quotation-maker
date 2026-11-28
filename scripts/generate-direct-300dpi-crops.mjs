import fs from 'fs';
import * as mupdf from 'mupdf';
import React from 'react';
import ReactPDF from '@react-pdf/renderer';
import { QuotationPDFDocument } from '../src/components/pdf/QuotationPDFDocument.tsx';
import { recomputeQuotationTotals, parseDimension } from '../src/lib/calculations.ts';

const profile = {
  id: 'primary_profile',
  businessName: 'ॐ साई फर्निचर व इंटीरियर',
  contractorName: 'रमेश मिस्त्री',
  phone: '9820098200',
  secondaryPhone: '',
  address: 'दुकान क्र. ४, गोरेगाव, मुंबई',
  gstNumber: '27AAAAA0000A1Z5',
  logoBase64: '',
  upiId: '9820098200@okbizaxis',
  bankDetails: {
    accountName: 'Ramesh Mistry',
    accountNumber: '1234567890',
    ifscCode: 'UTIB0001234',
    bankName: 'Axis Bank',
  },
  defaultAdvancePercentage: 50,
  defaultGstRate: 18,
  defaultValidityDays: 15,
  defaultTerms: [],
  quotePrefix: 'QT-',
  nextQuoteSequence: 1,
};

async function main() {
  console.log('1. Rendering Quotation PDF with full business profile & Devanagari client...');
  const quote = recomputeQuotationTotals({
    id: 'glyph-test-quote',
    quoteNumber: 'QT-2026-088',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    validTill: Date.now() + 15 * 86400000,
    status: 'draft',
    client: {
      // Intentionally pass decomposed U+0905 + U+0945 (अ + ॅ)
      name: '\u0905\u0945डव्होकेट राजेश साने (\u0905\u0945डव्होकेट)',
      phone: '9820011223',
      siteAddress: 'शिवाजी पार्क, दादर पश्चिम, मुंबई',
    },
    visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
    sections: [
      {
        id: 'sec-1',
        name: '1', // default room number 1 -> should print 'खोली 1' in Marathi
        order: 1,
        subtotalInPaise: 0,
        rows: [
          {
            id: 'r1',
            order: 1,
            description: 'कमर्शियल प्लाय लॅमिनेट वॉर्डरोब (\u0905\u0945क्रेलिक फिनिश)',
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
  });

  const mrDoc = React.createElement(QuotationPDFDocument, {
    quote,
    profile,
    lang: 'mr',
  });
  const mrPdfPath = 'public/pdf_proof_marathi.pdf';
  await ReactPDF.renderToFile(mrDoc, mrPdfPath);
  console.log('Saved Marathi PDF:', mrPdfPath);

  console.log('2. Loading PDF in MuPDF and rendering 300 DPI master raster...');
  const doc = mupdf.Document.openDocument(fs.readFileSync(mrPdfPath), 'application/pdf');
  const page = doc.loadPage(0);
  const dpiScale = 300 / 72; // 4.1666667
  const pixmap = page.toPixmap(mupdf.Matrix.scale(dpiScale, dpiScale), mupdf.ColorSpace.DeviceRGB, false);

  function cropPixmap(src, x, y, w, h) {
    const dst = new mupdf.Pixmap(src.getColorSpace(), [0, 0, w, h], src.getAlpha());
    const srcPixels = src.getPixels();
    const dstPixels = dst.getPixels();
    const srcStride = src.getStride();
    const dstStride = dst.getStride();
    const n = src.getNumberOfComponents();

    for (let row = 0; row < h; row++) {
      const srcOffset = (y + row) * srcStride + x * n;
      const dstOffset = row * dstStride;
      dstPixels.set(srcPixels.subarray(srcOffset, srcOffset + w * n), dstOffset);
    }
    return dst;
  }

  // Find exact coordinates
  const clientSearch = page.search('ग्राहक:');
  const termsSearch = page.search('सुरुवात');
  const advanceSearch = page.search('ॲडव्हान्स (50%):');

  console.log('Search matches in points:');
  console.log('  Client:', clientSearch[0][0]);
  console.log('  Terms:', termsSearch[0][0]);
  console.log('  Advance:', advanceSearch[0][0]);

  // Crop 1: Client Name line
  // x: from 28pt to 450pt, y around clientSearch y0
  const cX = Math.floor(28 * dpiScale);
  const cY = Math.floor((clientSearch[0][0][1] - 3) * dpiScale);
  const cW = Math.floor(450 * dpiScale);
  const cH = Math.floor(20 * dpiScale);
  const cropClient = cropPixmap(pixmap, cX, cY, cW, cH);
  fs.writeFileSync('public/proof_crop_300dpi_client_name.png', cropClient.asPNG());
  console.log('Saved: public/proof_crop_300dpi_client_name.png');

  // Crop 2: Terms line
  const tX = Math.floor(28 * dpiScale);
  const tY = Math.floor((termsSearch[0][0][1] - 3) * dpiScale);
  const tW = Math.floor(300 * dpiScale);
  const tH = Math.floor(18 * dpiScale);
  const cropTerms = cropPixmap(pixmap, tX, tY, tW, tH);
  fs.writeFileSync('public/proof_crop_300dpi_terms.png', cropTerms.asPNG());
  console.log('Saved: public/proof_crop_300dpi_terms.png');

  // Crop 3: Advance label
  const aX = Math.floor(328 * dpiScale);
  const aY = Math.floor((advanceSearch[0][0][1] - 3) * dpiScale);
  const aW = Math.floor(238 * dpiScale);
  const aH = Math.floor(20 * dpiScale);
  const cropAdvance = cropPixmap(pixmap, aX, aY, aW, aH);
  fs.writeFileSync('public/proof_crop_300dpi_advance_label.png', cropAdvance.asPNG());
  console.log('Saved: public/proof_crop_300dpi_advance_label.png');

  console.log('🎉 300 DPI MU-PDF CROPS GENERATED DIRECTLY FROM PDF PIXMAP WITH ZERO BROWSER / HTML MOCKUP!');
}

main().catch(console.error);
