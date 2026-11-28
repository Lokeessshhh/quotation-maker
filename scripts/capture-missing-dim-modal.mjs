import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

async function main() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  });
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
  });
  const page = await ctx.newPage();
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);

  // Seed missing dim quote into IndexedDB
  await page.evaluate(async () => {
    return new Promise((resolve) => {
      const req = indexedDB.open('InteriorQuotationDB');
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(['quotations', 'businessProfile'], 'readwrite');
        tx.objectStore('businessProfile').put({
          id: 'primary_profile',
          businessName: 'शिवशक्ती इंटीरियर्स',
          contractorName: 'अनिल गवळी',
          phone: '9820098200',
        });
        tx.objectStore('quotations').put({
          id: 'quote-missing-dims',
          quoteNumber: 'QT-2026-UNDEF',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          status: 'draft',
          client: { name: 'Sunil Patil', phone: '9819998888', siteAddress: 'Mumbai' },
          sections: [
            {
              id: 'sec-ud1',
              name: 'Living Room',
              order: 1,
              subtotalInPaise: 0,
              rows: [
                {
                  id: 'rud-1',
                  order: 1,
                  description: 'Custom Wooden Wardrobe',
                  unit: 'sqft',
                  // Missing length and height!
                  length: undefined,
                  heightBreadth: undefined,
                  rateInPaise: 160000,
                  calculatedArea: 0,
                  amountInPaise: 0,
                },
              ],
            },
          ],
          subtotalInPaise: 0,
          grandTotalInPaise: 0,
          advancePercentage: 50,
          advanceAmountInPaise: 0,
        });
        tx.oncomplete = () => resolve(true);
      };
    });
  });

  await page.goto('http://localhost:3000/quote/quote-missing-dims', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);

  // Find preview button
  const previewBtn = page.locator('[data-testid="preview-pdf-btn"]');
  await previewBtn.waitFor({ state: 'visible', timeout: 10000 });
  await previewBtn.click();
  await page.waitForSelector('[data-testid="validation-modal"]', { timeout: 10000 });
  await page.screenshot({ path: 'public/proof_screen_validation_missing_dimensions.png' });
  fs.copyFileSync(
    'public/proof_screen_validation_missing_dimensions.png',
    path.join('C:\\Users\\Samsung\\.gemini\\antigravity\\brain\\86a5859e-991f-40b9-a001-fbc402ef59fb', 'proof_screen_validation_missing_dimensions.png')
  );
  console.log('Validation modal screenshot saved!');
  await browser.close();
}

main().catch(console.error);
