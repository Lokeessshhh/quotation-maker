import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

const ARTIFACT_DIR = 'C:/Users/Samsung/.gemini/antigravity/brain/86a5859e-991f-40b9-a001-fbc402ef59fb';

function copyToArtifact(srcPath, destName) {
  try {
    const dest = path.join(ARTIFACT_DIR, destName);
    fs.copyFileSync(srcPath, dest);
    console.log(`Copied artifact: ${destName}`);
  } catch (err) {
    console.warn(`Artifact copy error for ${destName}:`, err.message);
  }
}

console.log('====================================================');
console.log('🧪 RUNNING OFFLINE, COLD BOOT & PWA VERIFICATION TEST');
console.log('====================================================\n');

async function testOfflinePwa() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
  });

  await context.addInitScript(() => {
    localStorage.setItem('app_language', 'en');
  });

  const page = await context.newPage();

  // 1. Check PWA Manifest file directly
  console.log('1. Checking Web App Manifest...');
  const manifestPath = path.resolve('public/manifest.json');
  if (!fs.existsSync(manifestPath)) {
    throw new Error('❌ manifest.json not found in public directory!');
  }
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  console.log(`✓ Manifest Name: "${manifest.name}", Short Name: "${manifest.short_name}"`);
  console.log(`✓ Display: "${manifest.display}", Theme Color: "${manifest.theme_color}"`);
  if (!manifest.icons || manifest.icons.length === 0) {
    throw new Error('❌ Manifest missing app icons!');
  }
  const hasMaskable = manifest.icons.some((i) => i.purpose?.includes('maskable'));
  console.log(`✓ Maskable icons defined: ${hasMaskable}`);

  // 2. Initial Online Load & Service Worker Caching
  console.log('\n2. Initial Online Load to populate Service Worker Cache...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1500);

  // Setup sample profile and quote in IndexedDB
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
    await window.__db.quotations.put({
      id: 'quote-offline-test',
      quoteNumber: 'QT-OFFLINE-01',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      status: 'draft',
      client: { name: 'सचिन', phone: '98000', siteAddress: 'मुंबई' },
      sections: [
        {
          id: 'sec-off-1',
          name: 'लिव्हिंग',
          order: 1,
          subtotalInPaise: 1000000,
          rows: [
            {
              id: 'row-off-1',
              order: 1,
              description: 'सोफा सेट',
              unit: 'nos',
              qty: 1,
              calculatedArea: 1,
              rateInPaise: 1000000,
              amountInPaise: 1000000,
            },
          ],
        },
      ],
      subtotalInPaise: 1000000,
      grandTotalInPaise: 1000000,
      advancePercentage: 0,
      advanceAmountInPaise: 0,
      termsAndConditions: [],
    });
  });

  // Ensure service worker is active and controlling the page
  console.log('Ensuring Service Worker is ready & active...');
  await page.evaluate(async () => {
    if ('serviceWorker' in navigator) {
      await navigator.serviceWorker.ready;
    }
  });

  // Visit routes online once to populate pages-cache under active service worker
  console.log('Pre-caching pages and warming PDF worker and font caches...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.goto('http://localhost:3000/profile', { waitUntil: 'networkidle' });
  await page.goto('http://localhost:3000/quote/quote-offline-test', { waitUntil: 'networkidle' });
  await page.goto('http://localhost:3000/quote/quote-offline-test/preview', { waitUntil: 'networkidle' });
  await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 25000 });
  await page.waitForTimeout(1000);

  // Return to dashboard while online before cutting network
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // 3. Cut Network Connection Completely
  console.log('\n3. Severing network connection (OFFLINE MODE)...');
  await context.setOffline(true);

  // 4. Test Offline Navigation to Dashboard
  console.log('Testing Dashboard offline navigation...');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForSelector('h1:has-text("Quotations")', { timeout: 10000 });
  console.log('✓ Dashboard loaded successfully while 100% offline.');

  const offDashPath = 'public/proof_p8_offline_dashboard.png';
  await page.screenshot({ path: offDashPath });
  copyToArtifact(offDashPath, 'proof_p8_offline_dashboard.png');

  // 5. Test Offline Navigation to Profile
  console.log('Testing Profile offline navigation...');
  await page.goto('http://localhost:3000/profile', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('input[name="businessName"]', { timeout: 10000 });
  const profName = await page.inputValue('input[name="businessName"]');
  console.log(`✓ Profile loaded offline with data: "${profName}"`);

  const offProfPath = 'public/proof_p8_offline_profile.png';
  await page.screenshot({ path: offProfPath });
  copyToArtifact(offProfPath, 'proof_p8_offline_profile.png');

  // 6. Test Offline Navigation to Builder
  console.log('Testing Builder offline navigation...');
  await page.goto('http://localhost:3000/quote/quote-offline-test', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('h1:has-text("QT-OFFLINE-01")', { timeout: 10000 });
  await page.waitForTimeout(500);
  console.log('✓ Builder loaded successfully while 100% offline.');

  const offBuilderPath = 'public/proof_p8_offline_builder.png';
  await page.screenshot({ path: offBuilderPath });
  copyToArtifact(offBuilderPath, 'proof_p8_offline_builder.png');

  // 7. Test Offline PDF Generation in Preview
  console.log('Testing Offline PDF Generation in Preview...');
  await page.goto('http://localhost:3000/quote/quote-offline-test/preview', { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 25000 });
  console.log('✓ Real PDF canvas generated and rendered while completely offline.');

  const offPreviewPath = 'public/proof_p8_offline_preview.png';
  await page.screenshot({ path: offPreviewPath });
  copyToArtifact(offPreviewPath, 'proof_p8_offline_preview.png');

  // Re-enable network
  await context.setOffline(false);
  await browser.close();

  console.log('\n====================================================');
  console.log('✅ OFFLINE COLD BOOT & PWA TEST PASSED COMPLETELY');
  console.log('====================================================\n');
}

testOfflinePwa().catch((err) => {
  console.error('❌ Offline / PWA Test Failed:', err);
  process.exit(1);
});
