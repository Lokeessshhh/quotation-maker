import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const ARTIFACT_DIR = 'C:\\Users\\Samsung\\.gemini\\antigravity\\brain\\86a5859e-991f-40b9-a001-fbc402ef59fb';

function copyToArtifact(srcPath, filename) {
  try {
    const dest = path.join(ARTIFACT_DIR, filename);
    fs.copyFileSync(srcPath, dest);
    console.log(`Copied to artifact: ${filename}`);
  } catch (err) {
    console.warn(`Could not copy to artifact: ${err.message}`);
  }
}

// ----------------------------------------------------
// 1. Contrast Computation
// ----------------------------------------------------
function hexToRgb(hex) {
  hex = hex.replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
  const num = parseInt(hex, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function luminance(r, g, b) {
  const [rs, gs, bs] = [r, g, b].map(c => {
    c = c / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrast(hex1, hex2) {
  const [r1, g1, b1] = hexToRgb(hex1);
  const [r2, g2, b2] = hexToRgb(hex2);
  const l1 = luminance(r1, g1, b1);
  const l2 = luminance(r2, g2, b2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const palette = {
  bg: '#F5EEE3',
  surface: '#FFFAF2',
  surface2: '#EDE3D3',
  border: '#DDD0BC',
  ink: '#2A2018',
  inkMuted: '#6B5B4B',
  primary: '#BC4B22',
  primaryInk: '#FFFFFF',
  money: '#1B6B43',
  warningText: '#8D5305',
  warningBg: '#FBEBC8',
  dangerText: '#B3261E',
  dangerBg: '#FBE1DE',
};

const contrastPairs = [
  { pair: 'Body text (ink on bg)', fg: palette.ink, bg: palette.bg },
  { pair: 'Card text (ink on surface)', fg: palette.ink, bg: palette.surface },
  { pair: 'Room text (ink on surface-2)', fg: palette.ink, bg: palette.surface2 },
  { pair: 'Muted text on bg', fg: palette.inkMuted, bg: palette.bg },
  { pair: 'Muted text on card (surface)', fg: palette.inkMuted, bg: palette.surface },
  { pair: 'Muted text on room (surface-2)', fg: palette.inkMuted, bg: palette.surface2 },
  { pair: 'Primary button (white on terracotta)', fg: palette.primaryInk, bg: palette.primary },
  { pair: 'Money amount on bg', fg: palette.money, bg: palette.bg },
  { pair: 'Money amount on card (surface)', fg: palette.money, bg: palette.surface },
  { pair: 'Warning banner (text on warning-bg)', fg: palette.warningText, bg: palette.warningBg },
  { pair: 'Offline pill / Danger (text on danger-bg)', fg: palette.dangerText, bg: palette.dangerBg },
];

console.log('====================================================');
console.log('🎨 CONTRAST VERIFICATION (WCAG AA >= 4.5:1)');
console.log('====================================================');
contrastPairs.forEach(c => {
  const cr = contrast(c.fg, c.bg);
  console.log(`${c.pair.padEnd(42)} | ${c.fg} on ${c.bg} | ${cr.toFixed(2)}:1 | ${cr >= 4.5 ? 'PASS ✅' : 'FAIL ❌'}`);
  if (cr < 4.5) throw new Error(`Contrast failure: ${c.pair}`);
});

async function runVisualReskinVerification() {
  console.log('\n====================================================');
  console.log('📱 LAUNCHING BROWSER FOR 390px SCREENSHOTS & E2E');
  console.log('====================================================');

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

  // 1. Seed Business Profile & Quotes in IndexedDB
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  console.log('1. Seeding IndexedDB with verified test quotation & business profile...');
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
            'अतिरिक्त कामाचे दर वेगळे आकारले जातील.'
          ],
          quotePrefix: 'QT-',
          nextQuoteSequence: 10,
        });

        // Test quote for Builder & Dashboard
        tx.objectStore('quotations').put({
          id: 'reskin-test-quote',
          quoteNumber: 'QT-2026-001',
          createdAt: Date.now() - 86400000,
          updatedAt: Date.now(),
          validTill: Date.now() + 14 * 86400000,
          status: 'shared',
          pdfLanguage: 'en',
          client: {
            name: 'राजेश साने (ॲडव्होकेट)',
            phone: '9820011223',
            siteAddress: 'शिवाजी पार्क, दादर, मुंबई',
          },
          visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
          sections: [
            {
              id: 'sec-1',
              name: 'Living Room',
              order: 1,
              subtotalInPaise: 15000000,
              rows: [
                {
                  id: 'r1',
                  order: 1,
                  description: 'TV Unit Paneling with Concealed Storage',
                  unit: 'sqft',
                  length: { raw: '10\'0"', feet: 10, inches: 0, decimalFeet: 10 },
                  heightBreadth: { raw: '6\'6"', feet: 6, inches: 6, decimalFeet: 6.5 },
                  rateInPaise: 140000,
                  calculatedArea: 65,
                  amountInPaise: 9100000,
                },
                {
                  id: 'r2',
                  order: 2,
                  description: 'Gypsum False Ceiling with Warm Cove Lighting',
                  unit: 'sqft',
                  length: { raw: '15\'0"', feet: 15, inches: 0, decimalFeet: 15 },
                  heightBreadth: { raw: '12\'0"', feet: 12, inches: 0, decimalFeet: 12 },
                  rateInPaise: 14000,
                  calculatedArea: 180,
                  amountInPaise: 2520000,
                },
                {
                  id: 'r3',
                  order: 3,
                  description: 'Custom Wooden Partition (Lumpsum)',
                  unit: 'lumpsum',
                  rateInPaise: 3380000,
                  amountInPaise: 3380000,
                },
              ],
            },
          ],
          subtotalInPaise: 15000000,
          discountType: 'percentage',
          discountValue: 0,
          discountInPaise: 0,
          gstEnabled: true,
          gstRate: 18,
          gstInPaise: 2700000,
          grandTotalInPaise: 17700000,
          advancePercentage: 50,
          advanceAmountInPaise: 8850000,
          termsAndConditions: [],
        });

        tx.oncomplete = () => resolve(true);
      };
    });
  });

  // Helper function to set language
  async function setAppLang(lang) {
    await page.evaluate((l) => {
      localStorage.setItem('app_language', l);
      localStorage.setItem('has_chosen_language', 'true');
      if (window.__setAppLanguage) {
        window.__setAppLanguage(l);
      }
    }, lang);
  }

  // ----------------------------------------------------
  // 2. Dashboard Screenshots (EN, HI, MR, Hinglish)
  // ----------------------------------------------------
  console.log('2. Capturing Dashboard in 4 languages...');
  const langs = ['en', 'hi', 'mr', 'hinglish'];
  const widths = {};

  for (const l of langs) {
    await setAppLang(l);
    await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(400);

    const mainWidth = await page.locator('main').evaluate(el => el.getBoundingClientRect().width);
    widths[l] = mainWidth;

    const screenPath = `public/reskin_dashboard_${l}.png`;
    await page.screenshot({ path: screenPath });
    copyToArtifact(screenPath, `reskin_dashboard_${l}.png`);
  }

  console.log('Container widths across languages:', widths);
  const baseWidth = widths.en;
  for (const l of langs) {
    if (Math.abs(widths[l] - baseWidth) > 1) {
      throw new Error(`Layout shift detected! Width for ${l} (${widths[l]}) does not match en (${baseWidth})`);
    }
  }
  console.log('✅ Container width parity verified: Identical in all 4 languages (no layout shift).');

  // ----------------------------------------------------
  // 3. Builder Screenshots (EN, HI, MR, Hinglish)
  // ----------------------------------------------------
  console.log('3. Capturing Builder screens...');
  // EN: Compact rows
  await setAppLang('en');
  await page.goto('http://localhost:3000/quote/reskin-test-quote', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'public/reskin_builder_compact_en.png' });
  copyToArtifact('public/reskin_builder_compact_en.png', 'reskin_builder_compact_en.png');

  // EN: Expanded row
  await page.locator('[data-row-collapsed="true"]').first().click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'public/reskin_builder_expanded_en.png' });
  copyToArtifact('public/reskin_builder_expanded_en.png', 'reskin_builder_expanded_en.png');

  // EN: Footer drawer open
  await page.locator('button[aria-label="Toggle details"]').click();
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'public/reskin_builder_footer_open_en.png' });
  copyToArtifact('public/reskin_builder_footer_open_en.png', 'reskin_builder_footer_open_en.png');
  await page.locator('button[aria-label="Toggle details"]').click(); // close

  // HI: Builder
  await setAppLang('hi');
  await page.goto('http://localhost:3000/quote/reskin-test-quote', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'public/reskin_builder_hi.png' });
  copyToArtifact('public/reskin_builder_hi.png', 'reskin_builder_hi.png');

  // MR: Builder
  await setAppLang('mr');
  await page.goto('http://localhost:3000/quote/reskin-test-quote', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'public/reskin_builder_mr.png' });
  copyToArtifact('public/reskin_builder_mr.png', 'reskin_builder_mr.png');

  // Hinglish: Builder
  await setAppLang('hinglish');
  await page.goto('http://localhost:3000/quote/reskin-test-quote', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'public/reskin_builder_hinglish.png' });
  copyToArtifact('public/reskin_builder_hinglish.png', 'reskin_builder_hinglish.png');

  // ----------------------------------------------------
  // 4. Column Picker Modal (EN & HI)
  // ----------------------------------------------------
  console.log('4. Capturing Column Picker Modal...');
  await setAppLang('en');
  await page.goto('http://localhost:3000/quote/reskin-test-quote', { waitUntil: 'domcontentloaded' });
  await page.click('[data-testid="columns-button"]');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'public/reskin_modal_columns_en.png' });
  copyToArtifact('public/reskin_modal_columns_en.png', 'reskin_modal_columns_en.png');

  await setAppLang('hi');
  await page.goto('http://localhost:3000/quote/reskin-test-quote', { waitUntil: 'domcontentloaded' });
  await page.click('[data-testid="columns-button"]');
  await page.waitForTimeout(300);
  await page.screenshot({ path: 'public/reskin_modal_columns_hi.png' });
  copyToArtifact('public/reskin_modal_columns_hi.png', 'reskin_modal_columns_hi.png');

  // ----------------------------------------------------
  // 5. Validation Warning Modal
  // ----------------------------------------------------
  console.log('5. Capturing Validation Warning Modal...');
  // Seed a quote with missing rate to trigger validation modal
  await page.evaluate(async () => {
    return new Promise((resolve) => {
      const req = indexedDB.open('InteriorQuotationDB');
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction('quotations', 'readwrite');
        tx.objectStore('quotations').put({
          id: 'val-test-quote',
          quoteNumber: 'QT-2026-VAL',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          client: { name: '', phone: '', siteAddress: '' }, // missing client
          sections: [{
            id: 's1',
            name: 'Living Room',
            rows: [{ id: 'r1', description: '', rateInPaise: 0, unit: 'sqft', amountInPaise: 0 }]
          }]
        });
        tx.oncomplete = () => resolve(true);
      };
    });
  });

  await setAppLang('en');
  await page.goto('http://localhost:3000/quote/val-test-quote', { waitUntil: 'domcontentloaded' });
  await page.click('[data-testid="preview-pdf-btn"]');
  await page.waitForSelector('[data-testid="validation-modal"]', { timeout: 5000 });
  await page.screenshot({ path: 'public/reskin_modal_validation_en.png' });
  copyToArtifact('public/reskin_modal_validation_en.png', 'reskin_modal_validation_en.png');

  await setAppLang('hi');
  await page.goto('http://localhost:3000/quote/val-test-quote', { waitUntil: 'domcontentloaded' });
  await page.click('[data-testid="preview-pdf-btn"]');
  await page.waitForSelector('[data-testid="validation-modal"]', { timeout: 5000 });
  await page.screenshot({ path: 'public/reskin_modal_validation_hi.png' });
  copyToArtifact('public/reskin_modal_validation_hi.png', 'reskin_modal_validation_hi.png');

  // ----------------------------------------------------
  // 6. Language Picker Modal
  // ----------------------------------------------------
  console.log('6. Capturing Language Picker Modal...');
  await page.evaluate(() => {
    localStorage.removeItem('app_language');
    localStorage.removeItem('has_chosen_language');
  });
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'public/reskin_modal_language_picker.png' });
  copyToArtifact('public/reskin_modal_language_picker.png', 'reskin_modal_language_picker.png');

  // ----------------------------------------------------
  // 7. Profile Screen (EN & HI)
  // ----------------------------------------------------
  console.log('7. Capturing Profile Screen...');
  await setAppLang('en');
  await page.goto('http://localhost:3000/profile', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'public/reskin_profile_en.png' });
  copyToArtifact('public/reskin_profile_en.png', 'reskin_profile_en.png');

  await setAppLang('hi');
  await page.goto('http://localhost:3000/profile', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);
  await page.screenshot({ path: 'public/reskin_profile_hi.png' });
  copyToArtifact('public/reskin_profile_hi.png', 'reskin_profile_hi.png');

  // ----------------------------------------------------
  // 8. Preview Screen (EN & HI)
  // ----------------------------------------------------
  console.log('8. Capturing Preview Screen...');
  await setAppLang('en');
  await page.goto('http://localhost:3000/quote/reskin-test-quote/preview', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 20000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'public/reskin_preview_en.png' });
  copyToArtifact('public/reskin_preview_en.png', 'reskin_preview_en.png');

  await setAppLang('hi');
  await page.goto('http://localhost:3000/quote/reskin-test-quote/preview', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 20000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'public/reskin_preview_hi.png' });
  copyToArtifact('public/reskin_preview_hi.png', 'reskin_preview_hi.png');

  // ----------------------------------------------------
  // 9. Offline Pill & Airplane Mode Font Loading Test
  // ----------------------------------------------------
  console.log('9. Testing Offline Mode & Fonts in Airplane Mode...');
  // First visit to ensure service worker is active
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Set offline
  await context.setOffline(true);
  console.log('Context set to OFFLINE.');

  // Reload builder to verify offline pill
  await page.goto('http://localhost:3000/quote/reskin-test-quote', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  const pillText = await page.locator('[data-testid="offline-pill"]').textContent();
  console.log(`Offline pill text visible: "${pillText}"`);
  await page.screenshot({ path: 'public/reskin_offline_pill.png' });
  copyToArtifact('public/reskin_offline_pill.png', 'reskin_offline_pill.png');

  // Verify computed font family
  const appliedFont = await page.evaluate(() => {
    const el = document.querySelector('h1');
    return el ? window.getComputedStyle(el).fontFamily : '';
  });
  console.log(`Computed font-family offline: "${appliedFont}"`);
  if (!appliedFont.toLowerCase().includes('poppins')) {
    throw new Error(`Expected Poppins font, got: ${appliedFont}`);
  }
  console.log('✅ PASS: Poppins font family verified offline.');

  await browser.close();
  console.log('\n🎉 ALL VISUAL RE-SKIN VERIFICATIONS COMPLETED SUCCESSFULLY!');
}

runVisualReskinVerification().catch(err => {
  console.error('VERIFICATION ERROR:', err);
  process.exit(1);
});
