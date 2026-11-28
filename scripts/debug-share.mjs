import { chromium } from 'playwright';

async function test() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  });
  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));
  await page.goto('http://localhost:3000/quote/quote-audit-preview/preview');
  await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 15000 });
  console.log('Clicking share button...');

  // Catch download if triggered
  page.on('download', async (dl) => {
    console.log('Intercepted download during share:', await dl.suggestedFilename());
  });

  await page.click('button[data-testid="share-whatsapp-btn"]');
  await page.waitForTimeout(1500);

  const q = await page.evaluate(async () => {
    return await window.__db.quotations.get('quote-audit-preview');
  });
  console.log('Quotation status:', q?.status);
  await browser.close();
}

test().catch(console.error);
