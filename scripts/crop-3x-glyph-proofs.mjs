import React from 'react';
import ReactPDF from '@react-pdf/renderer';
import fs from 'fs';
import * as mupdf from 'mupdf';
import { chromium } from 'playwright';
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
  defaultAdvancePercentage: 50,
  defaultGstRate: 18,
  defaultValidityDays: 15,
  defaultTerms: [],
  quotePrefix: 'QT-',
  nextQuoteSequence: 1,
};

async function generate3xProofs() {
  console.log('Generating 3x Proofs for Devanagari Glyphs...');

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
        name: 'लिव्हिंग रूम (Living Room)',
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

  // Render to 3x PNG using mupdf (scale 3 = approx 216 DPI)
  const docMr = mupdf.Document.openDocument(fs.readFileSync(mrPdfPath), 'application/pdf');
  const pageMr = docMr.loadPage(0);
  const pixmapMr = pageMr.toPixmap(mupdf.Matrix.scale(3, 3), mupdf.ColorSpace.DeviceRGB, false);
  const pagePngPath = 'public/pdf_proof_marathi_3x.png';
  fs.writeFileSync(pagePngPath, pixmapMr.asPNG());
  console.log('Saved 3x full page image:', pagePngPath);

  // Use Playwright to capture exact zoomed crops
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true,
  });
  const page = await browser.newPage();
  const base64Img = fs.readFileSync(pagePngPath).toString('base64');

  // Crop 1: Client Name (typed as \u0905\u0945)
  await page.setContent(`
    <html>
      <body style="margin: 0; padding: 20px; background: #f8fafc;">
        <div id="crop" style="width: 800px; height: 160px; overflow: hidden; position: relative; background: #fff; border: 2px solid #3b82f6; border-radius: 8px;">
          <img src="data:image/png;base64,${base64Img}" style="position: absolute; left: -75px; top: -330px; width: 1785px;" />
        </div>
      </body>
    </html>
  `);
  await page.waitForTimeout(300);
  await (await page.$('#crop')).screenshot({ path: 'public/proof_crop_3x_client_name.png' });
  console.log('Saved: public/proof_crop_3x_client_name.png');

  // Crop 2: Terms & Conditions Line
  await page.setContent(`
    <html>
      <body style="margin: 0; padding: 20px; background: #f8fafc;">
        <div id="crop" style="width: 800px; height: 160px; overflow: hidden; position: relative; background: #fff; border: 2px solid #10b981; border-radius: 8px;">
          <img src="data:image/png;base64,${base64Img}" style="position: absolute; left: -75px; top: -930px; width: 1785px;" />
        </div>
      </body>
    </html>
  `);
  await page.waitForTimeout(300);
  await (await page.$('#crop')).screenshot({ path: 'public/proof_crop_3x_terms.png' });
  console.log('Saved: public/proof_crop_3x_terms.png');

  // Crop 3: Advance Label in Marathi Totals
  await page.setContent(`
    <html>
      <body style="margin: 0; padding: 20px; background: #f8fafc;">
        <div id="crop" style="width: 600px; height: 150px; overflow: hidden; position: relative; background: #fff; border: 2px solid #f59e0b; border-radius: 8px;">
          <img src="data:image/png;base64,${base64Img}" style="position: absolute; left: -1050px; top: -980px; width: 1785px;" />
        </div>
      </body>
    </html>
  `);
  await page.waitForTimeout(300);
  await (await page.$('#crop')).screenshot({ path: 'public/proof_crop_3x_advance_label.png' });
  console.log('Saved: public/proof_crop_3x_advance_label.png');

  await browser.close();
  console.log('🎉 3X GLYPH CROPS GENERATED SUCCESSFULLY!');
}

generate3xProofs().catch(console.error);
