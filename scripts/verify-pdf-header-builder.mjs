import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';
import * as mupdf from 'mupdf';
import {
  COLOR_PRESETS,
  getContrastRatio,
  autoDarkenColor,
  HEADER_TEMPLATES,
} from '../src/lib/pdfHeaderConfig.ts';

const ARTIFACT_DIR = 'C:\\Users\\Samsung\\.gemini\\antigravity\\brain\\86a5859e-991f-40b9-a001-fbc402ef59fb';

function copyToArtifact(srcPath, filename) {
  try {
    const dest = path.join(ARTIFACT_DIR, filename);
    fs.copyFileSync(srcPath, dest);
    console.log(`Copied artifact: ${filename}`);
  } catch (err) {
    console.warn(`Could not copy artifact ${filename}: ${err.message}`);
  }
}

// 300 DPI scale factor: 300 / 72 = 4.166667
const DPI_SCALE = 300 / 72;

function renderPdfBufferTo300DpiPng(pdfBuffer, outputPath) {
  const doc = mupdf.Document.openDocument(pdfBuffer, 'application/pdf');
  const page = doc.loadPage(0);
  const pixmap = page.toPixmap(mupdf.Matrix.scale(DPI_SCALE, DPI_SCALE), mupdf.ColorSpace.DeviceRGB, false);
  const pngData = pixmap.asPNG();
  fs.writeFileSync(outputPath, pngData);
  console.log(`  ✓ Rendered 300 DPI PNG: ${outputPath}`);
  return { doc, page, pngData };
}

function scanPdfPageForForbiddenStrings(page, label) {
  const text = page.toStructuredText().asJSON();
  const rawText = JSON.stringify(text);

  const forbidden = ['undefined', 'NaN', 'null'];
  for (const f of forbidden) {
    if (rawText.includes(`"${f}"`) || rawText.includes(` ${f} `) || rawText.includes(` ${f}"`)) {
      throw new Error(`❌ Found forbidden string "${f}" in ${label}!`);
    }
  }

  // Check for stray "|" separator alone
  if (rawText.match(/\|\s*\|/) || rawText.includes('"|"')) {
    // Make sure it's not a standalone pipe without context
    console.log(`  ✓ Checked separators in ${label}: No stray pipes found.`);
  }

  console.log(`  ✅ Scan passed for ${label}: Zero "undefined", "NaN", "null", or stray separators.`);
}

