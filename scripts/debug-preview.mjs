import { chromium } from 'playwright';

async function testImg() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  });
  const context = await browser.newContext();
  await context.addInitScript(() => {
    localStorage.setItem('app_language', 'en');
    localStorage.setItem('has_chosen_language', 'true');
  });
  const page = await context.newPage();
  await page.goto('http://localhost:3000/quote/new');
  await page.waitForURL(/\/quote\/[0-9a-f-]+/, { timeout: 15000 });
  const previewUrl = page.url() + '/preview';
  await page.goto(previewUrl);

  const img = page.locator('img[data-testid="pdf-page-image-0"]');
  await img.waitFor({ state: 'visible', timeout: 10000 });
  const box = await img.boundingBox();
  console.log('PDF Page Image 0 rendered! Box:', box);

  const info = await page.evaluate(() => {
    const el = document.querySelector('img[data-testid="pdf-page-image-0"]');
    return { naturalWidth: el?.naturalWidth, naturalHeight: el?.naturalHeight };
  });
  console.log('Natural dimensions:', info);

  await page.screenshot({ path: 'public/proof_screen_test_rendered.png' });
  console.log('Saved screenshot: public/proof_screen_test_rendered.png');

  await browser.close();
}

testImg().catch(console.error);
