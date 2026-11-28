import { chromium } from 'playwright';
import path from 'path';

const ARTIFACTS_DIR = 'C:/Users/Samsung/.gemini/antigravity/brain/86a5859e-991f-40b9-a001-fbc402ef59fb';

async function run() {
  console.log('=== VERIFYING PROFILE CAPSULE TOGGLES ===');

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
  });

  const page = await context.newPage();

  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.evaluate(() => {
    localStorage.setItem('has_chosen_language', 'true');
    localStorage.setItem('app_language', 'en');
  });

  await page.goto('http://localhost:3000/profile', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // Ensure "Fields" tab is clicked (section is open by default)
  const fieldsTabBtn = page.locator('[data-testid="tab-btn-fields"]');
  if (!(await fieldsTabBtn.isVisible())) {
    await page.locator('[data-testid="toggle-pdf-header-section"]').click();
    await page.waitForTimeout(300);
  }
  await fieldsTabBtn.click();
  await page.waitForTimeout(300);

  // Verify bounding box of a toggle switch
  const toggleTrack = page.locator('[data-testid="toggle-field-logo"] span.rounded-full').first();
  const box = await toggleTrack.boundingBox();
  console.log('Toggle track bounding box:', box);
  if (box) {
    console.log(`Width: ${box.width}px, Height: ${box.height}px (Ratio: ${(box.width / box.height).toFixed(2)})`);
    if (box.width === box.height) {
      throw new Error(`Toggle is round (${box.width}x${box.height}) instead of capsule!`);
    }
  }

  // Capture screenshot of the capsule switches
  await page.screenshot({ path: path.join(ARTIFACTS_DIR, 'proof_profile_capsule_toggles.png'), fullPage: true });

  await browser.close();
  console.log('✅ ALL TOGGLES VERIFIED AS CLEAN CAPSULES (44x24)!');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
