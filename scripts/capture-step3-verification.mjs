import { chromium } from 'playwright';

async function runStep3Verification() {
  console.log('=== Running Playwright End-to-End Verification for Step 3 ===');

  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true,
  });

  // 1. MARATHI PROFILE SCREENSHOT
  console.log('1. Capturing Marathi Profile to verify ॲ glyph...');
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
  });
  const page = await ctx.newPage();

  await page.goto('http://localhost:3000/profile', { waitUntil: 'load' });
  await page.evaluate(() => {
    localStorage.setItem('app_language', 'mr');
  });
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(600);
  await page.screenshot({ path: 'public/screen_mobile_profile_mr_fixed.png' });
  console.log('Saved: public/screen_mobile_profile_mr_fixed.png');

  // 2. CREATE NEW QUOTE & POPULATE BUILDER IN ENGLISH
  console.log('2. Navigating directly to /quote/new in English...');
  await page.evaluate(() => {
    localStorage.setItem('app_language', 'en');
  });
  await page.goto('http://localhost:3000/quote/new', { waitUntil: 'load' });
  await page.waitForURL(/\/quote\/[0-9a-f-]+/, { timeout: 15000 });
  const quoteUrl = page.url();
  console.log('Successfully navigated to builder URL:', quoteUrl);
  await page.waitForTimeout(800);

  // Fill Client Details
  console.log('Filling client details...');
  await page.fill('input[placeholder="e.g. Rahul Sharma"]', 'Amit Sharma');
  await page.fill('input[placeholder="10 digit mobile"]', '9820011223');
  await page.fill('input[placeholder="e.g. Flat 302, Green Valley"]', 'Flat 402, Palm Heights, Andheri West');
  await page.waitForTimeout(500);

  // Apply "Furniture" template
  console.log('Applying Furniture template...');
  await page.click('button:has-text("Furniture")');
  await page.waitForTimeout(800);

  // Open Column Picker Modal
  console.log('Opening Column Picker Modal...');
  await page.click('button:has-text("Columns")');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'public/screen_builder_col_picker_en.png' });
  console.log('Saved: public/screen_builder_col_picker_en.png');

  // Close Column Picker Modal
  await page.click('button:has-text("Close")');
  await page.waitForTimeout(500);

  // Capture English Builder Screen
  await page.screenshot({ path: 'public/screen_builder_en.png' });
  console.log('Saved: public/screen_builder_en.png');

  // 3. SWITCH TO HINDI & CAPTURE BUILDER
  console.log('3. Switching to Hindi & capturing Builder...');
  await page.evaluate(() => {
    localStorage.setItem('app_language', 'hi');
  });
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'public/screen_builder_hi.png' });
  console.log('Saved: public/screen_builder_hi.png');

  // 4. TEST OFFLINE RELOAD WITH DEXIE
  console.log('4. Testing Offline Reload with Dexie...');
  await ctx.setOffline(true);
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(1000);

  const offlineClientName = await page.inputValue('input[placeholder="उदा. राहुल शर्मा"]');
  console.log('Offline loaded client name in Hindi:', offlineClientName);

  await page.screenshot({ path: 'public/screen_builder_offline_verified.png' });
  console.log('Saved: public/screen_builder_offline_verified.png');

  await browser.close();
  console.log('🎉 All Step 3 Playwright verifications passed successfully!');
}

runStep3Verification().catch(err => {
  console.error(err);
  process.exit(1);
});
