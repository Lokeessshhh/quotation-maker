import fs from 'fs';
import path from 'path';
import * as mupdf from 'mupdf';
import { chromium } from 'playwright';

const ARTIFACT_DIR = 'C:/Users/Samsung/.gemini/antigravity/brain/86a5859e-991f-40b9-a001-fbc402ef59fb';

function copyToArtifact(srcPath, destName) {
  try {
    const dest = path.join(ARTIFACT_DIR, destName);
    fs.copyFileSync(srcPath, dest);
    console.log(`Copied artifact: ${destName}`);
  } catch (err) {
    console.warn(`Artifact copy error for ${destName}:`, err.message);
  }
}

// Render PDF buffer to 300 DPI PNG via MuPDF
function renderPdfPageTo300Dpi(pdfBuffer, pageIndex, outPngPath) {
  const doc = mupdf.Document.openDocument(pdfBuffer, 'application/pdf');
  const page = doc.loadPage(pageIndex);
  const scale = 300 / 72; // 4.166667
  const pixmap = page.toPixmap(mupdf.Matrix.scale(scale, scale), mupdf.ColorSpace.DeviceRGB, false);
  const pngBuffer = pixmap.asPNG();
  fs.writeFileSync(outPngPath, pngBuffer);
  return { doc, page };
}

// Verify structured text for forbidden tokens & solo pipes
function verifyStructuredText(page, label) {
  const textObj = page.toStructuredText().asJSON();
  const rawText = JSON.stringify(textObj);

  const forbidden = ['undefined', 'NaN', 'null'];
  for (const f of forbidden) {
    if (rawText.includes(`"${f}"`) || rawText.includes(` ${f} `)) {
      throw new Error(`❌ Forbidden string "${f}" found in ${label}!`);
    }
  }

  const parsed = JSON.parse(rawText);
  if (parsed.blocks) {
    for (const b of parsed.blocks) {
      if (b.lines) {
        for (const l of b.lines) {
          const lineText = (l.spans || []).map((s) => s.text).join('').trim();
          if (lineText === '|') {
            throw new Error(`❌ Isolated "|" alone on a line found in ${label}!`);
          }
        }
      }
    }
  }
  console.log(`  ✓ Scan passed for ${label}: No forbidden strings, no solo "|"`);
}

