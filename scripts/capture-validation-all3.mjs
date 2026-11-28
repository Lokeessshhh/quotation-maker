import { chromium } from 'playwright';

async function captureAllThreeValidation() {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true,
  });
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
  });
  const page = await context.newPage();

  // Create new quote (empty client name + empty row with 0 rate)
  await page.goto('http://localhost:3000/quote/new', { waitUntil: 'load' });
  await page.waitForURL(/\/quote\/[0-9a-f-]+/, { timeout: 15000 });
  await page.waitForTimeout(600);

  // Click "Preview PDF" directly
  await page.click('button:has-text("Preview PDF")');
  await page.waitForTimeout(500);

  // Screenshot validation modal with all 3 issues:
  // 1. Client name is empty
  // 2. Description is empty
  // 3. Rate is not entered
  await page.screenshot({ path: 'public/proof_screen_validation_all_3.png' });
  console.log('Saved: public/proof_screen_validation_all_3.png');

  await browser.close();
}

captureAllThreeValidation().catch(console.error);
