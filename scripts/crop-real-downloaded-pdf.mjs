import fs from 'fs';
import * as mupdf from 'mupdf';
import { chromium } from 'playwright';

async function cropRealDownloadedPdf() {
  console.log('1. Launching browser to generate and download real Marathi quotation PDF...');
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    acceptDownloads: true,
  });

  await context.addInitScript(() => {
    localStorage.setItem('app_language', 'mr');
    localStorage.setItem('has_chosen_language', 'true');
  });

  const page = await context.newPage();

  // Navigate to root so IndexedDB is initialized
  await page.goto('http://localhost:3000');
  await page.waitForTimeout(500);

  const testQuoteId = 'real-mr-glyph-quote';

  // Inject full complete business profile & quote with decomposed client name directly into IndexedDB
  await page.evaluate(async (qid) => {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('InteriorQuotationDB');
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(['businessProfile', 'quotations'], 'readwrite');

        const prof = {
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
          defaultTerms: [
            'कामाची सुरुवात 50% ॲडव्हान्स मिळाल्यावरच होईल.',
            'उर्वरित रक्कम काम पूर्ण झाल्यावर त्वरित द्यावी लागेल.',
            'कोटेशनमधील दर नमूद केलेल्या कालावधीसाठीच वैध राहतील.',
            'अतिरिक्त कामाचे दर वेगळे आकारले जातील.'
          ],
          quotePrefix: 'QT-',
          nextQuoteSequence: 1,
        };

        const q = {
          id: qid,
          quoteNumber: 'QT-2026-088',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          validTill: Date.now() + 15 * 86400000,
          status: 'draft',
          pdfLanguage: 'mr',
          client: {
            // Intentionally decomposed U+0905 + U+0945 (अ + ॅ)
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
              subtotalInPaise: 8628200,
              rows: [
                {
                  id: 'r1',
                  order: 1,
                  description: 'कमर्शियल प्लाय लॅमिनेट वॉर्डरोब (\u0905\u0945क्रेलिक फिनिश)',
                  unit: 'sqft',
                  length: { raw: '8\'6"', feet: 8, inches: 6, decimalFeet: 8.5 },
                  heightBreadth: { raw: '7\'3"', feet: 7, inches: 3, decimalFeet: 7.25 },
                  rateInPaise: 140000,
                  calculatedArea: 61.63,
                  amountInPaise: 8628200,
                },
              ],
            },
          ],
          subtotalInPaise: 8628200,
          discountType: 'percentage',
          discountValue: 0,
          discountInPaise: 0,
          gstEnabled: true,
          gstRate: 18,
          gstInPaise: 1553100,
          grandTotalInPaise: 10181300,
          advancePercentage: 50,
          advanceAmountInPaise: 5090700,
          termsAndConditions: [],
        };

        tx.objectStore('businessProfile').put(prof);
        tx.objectStore('quotations').put(q);
        tx.oncomplete = () => resolve(true);
        tx.onerror = (e) => reject(e);
      };
      req.onerror = (e) => reject(e);
    });
  }, testQuoteId);

  // Navigate to Preview Screen
  await page.goto(`http://localhost:3000/quote/${testQuoteId}/preview`);
  await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 15000 });
  await page.waitForTimeout(600);

  // Download the real generated PDF
  console.log('2. Downloading the real generated PDF directly from the app...');
  const downloadPromise = page.waitForEvent('download');
  await page.click('button[data-testid="download-pdf-btn"]');
  const download = await downloadPromise;
  const pdfPath = 'public/pdf_proof_marathi.pdf';
  await download.saveAs(pdfPath);
  console.log(`Saved real application PDF to: ${pdfPath} (${fs.statSync(pdfPath).size} bytes)`);

  await browser.close();

  // Load into MuPDF and render at 300 DPI
  console.log('3. Loading downloaded PDF into MuPDF and rendering 300 DPI pixmap...');
  const doc = mupdf.Document.openDocument(fs.readFileSync(pdfPath), 'application/pdf');
  const pageMr = doc.loadPage(0);
  const dpiScale = 300 / 72;
  const pixmap = pageMr.toPixmap(mupdf.Matrix.scale(dpiScale, dpiScale), mupdf.ColorSpace.DeviceRGB, false);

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

  // Find exact coordinates via search
  const clientSearch = pageMr.search('ग्राहक:');
  const termsSearch = pageMr.search('सुरुवात');
  const advanceSearch = pageMr.search('ॲडव्हान्स (50%):');

  console.log('Search matches in points:');
  console.log('  Client:', clientSearch[0][0]);
  console.log('  Terms:', termsSearch[0][0]);
  console.log('  Advance:', advanceSearch[0][0]);

  // Crop 1: Client Name line (whole line, from margin x=28pt to 450pt)
  const cX = Math.floor(28 * dpiScale);
  const cY = Math.floor((clientSearch[0][0][1] - 4) * dpiScale);
  const cW = Math.floor(450 * dpiScale);
  const cH = Math.floor(20 * dpiScale);
  const cropClient = cropPixmap(pixmap, cX, cY, cW, cH);
  fs.writeFileSync('public/proof_crop_300dpi_client_name.png', cropClient.asPNG());
  console.log('Saved: public/proof_crop_300dpi_client_name.png');

  // Crop 2: Terms line (whole line, from margin x=28pt to 295pt)
  const tX = Math.floor(28 * dpiScale);
  const tY = Math.floor((termsSearch[0][0][1] - 4) * dpiScale);
  const tW = Math.floor(295 * dpiScale);
  const tH = Math.floor(18 * dpiScale);
  const cropTerms = cropPixmap(pixmap, tX, tY, tW, tH);
  fs.writeFileSync('public/proof_crop_300dpi_terms.png', cropTerms.asPNG());
  console.log('Saved: public/proof_crop_300dpi_terms.png');

  // Crop 3: Advance label (whole line in totals, x=328pt to 565pt)
  const aX = Math.floor(328 * dpiScale);
  const aY = Math.floor((advanceSearch[0][0][1] - 4) * dpiScale);
  const aW = Math.floor(238 * dpiScale);
  const aH = Math.floor(20 * dpiScale);
  const cropAdvance = cropPixmap(pixmap, aX, aY, aW, aH);
  fs.writeFileSync('public/proof_crop_300dpi_advance_label.png', cropAdvance.asPNG());
  console.log('Saved: public/proof_crop_300dpi_advance_label.png');

  console.log('🎉 REAL APPLICATION PDF 300 DPI MU-PDF CROPS GENERATED CLEANLY!');
}

cropRealDownloadedPdf().catch(console.error);