async function runPage7Audit() {
  console.log('\n======================================================');
  console.log('📱 AUDITING PAGE 7: REAL PDF RENDERS (PLAYWRIGHT + MUPDF 300 DPI)');
  console.log('======================================================\n');

  const outDir = path.resolve('public/pdf_audit');
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    acceptDownloads: true,
  });

  const page = await context.newPage();
  await context.addInitScript(() => {
    localStorage.setItem('app_language', 'en');
  });

  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  const sampleLogo =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const longMarathiName = 'शिवशक्ती इंटीरियर्स, फर्निचर & डेकोरेटर्स प्रायव्हेट लिमिटेड (महाराष्ट्र)';

  // Helper to download real PDF for a quote
  async function downloadAndRenderQuote(quoteData, profileData, filePrefix, pageCountExpected = 1) {
    // 1. Write to DB
    await page.evaluate(async ({ quoteData, profileData }) => {
      await window.__db.businessProfile.put(profileData);
      await window.__db.quotations.put(quoteData);
    }, { quoteData, profileData });

    // 2. Navigate to preview
    await page.goto(`http://localhost:3000/quote/${quoteData.id}/preview`, { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('img[data-testid="pdf-page-image-0"]', { timeout: 25000 });
    await page.waitForTimeout(500);

    // 3. Download real PDF
    const downloadPromise = page.waitForEvent('download');
    await page.click('button[data-testid="download-pdf-btn"]');
    const download = await downloadPromise;

    const pdfPath = path.join(outDir, `${filePrefix}.pdf`);
    await download.saveAs(pdfPath);
    const pdfBuf = fs.readFileSync(pdfPath);

    // 4. Load with MuPDF & render pages to 300 DPI PNG
    const doc = mupdf.Document.openDocument(pdfBuf, 'application/pdf');
    const pages = doc.countPages();
    console.log(`[${filePrefix}] Pages: ${pages} (expected >= ${pageCountExpected}), Size: ${pdfBuf.length} bytes`);

    if (pages < pageCountExpected) {
      throw new Error(`❌ Expected at least ${pageCountExpected} page(s), got ${pages}!`);
    }

    for (let p = 0; p < pages; p++) {
      const pngPath = path.join(outDir, `${filePrefix}_p${p + 1}.png`);
      const pageObj = doc.loadPage(p);
      const scale = 300 / 72;
      const pixmap = pageObj.toPixmap(mupdf.Matrix.scale(scale, scale), mupdf.ColorSpace.DeviceRGB, false);
      fs.writeFileSync(pngPath, pixmap.asPNG());

      verifyStructuredText(pageObj, `${filePrefix} (Page ${p + 1})`);
      copyToArtifact(pngPath, `${filePrefix}_p${p + 1}.png`);
    }
  }

  // ------------------------------------------------------------------
  // 1. All 6 Header Templates with 3 Key Accent Colors
  // ------------------------------------------------------------------
  console.log('\n--- 1. Testing All 6 Header Templates across 3 Accent Colors ---');
  const templateConfig = [
    { tpl: 't1', color: '#8C3D2B', colorName: 'terracotta' },
    { tpl: 't2', color: '#1B6B43', colorName: 'forestgreen' },
    { tpl: 't3', color: '#1e3a8a', colorName: 'royalblue' },
    { tpl: 't4', color: '#8C3D2B', colorName: 'terracotta' },
    { tpl: 't5', color: '#1B6B43', colorName: 'forestgreen' },
    { tpl: 't6', color: '#1e3a8a', colorName: 'royalblue' },
  ];

  for (const { tpl, color, colorName } of templateConfig) {
    const qId = `quote-p7-${tpl}-${colorName}`;
    const quote = {
      id: qId,
      quoteNumber: `QT-2026-${tpl.toUpperCase()}`,
      headerTemplateId: tpl,
      headerAccentColor: color,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      validTill: Date.now() + 15 * 86400000,
      status: 'draft',
      pdfLanguage: 'mr',
      client: { name: 'राजेश साने (ॲडव्होकेट)', phone: '9820011223', siteAddress: 'दादर पश्चिम, मुंबई' },
      visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
      sections: [
        {
          id: `sec-${tpl}`,
          name: 'लिव्हिंग रूम',
          order: 1,
          subtotalInPaise: 5000000,
          rows: [
            {
              id: `row-${tpl}`,
              order: 1,
              description: 'टीव्ही युनिट (सागवानी लाकूड व ॲक्रेलिक फिनिश)',
              unit: 'sqft',
              length: { raw: "10'0\"", totalInches: 120, feet: 10 },
              heightBreadth: { raw: "5'0\"", totalInches: 60, feet: 5 },
              calculatedArea: 50,
              rateInPaise: 100000,
              amountInPaise: 5000000,
            },
          ],
        },
      ],
      subtotalInPaise: 5000000,
      discountType: 'percentage',
      discountValue: 0,
      discountInPaise: 0,
      gstEnabled: true,
      gstRate: 18,
      gstInPaise: 900000,
      grandTotalInPaise: 5900000,
      advancePercentage: 50,
      advanceAmountInPaise: 2950000,
      termsAndConditions: ['कामाची सुरुवात ५०% ॲडव्हान्स मिळाल्यावरच होईल.'],
    };

    const profile = {
      id: 'primary_profile',
      businessName: longMarathiName,
      contractorName: 'अनिल गवळी',
      phone: '9820098200',
      secondaryPhone: '9811002233',
      address: 'दुकान क्र. 5, गोरेगाव, मुंबई',
      gstNumber: '27AAAAA0000A1Z5',
      logoBase64: sampleLogo,
      upiId: '9820098200@okaxis',
      headerAccentColor: color,
      headerTemplateId: tpl,
      defaultValidityDays: 15,
    };

    await downloadAndRenderQuote(quote, profile, `proof_p7_${tpl}_${colorName}`, 1);
  }

  // ------------------------------------------------------------------
  // 2. All 4 Languages: EN, Hinglish, HI, MR
  // ------------------------------------------------------------------
  console.log('\n--- 2. Testing All 4 Languages (EN, Hinglish, HI, MR) ---');
  const languages = ['en', 'hinglish', 'hi', 'mr'];
  for (const lang of languages) {
    const qId = `quote-p7-lang-${lang}`;
    const quote = {
      id: qId,
      quoteNumber: `QT-LANG-${lang.toUpperCase()}`,
      headerTemplateId: 't1',
      headerAccentColor: '#8C3D2B',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      validTill: Date.now() + 15 * 86400000,
      status: 'draft',
      pdfLanguage: lang,
      client: { name: 'Rajesh Sane', phone: '9820011223', siteAddress: 'Dadar West, Mumbai' },
      visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
      sections: [
        {
          id: `sec-${lang}`,
          name: 'Living Room',
          order: 1,
          subtotalInPaise: 3000000,
          rows: [
            {
              id: `row-${lang}`,
              order: 1,
              description: 'TV Unit with LED Paneling',
              unit: 'sqft',
              length: { raw: "10'0\"", totalInches: 120, feet: 10 },
              heightBreadth: { raw: "3'0\"", totalInches: 36, feet: 3 },
              calculatedArea: 30,
              rateInPaise: 100000,
              amountInPaise: 3000000,
            },
          ],
        },
      ],
      subtotalInPaise: 3000000,
      discountType: 'percentage',
      discountValue: 0,
      discountInPaise: 0,
      gstEnabled: true,
      gstRate: 18,
      gstInPaise: 540000,
      grandTotalInPaise: 3540000,
      advancePercentage: 50,
      advanceAmountInPaise: 1770000,
      termsAndConditions: [],
    };

    const profile = {
      id: 'primary_profile',
      businessName: 'Shivshakti Interiors & Decorators',
      contractorName: 'Anil Gawli',
      phone: '9820098200',
      address: 'Shop 5, Goregaon West, Mumbai',
      headerAccentColor: '#8C3D2B',
      headerTemplateId: 't1',
      defaultValidityDays: 15,
    };

    await downloadAndRenderQuote(quote, profile, `proof_p7_lang_${lang}`, 1);
  }

  // ------------------------------------------------------------------
  // 3. Multi-Page Quotation (40+ rows across 3 sections)
  // ------------------------------------------------------------------
  console.log('\n--- 3. Testing Multi-Page Quotation (45 rows across 3 sections) ---');
  const sec1 = [];
  const sec2 = [];
  const sec3 = [];

  for (let i = 1; i <= 15; i++) {
    sec1.push({
      id: `r-mp-s1-${i}`,
      order: i,
      description: `लिव्हिंग रूम फर्निचर आयटम ${i}: सागवानी लाकूड व लॅमिनेट फिनिशिंग`,
      unit: 'sqft',
      length: { raw: "12'0\"", totalInches: 144, feet: 12 },
      heightBreadth: { raw: "8'0\"", totalInches: 96, feet: 8 },
      calculatedArea: 96,
      rateInPaise: 180000,
      amountInPaise: 17280000,
    });
    sec2.push({
      id: `r-mp-s2-${i}`,
      order: i,
      description: `मास्टर बेडरूम वॉर्डरोब आयटम ${i}: हायड्रॉलिक फिटिंग व सॉफ्ट क्लोज`,
      unit: 'rft',
      length: { raw: "10'0\"", totalInches: 120, feet: 10 },
      calculatedArea: 10,
      rateInPaise: 150000,
      amountInPaise: 1500000,
    });
    sec3.push({
      id: `r-mp-s3-${i}`,
      order: i,
      description: `किचन ट्रॉली व स्टोरेज आयटम ${i}: ॲक्रेलिक शटर`,
      unit: 'nos',
      qty: 2,
      calculatedArea: 2,
      rateInPaise: 250000,
      amountInPaise: 500000,
    });
  }

  const multiQuote = {
    id: 'quote-p7-multipage-45',
    quoteNumber: 'QT-2026-MULTI45',
    headerTemplateId: 't1',
    headerAccentColor: '#8C3D2B',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    validTill: Date.now() + 15 * 86400000,
    status: 'draft',
    pdfLanguage: 'mr',
    client: { name: 'राजेश साने (ॲडव्होकेट)', phone: '9820011223', siteAddress: 'शिवाजी पार्क, मुंबई' },
    visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
    sections: [
      { id: 'sec-m1', name: 'लिव्हिंग व डायनिंग रूम', order: 1, subtotalInPaise: 259200000, rows: sec1 },
      { id: 'sec-m2', name: 'मास्टर बेडरूम', order: 2, subtotalInPaise: 22500000, rows: sec2 },
      { id: 'sec-m3', name: 'किचन व बाल्कनी', order: 3, subtotalInPaise: 7500000, rows: sec3 },
    ],
    subtotalInPaise: 289200000,
    discountType: 'percentage',
    discountValue: 5,
    discountInPaise: 14460000,
    gstEnabled: true,
    gstRate: 18,
    gstInPaise: 49453200,
    grandTotalInPaise: 324193200,
    advancePercentage: 50,
    advanceAmountInPaise: 162096600,
    termsAndConditions: [
      'कामाची सुरुवात ५०% ॲडव्हान्स मिळाल्यावरच होईल.',
      'मटेरियल साइटवर आल्यावर २५% रक्कम देणे बंधनकारक आहे.',
      'काम पूर्ण झाल्यावर उर्वरित २५% रक्कम अदा करावी लागेल.',
    ],
  };

  const multiProfile = {
    id: 'primary_profile',
    businessName: longMarathiName,
    contractorName: 'अनिल गवळी',
    phone: '9820098200',
    secondaryPhone: '9811002233',
    address: 'दुकान क्र. 5, गोरेगाव, मुंबई',
    gstNumber: '27AAAAA0000A1Z5',
    upiId: '9820098200@okaxis',
    logoBase64: sampleLogo,
    headerAccentColor: '#8C3D2B',
    headerTemplateId: 't1',
    defaultValidityDays: 15,
  };

  await downloadAndRenderQuote(multiQuote, multiProfile, 'proof_p7_multipage', 2);

  // ------------------------------------------------------------------
  // 4. Edge Cases: No Logo, No Bank / No UPI, No GST
  // ------------------------------------------------------------------
  console.log('\n--- 4. Testing Edge Cases (No Logo, No Bank, No GST) ---');

  // No Logo
  const noLogoProf = { ...multiProfile, logoBase64: '' };
  const noLogoQuote = { ...multiQuote, id: 'quote-p7-no-logo', quoteNumber: 'QT-NO-LOGO' };
  await downloadAndRenderQuote(noLogoQuote, noLogoProf, 'proof_p7_no_logo', 2);

  // No Bank / No UPI
  const noBankProf = { ...multiProfile, upiId: '', bankDetails: undefined };
  const noBankQuote = { ...multiQuote, id: 'quote-p7-no-bank', quoteNumber: 'QT-NO-BANK' };
  await downloadAndRenderQuote(noBankQuote, noBankProf, 'proof_p7_no_bank', 2);

  // No GST
  const noGstQuote = {
    ...multiQuote,
    id: 'quote-p7-no-gst',
    quoteNumber: 'QT-NO-GST',
    gstEnabled: false,
    gstRate: 0,
    gstInPaise: 0,
    grandTotalInPaise: 274740000,
    advancePercentage: 50,
    advanceAmountInPaise: 137370000,
  };
  await downloadAndRenderQuote(noGstQuote, multiProfile, 'proof_p7_no_gst', 2);

  await browser.close();

  console.log('\n======================================================');
  console.log('✅ PAGE 7 PDF AUDIT: ALL 300 DPI RENDERS PASSED');
  console.log('======================================================\n');
}

runPage7Audit().catch((err) => {
  console.error('❌ Audit Page 7 Failed:', err);
  process.exit(1);
});
