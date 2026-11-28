import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

async function testPoppinsBase64() {
  const fontB64 = fs.readFileSync('public/fonts/poppins-devanagari-400-normal.woff2').toString('base64');
  const latinB64 = fs.readFileSync('public/fonts/poppins-latin-400-normal.woff2').toString('base64');

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        @font-face {
          font-family: 'Poppins';
          font-style: normal;
          font-weight: 400;
          src: url('data:font/woff2;base64,${fontB64}') format('woff2');
          unicode-range: U+0900-097F, U+20B9;
        }
        @font-face {
          font-family: 'Poppins';
          font-style: normal;
          font-weight: 400;
          src: url('data:font/woff2;base64,${latinB64}') format('woff2');
          unicode-range: U+0000-00FF, U+2000-206F;
        }
        body {
          font-family: 'Poppins', sans-serif;
          background: #F5EEE3;
          color: #2A2018;
          padding: 24px;
        }
        .box {
          background: #FFFAF2;
          border: 1px solid #DDD0BC;
          padding: 16px;
          border-radius: 20px;
          margin-bottom: 16px;
        }
        .large { font-size: 36px; line-height: 1.4; font-weight: 400; }
        .regular { font-size: 18px; line-height: 1.6; }
      </style>
    </head>
    <body>
      <div class="box">
        <div class="large">ॲ U+0972 Test</div>
        <div class="large">ॲडव्होकेट राजेश साने</div>
        <div class="large">50% ॲडव्हान्स (₹26,43,200)</div>
      </div>
      <div class="box">
        <div class="regular">मराठी: कामाची सुरुवात 50% ॲडव्हान्स मिळाल्यावरच होईल.</div>
        <div class="regular">English: ₹1,400 / sqft | 10'0" × 8'0" (80 sqft)</div>
        <div class="regular">Hinglish: Kaam advance payment milne ke baad hi shuru hoga.</div>
        <div class="regular">Hindi: कोटेशन दस्तावेज़ | ₹ 26,43,200</div>
      </div>
    </body>
    </html>
  `;

  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true,
  });
  const page = await browser.newPage({ viewport: { width: 390, height: 600 } });
  await page.setContent(html, { waitUntil: 'load' });
  await page.waitForTimeout(500);

  const bbox = await page.locator('.large').first().boundingBox();
  console.log('Bounding box:', bbox);

  await page.screenshot({ path: 'public/proof_poppins_glyph_test.png' });
  fs.copyFileSync(
    'public/proof_poppins_glyph_test.png',
    path.join('C:\\Users\\Samsung\\.gemini\\antigravity\\brain\\86a5859e-991f-40b9-a001-fbc402ef59fb', 'proof_poppins_glyph_test.png')
  );
  console.log('Saved test screenshot to public/proof_poppins_glyph_test.png');
  await browser.close();
}

testPoppinsBase64().catch(console.error);
