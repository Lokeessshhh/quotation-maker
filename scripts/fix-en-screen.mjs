import { chromium } from 'playwright';

async function fixEnglishDashboard() {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true
  });
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true });
  const p = await ctx.newPage();
  await p.goto('http://localhost:3000', { waitUntil: 'load' });
  await p.click('button:has-text("English")');
  await p.waitForTimeout(600);
  await p.screenshot({ path: 'public/screen_mobile_dashboard_en.png' });
  await browser.close();
}
fixEnglishDashboard();
