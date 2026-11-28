import { chromium } from 'playwright';

async function capturePreparing() {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
  });

  await context.addInitScript(() => {
    localStorage.setItem('app_language', 'en');
    localStorage.setItem('has_chosen_language', 'true');
  });

  const page = await context.newPage();

  // Create quote
  await page.goto('http://localhost:3000/quote/new');
  await page.waitForURL(/\/quote\/[0-9a-f-]+/, { timeout: 15000 });
  const quoteUrl = page.url();

  // Delay the PDF worker or blob generation request to catch the preparing state
  await page.route('**/pdf.worker.min.mjs', async (route) => {
    // Hold worker for 2 seconds
    await new Promise((r) => setTimeout(r, 2000));
    await route.continue();
  });

  // Navigate to preview
  page.goto(quoteUrl + '/preview');

  // Immediately wait for the preparing state container to be visible
  const preparingEl = page.locator('[data-testid="preparing-pdf-state"]');
  await preparingEl.waitFor({ state: 'visible', timeout: 5000 });
  await page.screenshot({ path: 'public/proof_screen_preview_preparing.png' });
  console.log('Successfully captured public/proof_screen_preview_preparing.png!');

  await browser.close();
}

capturePreparing().catch(console.error);
