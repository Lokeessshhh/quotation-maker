import { chromium } from 'playwright';

async function captureScrolledAndExpanded() {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true,
  });

  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
  });
  const page = await ctx.newPage();

  await ctx.addInitScript(() => {
    localStorage.setItem('app_language', 'en');
  });
  await page.goto('http://localhost:3000/quote/new', { waitUntil: 'load' });
  await page.waitForURL(/\/quote\/[0-9a-f-]+/, { timeout: 15000 });
  await page.waitForTimeout(600);

  // Fill Client
  await page.fill('input[placeholder="e.g. Rahul Sharma"]', 'Amit Sharma');
  await page.fill('input[placeholder="10 digit mobile"]', '9820011223');
  await page.fill('input[placeholder="e.g. Flat 302, Green Valley"]', 'Flat 402, Palm Heights, Andheri West');

  // Collapse client details to give space
  await page.click('button:has-text("Client Details")');
  await page.waitForTimeout(300);

  // Apply "Furniture" template
  await page.click('button:has-text("Furniture")');
  await page.waitForTimeout(600);

  // Screenshot showing 2 rooms & mixed units
  await page.screenshot({ path: 'public/screen_builder_rooms_en.png' });
  console.log('Saved: public/screen_builder_rooms_en.png');

  // Expand Sticky Footer Commercials
  await page.click('button[aria-label="Toggle details"]');
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'public/screen_builder_footer_expanded.png' });
  console.log('Saved: public/screen_builder_footer_expanded.png');

  // Same in Hindi
  await page.evaluate(() => localStorage.setItem('app_language', 'hi'));
  await page.reload({ waitUntil: 'load' });
  await page.waitForTimeout(800);
  await page.screenshot({ path: 'public/screen_builder_rooms_hi.png' });
  console.log('Saved: public/screen_builder_rooms_hi.png');

  await browser.close();
  console.log('Done capturing scrolled & expanded screens.');
}

captureScrolledAndExpanded().catch(console.error);
