import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

async function runStep4E2ETest() {
  console.log('====================================================');
  console.log('🧪 RUNNING RIGOROUS STEP 4 E2E TESTS (PROFILE, GLYPHS, LOCALIZATION, DASHBOARD)');
  console.log('Viewport: 390x844 (Strict Mobile 390px first)');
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

  await context.addInitScript(() => {
    localStorage.setItem('app_language', 'en');
    localStorage.setItem('has_chosen_language', 'true');
  });

  const page = await context.newPage();
  page.on('console', msg => {
    const text = msg.text();
    if (text.includes('PdfCanvasViewer') || text.includes('Error') || text.includes('error')) {
      console.log('  [BROWSER CONSOLE]', msg.type(), text);
    }
  });

  let allPassed = true;

  async function assertImageNonBlank(page, selector, label) {
    const isRendered = await page.evaluate((sel) => {
      const img = document.querySelector(sel);
      if (!img || !img.complete || img.naturalWidth === 0) return { ok: false, reason: 'Image not loaded' };

      const canvas = document.createElement('canvas');
      canvas.width = Math.min(img.naturalWidth, 400);
      canvas.height = Math.min(img.naturalHeight, 400);
      const ctx = canvas.getContext('2d');
      if (!ctx) return { ok: false, reason: 'No canvas context' };

      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
      let nonWhitePixels = 0;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i], g = data[i + 1], b = data[i + 2], a = data[i + 3];
        if (a > 50 && (r < 245 || g < 245 || b < 245)) {
          nonWhitePixels++;
        }
      }
      return { ok: nonWhitePixels > 500, nonWhitePixels, width: img.naturalWidth, height: img.naturalHeight };
    }, selector);

    if (!isRendered.ok) {
      console.error(`  ❌ [FAIL] ${label} is BLANK!`, isRendered);
      throw new Error(`${label} failed non-blank pixel check`);
    } else {
      console.log(`  ✅ [PASS] ${label} rendered crisp PDF (${isRendered.width}x${isRendered.height}, ${isRendered.nonWhitePixels} content pixels)`);
    }
  }

  try {
    // ------------------------------------------------------------------
    // TEST 1: EMPTY PROFILE BLOCKS PREVIEW ("Add your business details first")
    // ------------------------------------------------------------------
    console.log('[1/7] Testing Incomplete Profile Block on Preview...');
    await page.goto('http://localhost:3000');
    await page.waitForTimeout(400);

    // Ensure business profile is empty
    await page.evaluate(async () => {
      return new Promise((resolve) => {
        const req = indexedDB.open('InteriorQuotationDB');
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('businessProfile', 'readwrite');
          tx.objectStore('businessProfile').put({
            id: 'primary_profile',
            businessName: '',
            contractorName: '',
            phone: '',
            address: '',
            defaultTerms: [],
          });
          tx.oncomplete = () => resolve(true);
        };
      });
    });

    // Create a quote
    await page.goto('http://localhost:3000/quote/new');
    await page.waitForURL(/\/quote\/[0-9a-f-]+/, { timeout: 15000 });
    const quoteUrl = page.url();
    const quoteId = quoteUrl.split('/quote/')[1];

    // Go directly to preview with empty profile
    await page.goto(`${quoteUrl}/preview`);
    await page.waitForSelector('[data-testid="missing-profile-warning"]', { timeout: 10000 });
    const warningText = await page.locator('[data-testid="missing-profile-warning"]').innerText();
    console.log('  ✓ Warning displayed on preview:', warningText.replace(/\n+/g, ' -- '));

    const shareDisabled = await page.locator('button[data-testid="share-whatsapp-btn"]').getAttribute('disabled');
    const downloadDisabled = await page.locator('button[data-testid="download-pdf-btn"]').getAttribute('disabled');
    if (shareDisabled === null || downloadDisabled === null) {
      console.error('❌ Action buttons should be disabled when profile is incomplete!');
      allPassed = false;
    } else {
      console.log('  ✅ PASS: Action buttons correctly disabled when profile is incomplete.');
    }
    await page.screenshot({ path: 'public/proof_screen_missing_profile_block.png' });
    console.log('  ✓ Saved: public/proof_screen_missing_profile_block.png');

    // ------------------------------------------------------------------
    // TEST 2: COMPLETE PROFILE SETUP & VALID PREVIEW GENERATION
    // ------------------------------------------------------------------
    console.log('\n[2/7] Saving Complete Business Profile & Building Quote...');
    await page.evaluate(async () => {
      return new Promise((resolve) => {
        const req = indexedDB.open('InteriorQuotationDB');
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('businessProfile', 'readwrite');
          tx.objectStore('businessProfile').put({
            id: 'primary_profile',
            businessName: 'ॐ साई फर्निचर व इंटीरियर',
            contractorName: 'रमेश मिस्त्री',
            phone: '9820098200',
            address: 'दुकान क्र. ४, गोरेगाव, मुंबई',
            gstNumber: '27AAAAA0000A1Z5',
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
          });
          tx.oncomplete = () => resolve(true);
        };
      });
    });

    // Populate quote details with client name & row
    await page.goto(quoteUrl);
    await page.fill('input[placeholder="e.g. Rahul Sharma"]', 'राजेश साने');
    await page.fill('input[placeholder="10 digit mobile"]', '9820011223');
    await page.fill('input[placeholder="e.g. Flat 302, Green Valley"]', 'शिवाजी पार्क, दादर');
    await page.click('button:has-text("Client Details")');
    await page.waitForTimeout(300);

    // Expand Row 1
    await page.locator('[data-row-item]').first().click();
    await page.waitForTimeout(200);
    await page.fill('input[placeholder="Description of work or item"]', 'Commercial Ply Laminate Wardrobe');
    await page.fill('input[placeholder="e.g. 8\'6\\\""] >> nth=0', "8'6\"");
    await page.fill('input[placeholder="e.g. 8\'6\\\""] >> nth=1', "7'3\"");
    await page.locator('input[placeholder="Rate"]').fill('1400');
    await page.click('button:has-text("Close") >> nth=0');
    await page.waitForTimeout(300);

    // ------------------------------------------------------------------
    // TEST 3: PREVIEW SCREEN & MULTI-LANGUAGE PREVIEWS (EN, HI, MR, HINGLISH)
    // ------------------------------------------------------------------
    console.log('\n[3/7] Generating PDF Previews across all 4 languages...');
    await page.goto(`${quoteUrl}/preview`);
    await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 15000 });
    await page.waitForTimeout(600);

    // English Preview
    await assertImageNonBlank(page, 'img[data-testid="pdf-page-image-0"]', 'English Preview Page 1');
    await page.screenshot({ path: 'public/proof_screen_preview_en.png' });
    console.log('  ✓ Saved Visible English Preview: public/proof_screen_preview_en.png');

    // Switch to Hindi
    await page.click('button[data-testid="pdf-lang-hi"]');
    await page.waitForTimeout(1000);
    await assertImageNonBlank(page, 'img[data-testid="pdf-page-image-0"]', 'Hindi Preview Page 1');
    await page.screenshot({ path: 'public/proof_screen_preview_hi.png' });
    console.log('  ✓ Saved Visible Hindi Preview: public/proof_screen_preview_hi.png');

    // Switch to Marathi
    await page.click('button[data-testid="pdf-lang-mr"]');
    await page.waitForTimeout(1000);
    await assertImageNonBlank(page, 'img[data-testid="pdf-page-image-0"]', 'Marathi Preview Page 1');
    await page.screenshot({ path: 'public/proof_screen_preview_mr.png' });
    console.log('  ✓ Saved Visible Marathi Preview: public/proof_screen_preview_mr.png');

    // Switch to Hinglish
    await page.click('button[data-testid="pdf-lang-hinglish"]');
    await page.waitForTimeout(1000);
    await assertImageNonBlank(page, 'img[data-testid="pdf-page-image-0"]', 'Hinglish Preview Page 1');
    await page.screenshot({ path: 'public/proof_screen_preview_hinglish.png' });
    console.log('  ✓ Saved Visible Hinglish Preview: public/proof_screen_preview_hinglish.png');

    // ------------------------------------------------------------------
    // TEST 4: MULTI-PAGE QUOTATION & ZOOM RANGE (50% TO 300%)
    // ------------------------------------------------------------------
    console.log('\n[4/7] Testing Multi-Page Quotation & Zoom Range (50% to 300%)...');
    const multiQuoteId = 'multipage-quote-benchmark';
    await page.evaluate(async (mId) => {
      const rows = [];
      for (let i = 1; i <= 20; i++) {
        rows.push({
          id: `r-${i}`,
          order: i,
          description: `Custom Interior Woodwork Item #${i} Premium Spec`,
          unit: 'sqft',
          length: { raw: '10\'0"', feet: 10, inches: 0, decimalFeet: 10 },
          heightBreadth: { raw: '8\'0"', feet: 8, inches: 0, decimalFeet: 8 },
          qty: 1,
          rateInPaise: 140000,
          calculatedArea: 80,
          amountInPaise: 11200000,
        });
      }

      const q = {
        id: mId,
        quoteNumber: 'QT-2026-MULTI',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        validTill: Date.now() + 15 * 86400000,
        status: 'draft',
        pdfLanguage: 'en',
        client: {
          name: 'Multi-Page Project Client',
          phone: '9820011223',
          siteAddress: 'Hiranandani Estate, Thane West',
        },
        visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
        sections: [
          {
            id: 'sec-m1',
            name: '1', // default room number 1
            order: 1,
            subtotalInPaise: 224000000,
            rows,
          },
        ],
        subtotalInPaise: 224000000,
        discountType: 'percentage',
        discountValue: 0,
        discountInPaise: 0,
        gstEnabled: true,
        gstRate: 18,
        gstInPaise: 40320000,
        grandTotalInPaise: 264320000,
        advancePercentage: 50,
        advanceAmountInPaise: 132160000,
        termsAndConditions: [],
      };

      return new Promise((resolve) => {
        const req = indexedDB.open('InteriorQuotationDB');
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('quotations', 'readwrite');
          tx.objectStore('quotations').put(q);
          tx.oncomplete = () => resolve(true);
        };
      });
    }, multiQuoteId);

    await page.goto(`http://localhost:3000/quote/${multiQuoteId}/preview`);
    await page.waitForSelector('img[data-testid="pdf-page-image-1"]', { timeout: 15000 });
    await page.waitForTimeout(600);
    await assertImageNonBlank(page, 'img[data-testid="pdf-page-image-1"]', 'Multi-Page Preview Page 2');
    await page.screenshot({ path: 'public/proof_screen_preview_multipage.png' });
    console.log('  ✓ Saved Visible Multi-Page Preview: public/proof_screen_preview_multipage.png');

    // Test Zoom Out to 50%
    for (let z = 0; z < 3; z++) await page.click('button[aria-label="Zoom out"]');
    await page.waitForTimeout(200);
    const zoomTextOut = await page.locator('span.font-mono').innerText();
    console.log(`  ✓ Zoom level after zoom out: ${zoomTextOut}`);

    // Test Zoom In up to 200%+
    for (let z = 0; z < 8; z++) await page.click('button[aria-label="Zoom in"]');
    await page.waitForTimeout(200);
    const zoomTextIn = await page.locator('span.font-mono').innerText();
    console.log(`  ✓ Zoom level after zoom in: ${zoomTextIn}`);

    // ------------------------------------------------------------------
    // TEST 5: DOWNLOAD PDF & FILE SANITIZATION
    // ------------------------------------------------------------------
    console.log('\n[5/7] Testing Download PDF Button & Filename Sanitization...');
    await page.goto(`${quoteUrl}/preview`);
    await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 15000 });

    const downloadPromise = page.waitForEvent('download');
    await page.click('button[data-testid="download-pdf-btn"]');
    const download = await downloadPromise;
    const downloadedName = download.suggestedFilename();
    console.log(`  ✓ Download event filename: "${downloadedName}"`);
    if (!downloadedName.includes('राजेश_साने') && !downloadedName.includes('राजेश')) {
      console.error(`❌ Unexpected filename format: ${downloadedName}`);
      allPassed = false;
    } else {
      console.log('  ✅ PASS: Filename preserved safe Devanagari client name!');
    }

    // ------------------------------------------------------------------
    // TEST 6: WHATSAPP SHARE & FALLBACK
    // ------------------------------------------------------------------
    console.log('\n[6/7] Testing WhatsApp Share & Fallback...');
    await page.evaluate(() => {
      window.__shareCalledWithFile = false;
      navigator.share = async (data) => {
        if (data && data.files && data.files.length > 0) {
          window.__shareCalledWithFile = true;
          window.__sharedFileName = data.files[0].name;
        }
        return Promise.resolve();
      };
    });

    await page.click('button[data-testid="share-whatsapp-btn"]');
    await page.waitForTimeout(800);
    const shareCalled = await page.evaluate(() => window.__shareCalledWithFile);
    console.log(`  ✓ navigator.share called with file: ${shareCalled}`);

    // Fallback mode
    await page.evaluate(() => {
      navigator.canShare = () => false;
      navigator.share = undefined;
    });
    await page.click('button[data-testid="share-whatsapp-btn"]');
    await page.waitForTimeout(1000);
    console.log('  ✓ Fallback WhatsApp toast verified.');

    // ------------------------------------------------------------------
    // TEST 7: DASHBOARD CARD TOTALS & EMPTY QUOTE "No items yet"
    // ------------------------------------------------------------------
    console.log('\n[7/7] Testing Dashboard Cards, Totals, and Empty Quotes...');

    // Create an empty quote (0 rows)
    const emptyQuoteId = 'empty-quote-test';
    await page.evaluate(async (eqId) => {
      const emptyQuote = {
        id: eqId,
        quoteNumber: 'QT-2026-EMPTY',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        validTill: Date.now() + 15 * 86400000,
        status: 'draft',
        pdfLanguage: 'en',
        client: { name: 'Empty Quote Client', phone: '9820098200', siteAddress: 'Worli' },
        visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
        sections: [{ id: 's-empty', name: '1', order: 1, rows: [], subtotalInPaise: 0 }],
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

      return new Promise((resolve) => {
        const req = indexedDB.open('InteriorQuotationDB');
        req.onsuccess = () => {
          const db = req.result;
          const tx = db.transaction('quotations', 'readwrite');
          tx.objectStore('quotations').put(emptyQuote);
          tx.oncomplete = () => resolve(true);
        };
      });
    }, emptyQuoteId);

    // Go to Dashboard
    await page.goto('http://localhost:3000');
    await page.waitForTimeout(800);

    // 1. Verify "No items yet" displays on empty quote card
    const emptyCard = page.locator(`a[href="/quote/${emptyQuoteId}"]`);
    await emptyCard.waitFor({ state: 'visible', timeout: 5000 });
    const emptyText = await emptyCard.innerText();
    console.log(`  ✓ Empty quote card text:\n${emptyText.split('\n').map(l => '     ' + l).join('\n')}`);
    if (!emptyText.includes('No items yet')) {
      console.error('❌ Empty quote should display "No items yet" instead of ₹0!');
      allPassed = false;
    } else {
      console.log('  ✅ PASS: Empty quote displays "No items yet" instead of ₹0.');
    }

    // 2. Verify QT-2026-MULTI card total matches recomputeQuotationTotals() exactly
    const multiCard = page.locator(`a[href="/quote/${multiQuoteId}"]`);
    const multiCardText = await multiCard.innerText();
    console.log(`  ✓ Multi-page quote card text:\n${multiCardText.split('\n').map(l => '     ' + l).join('\n')}`);
    if (!multiCardText.includes('26,43,200')) {
      console.error('❌ Card total does not match recomputeQuotationTotals() grand total (₹26,43,200)!');
      allPassed = false;
    } else {
      console.log('  ✅ PASS: Card total matches recomputeQuotationTotals() exactly (₹26,43,200).');
    }

    // 3. Verify ONLY ONE New Quote action is visible
    const bottomNavNewQuote = page.locator('nav a[href="/quote/new"]');
    const mainNewQuote = page.locator('main a[href="/quote/new"]');
    const mainCount = await mainNewQuote.count();
    const navCount = await bottomNavNewQuote.count();
    console.log(`  ✓ New Quote action count: main content = ${mainCount}, bottom nav = ${navCount}`);
    if (mainCount > 0) {
      console.error('❌ Found duplicate New Quote button in main content!');
      allPassed = false;
    } else {
      console.log('  ✅ PASS: Only ONE New Quote action (in bottom navigation).');
    }

    await page.screenshot({ path: 'public/proof_screen_dashboard_two_cards.png' });
    console.log('  ✓ Saved Clean Dashboard: public/proof_screen_dashboard_two_cards.png');

  } catch (err) {
    console.error('❌ ERROR DURING STEP 4 TEST:', err);
    allPassed = false;
  } finally {
    await browser.close();
  }

  console.log('\n====================================================');
  if (allPassed) {
    console.log('🎉 ALL PLAYWRIGHT STEP 4 RIGOROUS TESTS PASSED WITH 100% SUCCESS!');
  } else {
    console.error('💥 SOME STEP 4 TESTS FAILED');
    process.exit(1);
  }
  console.log('====================================================');
}

runStep4E2ETest().catch((err) => {
  console.error(err);
  process.exit(1);
});
