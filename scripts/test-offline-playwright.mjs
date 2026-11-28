import { chromium } from 'playwright';

async function runOfflineTest() {
  console.log('=== Starting Automated Offline PWA Test ===');

  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true
  });
  const context = await browser.newContext();
  const page = await context.newPage();

  // 1. First Visit (Online): Cache service worker and static assets
  console.log('Step 1: Visiting http://localhost:3000 online...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });

  // Wait 2 seconds for service worker registration & precaching
  await page.waitForTimeout(2000);

  // Take screenshot of online dashboard
  await page.screenshot({ path: 'public/test_screen_dashboard.png', fullPage: true });
  console.log('Saved dashboard screenshot: public/test_screen_dashboard.png');

  // Visit Profile page and save sample profile
  console.log('Step 2: Visiting /profile and saving business profile...');
  await page.goto('http://localhost:3000/profile', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Fill profile details
  await page.fill('input[placeholder="उदा. श्री गणेश इंटेरियर्स व कॉन्ट्रॅक्टर्स"]', 'श्री समर्थ इंटेरियर्स व फर्निचर');
  await page.fill('input[placeholder="उदा. रमेश मिस्त्री"]', 'गजानन सुतार');
  await page.fill('input[placeholder="98200XXXXX"]', '9822123456');
  await page.fill('textarea[placeholder="दुकान क्र., रस्ता, परिसर, शहर व पिनकोड"]', 'दुकान क्र. 5, बाणेर रोड, पुणे');
  await page.fill('input[placeholder="उदा. 98200XXXXX@okaxis"]', '9822123456@ybl');

  // Take screenshot of Business Profile screen
  await page.screenshot({ path: 'public/test_screen_profile.png', fullPage: true });
  console.log('Saved Business Profile screenshot: public/test_screen_profile.png');

  // Submit form
  await page.click('button[type="submit"]');
  await page.waitForTimeout(1000);

  // Return to Dashboard and create a quote in Dexie
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);
  await page.click('button:has-text("+ नवीन कोटेशन")');
  await page.waitForTimeout(1000);

  // Take screenshot showing saved quote in Dexie
  await page.screenshot({ path: 'public/test_screen_quote_created.png', fullPage: true });
  console.log('Saved quote created screenshot: public/test_screen_quote_created.png');

  // ==========================================
  // 2. SIMULATE AIRPLANE / OFFLINE MODE
  // ==========================================
  console.log('\nStep 3: Setting network context to OFFLINE (Airplane Mode)...');
  await context.setOffline(true);

  console.log('Step 4: Reloading http://localhost:3000 in OFFLINE mode...');
  const offlineResponse = await page.reload({ waitUntil: 'networkidle' }).catch(err => {
    console.error('Reload failed:', err);
    return null;
  });

  await page.waitForTimeout(2000);

  // Check if saved quotes and Mukta font loaded offline
  const pageTitle = await page.textContent('h1');
  const quotesCount = await page.locator('div:has-text("अमित कुमार")').count();
  const fontApplied = await page.evaluate(() => {
    const el = document.querySelector('h1');
    return el ? window.getComputedStyle(el).fontFamily : '';
  });

  console.log(`Offline Page Title: "${pageTitle}"`);
  console.log(`Saved Quote visible offline in Dexie: ${quotesCount > 0 ? 'YES' : 'NO'}`);
  console.log(`Applied font family: "${fontApplied}"`);

  await page.screenshot({ path: 'public/test_screen_offline_reloaded.png', fullPage: true });
  console.log('Saved OFFLINE reload screenshot: public/test_screen_offline_reloaded.png');

  await browser.close();

  if (quotesCount > 0) {
    console.log('\n🎉 PASS: Offline test succeeded! Dashboard opens, saved quotes load from Dexie, and Serwist caches the app shell.');
  } else {
    throw new Error('Offline reload failed to load quotes from IndexedDB');
  }
}

runOfflineTest().catch(e => {
  console.error('Offline test failed:', e);
  process.exit(1);
});
