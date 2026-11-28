import fs from 'fs';
import path from 'path';
import React from 'react';
import ReactPDF from '@react-pdf/renderer';
import * as mupdf from 'mupdf';
import { QuotationPDFDocument } from '../src/components/pdf/QuotationPDFDocument.tsx';
import { getHeaderRenderData } from '../src/lib/pdfHeaderConfig.ts';

const artifactDir = path.resolve(
  process.env.LOCALAPPDATA || 'C:\\Users\\Samsung\\AppData\\Local',
  '..\\.gemini\\antigravity\\brain\\86a5859e-991f-40b9-a001-fbc402ef59fb'
);

function copyToArtifact(srcPath, destName) {
  try {
    if (fs.existsSync(artifactDir)) {
      const destPath = path.join(artifactDir, destName);
      fs.copyFileSync(srcPath, destPath);
      console.log(`Copied artifact: ${destName}`);
    }
  } catch (err) {
    console.warn(`Artifact copy error for ${destName}:`, err.message);
  }
}

console.log('=== Step 0: Testing Real PDF Rendering for All 6 Templates with 60+ Char Marathi Name ===');

const fontPath = path.resolve('public/fonts/Mukta-Regular.ttf');
const fontBoldPath = path.resolve('public/fonts/Mukta-Bold.ttf');

ReactPDF.Font.register({
  family: 'Mukta',
  fonts: [
    { src: fontPath, fontWeight: 'normal' },
    { src: fontBoldPath, fontWeight: 'bold' },
  ],
});

// A real 1x1 transparent PNG as sample logo
const sampleLogoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

// 60+ character Marathi business name
const longMarathiName = 'शिवशक्ती इंटीरियर्स, फर्निचर & डेकोरेटर्स प्रायव्हेट लिमिटेड (महाराष्ट्र)';
console.log(`Testing business name (${longMarathiName.length} chars): "${longMarathiName}"`);

const templates = ['t1', 't2', 't3', 't4', 't5', 't6'];

const baseQuote = {
  id: 'quote-test-step0',
  quoteNumber: 'QT-2026-001',
  createdAt: Date.now(),
  updatedAt: Date.now(),
  validTill: Date.now() + 14 * 86400000,
  status: 'draft',
  pdfLanguage: 'mr',
  client: {
    name: 'राजेश साने (ॲडव्होकेट)',
    phone: '9811223344',
    siteAddress: 'फ्लॅट 402, लोटस ग्रँड, वांद्रे पश्चिम',
  },
  visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
  sections: [
    {
      id: 'sec-1',
      name: '1',
      order: 1,
      subtotalInPaise: 9100000,
      rows: [
        {
          id: 'r1',
          order: 1,
          description: 'मॉड्यूलर टीव्ही कन्सोल स्टोरेजसह',
          unit: 'sqft',
          length: { raw: '10\'0"', feet: 10, inches: 0, decimalFeet: 10 },
          heightBreadth: { raw: '6\'6"', feet: 6, inches: 6, decimalFeet: 6.5 },
          rateInPaise: 140000,
          calculatedArea: 65,
          amountInPaise: 9100000,
        },
      ],
    },
  ],
  subtotalInPaise: 9100000,
  discountType: 'percentage',
  discountValue: 0,
  discountInPaise: 0,
  gstEnabled: true,
  gstRate: 18,
  gstInPaise: 1638000,
  grandTotalInPaise: 10738000,
  advancePercentage: 50,
  advanceAmountInPaise: 5369000,
  termsAndConditions: [
    'कामाची सुरुवात 50% ॲडव्हान्स मिळाल्यावरच होईल.',
    'उर्वरित रक्कम काम पूर्ण झाल्यावर त्वरित द्यावी लागेल.',
  ],
};

const labels = {
  quote_no: 'कोटेशन क्रमांक',
  date: 'दिनांक',
  valid_till: 'वैधता',
  gst: 'जीएसटी',
  client: 'ग्राहक',
  site: 'साइट',
  sr: 'अ.क्र.',
  room: 'खोली / विभाग',
  description: 'तपशील',
  l: 'लांबी',
  hb: 'रुंदी/उंची',
  unit: 'युनिट',
  qty: 'नग',
  area: 'क्षेत्रफळ',
  rate: 'दर (₹)',
  amount: 'रक्कम (₹)',
  subtotal: 'उप-एकूण',
  discount: 'सूट',
  grand_total: 'एकूण रक्कम',
  advance: 'ॲडव्हान्स (५०%)',
  balance: 'उर्वरित रक्कम',
  terms_conditions: 'नियम आणि अटी',
  page: 'पान',
  of: 'पैकी',
  continued: '(पुढे चालू...)',
  phone: 'फोन',
};

