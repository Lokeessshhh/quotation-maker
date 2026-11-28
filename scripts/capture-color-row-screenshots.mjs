import { chromium } from 'playwright';
import path from 'path';
import fs from 'fs';

const ARTIFACT_DIR = 'C:\\Users\\Samsung\\.gemini\\antigravity\\brain\\86a5859e-991f-40b9-a001-fbc402ef59fb';

async function captureColorRows() {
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

  for (const l of ['en', 'hi']) {
    await page.goto('http://localhost:3000/profile', { waitUntil: 'domcontentloaded' });
    await page.evaluate((lang) => {
      localStorage.setItem('app_language', lang);
      localStorage.setItem('has_chosen_language', 'true');
      if (window.__setAppLanguage) window.__setAppLanguage(lang);
    }, l);

    await page.goto('http://localhost:3000/profile', { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(600);

    // Switch to Color Tab
    await page.locator('[data-testid="tab-btn-color"]').click();
    await page.waitForTimeout(400);

    const presetBtn = page.locator('[data-testid="color-preset-royal_blue"]');
    const colorRowContainer = presetBtn.locator('..').locator('..');
    await colorRowContainer.scrollIntoViewIfNeeded();
    await page.waitForTimeout(300);

    const shotPath = `public/proof_screen_color_row_${l}.png`;
    await colorRowContainer.screenshot({ path: shotPath });
    fs.copyFileSync(shotPath, path.join(ARTIFACT_DIR, `proof_screen_color_row_${l}.png`));
    console.log(`Saved color row proof: ${shotPath}`);
  }

  await context.close();
  await browser.close();
}

captureColorRows().catch(console.error);
