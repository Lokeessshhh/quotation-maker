import playwright from 'playwright';

const ARTIFACT_DIR = 'C:/Users/Samsung/.gemini/antigravity/brain/86a5859e-991f-40b9-a001-fbc402ef59fb';

async function run() {
  const browser = await playwright.chromium.launch({ channel: 'msedge', headless: true });
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();

  await page.addInitScript(() => {
    localStorage.setItem('has_chosen_language', 'true');
    localStorage.setItem('app_language', 'en');
  });

  // Create new quote
  await page.goto('http://localhost:3000/quote/new', { waitUntil: 'networkidle' });
  await page.waitForURL(/\/quote\/[a-zA-Z0-9_-]+$/, { timeout: 10000 });
  const quoteUrl = page.url();

  // Directly navigate to preview
  await page.goto(`${quoteUrl}/preview`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(3000);

  await page.screenshot({ path: `${ARTIFACT_DIR}/proof_pdf_preview_no_terms.png` });
  console.log('✅ Captured proof_pdf_preview_no_terms.png');

  await browser.close();
}

run().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