async function renderPdfToFile(element, outPdf) {
  const buf = await ReactPDF.pdf(element).toBuffer();
  fs.writeFileSync(outPdf, buf);
  return buf;
}

function pdfToPng300Dpi(pdfBuffer, outPng) {
  const doc = mupdf.Document.openDocument(pdfBuffer, 'application/pdf');
  const page = doc.loadPage(0);
  const pixmap = page.toPixmap(mupdf.Matrix.scale(4.1666, 4.1666), mupdf.ColorSpace.DeviceRGB, false);
  const pngBuffer = pixmap.asPNG();
  fs.writeFileSync(outPng, pngBuffer);
}

function scanPdfText(pdfBuffer, name) {
  const doc = mupdf.Document.openDocument(pdfBuffer, 'application/pdf');
  const page = doc.loadPage(0);
  const text = page.toStructuredText().asJSON();
  const textStr = JSON.stringify(text);

  // Check forbidden tokens
  const forbidden = ['undefined', 'NaN', 'null'];
  for (const f of forbidden) {
    if (textStr.includes(f)) {
      throw new Error(`❌ PDF text scan failed for ${name}: found forbidden token "${f}"`);
    }
  }

  // Check for isolated "|" on a line
  const parsed = JSON.parse(textStr);
  let lonePipeFound = false;
  if (parsed.blocks) {
    for (const b of parsed.blocks) {
      if (b.lines) {
        for (const l of b.lines) {
          const lineText = (l.spans || []).map(s => s.text).join('').trim();
          if (lineText === '|') {
            lonePipeFound = true;
          }
        }
      }
    }
  }

  if (lonePipeFound) {
    throw new Error(`❌ PDF text scan failed for ${name}: found isolated "|" on its own line!`);
  }

  console.log(`  ✅ Scan passed for ${name}: No "undefined", no "NaN", no "null", no isolated "|"!`);
}

async function run() {
  for (const tpl of templates) {
    for (const withLogo of [true, false]) {
      const mode = withLogo ? 'with_logo' : 'no_logo';
      const testName = `step0_${tpl}_${mode}`;
      console.log(`\nRendering ${testName}...`);

      const profile = {
        businessName: longMarathiName,
        tagline: 'दर्जेदार लाकडी काम आणि आधुनिक इंटिरिअर सोल्युशन्स',
        contractorName: 'अनिल गवळी',
        phone: '9820098200',
        secondaryPhone: '9820011223',
        email: 'shivshakti.interior@gmail.com',
        address: 'दुकान क्र. 5, लक्ष्मी Plaza, एस.व्ही. रोड, गोरेगाव पश्चिम, मुंबई',
        gstNumber: '27AAAAA0000A1Z5',
        logoBase64: withLogo ? sampleLogoBase64 : '',
        headerTemplateId: tpl,
        headerAlign: tpl === 't2' ? 'center' : tpl === 't3' ? 'right' : 'left',
        headerAccentColor: '#1E3A8A',
      };

      const headerData = getHeaderRenderData(profile, baseQuote, labels.phone);

      const docElement = React.createElement(QuotationPDFDocument, {
        quote: {
          ...baseQuote,
          headerTemplateId: tpl,
          headerAccentColor: '#1E3A8A',
        },
        profile,
        labels,
        headerRenderData: headerData,
      });

      const pdfPath = path.resolve(`public/proof_${testName}.pdf`);
      const pngPath = path.resolve(`public/proof_${testName}.png`);

      const pdfBuf = await renderPdfToFile(docElement, pdfPath);
      pdfToPng300Dpi(pdfBuf, pngPath);
      copyToArtifact(pngPath, `proof_${testName}.png`);

      scanPdfText(pdfBuf, testName);
    }
  }

  console.log('\n======================================================');
  console.log('🎉 ALL 6 TEMPLATES TESTED WITH 60+ CHAR MARATHI NAME (WITH & WITHOUT LOGO)!');
  console.log('======================================================');
}

run().catch((err) => {
  console.error('❌ Step 0 failure:', err);
  process.exit(1);
});
