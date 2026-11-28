import { chromium } from 'playwright';

async function captureAllMobileScreens() {
  console.log('=== Capturing Mobile (390px) UI Screenshots in All 4 Languages ===');

  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true
  });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
  });

  const page = await context.newPage();

  // 1. Language Picker Modal Screen
  await page.goto('http://localhost:3000', { waitUntil: 'load', timeout: 15000 });
  await page.evaluate(() => localStorage.removeItem('app_language'));
  await page.reload({ waitUntil: 'load', timeout: 15000 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'public/screen_mobile_lang_picker.png' });
  console.log('Saved: public/screen_mobile_lang_picker.png');

  const langs = ['en', 'hinglish', 'hi', 'mr'];

  for (const lang of langs) {
    console.log(`Capturing for language: ${lang}...`);
    await page.evaluate((l) => localStorage.setItem('app_language', l), lang);

    // Dashboard Screen
    await page.goto('http://localhost:3000', { waitUntil: 'load', timeout: 15000 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `public/screen_mobile_dashboard_${lang}.png`, fullPage: false });
    console.log(`Saved: public/screen_mobile_dashboard_${lang}.png`);

    // Profile Screen
    await page.goto('http://localhost:3000/profile', { waitUntil: 'load', timeout: 15000 });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `public/screen_mobile_profile_${lang}.png`, fullPage: false });
    console.log(`Saved: public/screen_mobile_profile_${lang}.png`);
  }

  await browser.close();
  console.log('🎉 All mobile screenshots captured successfully!');
}

captureAllMobileScreens().catch(e => {
  console.error(e);
  process.exit(1);
});
