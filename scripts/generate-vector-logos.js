const fs = require('fs');
const path = require('path');
const playwright = require('playwright');

const outDir = 'C:/Users/Samsung/.gemini/antigravity/brain/86a5859e-991f-40b9-a001-fbc402ef59fb';

const logos = [
  {
    id: 'logo_option_1_architect_q',
    title: 'Option 1: The Blueprint "Q" Monogram',
    subtitle: 'Architectural Drafting & Interior Precision',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
      <rect width="800" height="800" fill="#FAF7F2" rx="60"/>
      <!-- Blueprint grid subtle background -->
      <g stroke="#EADCC9" stroke-width="1.5" opacity="0.45">
        <line x1="150" y1="150" x2="650" y2="150" stroke-dasharray="6,6"/>
        <line x1="150" y1="250" x2="650" y2="250" stroke-dasharray="6,6"/>
        <line x1="150" y1="350" x2="650" y2="350" stroke-dasharray="6,6"/>
        <line x1="150" y1="450" x2="650" y2="450" stroke-dasharray="6,6"/>
        <line x1="150" y1="550" x2="650" y2="550" stroke-dasharray="6,6"/>
        <line x1="250" y1="100" x2="250" y2="600" stroke-dasharray="6,6"/>
        <line x1="400" y1="100" x2="400" y2="600" stroke-dasharray="6,6"/>
        <line x1="550" y1="100" x2="550" y2="600" stroke-dasharray="6,6"/>
      </g>
      <!-- Outer Geometric Ring -->
      <circle cx="380" cy="330" r="160" fill="none" stroke="#9E3F1B" stroke-width="36" stroke-linecap="round" stroke-dasharray="920" stroke-dashoffset="110"/>
      <!-- Inner Blueprint Core & Bevel -->
      <rect x="310" y="260" width="140" height="140" rx="24" fill="#2C221E" transform="rotate(45, 380, 330)"/>
      <rect x="335" y="285" width="90" height="90" rx="16" fill="#FAF7F2" transform="rotate(45, 380, 330)"/>
      <circle cx="380" cy="330" r="20" fill="#C88A36"/>
      <!-- Tail: Architect Triangle / Chisel Angle -->
      <path d="M 480 430 L 600 550 L 530 570 L 435 475 Z" fill="#C88A36"/>
      <path d="M 505 455 L 600 550 L 530 570 Z" fill="#9E3F1B" opacity="0.85"/>
      <!-- Measurement tick marks on tail -->
      <line x1="475" y1="445" x2="495" y2="425" stroke="#FAF7F2" stroke-width="4" stroke-linecap="round"/>
      <line x1="505" y1="475" x2="525" y2="455" stroke="#FAF7F2" stroke-width="4" stroke-linecap="round"/>
      <line x1="535" y1="505" x2="555" y2="485" stroke="#FAF7F2" stroke-width="4" stroke-linecap="round"/>
      <!-- Brand Name -->
      <text x="400" y="655" font-family="'Segoe UI', Roboto, sans-serif" font-size="42" font-weight="800" fill="#2C221E" text-anchor="middle" letter-spacing="6">QUOTATION</text>
      <text x="400" y="695" font-family="'Segoe UI', Roboto, sans-serif" font-size="18" font-weight="600" fill="#9E3F1B" text-anchor="middle" letter-spacing="8">INTERIOR • CONTRACTING</text>
    </svg>`
  },
  {
    id: 'logo_option_2_craftsman_joinery',
    title: 'Option 2: The Master Joinery Emblem',
    subtitle: 'Interlocking Woodcraft & Structural Integrity',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
      <rect width="800" height="800" fill="#FAF7F2" rx="60"/>
      <!-- Hexagonal Shield Outline -->
      <polygon points="400,120 620,247 620,503 400,630 180,503 180,247" fill="none" stroke="#EADCC9" stroke-width="8"/>
      <polygon points="400,140 600,255 600,490 400,605 200,490 200,255" fill="#F3ECE1"/>
      <!-- 3D Interlocking Timber / Joint Blocks -->
      <!-- Top Left Facet: Terracotta -->
      <polygon points="400,165 400,375 220,480 220,270" fill="#9E3F1B"/>
      <!-- Top Right Facet: Golden Amber Wood -->
      <polygon points="400,165 580,270 580,480 400,375" fill="#C88A36"/>
      <!-- Bottom Interlocking Joint: Deep Walnut -->
      <polygon points="400,375 580,480 400,580 220,480" fill="#2C221E"/>
      <!-- Inset Geometric Mortise/Tenon Slot (The 'Q' notch) -->
      <polygon points="400,310 450,340 450,420 400,390" fill="#FAF7F2" opacity="0.9"/>
      <polygon points="400,390 450,420 400,450 350,420" fill="#FAF7F2" opacity="0.75"/>
      <!-- Compass pivot pin -->
      <circle cx="400" cy="375" r="14" fill="#FAF7F2" stroke="#C88A36" stroke-width="4"/>
      <!-- Dynamic tail cutting through bottom right -->
      <polygon points="510,440 640,520 620,560 490,480" fill="#9E3F1B"/>
      <circle cx="630" cy="540" r="8" fill="#C88A36"/>
      <!-- Typography -->
      <text x="400" y="675" font-family="'Segoe UI', Roboto, sans-serif" font-size="40" font-weight="800" fill="#2C221E" text-anchor="middle" letter-spacing="6">KRAFT • QUOTE</text>
      <text x="400" y="715" font-family="'Segoe UI', Roboto, sans-serif" font-size="18" font-weight="600" fill="#C88A36" text-anchor="middle" letter-spacing="7">MASTER WOODCRAFT &amp; BUILD</text>
    </svg>`
  },
  {
    id: 'logo_option_3_elevation_ruler',
    title: 'Option 3: Elevation & Scale Ruler',
    subtitle: 'Modern Architectural Elevation & Estimate Symbol',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
      <rect width="800" height="800" fill="#FAF7F2" rx="60"/>
      <circle cx="400" cy="350" r="210" fill="#F3ECE1"/>
      <!-- Modern Architectural Roofline / Gable Elevation -->
      <path d="M 230 430 L 400 230 L 570 430" fill="none" stroke="#9E3F1B" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Architect Triangular Scale Ruler Notch Inside -->
      <path d="M 320 430 L 400 330 L 480 430 Z" fill="#C88A36" opacity="0.9"/>
      <rect x="375" y="370" width="50" height="60" fill="#FAF7F2" rx="4"/>
      <!-- Scale Ruler Graduations across base -->
      <line x1="210" y1="470" x2="590" y2="470" stroke="#2C221E" stroke-width="16" stroke-linecap="round"/>
      <line x1="260" y1="470" x2="260" y2="495" stroke="#2C221E" stroke-width="6" stroke-linecap="round"/>
      <line x1="310" y1="470" x2="310" y2="510" stroke="#2C221E" stroke-width="6" stroke-linecap="round"/>
      <line x1="360" y1="470" x2="360" y2="495" stroke="#2C221E" stroke-width="6" stroke-linecap="round"/>
      <line x1="400" y1="470" x2="400" y2="520" stroke="#9E3F1B" stroke-width="8" stroke-linecap="round"/>
      <line x1="440" y1="470" x2="440" y2="495" stroke="#2C221E" stroke-width="6" stroke-linecap="round"/>
      <line x1="490" y1="470" x2="490" y2="510" stroke="#2C221E" stroke-width="6" stroke-linecap="round"/>
      <line x1="540" y1="470" x2="540" y2="495" stroke="#2C221E" stroke-width="6" stroke-linecap="round"/>
      <!-- Floating Crest Symbol -->
      <path d="M 370 170 Q 400 130 430 170 Q 400 200 370 170" fill="#C88A36"/>
      <!-- Typography -->
      <text x="400" y="645" font-family="'Segoe UI', Roboto, sans-serif" font-size="44" font-weight="800" fill="#2C221E" text-anchor="middle" letter-spacing="5">ESTIMARK</text>
      <text x="400" y="685" font-family="'Segoe UI', Roboto, sans-serif" font-size="18" font-weight="600" fill="#9E3F1B" text-anchor="middle" letter-spacing="7">ARCHITECTURAL QUOTATIONS</text>
    </svg>`
  },
  {
    id: 'logo_option_4_golden_caliper',
    title: 'Option 4: The Golden Caliper & Compass',
    subtitle: 'Luxury Minimalism & Precision Engineering',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800" width="800" height="800">
      <rect width="800" height="800" fill="#FAF7F2" rx="60"/>
      <!-- Luxury Double Ring with Open Arc -->
      <circle cx="400" cy="340" r="180" fill="none" stroke="#2C221E" stroke-width="12" stroke-dasharray="700 80" stroke-dashoffset="30" stroke-linecap="round"/>
      <circle cx="400" cy="340" r="140" fill="none" stroke="#C88A36" stroke-width="8" stroke-linecap="round"/>
      <!-- Central Caliper Arms forming abstract 'Q' -->
      <path d="M 320 230 C 400 210, 480 230, 480 340 C 480 430, 400 460, 350 440 L 490 580" fill="none" stroke="#9E3F1B" stroke-width="32" stroke-linecap="round" stroke-linejoin="round"/>
      <!-- Precision Caliper Pivot Pin -->
      <circle cx="400" cy="225" r="26" fill="#FAF7F2" stroke="#2C221E" stroke-width="10"/>
      <circle cx="400" cy="225" r="10" fill="#C88A36"/>
      <!-- Foundation Diamond / Gem -->
      <polygon points="400,300 440,340 400,380 360,340" fill="#C88A36"/>
      <circle cx="400" cy="340" r="8" fill="#FAF7F2"/>
      <!-- Diagonal Dynamic Tail with measuring notch -->
      <line x1="450" y1="540" x2="525" y2="540" stroke="#2C221E" stroke-width="10" stroke-linecap="round"/>
      <!-- Typography -->
      <text x="400" y="655" font-family="'Segoe UI', Roboto, sans-serif" font-size="42" font-weight="800" fill="#2C221E" text-anchor="middle" letter-spacing="6">PRIMEQUOTE</text>
      <text x="400" y="695" font-family="'Segoe UI', Roboto, sans-serif" font-size="18" font-weight="600" fill="#9E3F1B" text-anchor="middle" letter-spacing="8">INTERIORS • CARPENTRY</text>
    </svg>`
  }
];

