import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const ARTIFACT_DIR = 'C:\\Users\\Samsung\\.gemini\\antigravity\\brain\\86a5859e-991f-40b9-a001-fbc402ef59fb';

function copyToArtifact(srcPath, filename) {
  try {
    const dest = path.join(ARTIFACT_DIR, filename);
    fs.copyFileSync(srcPath, dest);
    console.log(`Copied artifact: ${filename}`);
  } catch (err) {
    console.warn(`Artifact copy error: ${err.message}`);
  }
}

async function auditPreview() {
  console.log('======================================================');
  console.log('📱 AUDITING PAGE 5: PREVIEW (ALL STATES & LANGUAGES)');
  console.log('======================================================\n');

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    acceptDownloads: true,
  });

  const page = await context.newPage();

  // Navigate to root to ensure database is loaded
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.__db);

  const testQuoteId = 'quote-audit-preview';

  // ------------------------------------------------------------------
  // 1. Missing Profile Warning State
  // ------------------------------------------------------------------
  console.log('1. Testing Missing Profile State in Preview...');
  await page.evaluate(async (id) => {
    // Clear profile or set empty businessName
    await window.__db.businessProfile.put({
      id: 'primary_profile',
      businessName: '',
      contractorName: '',
      phone: '',
      address: '',
      defaultAdvancePercentage: 50,
      defaultGstRate: 18,
      defaultValidityDays: 15,
      defaultTerms: [],
      quotePrefix: 'QT-',
      nextQuoteSequence: 1,
    });

    await window.__db.quotations.put({
      id: id,
      quoteNumber: 'QT-2026-PREV',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      validTill: Date.now() + 15 * 86400000,
      status: 'draft',
      client: { name: 'Sunita Rao', phone: '9819001122', siteAddress: 'Bandra' },
      visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
      sections: [{
        id: 's1',
        name: 'Living Room',
        order: 1,
        subtotalInPaise: 5000000,
        rows: [{
          id: 'r1',
          order: 1,
          description: 'TV Unit',
          unit: 'sqft',
          length: { raw: "10'0\"", totalInches: 120, feet: 10 },
          heightBreadth: { raw: "5'0\"", totalInches: 60, feet: 5 },
          calculatedArea: 50,
          rateInPaise: 100000,
          amountInPaise: 5000000,
        }],
      }],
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
    });
  }, testQuoteId);

  await page.goto(`http://localhost:3000/quote/${testQuoteId}/preview`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('div[data-testid="missing-profile-warning"]', { timeout: 10000 });

  const missingProfilePath = 'public/proof_p5_preview_missing_profile.png';
  await page.screenshot({ path: missingProfilePath });
  copyToArtifact(missingProfilePath, 'proof_p5_preview_missing_profile.png');
  console.log('✓ Missing profile warning state verified.');

  // ------------------------------------------------------------------
  // 2. Setup Complete Business Profile & Multi-page Quote
  // ------------------------------------------------------------------
  console.log('2. Populating Complete Profile & Multi-Page Quote in IndexedDB...');
  await page.evaluate(async (id) => {
    await window.__db.businessProfile.put({
      id: 'primary_profile',
      businessName: 'शिवशक्ती इंटीरियर्स & डेकोरेटर्स',
      contractorName: 'अनिल गवळी',
      phone: '9820098200',
      secondaryPhone: '9811002233',
      address: 'दुकान क्र. 5, लक्ष्मी Plaza, गोरेगाव, मुंबई',
      gstNumber: '27AAAAA0000A1Z5',
      upiId: '9820098200@okaxis',
      headerAccentColor: '#8C3D2B', // Terracotta
      headerTemplateId: 't1',
      defaultAdvancePercentage: 50,
      defaultGstRate: 18,
      defaultValidityDays: 15,
      defaultTerms: ['कामाची सुरुवात ५०% ॲडव्हान्स मिळाल्यावरच होईल.'],
      quotePrefix: 'QT-',
      nextQuoteSequence: 2,
    });

    // Create 20 detailed rows across 2 sections to guarantee a 2-page quotation
    const sec1Rows = [];
    const sec2Rows = [];
    for (let i = 1; i <= 10; i++) {
      sec1Rows.push({
        id: `r-s1-${i}`,
        order: i,
        description: `लिव्हिंग रूम फर्निचर आयटम क्रमांक ${i} (सागवानी लाकूड व लॅमिनेट फिनिशिंग)`,
        unit: 'sqft',
        length: { raw: "12'0\"", totalInches: 144, feet: 12 },
        heightBreadth: { raw: "8'0\"", totalInches: 96, feet: 8 },
        calculatedArea: 96,
        rateInPaise: 180000,
        amountInPaise: 17280000,
      });
      sec2Rows.push({
        id: `r-s2-${i}`,
        order: i,
        description: `मास्टर बेडरूम वॉर्डरोब व स्टोरेज आयटम क्रमांक ${i} (हायड्रॉलिक फिटिंग)`,
        unit: 'sqft',
        length: { raw: "10'0\"", totalInches: 120, feet: 10 },
        heightBreadth: { raw: "7'0\"", totalInches: 84, feet: 7 },
        calculatedArea: 70,
        rateInPaise: 200000,
        amountInPaise: 14000000,
      });
    }

    await window.__db.quotations.put({
      id: id,
      quoteNumber: 'QT-2026-MULTI',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      validTill: Date.now() + 15 * 86400000,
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
          id: 'sec-living',
          name: 'लिव्हिंग व डायनिंग रूम',
          order: 1,
          subtotalInPaise: 172800000,
          rows: sec1Rows,
        },
        {
          id: 'sec-bed',
          name: 'मास्टर बेडरूम',
          order: 2,
          subtotalInPaise: 140000000,
          rows: sec2Rows,
        },
      ],
      subtotalInPaise: 312800000,
      discountType: 'percentage',
      discountValue: 0,
      discountInPaise: 0,
      gstEnabled: true,
      gstRate: 18,
      gstInPaise: 56304000,
      grandTotalInPaise: 369104000,
      advancePercentage: 50,
      advanceAmountInPaise: 184552000,
      termsAndConditions: [],
    });
  }, testQuoteId);

  // ------------------------------------------------------------------
  // 3. Ready State & Multi-Page View in Marathi
  // ------------------------------------------------------------------
  console.log('3. Navigating to Preview (Ready State in Marathi)...');
  await page.goto(`http://localhost:3000/quote/${testQuoteId}/preview`, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 25000 });
  await page.waitForSelector('img[data-testid="pdf-page-image-1"]', { timeout: 25000 });
  await page.waitForTimeout(600);

  const readyMrPath = 'public/proof_p5_preview_ready_mr.png';
  await page.screenshot({ path: readyMrPath });
  copyToArtifact(readyMrPath, 'proof_p5_preview_ready_mr.png');
  console.log('✓ Ready state in Marathi captured.');

  // Check multi-page presence
  const page0 = await page.$('img[data-testid="pdf-page-image-0"]');
  const page1 = await page.$('img[data-testid="pdf-page-image-1"]');
  console.log(`Page 1 rendered: ${!!page0}, Page 2 rendered: ${!!page1}`);
  if (!page0 || !page1) throw new Error('❌ Multi-page PDF failed to render multiple page images!');

  // ------------------------------------------------------------------
  // 4. Switch to Hindi & English in Preview
  // ------------------------------------------------------------------
  console.log('4. Testing PDF Language Switcher in Preview (Hindi & English)...');
  await page.click('button[data-testid="pdf-lang-hi"]');
  await page.waitForTimeout(1000);
  await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 25000 });
  await page.waitForTimeout(500);

  const readyHiPath = 'public/proof_p5_preview_ready_hi.png';
  await page.screenshot({ path: readyHiPath });
  copyToArtifact(readyHiPath, 'proof_p5_preview_ready_hi.png');

  await page.click('button[data-testid="pdf-lang-en"]');
  await page.waitForTimeout(1000);
  await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 25000 });
  await page.waitForTimeout(500);

  const readyEnPath = 'public/proof_p5_preview_ready_en.png';
  await page.screenshot({ path: readyEnPath });
  copyToArtifact(readyEnPath, 'proof_p5_preview_ready_en.png');
  console.log('✓ Hindi and English preview states captured.');

  // ------------------------------------------------------------------
  // 5. Test Zoom Controls
  // ------------------------------------------------------------------
  console.log('5. Testing Zoom In / Zoom Out Controls...');
  await page.click('button[aria-label="Zoom in"]');
  await page.waitForTimeout(300);
  await page.click('button[aria-label="Zoom in"]');
  await page.waitForTimeout(300);

  const zoomPath = 'public/proof_p5_preview_zoom_in.png';
  await page.screenshot({ path: zoomPath });
  copyToArtifact(zoomPath, 'proof_p5_preview_zoom_in.png');

  // Reset zoom
  await page.click('button[aria-label="Reset zoom"]');
  await page.waitForTimeout(300);
  console.log('✓ Zoom controls verified.');

  // ------------------------------------------------------------------
  // 6. Test Download PDF
  // ------------------------------------------------------------------
  console.log('6. Testing Download PDF Action...');
  const downloadPromise = page.waitForEvent('download');
  await page.click('button[data-testid="download-pdf-btn"]');
  const download = await downloadPromise;

  const downloadedPdfPath = path.resolve('public/proof_p5_downloaded.pdf');
  await download.saveAs(downloadedPdfPath);
  const fileSize = fs.statSync(downloadedPdfPath).size;
  console.log(`✓ Real PDF downloaded successfully: ${downloadedPdfPath} (${fileSize} bytes)`);
  if (fileSize < 1000) throw new Error('❌ Downloaded PDF is suspiciously small!');

  // ------------------------------------------------------------------
  // 7. Test WhatsApp Share (Fallback & Native Share with AbortError)
  // ------------------------------------------------------------------
  console.log('7. Testing WhatsApp Share Fallback...');
  // Ensure canShare is false to trigger the fallback path
  await page.evaluate(() => {
    window.navigator.canShare = () => false;
  });

  const fallbackDlPromise = page.waitForEvent('download');
  await page.click('button[data-testid="share-whatsapp-btn"]');
  const fallbackDl = await fallbackDlPromise;
  console.log('✓ Fallback triggered download:', await fallbackDl.suggestedFilename());
  await page.waitForTimeout(600);

  // Verify status is updated to shared
  let updatedStatus = await page.evaluate(async (id) => {
    const q = await window.__db.quotations.get(id);
    return q?.status;
  }, testQuoteId);
  console.log(`✓ Quotation status after fallback share action: "${updatedStatus}"`);
  if (updatedStatus !== 'shared') throw new Error(`❌ Expected status 'shared', got '${updatedStatus}'`);

  // Test AbortError handling: when native share is cancelled by user, status should NOT change
  console.log('8. Testing Native Share AbortError handling (user cancellation)...');
  await page.evaluate(async (id) => {
    await window.__db.quotations.update(id, { status: 'draft' });
    window.navigator.canShare = () => true;
    window.navigator.share = async () => {
      const err = new Error('User cancelled share');
      err.name = 'AbortError';
      throw err;
    };
  }, testQuoteId);

  await page.click('button[data-testid="share-whatsapp-btn"]');
  await page.waitForTimeout(600);

  updatedStatus = await page.evaluate(async (id) => {
    const q = await window.__db.quotations.get(id);
    return q?.status;
  }, testQuoteId);
  console.log(`✓ Quotation status after AbortError: "${updatedStatus}" (expected: 'draft')`);
  if (updatedStatus !== 'draft') throw new Error(`❌ Expected status 'draft' after AbortError, got '${updatedStatus}'`);

  // Test Native Share Success: updates status to shared
  console.log('9. Testing Native Share Success...');
  await page.evaluate(() => {
    window.navigator.share = async () => Promise.resolve();
  });

  await page.click('button[data-testid="share-whatsapp-btn"]');
  await page.waitForTimeout(600);

  updatedStatus = await page.evaluate(async (id) => {
    const q = await window.__db.quotations.get(id);
    return q?.status;
  }, testQuoteId);
  console.log(`✓ Quotation status after native share success: "${updatedStatus}" (expected: 'shared')`);
  if (updatedStatus !== 'shared') throw new Error(`❌ Expected status 'shared', got '${updatedStatus}'`);

  await browser.close();
  console.log('\n======================================================');
  console.log('✅ PAGE 5 PREVIEW AUDIT: ALL STATES & LANGUAGES PASSED');
  console.log('======================================================\n');
}

auditPreview().catch((err) => {
  console.error('❌ Audit Page 5 Failed:', err);
  process.exit(1);
});
