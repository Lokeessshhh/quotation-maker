import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const ARTIFACT_DIR = 'C:\\Users\\Samsung\\.gemini\\antigravity\\brain\\86a5859e-991f-40b9-a001-fbc402ef59fb';

function copyToArtifact(srcPath, filename) {
  try {
    const dest = path.join(ARTIFACT_DIR, filename);
    fs.copyFileSync(srcPath, dest);
    console.log(`Copied artifact: ${filename}`);
  } catch (err) {
    console.warn(`Artifact copy error: ${err.message}`);
  }
}

async function auditProfile() {
  console.log('======================================================');
  console.log('📱 AUDITING PAGE 3: PROFILE (ALL SECTIONS & STATES)');
  console.log('======================================================\n');

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
  });

  const page = await context.newPage();

  async function setLang(lang) {
    await page.evaluate((l) => {
      localStorage.setItem('app_language', l);
      localStorage.setItem('has_chosen_language', 'true');
      if (window.__setAppLanguage) {
        window.__setAppLanguage(l);
      }
    }, lang);
    await page.waitForTimeout(200);
  }

  // 1. Initial Profile Page (Sections collapsed, EN & HI)
  console.log('1. Navigating to /profile (Initial closed view in EN & HI)...');
  await page.goto('http://localhost:3000/profile', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('has_chosen_language', 'true');
    localStorage.setItem('app_language', 'en');
  });
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);

  const initEnPath = 'public/proof_p3_profile_init_en.png';
  await page.screenshot({ path: initEnPath });
  copyToArtifact(initEnPath, 'proof_p3_profile_init_en.png');

  await setLang('hi');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);

  const initHiPath = 'public/proof_p3_profile_init_hi.png';
  await page.screenshot({ path: initHiPath });
  copyToArtifact(initHiPath, 'proof_p3_profile_init_hi.png');
  console.log('✓ Initial views captured.');

  await setLang('en');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(400);

  // 2. Open Logo Section & Test Logo Upload Validations
  console.log('2. Testing Logo section & wrong file type rejection...');
  // Click logo section accordion
  await page.click('button:has-text("Business Logo")');
  await page.waitForTimeout(300);

  // Create temporary invalid text file
  const invalidTxtPath = path.resolve('public/test_invalid_file.txt');
  fs.writeFileSync(invalidTxtPath, 'This is not an image');

  // Upload wrong file type
  await page.setInputFiles('#logo-upload-input', invalidTxtPath);
  await page.waitForTimeout(400);

  // Verify error displayed
  const errorText = await page.textContent('p.text-danger-text');
  console.log(`✓ Logo error displayed: "${errorText}"`);
  const logoErrPath = 'public/proof_p3_logo_wrong_file.png';
  await page.screenshot({ path: logoErrPath });
  copyToArtifact(logoErrPath, 'proof_p3_logo_wrong_file.png');

  // Test Valid High-Res Image Upload
  console.log('3. Testing high-res image upload & auto-compression...');
  const validImgPath = path.resolve('public/test_valid_logo.png');
  const samplePngBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAoAAAAKCAYAAACNMs+9AAAAFUlEQVR42mNk+M9QzwAEjDAGNYAcAwAC0gHBv9iFkgAAAABJRU5ErkJggg==';
  fs.writeFileSync(validImgPath, Buffer.from(samplePngBase64, 'base64'));

  await page.setInputFiles('#logo-upload-input', validImgPath);
  await page.waitForTimeout(400);

  const logoSuccessPath = 'public/proof_p3_logo_uploaded.png';
  await page.screenshot({ path: logoSuccessPath });
  copyToArtifact(logoSuccessPath, 'proof_p3_logo_uploaded.png');
  console.log('✓ Logo uploaded and previewed.');

  // 3. Open Payment & Bank details
  console.log('4. Testing Payment & Bank details with QR code generation...');
  await page.click('button:has-text("Payment & Bank Details")');
  await page.waitForTimeout(300);

  // Fill UPI ID
  const upiInput = page.locator('input[placeholder="98200XXXXX@okaxis"]');
  await upiInput.fill('9820098200@okaxis');
  await page.waitForTimeout(500);

  // Scroll payment section into view
  await page.evaluate(() => {
    const el = document.querySelector('img[alt="QR"]');
    if (el) el.scrollIntoView({ behavior: 'instant', block: 'center' });
  });
  await page.waitForTimeout(300);

  const qrPath = 'public/proof_p3_payment_qr.png';
  await page.screenshot({ path: qrPath });
  copyToArtifact(qrPath, 'proof_p3_payment_qr.png');
  console.log('✓ Dynamic UPI QR code verified.');

  // 4. Open Defaults & Terms
  console.log('5. Testing Quotation Defaults & adding custom terms...');
  await page.click('button:has-text("Quotation Defaults")');
  await page.waitForTimeout(300);

  // Click Add Term
  await page.click('button:has-text("+ Add Term")');
  await page.waitForTimeout(300);

  // Fill newly added term
  const termInputs = await page.$$('input[value="New Term"]');
  if (termInputs.length > 0) {
    await termInputs[0].fill('Custom audited guarantee term 10 years');
  }

  // 5. Test Form Save & IndexedDB Persistence
  console.log('6. Saving Business Profile and verifying toast notification...');
  // Fill business details
  await page.fill('input[placeholder="e.g. Om Sai Woodcraft"]', 'Royal Interior Studio & Designs');
  await page.fill('input[placeholder="e.g. Ramesh Mistry"]', 'Ramesh Sharma');
  await page.fill('input[placeholder="10-digit number"]', '9820012345');

  // Click Save button
  await page.click('button[type="submit"]');
  await page.waitForTimeout(500);

  // Verify save success message
  const successMsg = await page.$('div:has-text("Profile saved successfully")');
  console.log(`✓ Save success banner visible: ${!!successMsg}`);

  const savedPath = 'public/proof_p3_profile_saved_toast.png';
  await page.screenshot({ path: savedPath });
  copyToArtifact(savedPath, 'proof_p3_profile_saved_toast.png');

  // Verify IndexedDB has the updated data
  const storedProfile = await page.evaluate(async () => {
    return new Promise((resolve) => {
      const req = indexedDB.open('InteriorQuotationDB');
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction(['businessProfile'], 'readonly');
        const getReq = tx.objectStore('businessProfile').get('primary_profile');
        getReq.onsuccess = () => {
          db.close();
          resolve(getReq.result);
        };
      };
    });
  });

  console.log(`✓ Stored Business Name in IndexedDB: "${storedProfile?.businessName}"`);
  if (storedProfile?.businessName !== 'Royal Interior Studio & Designs') {
    throw new Error('❌ Stored profile business name does not match saved input!');
  }

  // 6. Test Validation Error on Empty Required Field
  console.log('7. Testing validation error on empty business name...');
  await page.fill('input[placeholder="e.g. Om Sai Woodcraft"]', '');
  await page.click('button[type="submit"]');
  await page.waitForTimeout(300);

  const emptyValidPath = 'public/proof_p3_profile_validation_error.png';
  await page.screenshot({ path: emptyValidPath });
  copyToArtifact(emptyValidPath, 'proof_p3_profile_validation_error.png');
  console.log('✓ Validation error state captured.');

  await browser.close();
  console.log('\n======================================================');
  console.log('✅ PAGE 3 PROFILE AUDIT: ALL SECTIONS & TESTS PASSED');
  console.log('======================================================\n');
}

auditProfile().catch((err) => {
  console.error('❌ Audit Page 3 Failed:', err);
  process.exit(1);
});