async function run() {
  const browser = await playwright.chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1600 } });

  for (const item of logos) {
    const svgPath = path.join(outDir, `${item.id}.svg`);
    const pngPath = path.join(outDir, `${item.id}.png`);
    fs.writeFileSync(svgPath, item.svg, 'utf8');

    await page.setContent(`
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { margin: 0; padding: 0; background: #EADCC9; display: flex; align-items: center; justify-content: center; height: 100vh; }
          .container { width: 800px; height: 800px; box-shadow: 0 20px 50px rgba(44,34,30,0.15); border-radius: 60px; overflow: hidden; }
        </style>
      </head>
      <body>
        <div class="container">${item.svg}</div>
      </body>
      </html>
    `);
    await page.waitForTimeout(400);
    const element = await page.locator('.container');
    await element.screenshot({ path: pngPath, type: 'png' });
    console.log(`Rendered ${item.id}.png`);
  }

  // Generate showcase comparison
  const showcaseHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        * { box-sizing: border-box; }
        body {
          margin: 0;
          padding: 60px;
          background: #231B17;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: #FAF7F2;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
        }
        .header { text-align: center; margin-bottom: 50px; }
        .badge {
          background: #9E3F1B;
          color: #FAF7F2;
          padding: 8px 24px;
          border-radius: 999px;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: 3px;
          text-transform: uppercase;
          display: inline-block;
          margin-bottom: 16px;
        }
        h1 { margin: 0 0 10px 0; font-size: 46px; font-weight: 800; letter-spacing: 1px; color: #FAF7F2; }
        p.subtitle { margin: 0; font-size: 20px; color: #D4A373; letter-spacing: 0.5px; }
        .grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 40px;
          width: 1400px;
        }
        .card {
          background: #FAF7F2;
          border-radius: 36px;
          padding: 36px;
          display: flex;
          flex-direction: column;
          align-items: center;
          box-shadow: 0 25px 60px rgba(0,0,0,0.45);
          position: relative;
        }
        .card-tag {
          position: absolute;
          top: 24px;
          left: 28px;
          background: #F3ECE1;
          color: #9E3F1B;
          padding: 6px 18px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 800;
          letter-spacing: 1.5px;
          border: 1px solid #E5D5C0;
        }
        .logo-wrap {
          width: 460px;
          height: 460px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 15px;
        }
        .card-info {
          text-align: center;
          margin-top: 20px;
          border-top: 2px solid #EADCC9;
          padding-top: 20px;
          width: 100%;
        }
        .card-title { font-size: 24px; font-weight: 800; color: #2C221E; margin-bottom: 6px; }
        .card-desc { font-size: 15px; font-weight: 600; color: #7B685E; }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="badge">Brand Identity Collection</div>
        <h1>QUOTATION APP LOGO CONCEPTS</h1>
        <p class="subtitle">Curated for Interior Design, Woodworking, and Contracting Excellence</p>
      </div>
      <div class="grid">
        ${logos.map((l, idx) => `
          <div class="card">
            <div class="card-tag">OPTION ${idx + 1}</div>
            <div class="logo-wrap">${l.svg}</div>
            <div class="card-info">
              <div class="card-title">${l.title}</div>
              <div class="card-desc">${l.subtitle}</div>
            </div>
          </div>
        `).join('')}
      </div>
    </body>
    </html>
  `;

  await page.setContent(showcaseHtml);
  await page.waitForTimeout(500);
  const showcasePath = path.join(outDir, 'logo_showcase_comparison.png');
  await page.screenshot({ path: showcasePath, fullPage: true });
  console.log('Saved logo_showcase_comparison.png');

  await browser.close();
}

run();
