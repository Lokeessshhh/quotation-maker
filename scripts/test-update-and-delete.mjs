import { chromium } from 'playwright';
import path from 'path';

const ARTIFACTS_DIR = 'C:/Users/Samsung/.gemini/antigravity/brain/86a5859e-991f-40b9-a001-fbc402ef59fb';

async function run() {
  console.log('=== TESTING UPDATE SAME QUOTATION + PREV VERSION STORED + DELETE QUOTATIONS ===');

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });

  const page = await context.newPage();

  // 1. Initialize and Seed Shared Quotation
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('has_chosen_language', 'true');
    localStorage.setItem('app_language', 'en');
  });
  await page.waitForFunction(() => !!window.__db);

  const testQuoteId = 'quote-test-update-1';
  await page.evaluate(async (id) => {
    // Clear out old test quotes
    await window.__db.quotations.delete(id);
    const existing = await window.__db.quotations.toArray();
    for (const q of existing) {
      if (q.quoteNumber.includes('UPDATE')) {
        await window.__db.quotations.delete(q.id);
      }
    }

    await window.__db.quotations.put({
      id: id,
      quoteNumber: 'QT-2026-UPDATE',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      validTill: Date.now() + 15 * 86400000,
      status: 'shared',
      revisionNumber: 1,
      client: {
        name: 'Rakesh Verma',
        phone: '9820011223',
        siteAddress: 'Flat 402, Lotus Garden',
      },
      visibleColumns: {
        length: true,
        heightBreadth: true,
        unit: true,
        qty: true,
        area: true,
        remarks: false,
      },
      sections: [
        {
          id: 'sec-up-1',
          name: '1',
          rows: [
            {
              id: 'row-up-1',
              description: 'Living Room TV Unit',
              unit: 'sqft',
              length: { raw: '8', totalInches: 96, feet: 8 },
              heightBreadth: { raw: '6', totalInches: 72, feet: 6 },
              qty: 1,
              calculatedArea: 48,
              rateInPaise: 150000,
              amountInPaise: 7200000,
              order: 1,
            },
          ],
          subtotalInPaise: 7200000,
        },
      ],
      discountType: 'percentage',
      discountPercentage: 0,
      discountAmountInPaise: 0,
      taxableAmountInPaise: 7200000,
      gstRate: 0,
      gstAmountInPaise: 0,
      grandTotalInPaise: 7200000,
      advancePercentage: 50,
      advanceAmountInPaise: 3600000,
    });
  }, testQuoteId);

  // 2. Visit Dashboard
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // Verify: NO Duplicate button exists on card
  const duplicateButtonsCount = await page.locator('text=Duplicate').count();
  console.log('Dashboard Duplicate buttons count:', duplicateButtonsCount);
  if (duplicateButtonsCount !== 0) {
    throw new Error(`Expected 0 Duplicate buttons on Dashboard, found ${duplicateButtonsCount}`);
  }

  // Verify: Delete button exists
  const deleteBtn = page.locator(`[data-testid="delete-quote-${testQuoteId}"]`);
  const hasDelete = await deleteBtn.count();
  console.log('Dashboard Delete button present:', hasDelete > 0);
  if (!hasDelete) {
    throw new Error('Delete button missing on Dashboard quote card');
  }

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'proof_update_delete_dash_card.png'), fullPage: true });

  // 3. Open Quote in Builder
  await page.goto(`http://localhost:3000/quote/${testQuoteId}`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // Verify: Builder header has NO duplicate button, HAS delete button
  const builderDupCount = await page.locator('[data-testid="builder-duplicate-btn"]').count();
  if (builderDupCount !== 0) {
    throw new Error(`Expected 0 duplicate buttons in Builder header, found ${builderDupCount}`);
  }

  const builderDelCount = await page.locator('[data-testid="builder-delete-btn"]').count();
  if (builderDelCount !== 1) {
    throw new Error('Expected delete button in Builder header');
  }

  // Verify: Locked banner has "Update Quotation" button
  const updateBtn = page.locator('[data-testid="create-revision-banner-btn"]');
  const updateBtnText = await updateBtn.textContent();
  console.log('Locked banner button text:', updateBtnText?.trim());

  // 4. Click "Update Quotation"
  console.log('Clicking "Update Quotation"...');
  await updateBtn.click();
  await page.waitForTimeout(600);

  // Verify: Quote is now unlocked (in draft status) in the SAME page
  const isNowLocked = await page.locator('[data-testid="locked-quote-banner"]').count();
  console.log('Is quote still locked:', isNowLocked > 0);
  if (isNowLocked > 0) {
    throw new Error('Quotation did not unlock in-place');
  }

  // Verify: Check IndexedDB that previous version QT-2026-UPDATE-V1 exists
  const allStored = await page.evaluate(async () => {
    return await window.__db.quotations.toArray();
  });
  const prevVersion = allStored.find((q) => q.quoteNumber === 'QT-2026-UPDATE-V1');
  console.log('Found stored previous version:', prevVersion ? prevVersion.quoteNumber : 'NONE');
  if (!prevVersion) {
    throw new Error('Previous version snapshot was NOT stored in IndexedDB');
  }

  // Update client name to demonstrate editing same quote
  await page.click('button:has-text("Client Details")');
  await page.waitForTimeout(200);
  const nameInput = page.locator('input[placeholder*="Rahul Sharma"]').or(page.locator('input[type="text"]').first());
  await nameInput.fill('Rakesh Verma (Updated)');
  await page.waitForTimeout(700); // wait for autosave

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'proof_update_builder_unlocked.png'), fullPage: true });

  // 5. Check Dashboard shows updated quote + Previous Versions list
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  const updatedCard = await page.locator('text=Rakesh Verma (Updated)').count();
  console.log('Dashboard displays updated quote name:', updatedCard > 0);
  if (!updatedCard) {
    throw new Error('Updated client name not displayed on Dashboard');
  }

  const prevVersionRow = await page.locator('text=QT-2026-UPDATE-V1').count();
  console.log('Dashboard displays previous version row:', prevVersionRow > 0);
  if (!prevVersionRow) {
    throw new Error('Previous version row QT-2026-UPDATE-V1 not displayed under root quote');
  }

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'proof_update_dash_with_prev_versions.png'), fullPage: true });

  // 6. Test Delete: Delete the quote family from Dashboard
  console.log('Testing delete action on root quote...');
  page.on('dialog', (dialog) => dialog.accept());
  await page.locator(`[data-testid="delete-quote-${testQuoteId}"]`).click();
  await page.waitForTimeout(600);

  const remaining = await page.evaluate(async (id) => {
    const list = await window.__db.quotations.toArray();
    return list.filter((q) => q.id === id || q.quoteNumber.includes('UPDATE'));
  }, testQuoteId);

  console.log('Remaining quotes with UPDATE after delete:', remaining.length);
  if (remaining.length !== 0) {
    throw new Error('Quote was not deleted from database');
  }

  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'proof_update_after_delete.png'), fullPage: true });

  await browser.close();
  console.log('✅ ALL UPDATE, PREV VERSION STORAGE, AND DELETE TESTS PASSED WITH 100% PROOF!');
}

run().catch((err) => {
  console.error('Test Failed:', err);
  process.exit(1);
});
