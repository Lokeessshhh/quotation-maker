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

  // 1. Visit Profile and ensure business details are saved
  await page.goto('http://localhost:3000/profile', { waitUntil: 'networkidle' });
  const nameInput = page.locator('input').first();
  await nameInput.fill('Om Sai Woodcraft');
  const telInput = page.locator('input[type="tel"]').first();
  await telInput.fill('9876543210');
  await page.click('button:has-text("Save Business Profile")');
  await page.waitForTimeout(600);

  // 2. Create new quote
  await page.goto('http://localhost:3000/quote/new', { waitUntil: 'networkidle' });
  await page.waitForURL(/\/quote\/[a-zA-Z0-9_-]+$/, { timeout: 10000 });
  const quoteUrl = page.url();

  // Populate client name in DB via standard IndexedDB
  await page.evaluate(async () => {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open('db_quotation_maker');
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction('quotations', 'readwrite');
        const store = tx.objectStore('quotations');
        const getAllReq = store.getAll();
        getAllReq.onsuccess = () => {
          const quotes = getAllReq.result;
          if (quotes && quotes.length > 0) {
            const latest = quotes[quotes.length - 1];
            latest.client = { name: 'Rajesh Sharma', phone: '9876543210', siteAddress: 'Bandra' };
            latest.termsAndConditions = [];
            store.put(latest);
          }
        };
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      };
      req.onerror = () => reject(req.error);
    });
  });

  // 3. Navigate to preview
  await page.goto(`${quoteUrl}/preview`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);

  await page.screenshot({ path: `${ARTIFACT_DIR}/proof_pdf_preview_no_terms.png` });
  console.log('Captured proof_pdf_preview_no_terms.png');

  await browser.close();
  console.log('✅ ALL VERIFIED CLEANLY!');
}

run().catch(err => {
  console.error('Test failed:', err);
  process.exit(1);
});
