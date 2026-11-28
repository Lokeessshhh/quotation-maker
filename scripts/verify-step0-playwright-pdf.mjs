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

const DPI_SCALE = 300 / 72;

function renderPdfBufferTo300DpiPng(pdfBuffer, outputPath) {
  const doc = mupdf.Document.openDocument(pdfBuffer, 'application/pdf');
  const page = doc.loadPage(0);
  const pixmap = page.toPixmap(mupdf.Matrix.scale(DPI_SCALE, DPI_SCALE), mupdf.ColorSpace.DeviceRGB, false);
  const pngData = pixmap.asPNG();
  fs.writeFileSync(outputPath, pngData);
  return { doc, page, pngData };
}

function verifyPageLayout(page, label, templateId) {
  const structured = page.toStructuredText();
  const textJson = structured.asJSON();
  const rawText = JSON.stringify(textJson);

  // 1. Forbidden strings
  const forbidden = ['undefined', 'NaN', 'null'];
  for (const f of forbidden) {
    if (rawText.includes(`"${f}"`) || rawText.includes(` ${f} `)) {
      throw new Error(`❌ Found forbidden string "${f}" in ${label}!`);
    }
  }

  // 2. Stray "|" alone on a line
  // In structured text JSON, lines appear with text blocks or spans.
  // Check if any block or line consists ONLY of "|"
  const lines = structured.asLines ? structured.asLines() : [];
  // Also check raw string matching for solo "|"
  if (/\{\s*"text"\s*:\s*"\|\s*"\s*\}/.test(rawText) || /"text"\s*:\s*"\|"/.test(rawText)) {
    throw new Error(`❌ Found stray "|" alone on a line in ${label}!`);
  }

  console.log(`  ✅ Scan passed for ${label}: No forbidden strings, no stray '|'`);
}

async function runStep0Audit() {
  console.log('====================================================');
  console.log('🚀 STEP 0: REAL PDF VERIFICATION (12 VARIANTS)');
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

  const longMarathiName = 'शिवशक्ती इंटीरियर्स, फर्निचर & डेकोरेटर्स प्रायव्हेट लिमिटेड (महाराष्ट्र)';
  const sampleLogo = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

  const templates = ['t1', 't2', 't3', 't4', 't5', 't6'];
  const results = [];

  for (const templateId of templates) {
    for (const withLogo of [true, false]) {
      const modeLabel = withLogo ? 'with_logo' : 'no_logo';
      const quoteId = `quote-step0-${templateId}-${modeLabel}`;
      console.log(`\nTesting Template ${templateId.toUpperCase()} (${modeLabel})...`);

      // 1. Update IndexedDB businessProfile and quotation
      await page.evaluate(async ({ templateId, withLogo, quoteId, longMarathiName, sampleLogo }) => {
        return new Promise((resolve, reject) => {
          const req = indexedDB.open('InteriorQuotationDB');
          req.onsuccess = () => {
            const db = req.result;
            const tx = db.transaction(['businessProfile', 'quotations'], 'readwrite');

            const prof = {
              id: 'primary_profile',
              businessName: longMarathiName,
              contractorName: 'अनिल गवळी',
              phone: '9820098200',
              secondaryPhone: '9811002233',
              address: 'दुकान क्र. 5, लक्ष्मी Plaza, गोरेगाव, मुंबई',
              gstNumber: '27AAAAA0000A1Z5',
              logoBase64: withLogo ? sampleLogo : '',
              upiId: '9820098200@okbizaxis',
              bankDetails: {
                bankName: 'स्टेट बँक ऑफ इंडिया',
                accountNumber: '12345678901',
                ifscCode: 'SBIN0001234',
                accountHolderName: 'शिवशक्ती इंटीरियर्स',
              },
              headerAccentColor: '#8C3D2B', // Terracotta
              headerTemplateId: templateId,
              headerAlign: templateId === 't2' ? 'center' : templateId === 't3' ? 'right' : 'left',
              termsAndConditions: ['सर्व दर १५ दिवसांसाठी वैध आहेत.'],
            };

            const quote = {
              id: quoteId,
              quoteNumber: `QT-2026-${templateId.toUpperCase()}`,
              headerTemplateId: templateId,
              headerAccentColor: '#8C3D2B',
              createdAt: 1774300800000,
              updatedAt: 1774300800000,
              validTill: 1774300800000 + 15 * 86400000,
              status: 'draft',
              pdfLanguage: 'mr',
              client: {
                name: 'राजेश साने (ॲडव्होकेट)',
                phone: '9820011223',
                siteAddress: 'शिवाजी पार्क, दादर पश्चिम, मुंबई',
              },
              visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
              sections: [
                {
                  id: 'sec-1',
                  name: 'लिव्हिंग रूम',
                  order: 1,
                  subtotalInPaise: 4200000,
                  rows: [
                    {
                      id: 'r1-1',
                      order: 1,
                      description: 'टीव्ही युनिट लॅमिनेट फिनिश विथ प्रोफाइल एलईडी लाइटिंग',
                      unit: 'sqft',
                      length: { raw: '10\'0"', feet: 10, inches: 0, decimalFeet: 10 },
                      heightBreadth: { raw: '8\'0"', feet: 8, inches: 0, decimalFeet: 8 },
                      rateInPaise: 160000,
                      calculatedArea: 80,
                      amountInPaise: 12800000,
                    },
                  ],
                },
              ],
              subtotalInPaise: 12800000,
              discountType: 'percentage',
              discountValue: 0,
              discountInPaise: 0,
              gstEnabled: true,
              gstRate: 18,
              gstInPaise: 2304000,
              grandTotalInPaise: 15104000,
              advancePercentage: 50,
              advanceAmountInPaise: 7552000,
              termsAndConditions: [],
            };

            tx.objectStore('businessProfile').put(prof);
            tx.objectStore('quotations').put(quote);

            tx.oncomplete = () => resolve();
            tx.onerror = (e) => reject(e);
          };
          req.onerror = (e) => reject(e);
        });
      }, { templateId, withLogo, quoteId, longMarathiName, sampleLogo });

      // 2. Navigate to preview and download PDF
      await page.goto(`http://localhost:3000/quote/${quoteId}/preview`, { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 15000 });
      await page.waitForTimeout(400);

      const downloadPromise = page.waitForEvent('download');
      await page.click('button[data-testid="download-pdf-btn"]');
      const download = await downloadPromise;

      const pdfPath = path.resolve(`public/proof_step0_${templateId}_${modeLabel}.pdf`);
      await download.saveAs(pdfPath);
      const pdfBuffer = fs.readFileSync(pdfPath);

      // 3. Render 300 DPI PNG
      const pngPath = path.resolve(`public/proof_step0_${templateId}_${modeLabel}.png`);
      const { page: mupdfPage } = renderPdfBufferTo300DpiPng(pdfBuffer, pngPath);
      const artifactName = `proof_step0_${templateId}_${modeLabel}.png`;
      copyToArtifact(pngPath, artifactName);

      // 4. Verify text layout
      verifyPageLayout(mupdfPage, `${templateId.toUpperCase()} (${modeLabel})`, templateId);
      results.push({ template: templateId, mode: modeLabel, status: 'PASSED', artifact: artifactName });
    }
  }

  await browser.close();
  console.log('\n====================================================');
  console.log('✅ ALL 12 STEP 0 PDF VARIANTS TESTED & VERIFIED');
  console.log('====================================================');
  console.table(results);
}

runStep0Audit().catch((err) => {
  console.error('❌ Step 0 audit failed:', err);
  process.exit(1);
});
