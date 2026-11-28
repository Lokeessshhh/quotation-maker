import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const ARTIFACT_DIR = 'C:/Users/Samsung/.gemini/antigravity/brain/86a5859e-991f-40b9-a001-fbc402ef59fb';

function copyToArtifact(sourceRelPath, destFileName) {
  try {
    const src = path.resolve(sourceRelPath);
    const dest = path.join(ARTIFACT_DIR, destFileName);
    fs.copyFileSync(src, dest);
    console.log(`Copied artifact: ${destFileName}`);
  } catch (err) {
    console.warn(`Warning copying artifact ${destFileName}:`, err.message);
  }
}

async function auditBackup() {
  console.log('\n======================================================');
  console.log('📱 AUDITING PAGE 6: BACKUP EXPORT & IMPORT');
  console.log('======================================================\n');

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    hasTouch: true,
    isMobile: true,
  });

  const page = await context.newPage();
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.log('PAGE ERROR LOG:', msg.text());
  });

  await context.addInitScript(() => {
    localStorage.setItem('app_language', 'en');
  });

  // 1. Seed initial data
  console.log('1. Seeding initial profile & quotes in IndexedDB...');
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  await page.evaluate(async () => {
    localStorage.setItem('app_language', 'en');

    await window.__db.businessProfile.put({
      id: 'primary_profile',
      businessName: 'शिवशक्ती इंटीरियर्स',
      contractorName: 'अनिल गवळी',
      phone: '9820098200',
      address: 'मुंबई',
      headerAccentColor: '#8C3D2B',
      headerTemplateId: 't1',
    });

    await window.__db.quotations.clear();
    await window.__db.quotations.put({
      id: 'quote-seed-1',
      quoteNumber: 'QT-2026-SEED1',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      status: 'draft',
      client: { name: 'सचिन तेंडुलकर', phone: '9800011111', siteAddress: 'वांद्रे पश्चिम' },
      sections: [
        {
          id: 'sec-1',
          name: 'लिव्हिंग',
          order: 1,
          subtotalInPaise: 5000000,
          rows: [
            {
              id: 'row-1',
              order: 1,
              description: 'टीव्ही युनिट',
              unit: 'sqft',
              calculatedArea: 50,
              rateInPaise: 100000,
              amountInPaise: 5000000,
            },
          ],
        },
      ],
      subtotalInPaise: 5000000,
      grandTotalInPaise: 5000000,
      advancePercentage: 0,
      advanceAmountInPaise: 0,
      termsAndConditions: [],
    });
  });

  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('h1:has-text("Quotations")', { timeout: 10000 });

  // 2. Open Backup Modal in English
  console.log('2. Opening Backup & Restore Modal in English...');
  await page.click('button[data-testid="btn-open-backup-modal"]');
  await page.waitForSelector('div[role="dialog"][aria-labelledby="backup-modal-title"]', { timeout: 5000 });

  const modalEnPath = 'public/proof_p6_backup_modal_en.png';
  await page.screenshot({ path: modalEnPath });
  copyToArtifact(modalEnPath, 'proof_p6_backup_modal_en.png');
  console.log('✓ Backup & Restore modal in English captured.');

  // 3. Switch to Hindi and capture
  console.log('3. Opening Backup & Restore Modal in Hindi...');
  await page.click('button[aria-label="Close"]');
  await page.waitForTimeout(300);

  // Switch to Hindi via header switcher
  await page.click('button[aria-label="Change language"]');
  await page.click('button:has-text("हिन्दी")');
  await page.waitForTimeout(500);

  await page.click('button[data-testid="btn-open-backup-modal"]');
  await page.waitForSelector('div[role="dialog"]', { timeout: 5000 });

  const modalHiPath = 'public/proof_p6_backup_modal_hi.png';
  await page.screenshot({ path: modalHiPath });
  copyToArtifact(modalHiPath, 'proof_p6_backup_modal_hi.png');
  console.log('✓ Backup & Restore modal in Hindi captured.');

  // Switch back to English
  await page.click('button[aria-label="Close"]');
  await page.waitForTimeout(300);
  await page.click('button[aria-label="Change language"]');
  await page.click('button:has-text("English")');
  await page.waitForTimeout(500);
  await page.click('button[data-testid="btn-open-backup-modal"]');
  await page.waitForSelector('div[role="dialog"]', { timeout: 5000 });

  // 4. Test Export JSON
  console.log('4. Testing Export JSON Action...');
  const downloadPromise = page.waitForEvent('download');
  await page.click('button[data-testid="btn-export-backup"]');
  const download = await downloadPromise;
  const exportedPath = path.resolve('public/proof_p6_exported_backup.json');
  await download.saveAs(exportedPath);

  const exportedRaw = fs.readFileSync(exportedPath, 'utf-8');
  const exportedData = JSON.parse(exportedRaw);
  console.log(`✓ Exported JSON verified: version ${exportedData.version}, quotes count: ${exportedData.quotations.length}`);
  if (exportedData.version !== 1 || !Array.isArray(exportedData.quotations) || exportedData.quotations.length !== 1) {
    throw new Error('❌ Exported JSON failed structure validation!');
  }

  // 5. Test Corrupt File Handling
  console.log('5. Testing Corrupt File Handling (Non-JSON)...');
  const corruptFilePath = path.resolve('public/corrupt_file.txt');
  fs.writeFileSync(corruptFilePath, 'THIS IS CORRUPT NON-JSON CONTENT');

  const fileInput = await page.$('input[data-testid="backup-file-input"]');
  await fileInput.setInputFiles(corruptFilePath);
  await page.waitForSelector('div[data-testid="backup-error-banner"]', { timeout: 5000 });

  const errorText = await page.textContent('div[data-testid="backup-error-banner"]');
  console.log(`✓ Corrupt file error displayed: "${errorText?.trim()}"`);

  const corruptProofPath = 'public/proof_p6_backup_corrupt_error.png';
  await page.screenshot({ path: corruptProofPath });
  copyToArtifact(corruptProofPath, 'proof_p6_backup_corrupt_error.png');

  // Verify IndexedDB was UNTOUCHED
  const quotesCountAfterCorrupt = await page.evaluate(async () => {
    return await window.__db.quotations.count();
  });
  console.log(`✓ Quotes in DB after corrupt attempt: ${quotesCountAfterCorrupt} (Expected: 1)`);
  if (quotesCountAfterCorrupt !== 1) throw new Error('❌ Corrupt file altered database data!');

  // 6. Test Invalid Schema File Handling
  console.log('6. Testing Invalid Schema File (Missing required Zod fields)...');
  const invalidSchemaPath = path.resolve('public/invalid_schema.json');
  fs.writeFileSync(invalidSchemaPath, JSON.stringify({ version: 1, exportedAt: 'now', quotations: [{ wrong: true }] }));

  await fileInput.setInputFiles(invalidSchemaPath);
  await page.waitForTimeout(500);
  await page.waitForSelector('div[data-testid="backup-error-banner"]', { timeout: 5000 });

  const schemaErrorText = await page.textContent('div[data-testid="backup-error-banner"]');
  console.log(`✓ Schema error displayed: "${schemaErrorText?.trim()}"`);

  const quotesCountAfterInvalid = await page.evaluate(async () => {
    return await window.__db.quotations.count();
  });
  if (quotesCountAfterInvalid !== 1) throw new Error('❌ Invalid schema altered database data!');

  // 7. Test Valid Restore in "Merge" Mode
  console.log('7. Testing Valid Restore in "Merge" Mode...');
  const mergeBackupPath = path.resolve('public/valid_merge_backup.json');
  const mergeData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: {
      id: 'primary_profile',
      businessName: 'शिवशक्ती इंटीरियर्स (अपडेटेड)',
      phone: '9820098200',
    },
    quotations: [
      {
        id: 'quote-restored-merge-1',
        quoteNumber: 'QT-2026-MERGED',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        status: 'approved',
        client: { name: 'विराट कोहली', phone: '9811122233', siteAddress: 'वरळी, मुंबई' },
        sections: [
          {
            id: 'sec-m1',
            name: 'किचन',
            order: 1,
            subtotalInPaise: 8000000,
            rows: [
              {
                id: 'row-m1',
                order: 1,
                description: 'मॉड्युलर किचन ट्रॉलीज',
                unit: 'sqft',
                calculatedArea: 40,
                rateInPaise: 200000,
                amountInPaise: 8000000,
              },
            ],
          },
        ],
        subtotalInPaise: 8000000,
        grandTotalInPaise: 8000000,
        advancePercentage: 0,
        advanceAmountInPaise: 0,
        termsAndConditions: [],
      },
    ],
  };
  fs.writeFileSync(mergeBackupPath, JSON.stringify(mergeData, null, 2));

  // Ensure merge radio is checked
  await page.click('input[data-testid="mode-merge"]');
  await fileInput.setInputFiles(mergeBackupPath);
  await page.waitForSelector('div[data-testid="backup-success-banner"]', { timeout: 5000 });

  const successText = await page.textContent('div[data-testid="backup-success-banner"]');
  console.log(`✓ Restore success banner: "${successText?.trim()}"`);

  // Verify total quotes in IndexedDB is now 2 (original seed + restored merged quote)
  const countAfterMerge = await page.evaluate(async () => {
    return await window.__db.quotations.count();
  });
  console.log(`✓ Quotes in DB after merge: ${countAfterMerge} (Expected: 2)`);
  if (countAfterMerge !== 2) throw new Error(`❌ Expected 2 quotes after merge, got ${countAfterMerge}`);

  // 8. Test Valid Restore in "Replace" Mode
  console.log('8. Testing Valid Restore in "Replace" Mode...');
  const replaceBackupPath = path.resolve('public/valid_replace_backup.json');
  const replaceData = {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: {
      id: 'primary_profile',
      businessName: 'नवीन फर्निचर वर्क्स',
      phone: '9900099000',
    },
    quotations: [
      {
        id: 'quote-replaced-only-1',
        quoteNumber: 'QT-2026-REPLACED',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        status: 'draft',
        client: { name: 'रोहित शर्मा', phone: '9833344455', siteAddress: 'बांद्रा' },
        sections: [],
        subtotalInPaise: 0,
        grandTotalInPaise: 0,
        advancePercentage: 0,
        advanceAmountInPaise: 0,
        termsAndConditions: [],
      },
    ],
  };
  fs.writeFileSync(replaceBackupPath, JSON.stringify(replaceData, null, 2));

  await page.click('input[data-testid="mode-replace"]');
  await fileInput.setInputFiles(replaceBackupPath);
  await page.waitForSelector('div[data-testid="backup-success-banner"]', { timeout: 5000 });

  const countAfterReplace = await page.evaluate(async () => {
    return await window.__db.quotations.count();
  });
  console.log(`✓ Quotes in DB after replace: ${countAfterReplace} (Expected: 1 - clean overwrite)`);
  if (countAfterReplace !== 1) throw new Error(`❌ Expected 1 quote after replace, got ${countAfterReplace}`);

  const replacedQuote = await page.evaluate(async () => {
    return await window.__db.quotations.get('quote-replaced-only-1');
  });
  console.log(`✓ Verified replaced quote exists: "${replacedQuote?.quoteNumber}"`);
  if (!replacedQuote) throw new Error('❌ Replaced quote not found in DB!');

  // Close modal and verify dashboard renders the updated quote
  await page.click('button[aria-label="Close"]');
  await page.waitForTimeout(500);

  const dashRestoredPath = 'public/proof_p6_dash_after_restore.png';
  await page.screenshot({ path: dashRestoredPath });
  copyToArtifact(dashRestoredPath, 'proof_p6_dash_after_restore.png');
  console.log('✓ Dashboard after restore captured.');

  await browser.close();

  // Cleanup temp test files
  try {
    fs.unlinkSync(corruptFilePath);
    fs.unlinkSync(invalidSchemaPath);
    fs.unlinkSync(mergeBackupPath);
    fs.unlinkSync(replaceBackupPath);
  } catch (e) {}

  console.log('\n======================================================');
  console.log('✅ PAGE 6 BACKUP AUDIT: ALL EXPORT & IMPORT TESTS PASSED');
  console.log('======================================================\n');
}

auditBackup().catch((err) => {
  console.error('❌ Audit Page 6 Failed:', err);
  process.exit(1);
});