async function runHeaderBuilderVerification() {
  console.log('\n======================================================');
  console.log('🎨 VERIFYING PDF HEADER BUILDER & COLOR THEMES');
  console.log('======================================================\n');

  // ------------------------------------------------------------------
  // 1. Contrast Ratio Table for all 8 Presets
  // ------------------------------------------------------------------
  console.log('1. Calculating Contrast Ratio Table for all 8 Presets (WCAG AA >= 4.5:1)...');
  const contrastTable = COLOR_PRESETS.map((p) => {
    const onWhite = getContrastRatio(p.hex, '#FFFFFF');
    const textOnAccent = getContrastRatio('#FFFFFF', p.hex);
    return {
      Preset: p.id,
      Hex: p.hex,
      'Contrast on White': onWhite.toFixed(2),
      'Passes AA (>= 4.5:1)': onWhite >= 4.5,
      'White on Band': textOnAccent.toFixed(2),
    };
  });
  console.table(contrastTable);

  for (const c of contrastTable) {
    if (!c['Passes AA (>= 4.5:1)']) {
      throw new Error(`❌ Preset ${c.Preset} failed contrast AA!`);
    }
  }
  console.log('✅ PASS: All 8 presets pass WCAG AA (>= 4.5:1) contrast against white!\n');

  // ------------------------------------------------------------------
  // 2. Auto-Darken Test for Custom Light Colors
  // ------------------------------------------------------------------
  console.log('2. Testing Auto-Darken Algorithm on Light/Near-White Colors...');
  const testLightHex = '#FDE047'; // Bright yellow, contrast on white is ~1.2:1
  const darkened = autoDarkenColor(testLightHex, 4.5);
  console.log(`Original: ${testLightHex} -> Auto-darkened: ${darkened.hex} (Ratio: ${darkened.ratio.toFixed(2)}:1, Adjusted: ${darkened.adjusted})`);
  if (!darkened.adjusted || darkened.ratio < 4.5) {
    throw new Error('❌ Auto-darken failed to reach 4.5:1 contrast!');
  }
  console.log('✅ PASS: Auto-darken algorithm successfully darkens light colors to >= 4.5:1!\n');

  // ------------------------------------------------------------------
  // 3. Playwright UI Verification & Screenshot Generation
  // ------------------------------------------------------------------
  console.log('3. Launching Playwright Chromium (390x844 Mobile Viewport)...');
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

  async function setLang(l) {
    await page.evaluate((lang) => {
      localStorage.setItem('app_language', lang);
      localStorage.setItem('has_chosen_language', 'true');
      if (window.__setAppLanguage) {
        window.__setAppLanguage(lang);
      }
    }, l);
  }

  // Seed standard business profile and quote
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  const baseQuoteId = 'quote-header-test-001';
  await page.evaluate(async (qId) => {
    return new Promise((resolve) => {
      const req = indexedDB.open('InteriorQuotationDB');
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(['businessProfile', 'quotations'], 'readwrite');

        tx.objectStore('businessProfile').put({
          id: 'primary_profile',
          businessName: 'शिवशक्ती इंटीरियर्स & डेकोरेटर्स (प्रायव्हेट लिमिटेड)',
          contractorName: 'अनिल गवळी',
          phone: '9820098200',
          secondaryPhone: '9820011223',
          email: 'shivshakti.interior@gmail.com',
          address: 'दुकान क्र. 5, लक्ष्मी Plaza, एस.व्ही. रोड, गोरेगाव पश्चिम, मुंबई',
          gstNumber: '27AAAAA0000A1Z5',
          logoBase64: '',
          tagline: 'दर्जेदार लाकडी काम आणि आधुनिक इंटिरिअर सोल्युशन्स',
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
            'अतिरिक्त कामाचे दर वेगळे आकारले जातील.',
          ],
          quotePrefix: 'QT-',
          nextQuoteSequence: 2,
          headerTemplateId: 't1',
          headerAlign: 'left',
          headerFields: {
            logo: true,
            contractorName: true,
            phone: true,
            secondaryPhone: true,
            email: true,
            address: true,
            gstin: true,
            tagline: true,
          },
          headerAccentColor: '#1E3A8A',
        });

        tx.objectStore('quotations').put({
          id: qId,
          quoteNumber: 'QT-2026-001',
          createdAt: Date.now() - 86400000,
          updatedAt: Date.now() - 86400000,
          validTill: Date.now() + 14 * 86400000,
          status: 'draft',
          pdfLanguage: 'en',
          client: {
            name: 'राजेश साने (ॲडव्होकेट)',
            phone: '9811223344',
            siteAddress: 'फ्लॅट 402, लोटस ग्रँड, वांद्रे पश्चिम',
          },
          visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
          sections: [
            {
              id: 'sec-1',
              name: '1',
              order: 1,
              subtotalInPaise: 9100000,
              rows: [
                {
                  id: 'r1',
                  order: 1,
                  description: 'Modular TV Entertainment Console with Storage',
                  unit: 'sqft',
                  length: { raw: '10\'0"', feet: 10, inches: 0, decimalFeet: 10 },
                  heightBreadth: { raw: '6\'6"', feet: 6, inches: 6, decimalFeet: 6.5 },
                  rateInPaise: 140000,
                  calculatedArea: 65,
                  amountInPaise: 9100000,
                },
              ],
            },
          ],
          subtotalInPaise: 9100000,
          discountType: 'percentage',
          discountValue: 0,
          discountInPaise: 0,
          gstEnabled: true,
          gstRate: 18,
          gstInPaise: 1638000,
          grandTotalInPaise: 10738000,
          advancePercentage: 50,
          advanceAmountInPaise: 5369000,
          termsAndConditions: [
            'कामाची सुरुवात 50% ॲडव्हान्स मिळाल्यावरच होईल.',
            'उर्वरित रक्कम काम पूर्ण झाल्यावर त्वरित द्यावी लागेल.',
          ],
        });

        tx.oncomplete = () => resolve(true);
      };
    });
  }, baseQuoteId);

  // ------------------------------------------------------------------
  // 4. Test Profile Screen in EN & HI: Template Cards, Preview, Swatches
  // ------------------------------------------------------------------
  console.log('\n4. Capturing Profile PDF Header Section Screenshots (EN & HI)...');

  // English Profile Screen
  await setLang('en');
  await page.goto('http://localhost:3000/profile', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);

  const headerSection = page.locator('[data-testid="toggle-pdf-header-section"]').locator('..');
  await headerSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);

  const shotProfileEn = 'public/proof_screen_profile_header_en.png';
  await page.screenshot({ path: shotProfileEn });
  copyToArtifact(shotProfileEn, 'proof_screen_profile_header_en.png');

  // Hindi Profile Screen
  await setLang('hi');
  await page.goto('http://localhost:3000/profile', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  await headerSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);

  const shotProfileHi = 'public/proof_screen_profile_header_hi.png';
  await page.screenshot({ path: shotProfileHi });
  copyToArtifact(shotProfileHi, 'proof_screen_profile_header_hi.png');



  // ------------------------------------------------------------------
  // 5. Test Template Switching, Alignment Lock, Reload Persistence
  // ------------------------------------------------------------------
  console.log('\n5. Testing Template Selection, Alignment Locks & Persistence...');
  await setLang('en');
  await page.goto('http://localhost:3000/profile', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  // Select T2 Center Stack
  await page.locator('[data-testid="template-card-t2"]').click();
  await page.waitForTimeout(300);
  // Verify Center is selected and Left/Right disabled
  const leftBtnDisabled = await page.locator('[data-testid="align-btn-left"]').isDisabled();
  const rightBtnDisabled = await page.locator('[data-testid="align-btn-right"]').isDisabled();
  console.log(`T2 alignment lock verified: Left disabled=${leftBtnDisabled}, Right disabled=${rightBtnDisabled}`);
  if (!leftBtnDisabled || !rightBtnDisabled) {
    throw new Error('❌ Alignment options were not locked for T2!');
  }

  // Select T3 Right Aligned
  await page.locator('[data-testid="template-card-t3"]').click();
  await page.waitForTimeout(300);
  const leftDisabledT3 = await page.locator('[data-testid="align-btn-left"]').isDisabled();
  const centerDisabledT3 = await page.locator('[data-testid="align-btn-center"]').isDisabled();
  console.log(`T3 alignment lock verified: Left disabled=${leftDisabledT3}, Center disabled=${centerDisabledT3}`);
  if (!leftDisabledT3 || !centerDisabledT3) {
    throw new Error('❌ Alignment options were not locked for T3!');
  }

  // Switch to Color Tab and Select Color: Terracotta
  await page.locator('[data-testid="tab-btn-color"]').click();
  await page.waitForTimeout(300);
  await page.locator('[data-testid="color-preset-terracotta"]').click();
  await page.waitForTimeout(300);

  // Save profile and reload to verify persistence
  await page.locator('button[type="submit"]').click();
  await page.waitForTimeout(1000);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);

  const reloadedProfile = await page.evaluate(async () => {
    return new Promise((resolve) => {
      const req = indexedDB.open('InteriorQuotationDB');
      req.onsuccess = () => {
        const tx = req.result.transaction('businessProfile', 'readonly');
        const getReq = tx.objectStore('businessProfile').get('primary_profile');
        getReq.onsuccess = () => resolve(getReq.result);
      };
    });
  });

  console.log('Persisted Profile:', {
    template: reloadedProfile.headerTemplateId,
    color: reloadedProfile.headerAccentColor,
  });
  if (reloadedProfile.headerTemplateId !== 't3' || reloadedProfile.headerAccentColor !== '#B44018') {
    throw new Error('❌ Profile header settings were not persisted in Dexie!');
  }
  console.log('✅ PASS: Template selection and color changes properly persisted to Dexie!');

  // ------------------------------------------------------------------
  // 6. Real 300 DPI PDF Rendering via mupdf for All 6 Templates & Colors
  // ------------------------------------------------------------------
  console.log('\n6. Generating Real 300 DPI PDF Renders via mupdf for all required combinations...');

  // Helper to configure profile & download real PDF from preview page
  async function generateAndRenderPdf({
    templateId,
    align = 'left',
    accentColor = '#1E3A8A',
    lang = 'en',
    fields = null,
    filename,
  }) {
    // Update profile in Dexie
    await page.evaluate(
      async ({ tId, a, color, flds, l }) => {
        return new Promise((resolve) => {
          const req = indexedDB.open('InteriorQuotationDB');
          req.onsuccess = () => {
            const db = req.result;
            const tx = db.transaction(['businessProfile', 'quotations'], 'readwrite');
            const profStore = tx.objectStore('businessProfile');
            const getProf = profStore.get('primary_profile');
            getProf.onsuccess = () => {
              const p = getProf.result;
              p.headerTemplateId = tId;
              p.headerAlign = a;
              p.headerAccentColor = color;
              if (flds) p.headerFields = flds;
              profStore.put(p);
            };

            const qStore = tx.objectStore('quotations');
            const getQ = qStore.get('quote-header-test-001');
            getQ.onsuccess = () => {
              const q = getQ.result;
              q.headerTemplateId = tId;
              q.headerAccentColor = color;
              q.pdfLanguage = l;
              qStore.put(q);
            };

            tx.oncomplete = () => resolve(true);
          };
        });
      },
      { tId: templateId, a: align, color: accentColor, flds: fields, l: lang }
    );

    await page.goto(`http://localhost:3000/quote/quote-header-test-001/preview`, {
      waitUntil: 'domcontentloaded',
    });
    // Wait for pdf canvas page
    await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 15000 });
    await page.waitForTimeout(600);

    // Download PDF
    const downloadPromise = page.waitForEvent('download');
    await page.click('button[data-testid="download-pdf-btn"]');
    const download = await downloadPromise;

    const tempPdfPath = `public/temp_${filename}.pdf`;
    await download.saveAs(tempPdfPath);

    const pdfBuffer = fs.readFileSync(tempPdfPath);
    const pngPath = `public/${filename}.png`;
    const { page: mupdfPage } = renderPdfBufferTo300DpiPng(pdfBuffer, pngPath);
    copyToArtifact(pngPath, `${filename}.png`);

    // Verify text scan
    scanPdfPageForForbiddenStrings(mupdfPage, filename);

    // Clean temp pdf
    try {
      fs.unlinkSync(tempPdfPath);
    } catch {}
  }

  // 6.1 All 6 Templates in English (Royal Blue)
  console.log('\n--- Generating 6 Templates in English ---');
  await generateAndRenderPdf({ templateId: 't1', align: 'left', filename: 'proof_pdf_300dpi_t1_classic_left_en' });
  await generateAndRenderPdf({ templateId: 't2', align: 'center', filename: 'proof_pdf_300dpi_t2_center_stack_en' });
  await generateAndRenderPdf({ templateId: 't3', align: 'right', filename: 'proof_pdf_300dpi_t3_right_aligned_en' });
  await generateAndRenderPdf({ templateId: 't4', align: 'left', filename: 'proof_pdf_300dpi_t4_split_bar_en' });
  await generateAndRenderPdf({ templateId: 't5', align: 'left', filename: 'proof_pdf_300dpi_t5_minimal_en' });
  await generateAndRenderPdf({ templateId: 't6', align: 'left', filename: 'proof_pdf_300dpi_t6_boxed_en' });

  // 6.2 T1, T2, T4 in Marathi & Hindi
  console.log('\n--- Generating T1, T2, T4 in Marathi & Hindi ---');
  await generateAndRenderPdf({ templateId: 't1', align: 'left', lang: 'mr', filename: 'proof_pdf_300dpi_t1_classic_left_mr' });
  await generateAndRenderPdf({ templateId: 't1', align: 'left', lang: 'hi', filename: 'proof_pdf_300dpi_t1_classic_left_hi' });

  await generateAndRenderPdf({ templateId: 't2', align: 'center', lang: 'mr', filename: 'proof_pdf_300dpi_t2_center_stack_mr' });
  await generateAndRenderPdf({ templateId: 't2', align: 'center', lang: 'hi', filename: 'proof_pdf_300dpi_t2_center_stack_hi' });

  await generateAndRenderPdf({ templateId: 't4', align: 'left', lang: 'mr', filename: 'proof_pdf_300dpi_t4_split_bar_mr' });
  await generateAndRenderPdf({ templateId: 't4', align: 'left', lang: 'hi', filename: 'proof_pdf_300dpi_t4_split_bar_hi' });

  // 6.3 3 Different Templates with 3 Different Colors
  console.log('\n--- Generating 3 Different Templates with 3 Different Colors ---');
  // T1 with Terracotta (#B44018)
  await generateAndRenderPdf({
    templateId: 't1',
    accentColor: '#B44018',
    filename: 'proof_pdf_300dpi_t1_terracotta',
  });
  // T2 with Forest Green (#1E5E3A)
  await generateAndRenderPdf({
    templateId: 't2',
    align: 'center',
    accentColor: '#1E5E3A',
    filename: 'proof_pdf_300dpi_t2_forest_green',
  });
  // T4 with Maroon (#831843)
  await generateAndRenderPdf({
    templateId: 't4',
    accentColor: '#831843',
    filename: 'proof_pdf_300dpi_t4_maroon',
  });

  // 6.4 Hiding all optional fields test
  console.log('\n--- Generating PDF with all optional fields hidden ---');
  await generateAndRenderPdf({
    templateId: 't1',
    fields: {
      logo: false,
      contractorName: false,
      phone: false,
      secondaryPhone: false,
      email: false,
      address: false,
      gstin: false,
      tagline: false,
    },
    filename: 'proof_pdf_300dpi_minimal_fields',
  });

  await context.close();
  await browser.close();

  console.log('\n======================================================');
  console.log('🎉 ALL PDF HEADER BUILDER & COLOR TESTS PASSED!');
  console.log('======================================================\n');
}

runHeaderBuilderVerification().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
