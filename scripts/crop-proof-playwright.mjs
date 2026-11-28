import { chromium } from 'playwright';
import fs from 'fs';

async function cropProofs() {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true,
  });

  const page = await browser.newPage();

  const mrBase64 = fs.readFileSync('public/pdf_proof_marathi_page1.png').toString('base64');
  const hiBase64 = fs.readFileSync('public/pdf_proof_hindi_page1.png').toString('base64');

  // 1. Marathi Client Name Crop
  // Client box in Marathi PDF: left: -50px, top: -215px
  await page.setContent(`
    <html>
      <body style="margin: 0; padding: 20px; background: #f8fafc;">
        <div id="crop" style="width: 750px; height: 110px; overflow: hidden; position: relative; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px;">
          <img src="data:image/png;base64,${mrBase64}" style="position: absolute; left: -50px; top: -215px; width: 1190px;" />
        </div>
      </body>
    </html>
  `);
  await page.waitForTimeout(400);
  const clientBox = await page.$('#crop');
  await clientBox.screenshot({ path: 'public/proof_crop_client_name.png' });
  console.log('Saved: public/proof_crop_client_name.png');

  // 2. Marathi Terms Crop
  await page.setContent(`
    <html>
      <body style="margin: 0; padding: 20px; background: #f8fafc;">
        <div id="crop" style="width: 580px; height: 180px; overflow: hidden; position: relative; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px;">
          <img src="data:image/png;base64,${mrBase64}" style="position: absolute; left: -50px; top: -570px; width: 1190px;" />
        </div>
      </body>
    </html>
  `);
  await page.waitForTimeout(400);
  const termsBox = await page.$('#crop');
  await termsBox.screenshot({ path: 'public/proof_crop_marathi_terms.png' });
  console.log('Saved: public/proof_crop_marathi_terms.png');

  // 3. Hindi Totals Crop
  await page.setContent(`
    <html>
      <body style="margin: 0; padding: 20px; background: #f8fafc;">
        <div id="crop" style="width: 500px; height: 260px; overflow: hidden; position: relative; background: #fff; border: 1px solid #e2e8f0; border-radius: 8px;">
          <img src="data:image/png;base64,${hiBase64}" style="position: absolute; left: -640px; top: -580px; width: 1190px;" />
        </div>
      </body>
    </html>
  `);
  await page.waitForTimeout(400);
  const totalsBox = await page.$('#crop');
  await totalsBox.screenshot({ path: 'public/proof_crop_hindi_totals.png' });
  console.log('Saved: public/proof_crop_hindi_totals.png');

  await browser.close();
  console.log('All crops generated successfully!');
}

cropProofs().catch(console.error);
