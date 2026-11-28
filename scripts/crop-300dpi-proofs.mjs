import fs from 'fs';
import * as mupdf from 'mupdf';
import { chromium } from 'playwright';

async function generate300DpiProofs() {
  console.log('Generating 300 DPI Whole-Line Proofs for Devanagari Glyphs from public/pdf_proof_marathi.pdf...');

  const mrPdfPath = 'public/pdf_proof_marathi.pdf';
  if (!fs.existsSync(mrPdfPath)) {
    throw new Error('public/pdf_proof_marathi.pdf not found');
  }

  // Render to 300 DPI PNG using mupdf: scale = 300 / 72 = 4.166667
  const dpiScale = 300 / 72;
  const docMr = mupdf.Document.openDocument(fs.readFileSync(mrPdfPath), 'application/pdf');
  const pageMr = docMr.loadPage(0);
  const pixmapMr = pageMr.toPixmap(mupdf.Matrix.scale(dpiScale, dpiScale), mupdf.ColorSpace.DeviceRGB, false);
  const pagePngPath = 'public/pdf_proof_marathi_300dpi.png';
  fs.writeFileSync(pagePngPath, pixmapMr.asPNG());
  console.log('Saved 300 DPI full page image (2481x3508):', pagePngPath);

  // Find exact vertical & horizontal text positions from mupdf
  const clientSearch = pageMr.search('ग्राहक:');
  const termsSearch = pageMr.search('सुरुवात');
  const advanceSearch = pageMr.search('ॲडव्हान्स (50%):');

  console.log('Client search rect pt:', clientSearch[0][0]);
  console.log('Terms search rect pt:', termsSearch[0][0]);
  console.log('Advance search rect pt:', advanceSearch[0][0]);

  const clientRect = clientSearch[0][0];
  const termsRect = termsSearch[0][0];
  const advanceRect = advanceSearch[0][0];

  // Convert points to 300 DPI pixels with generous margins for WHOLE lines
  const crops = [
    {
      name: 'client_name',
      filename: 'public/proof_crop_300dpi_client_name.png',
      // Client line: left padding to capture full width
      x: 100,
      y: Math.floor((clientRect[1] - 8) * dpiScale),
      width: 1700,
      height: Math.floor(34 * dpiScale),
      title: 'Full Client Line (ग्राहक: ॲडव्होकेट राजेश साने (ॲडव्होकेट))',
    },
    {
      name: 'terms',
      filename: 'public/proof_crop_300dpi_terms.png',
      // Terms line: full line across terms box
      x: 100,
      y: Math.floor((termsRect[1] - 8) * dpiScale),
      width: 1250,
      height: Math.floor(30 * dpiScale),
      title: 'Full Marathi Terms Line (• कामाची सुरुवात 50% ॲडव्हान्स मिळाल्यावरच होईल.)',
    },
    {
      name: 'advance_label',
      filename: 'public/proof_crop_300dpi_advance_label.png',
      // Advance label in totals column
      x: Math.floor((advanceRect[0] - 15) * dpiScale),
      y: Math.floor((advanceRect[1] - 8) * dpiScale),
      width: Math.floor((565 - advanceRect[0] + 15) * dpiScale),
      height: Math.floor(30 * dpiScale),
      title: 'Full Marathi Totals Advance Label (ॲडव्हान्स (50%): ₹50,907)',
    },
  ];

  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true,
  });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const base64Img = fs.readFileSync(pagePngPath).toString('base64');

  for (const c of crops) {
    await page.setContent(`
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { margin: 0; padding: 24px; background: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; }
            .card {
              display: inline-block;
              background: #ffffff;
              padding: 20px;
              border-radius: 12px;
              box-shadow: 0 4px 14px rgba(0,0,0,0.08);
              border: 1px solid #e2e8f0;
            }
            .title {
              font-size: 14px;
              font-weight: 700;
              color: #1e293b;
              margin-bottom: 14px;
            }
            canvas {
              display: block;
              border: 1px solid #cbd5e1;
              border-radius: 8px;
              background: #ffffff;
            }
          </style>
        </head>
        <body>
          <div id="capture-card" class="card">
            <div class="title">${c.title} — 300 DPI Clean Whole-Line Proof</div>
            <canvas id="crop-canvas" width="${c.width}" height="${c.height}"></canvas>
          </div>
          <script>
            const canvas = document.getElementById('crop-canvas');
            const ctx = canvas.getContext('2d');
            const img = new Image();
            img.onload = () => {
              ctx.drawImage(img, ${c.x}, ${c.y}, ${c.width}, ${c.height}, 0, 0, ${c.width}, ${c.height});
              window.__DRAWN = true;
            };
            img.src = "data:image/png;base64,${base64Img}";
          </script>
        </body>
      </html>
    `);

    await page.waitForFunction(() => window.__DRAWN === true);
    await page.waitForTimeout(200);

    const card = await page.$('#capture-card');
    await card.screenshot({ path: c.filename });
    console.log(`Saved: ${c.filename} (${c.width}x${c.height})`);

    // Also mirror to proof_crop_3x_* for backwards compatibility
    if (c.name === 'client_name') {
      fs.copyFileSync(c.filename, 'public/proof_crop_3x_client_name.png');
    } else if (c.name === 'terms') {
      fs.copyFileSync(c.filename, 'public/proof_crop_3x_terms.png');
    } else if (c.name === 'advance_label') {
      fs.copyFileSync(c.filename, 'public/proof_crop_3x_advance_label.png');
    }
  }

  await browser.close();
  console.log('🎉 ALL 300 DPI WHOLE-LINE GLYPH CROPS GENERATED CLEANLY!');
}

generate300DpiProofs().catch(console.error);
