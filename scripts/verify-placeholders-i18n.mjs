import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const ARTIFACTS_DIR = 'C:/Users/Samsung/.gemini/antigravity/brain/86a5859e-991f-40b9-a001-fbc402ef59fb';

async function run() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true
  });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });

  const page = await context.newPage();

  // Test Profile in Hindi
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    localStorage.setItem('app_language', 'hi');
  });
  await page.goto('http://localhost:3000/profile', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // Check secondary phone placeholder
  const secPhonePh = await page.locator('input[type="tel"]').nth(1).getAttribute('placeholder');
  console.log('Profile [hi] secondary phone placeholder:', secPhonePh);
  if (secPhonePh !== 'वैकल्पिक फ़ोन') {
    throw new Error(`Expected 'वैकल्पिक फ़ोन', got '${secPhonePh}'`);
  }

  // Open Logo section
  await page.locator('text=लोगो जोड़ें (वैकल्पिक)').or(page.locator('h3:has-text("लोगो")')).first().click();
  await page.waitForTimeout(300);

  // Check No logo text
  const noLogoText = await page.locator('text=कोई लोगो नहीं').textContent();
  console.log('Profile [hi] no logo text:', noLogoText);

  // Open Payment section to inspect UPI placeholder
  await page.locator('text=पेमेंट व बँक तपशील').or(page.locator('text=भुगतान व बैंक विवरण')).first().click();
  await page.waitForTimeout(300);
  const upiPh = await page.locator('input[placeholder="उदा. 98200XXXXX@okaxis"]').getAttribute('placeholder');
  console.log('Profile [hi] UPI placeholder:', upiPh);

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'proof_i18n_profile_placeholders_hi.png'), fullPage: true });

  // Test Profile in Marathi
  await page.evaluate(() => {
    localStorage.setItem('app_language', 'mr');
  });
  await page.goto('http://localhost:3000/profile', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  const secPhonePhMr = await page.locator('input[type="tel"]').nth(1).getAttribute('placeholder');
  console.log('Profile [mr] secondary phone placeholder:', secPhonePhMr);
  if (secPhonePhMr !== 'पर्यायी फोन') {
    throw new Error(`Expected 'पर्यायी फोन', got '${secPhonePhMr}'`);
  }

  // Open Logo section
  await page.locator('text=लोगो जोडा (पर्यायी)').or(page.locator('h3:has-text("लोगो")')).first().click();
  await page.waitForTimeout(300);

  const noLogoTextMr = await page.locator('text=कोणताही लोगो नाही').textContent();
  console.log('Profile [mr] no logo text:', noLogoTextMr);

  // Check A4 Document preview label
  const a4PreviewLabelMr = await page.locator('text=A4 दस्तऐवज पूर्वावलोकन').textContent();
  console.log('Profile [mr] A4 preview label:', a4PreviewLabelMr);

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'proof_i18n_profile_placeholders_mr.png'), fullPage: true });

  // Test Builder in Marathi: inspect dimension input placeholder
  const testQuoteId = 'quote-i18n-builder-mr';
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.__db);

  await page.evaluate(async (id) => {
    await window.__db.quotations.put({
      id: id,
      quoteNumber: 'QT-2026-MR',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      validTill: Date.now() + 15 * 86400000,
      status: 'draft',
      pdfLanguage: 'mr',
      client: {
        name: 'विजय पाटील',
        phone: '9820123456',
        siteAddress: 'फ्लॅट १०१, पुणे',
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
          id: 'sec-mr-1',
          name: '1',
          rows: [
            {
              id: 'row-mr-1',
              description: 'टीव्ही युनिट लॅमिनेट फिनिश',
              unit: 'sqft',
              length: { raw: '', totalInches: 0, feet: 0 },
              heightBreadth: { raw: '', totalInches: 0, feet: 0 },
              qty: 1,
              calculatedArea: 0,
              rateInPaise: 125000,
              amountInPaise: 125000,
              order: 1,
            },
          ],
          subtotalInPaise: 125000,
        },
      ],
      discountType: 'percentage',
      discountPercentage: 0,
      discountAmountInPaise: 0,
      taxableAmountInPaise: 125000,
      gstRate: 0,
      gstAmountInPaise: 0,
      grandTotalInPaise: 125000,
      advancePercentage: 50,
      advanceAmountInPaise: 62500,
    });
  }, testQuoteId);

  await page.goto(`http://localhost:3000/quote/${testQuoteId}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(600);

  // Expand row 1
  await page.locator('div[data-row-collapsed="true"]').first().click();
  await page.waitForTimeout(300);

  const dimPhMr = await page.locator('input[placeholder="उदा. 8\'6\\\""]').first().getAttribute('placeholder');
  console.log('Builder [mr] dimension placeholder:', dimPhMr);

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'proof_i18n_builder_placeholders_mr.png'), fullPage: true });

  await browser.close();
  console.log('✅ ALL PLACEHOLDER AND LOCALIZATION TESTS PASSED WITH 100% VISUAL PROOF!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
