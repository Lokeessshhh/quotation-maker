import fs from 'fs';
import { chromium } from 'playwright';

const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8">
<style>
  @font-face {
    font-family: 'Mukta';
    src: url('/fonts/Mukta-Regular.ttf') format('truetype');
  }
  .mukta { font-family: 'Mukta', sans-serif; font-size: 28px; margin: 10px 0; }
  .system { font-family: sans-serif; font-size: 28px; margin: 10px 0; }
</style>
</head>
<body style="padding: 20px;">
  <h3>Testing in Mukta:</h3>
  <div class="mukta">1. Direct U+0972: \u0972 -> व्हॉट्स\u0972प</div>
  <div class="mukta">2. Decomposed U+0905 + U+0945: \u0905\u0945 -> व्हॉट्स\u0905\u0945प</div>
  <div class="mukta">3. Direct \u0972: \u0972डव्हान्स (ॲडव्हान्स)</div>
  <div class="mukta">4. Decomposed: \u0905\u0945डव्हान्स (अॅडव्हान्स)</div>

  <h3>Testing in Nirmala UI / Arial / Sans-serif:</h3>
  <div class="system">1. Direct U+0972: \u0972 -> व्हॉट्स\u0972प</div>
  <div class="system">2. Decomposed U+0905 + U+0945: \u0905\u0945 -> व्हॉट्स\u0905\u0945प</div>
</body>
</html>`;

fs.writeFileSync('public/test-glyph-visual.html', html);

import path from 'path';

async function main() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true
  });
  const page = await browser.newPage();
  const filePath = path.resolve('public/test-glyph-visual.html');
  await page.goto(`file://${filePath}`);
  await page.waitForTimeout(500);
  await page.screenshot({ path: 'public/glyph-visual-test.png' });
  await browser.close();
  console.log('Saved public/glyph-visual-test.png');
}

main().catch(console.error);
