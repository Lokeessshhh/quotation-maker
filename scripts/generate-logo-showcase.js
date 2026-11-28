const fs = require('fs');
const path = require('path');
const playwright = require('playwright');

const outDir = 'C:/Users/Samsung/.gemini/antigravity/brain/86a5859e-991f-40b9-a001-fbc402ef59fb';

// Convert image files to base64
function toBase64(filePath) {
  const fileData = fs.readFileSync(filePath);
  return `data:image/jpeg;base64,${fileData.toString('base64')}`;
}

const c1 = toBase64(path.join(outDir, 'logo_concept_1_joinery_q_1795838293740.jpg'));
const c2 = toBase64(path.join(outDir, 'logo_concept_2_monogram_floorplan_v2_1795838352345.jpg'));
const c3 = toBase64(path.join(outDir, 'logo_concept_3_isometric_pencil_v2_1795838361897.jpg'));
const c4 = toBase64(path.join(outDir, 'logo_concept_4_craft_speed_badge_v2_1795838371547.jpg'));

const concepts = [
  {
    num: '1',
    name: 'The Architectural Joinery "Q"',
    subtitle: 'Interlocking Mortise-and-Tenon Woodcraft & Drafting Ruler Tail',
    description: 'Iconic circular geometry representing structural joinery and honest craftsmanship. The tail functions as a precision architect scale ruler.',
    img: c1,
    tag: 'BEST FOR WOODCRAFT & CARPENTRY'
  },
  {
    num: '2',
    name: 'The Floor-Plan & Elevation Monogram',
    subtitle: 'Interior Blueprint Walls with Terracotta Quotation Marks',
    description: 'Minimalist architectural elevations paired with warm quotation marks and door swing arcs. Clean, intellectual, and high-end modern.',
    img: c2,
    tag: 'BEST FOR INTERIOR DESIGN STUDIOS'
  },
  {
    num: '3',
    name: 'The Isometric Interior & Drafting Pencil',
    subtitle: '3D Room Structure Crafted by Carpenter Pencil',
    description: 'Bold 3D isometric room framing in warm terracotta and cedar wood, directly drawn by a craftsman pencil. Instantly recognizable on mobile screens.',
    img: c3,
    tag: 'BEST FOR TURNKEY CONTRACTORS'
  },
  {
    num: '4',
    name: 'The Mastercraft Shield & Velocity Chisel',
    subtitle: 'Precision Beveled Timber Chisel & Trust Shield Badge',
    description: 'Dynamic geometric crest symbolizing durability, speed in generating quotes, and unwavering trust for residential & commercial projects.',
    img: c4,
    tag: 'BEST FOR COMMERCIAL CONTRACTING'
  }
];

async function run() {
  const browser = await playwright.chromium.launch({ channel: 'msedge', headless: true });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1800 } });

  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        * { box-sizing: border-box; }
        body {
          margin: 0;
          padding: 60px;
          background: #1E1613;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          color: #FAF7F2;
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .header { text-align: center; margin-bottom: 48px; max-width: 900px; }
        .pill {
          background: #9E3F1B;
          color: #FAF7F2;
          font-size: 13px;
          font-weight: 800;
          letter-spacing: 3px;
          padding: 6px 20px;
          border-radius: 999px;
          display: inline-block;
          margin-bottom: 16px;
          text-transform: uppercase;
        }
        h1 {
          font-size: 46px;
          font-weight: 800;
          letter-spacing: 0.5px;
          margin: 0 0 12px 0;
          color: #FAF7F2;
        }
        p.desc {
          font-size: 18px;
          color: #D4A373;
          margin: 0;
          line-height: 1.5;
        }
        .grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 36px;
          width: 1480px;
        }
        .card {
          background: #FAF7F2;
          border-radius: 32px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          box-shadow: 0 20px 50px rgba(0,0,0,0.5);
          border: 1px solid rgba(255,255,255,0.08);
        }
        .card-top {
          background: #F4EDE4;
          padding: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }
        .tag-badge {
          position: absolute;
          top: 20px;
          left: 20px;
          background: #9E3F1B;
          color: #FFF;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1.5px;
          padding: 5px 14px;
          border-radius: 12px;
        }
        .num-badge {
          position: absolute;
          top: 20px;
          right: 20px;
          background: #2C221E;
          color: #D4A373;
          font-size: 15px;
          font-weight: 800;
          width: 38px;
          height: 38px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .logo-img {
          width: 360px;
          height: 360px;
          object-fit: contain;
          border-radius: 24px;
          box-shadow: 0 12px 30px rgba(44,34,30,0.12);
        }
        .card-body {
          padding: 30px 32px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }
        .title {
          font-size: 24px;
          font-weight: 800;
          color: #2C221E;
          margin: 0;
        }
        .sub {
          font-size: 15px;
          font-weight: 700;
          color: #9E3F1B;
          margin: 0;
        }
        .text {
          font-size: 14px;
          color: #6C5B52;
          line-height: 1.5;
          margin-top: 6px;
        }
        .preview-bar {
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px dashed #DCCDBF;
          display: flex;
          align-items: center;
          gap: 16px;
        }
        .preview-label {
          font-size: 12px;
          font-weight: 800;
          color: #7B685E;
          letter-spacing: 1px;
          text-transform: uppercase;
        }
        .preview-icon-small {
          width: 44px;
          height: 44px;
          border-radius: 12px;
          overflow: hidden;
          box-shadow: 0 4px 10px rgba(0,0,0,0.15);
        }
        .preview-icon-small img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .preview-badge-mini {
          font-size: 13px;
          font-weight: 700;
          color: #2C221E;
          background: #EADCC9;
          padding: 6px 14px;
          border-radius: 8px;
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="pill">Exclusive Brand Identity Suite</div>
        <h1>QUOTATION APP LOGO COLLECTION</h1>
        <p class="desc">Designed specifically for Indian Interior Decorators, Woodworking Craftsmen & Civil Contractors. Choose your favorite below to update the app icon, splash screen, and PDF headers.</p>
      </div>
      <div class="grid">
        ${concepts.map(c => `
          <div class="card">
            <div class="card-top">
              <span class="tag-badge">${c.tag}</span>
              <span class="num-badge">0${c.num}</span>
              <img src="${c.img}" class="logo-img" alt="${c.name}"/>
            </div>
            <div class="card-body">
              <h3 class="title">${c.name}</h3>
              <p class="sub">${c.subtitle}</p>
              <p class="text">${c.description}</p>
              <div class="preview-bar">
                <span class="preview-label">Live App Mockup:</span>
                <div class="preview-icon-small"><img src="${c.img}"/></div>
                <div class="preview-badge-mini">PWA Home Icon (44px)</div>
                <div class="preview-badge-mini">PDF Letterhead Ready</div>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    </body>
    </html>
  `;

  await page.setContent(html);
  await page.waitForTimeout(600);
  const outPath = path.join(outDir, 'logo_showcase_all_options.png');
  await page.screenshot({ path: outPath, fullPage: true });
  console.log('Saved logo_showcase_all_options.png');

  await browser.close();
}

run();
