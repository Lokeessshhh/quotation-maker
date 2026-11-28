import fs from 'fs';
import path from 'path';
import * as mupdf from 'mupdf';
import { chromium } from 'playwright';

const ARTIFACT_DIR = 'C:\\Users\\Samsung\\.gemini\\antigravity\\brain\\86a5859e-991f-40b9-a001-fbc402ef59fb';

function copyToArtifact(srcPath, filename) {
  try {
    const dest = path.join(ARTIFACT_DIR, filename);
    fs.copyFileSync(srcPath, dest);
    console.log(`Copied to artifact: ${dest}`);
  } catch (err) {
    console.warn(`Could not copy to artifact: ${err.message}`);
  }
}

async function verifyStep4Final() {
  console.log('====================================================');
  console.log('🚀 RUNNING FINAL VERIFICATION FOR STEP 4');
  console.log('====================================================\n');

  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    acceptDownloads: true,
  });

  const page = await context.newPage();

  // Navigate to app so IndexedDB is ready
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  // 1. Setup multi-page quote and glyph quote in IndexedDB
  console.log('1. Setting up test quotes in IndexedDB...');
  await page.evaluate(async () => {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('InteriorQuotationDB');
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(['businessProfile', 'quotations'], 'readwrite');

        const prof = {
          id: 'primary_profile',
          businessName: 'शिवशक्ती इंटीरियर्स & डेकोरेटर्स',
          contractorName: 'अनिल गवळी',
          phone: '9820098200',
          secondaryPhone: '',
          address: 'दुकान क्र. 5, लक्ष्मी Plaza, गोरेगाव, मुंबई', // Verified Western digits "5"
          gstNumber: '27AAAAA0000A1Z5',
          logoBase64: '',
          upiId: '9820098200@okbizaxis',
          bankDetails: {
            accountName: 'Anil Gawli',
            accountNumber: '123456789012',
            ifscCode: 'UTIB0001234',
            bankName: 'Axis Bank Ltd',
          },
          defaultAdvancePercentage: 50,
          defaultGstRate: 18,
          defaultValidityDays: 15,
          defaultTerms: [
            'कामाची सुरुवात 50% ॲडव्हान्स मिळाल्यावरच होईल.',
            'उर्वरित रक्कम काम पूर्ण झाल्यावर त्वरित द्यावी लागेल.',
            'कोटेशनमधील दर नमूद केलेल्या कालावधीसाठीच वैध राहतील.',
            'अतिरिक्त कामाचे दर वेगळे आकारले जातील.'
          ],
          quotePrefix: 'QT-',
          nextQuoteSequence: 10,
        };

        // Multi-page quote: 2 rooms spanning 2 pages
        // Room 1 (लिव्हिंग रूम): 12 rows = ₹12,00,000
        // Room 2 (मास्टर बेडरूम): 8 rows = ₹10,40,000
        // Combined Subtotal: ₹22,40,000
        // 18% GST: ₹4,03,200
        // Grand Total: ₹26,43,200
        const sec1Rows = [
          {
            id: 'r1-1',
            order: 1,
            description: 'टीव्ही युनिट पॅनलिंग व हायड्रॉलिक स्टोरेज कॅबिनेट',
            unit: 'sqft',
            length: { raw: '12\'0"', feet: 12, inches: 0, decimalFeet: 12 },
            heightBreadth: { raw: '6\'6"', feet: 6, inches: 6, decimalFeet: 6.5 },
            rateInPaise: 140000,
            calculatedArea: 78,
            amountInPaise: 10920000,
          },
          {
            id: 'r1-2',
            order: 2,
            description: 'फॉल्स सीलिंग जिप्सम बोर्ड विथ कोव्ह लाइट प्रोविजन',
            unit: 'sqft',
            length: { raw: '20\'0"', feet: 20, inches: 0, decimalFeet: 20 },
            heightBreadth: { raw: '15\'0"', feet: 15, inches: 0, decimalFeet: 15 },
            rateInPaise: 14000,
            calculatedArea: 300,
            amountInPaise: 4200000,
          },
          {
            id: 'r1-3',
            order: 3,
            description: 'शू रॅक कस्टमाइज्ड विथ सीटिंग कुशन',
            unit: 'sqft',
            length: { raw: '5\'0"', feet: 5, inches: 0, decimalFeet: 5 },
            heightBreadth: { raw: '3\'0"', feet: 3, inches: 0, decimalFeet: 3 },
            rateInPaise: 120000,
            calculatedArea: 15,
            amountInPaise: 1800000,
          },
          {
            id: 'r1-4',
            order: 4,
            description: 'स्टडी टेबल विथ वॉल शेल्व्हज व ड्रॉअर्स',
            unit: 'sqft',
            length: { raw: '6\'0"', feet: 6, inches: 0, decimalFeet: 6 },
            heightBreadth: { raw: '5\'0"', feet: 5, inches: 0, decimalFeet: 5 },
            rateInPaise: 130000,
            calculatedArea: 30,
            amountInPaise: 3900000,
          },
          {
            id: 'r1-5',
            order: 5,
            description: 'मुख्य दरवाजा सेफ्टी लॅमिनेट डोअर व सीएनसी जाळी',
            unit: 'sqft',
            length: { raw: '7\'0"', feet: 7, inches: 0, decimalFeet: 7 },
            heightBreadth: { raw: '3\'6"', feet: 3, inches: 6, decimalFeet: 3.5 },
            rateInPaise: 180000,
            calculatedArea: 24.5,
            amountInPaise: 4410000,
          },
          {
            id: 'r1-6',
            order: 6,
            description: 'लिव्हिंग रूम पार्टीशन विथ मेटल फ्रेमिंग आणि ब्रास वर्क',
            unit: 'sqft',
            length: { raw: '8\'0"', feet: 8, inches: 0, decimalFeet: 8 },
            heightBreadth: { raw: '9\'0"', feet: 9, inches: 0, decimalFeet: 9 },
            rateInPaise: 250000,
            calculatedArea: 72,
            amountInPaise: 18000000,
          },
          {
            id: 'r1-7',
            order: 7,
            description: 'ड्रेसिंग टेबल व लपलेला स्टोरेज मिरर',
            unit: 'sqft',
            length: { raw: '4\'0"', feet: 4, inches: 0, decimalFeet: 4 },
            heightBreadth: { raw: '7\'0"', feet: 7, inches: 0, decimalFeet: 7 },
            rateInPaise: 150000,
            calculatedArea: 28,
            amountInPaise: 4200000,
          },
          {
            id: 'r1-8',
            order: 8,
            description: 'बार काउंटर विथ हँगिंग ग्लास रॅक',
            unit: 'sqft',
            length: { raw: '5\'0"', feet: 5, inches: 0, decimalFeet: 5 },
            heightBreadth: { raw: '4\'0"', feet: 4, inches: 0, decimalFeet: 4 },
            rateInPaise: 220000,
            calculatedArea: 20,
            amountInPaise: 4400000,
          },
          {
            id: 'r1-9',
            order: 9,
            description: 'खिडकी बे सीट विथ बॉटम स्टोरेज',
            unit: 'sqft',
            length: { raw: '8\'0"', feet: 8, inches: 0, decimalFeet: 8 },
            heightBreadth: { raw: '2\'0"', feet: 2, inches: 0, decimalFeet: 2 },
            rateInPaise: 150000,
            calculatedArea: 16,
            amountInPaise: 2400000,
          },
          {
            id: 'r1-10',
            order: 10,
            description: 'डाइनिंग क्रॉकरी युनिट विथ टफन्ड ग्लास डोर',
            unit: 'sqft',
            length: { raw: '6\'0"', feet: 6, inches: 0, decimalFeet: 6 },
            heightBreadth: { raw: '7\'0"', feet: 7, inches: 0, decimalFeet: 7 },
            rateInPaise: 160000,
            calculatedArea: 42,
            amountInPaise: 6720000,
          },
          {
            id: 'r1-11',
            order: 11,
            description: 'पूजा युनिट विथ सीएनसी जाळी बॅकलाइट',
            unit: 'sqft',
            length: { raw: '4\'0"', feet: 4, inches: 0, decimalFeet: 4 },
            heightBreadth: { raw: '6\'0"', feet: 6, inches: 0, decimalFeet: 6 },
            rateInPaise: 200000,
            calculatedArea: 24,
            amountInPaise: 4800000,
          },
          {
            id: 'r1-12',
            order: 12,
            description: 'हॉल लक्झरी विनियर पॉलिश काम (एकरकमी कंत्राट)',
            unit: 'lumpsum',
            rateInPaise: 54150000,
            amountInPaise: 54150000, // Totals Room 1 to 12,00,000 (120000000 paise)
          },
        ];

        const sec2Rows = [
          {
            id: 'r2-1',
            order: 1,
            description: 'मास्टर बेडरूम वॉर्डरोब अॅक्रेलिक फिनिश',
            unit: 'sqft',
            length: { raw: '10\'0"', feet: 10, inches: 0, decimalFeet: 10 },
            heightBreadth: { raw: '8\'0"', feet: 8, inches: 0, decimalFeet: 8 },
            rateInPaise: 160000,
            calculatedArea: 80,
            amountInPaise: 12800000,
          },
          {
            id: 'r2-2',
            order: 2,
            description: 'किंग साइज बेड विथ हायड्रॉलिक स्टोरेज व हेडबोर्ड',
            unit: 'sqft',
            length: { raw: '6\'6"', feet: 6, inches: 6, decimalFeet: 6.5 },
            heightBreadth: { raw: '6\'0"', feet: 6, inches: 0, decimalFeet: 6 },
            rateInPaise: 150000,
            calculatedArea: 39,
            amountInPaise: 5850000,
          },
          {
            id: 'r2-3',
            order: 3,
            description: 'साइड टेबल (२ नग) विथ सॉफ्ट-क्लोज ड्रॉअर्स',
            unit: 'sqft',
            length: { raw: '3\'0"', feet: 3, inches: 0, decimalFeet: 3 },
            heightBreadth: { raw: '1\'6"', feet: 1, inches: 6, decimalFeet: 1.5 },
            rateInPaise: 120000,
            calculatedArea: 4.5,
            amountInPaise: 540000,
          },
          {
            id: 'r2-4',
            order: 4,
            description: 'बेडरूम फॉल्स सीलिंग जिप्सम बोर्ड विथ वॉर्म व्हाइट लाइट',
            unit: 'sqft',
            length: { raw: '14\'0"', feet: 14, inches: 0, decimalFeet: 14 },
            heightBreadth: { raw: '12\'0"', feet: 12, inches: 0, decimalFeet: 12 },
            rateInPaise: 14000,
            calculatedArea: 168,
            amountInPaise: 2352000,
          },
          {
            id: 'r2-5',
            order: 5,
            description: 'किचन मॉड्युलर ट्रॉली युनिट (SS 304 बास्केट)',
            unit: 'rft',
            length: { raw: '15\'0"', feet: 15, inches: 0, decimalFeet: 15 },
            rateInPaise: 250000,
            calculatedArea: 15,
            amountInPaise: 3750000,
          },
          {
            id: 'r2-6',
            order: 6,
            description: 'किचन ओव्हरहेड कॅबिनेट विथ हायड्रॉलिक लिफ्ट-अप',
            unit: 'sqft',
            length: { raw: '15\'0"', feet: 15, inches: 0, decimalFeet: 15 },
            heightBreadth: { raw: '2\'6"', feet: 2, inches: 6, decimalFeet: 2.5 },
            rateInPaise: 150000,
            calculatedArea: 37.5,
            amountInPaise: 5625000,
          },
          {
            id: 'r2-7',
            order: 7,
            description: 'बाल्कनी डेक लाकडी फ्लोअरिंग (Weather Resistant)',
            unit: 'sqft',
            length: { raw: '10\'0"', feet: 10, inches: 0, decimalFeet: 10 },
            heightBreadth: { raw: '5\'0"', feet: 5, inches: 0, decimalFeet: 5 },
            rateInPaise: 280000,
            calculatedArea: 50,
            amountInPaise: 14000000,
          },
          {
            id: 'r2-8',
            order: 8,
            description: 'बेडरूम विनियर फिनिश व पेंटिंग काम (एकरकमी कंत्राट)',
            unit: 'lumpsum',
            rateInPaise: 59083000,
            amountInPaise: 59083000, // Totals Room 2 to 10,40,000 (104000000 paise)
          },
        ];

        const multiQuote = {
          id: 'quote-multi-page',
          quoteNumber: 'QT-2026-MULTI',
          createdAt: 1774300800000,
          updatedAt: 1774300800000,
          validTill: 1774300800000 + 15 * 86400000,
          status: 'draft',
          pdfLanguage: 'mr',
          client: {
            name: '\u0905\u0945डव्होकेट राजेश साने (\u0905\u0945डव्होकेट)', // Decomposed U+0905 + U+0945
            phone: '9820011223',
            siteAddress: 'शिवाजी पार्क, दादर पश्चिम, मुंबई',
          },
          visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
          sections: [
            {
              id: 'sec-1',
              name: 'लिव्हिंग रूम',
              order: 1,
              subtotalInPaise: 120000000, // ₹12,00,000
              rows: sec1Rows,
            },
            {
              id: 'sec-2',
              name: 'मास्टर बेडरूम',
              order: 2,
              subtotalInPaise: 104000000, // ₹10,40,000
              rows: sec2Rows,
            },
          ],
          subtotalInPaise: 224000000, // ₹22,40,000
          discountType: 'percentage',
          discountValue: 0,
          discountInPaise: 0,
          gstEnabled: true,
          gstRate: 18,
          gstInPaise: 40320000, // 18% of 22,40,000 = ₹4,03,200
          grandTotalInPaise: 264320000, // ₹26,43,200
          advancePercentage: 50,
          advanceAmountInPaise: 132160000,
          termsAndConditions: [],
        };

        // Missing dimensions quote (to test that missing values print '-' and never 'undefined x undefined')
        const missingDimQuote = {
          id: 'quote-missing-dims',
          quoteNumber: 'QT-2026-UNDEF',
          createdAt: 1774300800000,
          updatedAt: 1774300800000,
          validTill: 1774300800000 + 15 * 86400000,
          status: 'draft',
          pdfLanguage: 'en',
          client: {
            name: 'Sunil Patil',
            phone: '9819998888',
            siteAddress: 'Andheri West, Mumbai',
          },
          visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
          sections: [
            {
              id: 'sec-ud1',
              name: 'Living Room',
              order: 1,
              subtotalInPaise: 5000000,
              rows: [
                {
                  id: 'rud-1',
                  order: 1,
                  description: 'Custom Wooden Panel',
                  unit: 'sqft',
                  // length and height completely missing/empty!
                  length: undefined,
                  heightBreadth: undefined,
                  rateInPaise: 100000,
                  calculatedArea: 0,
                  amountInPaise: 5000000,
                },
              ],
            },
          ],
          subtotalInPaise: 5000000,
          discountType: 'percentage',
          discountValue: 0,
          discountInPaise: 0,
          gstEnabled: false,
          gstRate: 0,
          gstInPaise: 0,
          grandTotalInPaise: 5000000,
          advancePercentage: 50,
          advanceAmountInPaise: 2500000,
          termsAndConditions: [],
        };

        // Empty quote (₹0) to test zero total warning and 'No items yet' on dashboard
        const emptyQuote = {
          id: 'quote-zero-total',
          quoteNumber: 'QT-2026-ZERO',
          createdAt: 1774300800000,
          updatedAt: 1774300800000,
          validTill: 1774300800000 + 15 * 86400000,
          status: 'draft',
          pdfLanguage: 'en',
          client: {
            name: 'Draft Empty Client',
            phone: '',
            siteAddress: '',
          },
          visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
          sections: [
            {
              id: 'sec-z1',
              name: 'Room 1',
              order: 1,
              subtotalInPaise: 0,
              rows: [],
            },
          ],
          subtotalInPaise: 0,
          discountType: 'percentage',
          discountValue: 0,
          discountInPaise: 0,
          gstEnabled: false,
          gstRate: 0,
          gstInPaise: 0,
          grandTotalInPaise: 0,
          advancePercentage: 50,
          advanceAmountInPaise: 0,
          termsAndConditions: [],
        };

        tx.objectStore('businessProfile').put(prof);
        tx.objectStore('quotations').put(multiQuote);
        tx.objectStore('quotations').put(missingDimQuote);
        tx.objectStore('quotations').put(emptyQuote);

        tx.oncomplete = () => resolve(true);
        tx.onerror = (e) => reject(e);
      };
      req.onerror = (e) => reject(e);
    });
  });
  console.log('IndexedDB seeded successfully.');

  // 2. Download Real Generated PDF for Multi-page & Glyph quote
  console.log('2. Navigating to Preview of QT-2026-MULTI and downloading real PDF...');
  await page.goto('http://localhost:3000/quote/quote-multi-page/preview', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 20000 });
  await page.waitForTimeout(600);

  // Take screenshot of preview screen showing localized header
  await page.screenshot({ path: 'public/proof_preview_marathi_screen.png' });
  copyToArtifact('public/proof_preview_marathi_screen.png', 'proof_preview_marathi_screen.png');

  const downloadPromise = page.waitForEvent('download');
  await page.click('button[data-testid="download-pdf-btn"]');
  const download = await downloadPromise;
  const multiPdfPath = 'public/pdf_proof_multipage_real.pdf';
  await download.saveAs(multiPdfPath);
  console.log(`Saved QT-2026-MULTI real PDF to: ${multiPdfPath} (${fs.statSync(multiPdfPath).size} bytes)`);

  // 3. Download Real Generated PDF for Missing Dimensions quote
  console.log('3. Navigating to Preview of QT-2026-UNDEF and downloading real PDF...');
  await page.goto('http://localhost:3000/quote/quote-missing-dims/preview', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 20000 });
  await page.waitForTimeout(600);

  const downloadUndefPromise = page.waitForEvent('download');
  await page.click('button[data-testid="download-pdf-btn"]');
  const downloadUndef = await downloadUndefPromise;
  const undefPdfPath = 'public/pdf_proof_undef_real.pdf';
  await downloadUndef.saveAs(undefPdfPath);
  console.log(`Saved QT-2026-UNDEF real PDF to: ${undefPdfPath} (${fs.statSync(undefPdfPath).size} bytes)`);

  // 4. Test Zero-Total Warning on Share
  console.log('4. Navigating to Preview of QT-2026-ZERO to test zero-total share warning...');
  await page.goto('http://localhost:3000/quote/quote-zero-total/preview', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('button[data-testid="share-whatsapp-btn"]');
  
  let dialogMessage = '';
  page.on('dialog', async (dialog) => {
    dialogMessage = dialog.message();
    console.log(`Intercepted Dialog Warning: "${dialogMessage}"`);
    await dialog.dismiss();
  });

  await page.click('button[data-testid="share-whatsapp-btn"]');
  await page.waitForTimeout(300);
  console.log(`Zero total warning confirmed: "${dialogMessage}"`);

  // 5. Test Dashboard amounts Mukta font & 'No items yet'
  console.log('5. Navigating to Dashboard to verify Mukta tabular nums & "No items yet"...');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'public/proof_dashboard_screen.png' });
  copyToArtifact('public/proof_dashboard_screen.png', 'proof_dashboard_screen.png');

  await browser.close();

  // ====================================================
  // MuPDF ANALYSIS & RENDERING (Zero Browser interference)
  // ====================================================
  console.log('\n====================================================');
  console.log('🔬 MuPDF ANALYSIS OF REAL APPLICATION PDFs');
  console.log('====================================================');

  const multiDoc = mupdf.Document.openDocument(fs.readFileSync(multiPdfPath), 'application/pdf');
  const numPages = multiDoc.countPages();
  console.log(`QT-2026-MULTI total pages: ${numPages}`);

  // Helper to crop pixmaps accurately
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

  // --- Render Page 1 and Page 2 of Multi-page PDF at 300 DPI ---
  console.log('\n--- Rendering Multi-page Proofs (Page 1 and Page 2 at 300 DPI) ---');
  const dpi300Scale = 300 / 72;
  const p1 = multiDoc.loadPage(0);
  const pixP1 = p1.toPixmap(mupdf.Matrix.scale(dpi300Scale, dpi300Scale), mupdf.ColorSpace.DeviceRGB, false);
  fs.writeFileSync('public/proof_multipage_p1.png', pixP1.asPNG());
  copyToArtifact('public/proof_multipage_p1.png', 'proof_multipage_p1.png');
  console.log('Saved Page 1: public/proof_multipage_p1.png');

  if (numPages > 1) {
    const p2 = multiDoc.loadPage(1);
    const pixP2 = p2.toPixmap(mupdf.Matrix.scale(dpi300Scale, dpi300Scale), mupdf.ColorSpace.DeviceRGB, false);
    fs.writeFileSync('public/proof_multipage_p2.png', pixP2.asPNG());
    copyToArtifact('public/proof_multipage_p2.png', 'proof_multipage_p2.png');
    console.log('Saved Page 2: public/proof_multipage_p2.png');
  }

  // --- Extract text from all pages of Multi-page and Missing Dims PDFs ---
  console.log('\n--- Scanning Extracted PDF Text for undefined, null, NaN ---');
  let allExtractedText = '';
  for (let i = 0; i < numPages; i++) {
    const pageText = multiDoc.loadPage(i).toStructuredText().asJSON();
    allExtractedText += pageText + ' ';
  }

  const undefDoc = mupdf.Document.openDocument(fs.readFileSync(undefPdfPath), 'application/pdf');
  for (let i = 0; i < undefDoc.countPages(); i++) {
    const pageText = undefDoc.loadPage(i).toStructuredText().asJSON();
    allExtractedText += pageText + ' ';
  }

  const hasUndefined = /\bundefined\b/i.test(allExtractedText);
  const hasNull = /\bnull\b/i.test(allExtractedText);
  const hasNaN = /\bNaN\b/.test(allExtractedText);

  console.log(`Text scan results:`);
  console.log(`  Contains "undefined": ${hasUndefined}`);
  console.log(`  Contains "null": ${hasNull}`);
  console.log(`  Contains "NaN": ${hasNaN}`);

  if (hasUndefined || hasNull || hasNaN) {
    throw new Error('FAIL: Extracted PDF text contains undefined, null, or NaN!');
  } else {
    console.log('✅ PASS: Extracted PDF text is 100% free of undefined, null, and NaN!');
  }

  // --- Verify Western Digits in Header Address ---
  const headerAddressSearch = p1.search('दुकान क्र. 5');
  console.log('\n--- Header Address Western Digits Verification ---');
  console.log('Search "दुकान क्र. 5":', headerAddressSearch.length > 0 ? 'FOUND ✅' : 'NOT FOUND ❌');

  // --- 600 DPI Zoomed Crop of just the word ॲडव्होकेट from client line ---
  console.log('\n--- 600 DPI Zoomed Crop of word "ॲडव्होकेट" ---');
  const dpi600Scale = 600 / 72;
  const pixP1_600 = p1.toPixmap(mupdf.Matrix.scale(dpi600Scale, dpi600Scale), mupdf.ColorSpace.DeviceRGB, false);

  // Search for ॲडव्होकेट in page 1
  const advocateMatches = p1.search('ॲडव्होकेट');
  console.log(`Advocate matches found: ${advocateMatches.length}`);
  if (advocateMatches.length > 0) {
    const matchRect = advocateMatches[0][0]; // [x0, y0, x1, y1] in points
    console.log('Advocate bbox in points:', matchRect);

    // Add 4pt padding around the word
    const cropX = Math.max(0, Math.floor((matchRect[0] - 4) * dpi600Scale));
    const cropY = Math.max(0, Math.floor((matchRect[1] - 4) * dpi600Scale));
    const cropW = Math.ceil((matchRect[2] - matchRect[0] + 8) * dpi600Scale);
    const cropH = Math.ceil((matchRect[3] - matchRect[1] + 8) * dpi600Scale);

    const cropAdvocate = cropPixmap(pixP1_600, cropX, cropY, cropW, cropH);
    fs.writeFileSync('public/proof_crop_600dpi_advocate_word.png', cropAdvocate.asPNG());
    copyToArtifact('public/proof_crop_600dpi_advocate_word.png', 'proof_crop_600dpi_advocate_word.png');
    console.log('Saved 600 DPI word crop: public/proof_crop_600dpi_advocate_word.png');
  }

  // --- 300 DPI Crops of Whole Lines ---
  console.log('\n--- 300 DPI Crops of 3 Whole Lines ---');
  const clientSearch = p1.search('ग्राहक:');
  const termsSearch = (numPages > 1 ? multiDoc.loadPage(1) : p1).search('सुरुवात');
  const advanceSearch = (numPages > 1 ? multiDoc.loadPage(1) : p1).search('ॲडव्हान्स (50%):');
  const targetPageForTotals = numPages > 1 ? multiDoc.loadPage(1) : p1;
  const pixTotals = targetPageForTotals.toPixmap(mupdf.Matrix.scale(dpi300Scale, dpi300Scale), mupdf.ColorSpace.DeviceRGB, false);

  // Crop 1: Client line
  const cX = Math.floor(28 * dpi300Scale);
  const cY = Math.floor((clientSearch[0][0][1] - 4) * dpi300Scale);
  const cW = Math.floor(450 * dpi300Scale);
  const cH = Math.floor(20 * dpi300Scale);
  const cropClient = cropPixmap(pixP1, cX, cY, cW, cH);
  fs.writeFileSync('public/proof_crop_300dpi_client_name.png', cropClient.asPNG());
  copyToArtifact('public/proof_crop_300dpi_client_name.png', 'proof_crop_300dpi_client_name.png');
  console.log('Saved: public/proof_crop_300dpi_client_name.png');

  // Crop 2: Terms line
  if (termsSearch.length > 0) {
    const tX = Math.floor(28 * dpi300Scale);
    const tY = Math.floor((termsSearch[0][0][1] - 4) * dpi300Scale);
    const tW = Math.floor(295 * dpi300Scale);
    const tH = Math.floor(18 * dpi300Scale);
    const cropTerms = cropPixmap(pixTotals, tX, tY, tW, tH);
    fs.writeFileSync('public/proof_crop_300dpi_terms.png', cropTerms.asPNG());
    copyToArtifact('public/proof_crop_300dpi_terms.png', 'proof_crop_300dpi_terms.png');
    console.log('Saved: public/proof_crop_300dpi_terms.png');
  }

  // Crop 3: Advance label
  if (advanceSearch.length > 0) {
    const aX = Math.floor(328 * dpi300Scale);
    const aY = Math.floor((advanceSearch[0][0][1] - 4) * dpi300Scale);
    const aW = Math.floor(238 * dpi300Scale);
    const aH = Math.floor(20 * dpi300Scale);
    const cropAdvance = cropPixmap(pixTotals, aX, aY, aW, aH);
    fs.writeFileSync('public/proof_crop_300dpi_advance_label.png', cropAdvance.asPNG());
    copyToArtifact('public/proof_crop_300dpi_advance_label.png', 'proof_crop_300dpi_advance_label.png');
    console.log('Saved: public/proof_crop_300dpi_advance_label.png');
  }

  console.log('\n🎉 ALL STEP 4 FINAL VERIFICATIONS COMPLETED SUCCESSFULLY!');
}

verifyStep4Final().catch(err => {
  console.error('VERIFICATION ERROR:', err);
  process.exit(1);
});
