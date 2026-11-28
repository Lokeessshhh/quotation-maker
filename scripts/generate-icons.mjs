import { chromium } from 'playwright';
import fs from 'fs';
import path from 'path';

async function generateIcons() {
  const iconsDir = path.resolve('public', 'icons');
  if (!fs.existsSync(iconsDir)) {
    fs.mkdirSync(iconsDir, { recursive: true });
  }

  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true,
  });

  for (const size of [192, 512]) {
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body {
              width: ${size}px;
              height: ${size}px;
              display: flex;
              align-items: center;
              justify-content: center;
              background: #BC4B22;
              border-radius: ${Math.round(size * 0.22)}px;
              font-family: sans-serif;
            }
            .content {
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              color: #FFFFFF;
            }
            svg {
              width: ${Math.round(size * 0.55)}px;
              height: ${Math.round(size * 0.55)}px;
              fill: none;
              stroke: #FFFFFF;
              stroke-width: 2.2;
              stroke-linecap: round;
              stroke-linejoin: round;
            }
          </style>
        </head>
        <body>
          <div class="content">
            <svg viewBox="0 0 24 24">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
              <polyline points="14 2 14 8 20 8"></polyline>
              <line x1="16" y1="13" x2="8" y2="13"></line>
              <line x1="16" y1="17" x2="8" y2="17"></line>
              <polyline points="10 9 9 9 8 9"></polyline>
            </svg>
          </div>
        </body>
      </html>
    `;
    await page.setContent(html);
    await page.screenshot({ path: path.join(iconsDir, `icon-${size}.png`) });
    await page.close();
  }

  await browser.close();
  console.log('Icons generated successfully!');
}

generateIcons().catch(console.error);
