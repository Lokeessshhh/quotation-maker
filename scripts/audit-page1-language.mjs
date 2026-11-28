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

async function auditPage1() {
  console.log('=== AUDITING PAGE 1: FIRST LAUNCH + LANGUAGE PICKER ===');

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

  // 1. Fresh launch: clear localStorage & navigate
  console.log('1. Testing first launch with fresh state...');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.clear();
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  // Verify modal is visible
  const modal = await page.waitForSelector('div[role="dialog"]', { timeout: 5000 });
  if (!modal) throw new Error('❌ Language picker modal failed to show on first launch!');
  console.log('✓ Modal displayed on first launch.');

  // Take screenshot of language picker modal (390px)
  const pickerPath = 'public/proof_p1_lang_picker_first_launch.png';
  await page.screenshot({ path: pickerPath });
  copyToArtifact(pickerPath, 'proof_p1_lang_picker_first_launch.png');

  // Check touch targets and text sizes
  const buttons = await page.$$('div[role="dialog"] button');
  console.log(`✓ Found ${buttons.length} language choices.`);
  if (buttons.length !== 4) throw new Error(`❌ Expected 4 language buttons, found ${buttons.length}`);

  for (let i = 0; i < buttons.length; i++) {
    const box = await buttons[i].boundingBox();
    console.log(`  Button ${i}: width=${box.width}px, height=${box.height}px (Target >= 44px)`);
    if (box.height < 44) throw new Error(`❌ Button ${i} height ${box.height}px is below 44px!`);
  }

  // 2. Select Hindi ('hi')
  console.log('2. Selecting Hindi option...');
  const hiButton = await page.$('button[aria-label*="हिन्दी"]');
  if (!hiButton) throw new Error('❌ Hindi button not found!');
  await hiButton.click();
  await page.waitForTimeout(400);

  // Verify modal dismissed
  const modalAfter = await page.$('div[role="dialog"]');
  if (modalAfter) throw new Error('❌ Modal was not dismissed after selecting language!');
  console.log('✓ Modal dismissed immediately.');

  // Verify choice in localStorage
  const storedLang = await page.evaluate(() => localStorage.getItem('app_language'));
  if (storedLang !== 'hi') throw new Error(`❌ Expected 'hi' in localStorage, got '${storedLang}'`);
  console.log(`✓ Stored language verified: ${storedLang}`);

  // Take screenshot of Dashboard in Hindi (390px)
  const hiDashPath = 'public/proof_p1_dashboard_hi.png';
  await page.screenshot({ path: hiDashPath });
  copyToArtifact(hiDashPath, 'proof_p1_dashboard_hi.png');

  // 3. Reload and verify modal NEVER shows again
  console.log('3. Reloading page to test one-time behavior...');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  const modalReload = await page.$('div[role="dialog"]');
  if (modalReload) throw new Error('❌ Language modal re-appeared on reload! It must show once only!');
  console.log('✓ Verified: Modal does NOT appear on reload.');

  // 4. Test English switch and capture English Dashboard screenshot (390px)
  console.log('4. Switching to English via header menu...');
  // Click globe button
  await page.click('button[aria-label="Change language"]');
  await page.waitForTimeout(200);
  // Click English
  await page.click('button:has-text("English")');
  await page.waitForTimeout(300);

  const enDashPath = 'public/proof_p1_dashboard_en.png';
  await page.screenshot({ path: enDashPath });
  copyToArtifact(enDashPath, 'proof_p1_dashboard_en.png');

  await browser.close();
  console.log('\n✅ PAGE 1 AUDIT: ALL TESTS PASSED (Shows once only, choice saved, 44px+ touch targets, proper ARIA)');
}

auditPage1().catch((err) => {
  console.error('❌ Audit Page 1 Failed:', err);
  process.exit(1);
});
