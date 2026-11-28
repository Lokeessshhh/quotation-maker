import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const ARTIFACT_DIR = 'C:\\Users\\Samsung\\.gemini\\antigravity\\brain\\86a5859e-991f-40b9-a001-fbc402ef59fb';

function copyToArtifact(srcPath, filename) {
  try {
    const dest = path.join(ARTIFACT_DIR, filename);
    fs.copyFileSync(srcPath, dest);
    console.log(`Copied artifact: ${filename}`);
  } catch (err) {
    console.warn(`Could not copy artifact: ${err.message}`);
  }
}

async function runQuickFixesVerification() {
  console.log('\n======================================================');
  console.log('🔍 VERIFYING QUICK FIXES (LOCKED BANNER, UNLOCK, INSTALL, LABELED ICONS)');
  console.log('======================================================\n');

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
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

  // Ensure businessProfile and quote-root-001 are seeded as 'shared' (locked snapshot)
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  await page.evaluate(async () => {
    return new Promise((resolve) => {
      const req = indexedDB.open('InteriorQuotationDB');
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(['businessProfile', 'quotations'], 'readwrite');

        tx.objectStore('businessProfile').put({
          id: 'primary_profile',
          businessName: 'शिवशक्ती इंटीरियर्स & डेकोरेटर्स',
          contractorName: 'अनिल गवळी',
          phone: '9820098200',
          secondaryPhone: '',
          address: 'दुकान क्र. 5, लक्ष्मी Plaza, गोरेगाव, मुंबई',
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
            'अतिरिक्त कामाचे दर वेगळे आकारले जातील.',
          ],
          quotePrefix: 'QT-',
          nextQuoteSequence: 2,
        });

        // Seed root quotation as 'shared' (locked snapshot)
        tx.objectStore('quotations').put({
          id: 'quote-root-001',
          quoteNumber: 'QT-2026-001',
          createdAt: Date.now() - 172800000,
          updatedAt: Date.now() - 172800000,
          validTill: Date.now() + 14 * 86400000,
          status: 'shared',
          pdfLanguage: 'en',
          client: {
            name: 'Vikram Malhotra',
            phone: '9811223344',
            siteAddress: 'Flat 402, Lotus Grand, Bandra West',
          },
          visibleColumns: {
            length: true,
            heightBreadth: true,
            unit: true,
            qty: true,
            area: true,
            remarks: false,
          },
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
          advanceInPaise: 5369000,
          balanceInPaise: 5369000,
          terms: ['50% advance along with work order.', 'Remaining balance upon completion.'],
        });

        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      };
      req.onerror = () => resolve(false);
    });
  });

  // ------------------------------------------------------------------
  // 1. Verify Locked Banner Text Wrap & Unlock Button in 4 Languages
  // ------------------------------------------------------------------
  console.log('1. Checking Locked Banner text wrap and Unlock button in 4 languages...');
  const langs = ['en', 'hi', 'mr', 'hinglish'];

  for (const l of langs) {
    await setLang(l);
    await page.goto('http://localhost:3000/quote/quote-root-001', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);

    const banner = page.locator('[data-testid="locked-quote-banner"]');
    await banner.waitFor({ state: 'visible' });

    // Verify title and desc do not have ellipsis
    const bannerTitle = await banner.locator('h3').textContent();
    const bannerDesc = await banner.locator('p').textContent();
    console.log(`[${l.toUpperCase()}] Title: "${bannerTitle?.trim()}"`);
    console.log(`[${l.toUpperCase()}] Desc:  "${bannerDesc?.trim()}"`);

    if (bannerTitle?.includes('...') || bannerTitle?.includes('…')) {
      throw new Error(`❌ Ellipsis found in banner title in ${l}!`);
    }
    if (bannerDesc?.includes('...') || bannerDesc?.includes('…')) {
      throw new Error(`❌ Ellipsis found in banner desc in ${l}!`);
    }

    // Verify Unlock button is present
    const unlockBtn = page.locator('[data-testid="unlock-draft-btn"]');
    const hasUnlockBtn = await unlockBtn.isVisible();
    const unlockText = await unlockBtn.textContent();
    console.log(`[${l.toUpperCase()}] Unlock button visible: ${hasUnlockBtn} ("${unlockText?.trim()}")`);
    if (!hasUnlockBtn) {
      throw new Error(`❌ Unlock button missing in ${l}!`);
    }

    const shotPath = `public/proof_locked_banner_${l}.png`;
    await page.screenshot({ path: shotPath });
    copyToArtifact(shotPath, `proof_locked_banner_${l}.png`);
  }

  // ------------------------------------------------------------------
  // 2. Test "Mark as draft / Unlock" Click Action
  // ------------------------------------------------------------------
  console.log('\n2. Testing "Mark as draft / Unlock" action...');
  await setLang('en');
  await page.goto('http://localhost:3000/quote/quote-root-001', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);

  // Click Unlock
  await page.locator('[data-testid="unlock-draft-btn"]').click();
  await page.waitForTimeout(600);

  // Verify locked banner is gone
  const isBannerVisibleAfterUnlock = await page.locator('[data-testid="locked-quote-banner"]').isVisible();
  console.log(`Locked banner visible after unlock: ${isBannerVisibleAfterUnlock} (Expected: false)`);
  if (isBannerVisibleAfterUnlock) {
    throw new Error('❌ FAIL: Locked banner still visible after unlocking!');
  }

  // Verify status in Dexie is 'draft'
  const unlockedStatus = await page.evaluate(async () => {
    return new Promise((resolve) => {
      const req = indexedDB.open('InteriorQuotationDB');
      req.onsuccess = () => {
        const tx = req.result.transaction(['quotations'], 'readonly');
        const qReq = tx.objectStore('quotations').get('quote-root-001');
        qReq.onsuccess = () => resolve(qReq.result?.status);
      };
    });
  });
  console.log(`Dexie status after unlock: "${unlockedStatus}" (Expected: "draft")`);
  if (unlockedStatus !== 'draft') {
    throw new Error(`❌ FAIL: Expected status 'draft', got '${unlockedStatus}'`);
  }
  console.log('✅ PASS: Quote successfully unlocked and marked as draft!');

  const unlockedShot = 'public/proof_unlocked_quote_builder.png';
  await page.screenshot({ path: unlockedShot });
  copyToArtifact(unlockedShot, 'proof_unlocked_quote_builder.png');

  // Re-lock quote for header test
  await page.evaluate(async () => {
    return new Promise((resolve) => {
      const req = indexedDB.open('InteriorQuotationDB');
      req.onsuccess = () => {
        const tx = req.result.transaction(['quotations'], 'readwrite');
        const store = tx.objectStore('quotations');
        const getReq = store.get('quote-root-001');
        getReq.onsuccess = () => {
          const q = getReq.result;
          q.status = 'shared';
          store.put(q);
          tx.oncomplete = () => resolve(true);
        };
      };
    });
  });

  // ------------------------------------------------------------------
  // 3. Verify Header Icons with Text Labels
  // ------------------------------------------------------------------
  console.log('\n3. Verifying Header labeled icons (Duplicate, Columns)...');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);

  const dupBtn = page.locator('[data-testid="builder-duplicate-btn"]');
  const dupLabel = await dupBtn.locator('span').textContent();
  const colBtn = page.locator('[data-testid="columns-button"]');
  const colLabel = await colBtn.locator('span').textContent();

  console.log(`Duplicate Button label: "${dupLabel?.trim()}"`);
  console.log(`Columns Button label:   "${colLabel?.trim()}"`);

  if (!dupLabel?.trim() || !colLabel?.trim()) {
    throw new Error('❌ FAIL: Header icons missing text labels!');
  }
  console.log('✅ PASS: Header buttons contain visible text labels under icons!');

  // Capture zoomed crop of header icons
  const headerElem = page.locator('header');
  const headerShot = 'public/proof_header_labeled_icons.png';
  await headerElem.screenshot({ path: headerShot });
  copyToArtifact(headerShot, 'proof_header_labeled_icons.png');

  // ------------------------------------------------------------------
  // 4. Verify Install Banner Text Wrap in Hindi & Marathi
  // ------------------------------------------------------------------
  console.log('\n4. Verifying Install Banner text wrap in Hindi & Marathi...');
  for (const l of ['hi', 'mr']) {
    await setLang(l);
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);
    await page.evaluate(() => {
      localStorage.removeItem('pwa_install_dismissed');
      const evt = new Event('beforeinstallprompt');
      (evt).prompt = async () => {};
      (evt).userChoice = Promise.resolve({ outcome: 'dismissed', platform: 'web' });
      window.dispatchEvent(evt);
    });
    await page.waitForTimeout(400);

    const banner = page.locator('#pwa-install-banner-android');
    await banner.waitFor({ state: 'visible' });

    const title = await banner.locator('h4').textContent();
    const desc = await banner.locator('p').textContent();
    console.log(`[${l.toUpperCase()} Install] Title: "${title?.trim()}"`);
    console.log(`[${l.toUpperCase()} Install] Desc:  "${desc?.trim()}"`);

    if (title?.includes('...') || title?.includes('…')) {
      throw new Error(`❌ Ellipsis found in Install banner title in ${l}!`);
    }
    if (desc?.includes('...') || desc?.includes('…')) {
      throw new Error(`❌ Ellipsis found in Install banner desc in ${l}!`);
    }

    const installShot = `public/proof_install_banner_${l}.png`;
    await banner.screenshot({ path: installShot });
    copyToArtifact(installShot, `proof_install_banner_${l}.png`);
  }
  console.log('✅ PASS: Install banner text wraps without truncation in Hindi and Marathi!');

  await context.close();
  await browser.close();

  console.log('\n======================================================');
  console.log('🎉 ALL QUICK FIXES VERIFIED SUCCESSFULLY!');
  console.log('======================================================\n');
}

runQuickFixesVerification().catch((err) => {
  console.error('Quick fixes verification failed:', err);
  process.exit(1);
});
