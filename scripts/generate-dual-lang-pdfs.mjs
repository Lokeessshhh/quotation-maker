import React from 'react';
import ReactPDF from '@react-pdf/renderer';
import path from 'path';
import fs from 'fs';
import * as mupdf from 'mupdf';
import { QuotationPDFDocument } from '../src/components/pdf/QuotationPDFDocument';
import { parseDimension, recomputeQuotationTotals } from '../src/lib/calculations';
import { generateUpiQrDataUrl } from '../src/lib/media';

async function generateDualLangPDFs() {
  console.log('--- Generating Dual Language PDFs (Hindi and Hinglish) ---');

  // Realistic sample quote with today's date: 22/11/2026
  const todayTimestamp = new Date(2026, 10, 22).getTime(); // 22 Nov 2026

  const rawQuoteHindi = {
    id: 'quote-hi',
    quoteNumber: 'QT-2026-001',
    createdAt: todayTimestamp,
    updatedAt: todayTimestamp,
    validTill: todayTimestamp + (15 * 86400000), // 07/12/2026
    status: 'draft',
    client: {
      name: 'संजय विठ्ठल पाटील',
      phone: '9822012345',
      siteAddress: 'फ्लॅट क्र. 402, कोथरूड, पुणे'
    },
    visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, remarks: false },
    sections: [
      {
        id: 'sec-1',
        name: 'मास्टर बेडरूम',
        order: 1,
        subtotalInPaise: 0,
        rows: [
          {
            id: 'r1',
            order: 1,
            description: 'कमर्शियल प्लाय लॅमिनेट वॉर्डरोब (हेवी हायड्रॉलिक हिंगेस विथ 10 वर्षे वॉरंटी)',
            unit: 'sqft',
            length: parseDimension("8'6\""),
            heightBreadth: parseDimension("7'3\""),
            calculatedArea: 0,
            rateInPaise: 140000,
            amountInPaise: 0,
          },
          {
            id: 'r2',
            order: 2,
            description: 'अ‍ॅक्रेलिक मॉड्युलर किचन ट्रॉलीज व कॅबिनेट्स काम',
            unit: 'rft',
            length: parseDimension("12'6\""),
            calculatedArea: 0,
            rateInPaise: 250000,
            amountInPaise: 0,
          },
          {
            id: 'r3',
            order: 3,
            description: 'रॉयल लक्झरी इमल्शन पेंटिंग काम',
            unit: 'lumpsum',
            calculatedArea: 0,
            rateInPaise: 4500000,
            amountInPaise: 0,
          }
        ]
      }
    ],
    subtotalInPaise: 0,
    discountType: 'percentage',
    discountValue: 2.5,
    discountInPaise: 0,
    gstEnabled: true,
    gstRate: 5,
    gstInPaise: 0,
    grandTotalInPaise: 0,
    advancePercentage: 50,
    advanceAmountInPaise: 0,
    termsAndConditions: [
      'कामाची सुरुवात 50% अॅडव्हान्स मिळाल्यावरच होईल.',
      'उर्वरित रक्कम काम पूर्ण झाल्यावर त्वरित द्यावी लागेल.',
      'कोटेशनमधील दर नमूद केलेल्या कालावधीसाठीच वैध राहतील.',
      'अतिरिक्त कामाचे दर वेगळे आकारले जातील.'
    ]
  };

  const profileHindi = {
    id: 'primary_profile',
    businessName: 'श्री गणेश इंटेरियर्स व कॉन्ट्रॅक्टर्स',
    contractorName: 'रमेश मिस्त्री',
    phone: '9820098200',
    address: 'दुकान क्र. 12, पुणे - 411037',
    gstNumber: '27AAAAA0000A1Z5',
    upiId: '9820098200@okaxis',
    bankDetails: {
      accountName: 'रमेश मिस्त्री',
      accountNumber: '50200012345678',
      ifscCode: 'HDFC0000123',
      bankName: 'HDFC Bank'
    },
    defaultAdvancePercentage: 50,
    defaultGstRate: 5,
    defaultValidityDays: 15,
    defaultTerms: [],
    quotePrefix: 'QT-',
    nextQuoteSequence: 2,
  };

  const computedHi = recomputeQuotationTotals(rawQuoteHindi);
  const qrHi = await generateUpiQrDataUrl({
    upiId: profileHindi.upiId,
    payeeName: profileHindi.contractorName,
    amountInPaise: computedHi.advanceAmountInPaise,
  });

  // 1. Render Hindi PDF
  const outHiPath = path.join(process.cwd(), 'public/pdf_hindi.pdf');
  await ReactPDF.renderToFile(
    React.createElement(QuotationPDFDocument, { quote: computedHi, profile: profileHindi, upiQrDataUrl: qrHi, lang: 'hi' }),
    outHiPath
  );
  console.log('Saved Hindi PDF:', outHiPath);

  // Convert Hindi PDF to PNG
  const docHi = mupdf.Document.openDocument(fs.readFileSync(outHiPath), 'application/pdf');
  const pixHi = docHi.loadPage(0).toPixmap(mupdf.Matrix.scale(2, 2), mupdf.ColorSpace.DeviceRGB, false, true);
  fs.writeFileSync('public/screenshot_pdf_hindi.png', pixHi.asPNG());
  console.log('Saved Hindi PDF Image: public/screenshot_pdf_hindi.png');

  // 2. Render Hinglish PDF (Pure Roman letters, zero Devanagari)
  const rawQuoteHinglish = {
    ...rawQuoteHindi,
    client: {
      name: 'Sanjay V. Patil',
      phone: '9822012345',
      siteAddress: 'Flat No. 402, Kothrud, Pune'
    },
    sections: [
      {
        id: 'sec-1',
        name: 'Master Bedroom',
        order: 1,
        subtotalInPaise: 0,
        rows: [
          {
            id: 'r1',
            order: 1,
            description: 'Commercial Ply Laminate Wardrobe (Heavy hydraulic hinges with 10 yrs warranty)',
            unit: 'sqft',
            length: parseDimension("8'6\""),
            heightBreadth: parseDimension("7'3\""),
            calculatedArea: 0,
            rateInPaise: 140000,
            amountInPaise: 0,
          },
          {
            id: 'r2',
            order: 2,
            description: 'Acrylic Modular Kitchen Trolleys and Cabinets work',
            unit: 'rft',
            length: parseDimension("12'6\""),
            calculatedArea: 0,
            rateInPaise: 250000,
            amountInPaise: 0,
          },
          {
            id: 'r3',
            order: 3,
            description: 'Royale Luxury Emulsion Painting Work',
            unit: 'lumpsum',
            calculatedArea: 0,
            rateInPaise: 4500000,
            amountInPaise: 0,
          }
        ]
      }
    ],
    termsAndConditions: [
      'Kaam shuru karne ke liye 50% advance dena zaroori hai.',
      'Baqi raqam kaam poora hone par turant deni hogi.',
      'Quotation ke rates diye gaye samay tak hi valid rahenge.',
      'Extra kaam ke charges alag se lagenge.'
    ]
  };

  const profileHinglish = {
    ...profileHindi,
    businessName: 'Shree Ganesh Interiors & Contractors',
    contractorName: 'Ramesh Mistry',
    address: 'Shop No. 12, Pune - 411037',
  };

  const computedHinglish = recomputeQuotationTotals(rawQuoteHinglish);
  const outHinglishPath = path.join(process.cwd(), 'public/pdf_hinglish.pdf');
  await ReactPDF.renderToFile(
    React.createElement(QuotationPDFDocument, { quote: computedHinglish, profile: profileHinglish, upiQrDataUrl: qrHi, lang: 'hinglish' }),
    outHinglishPath
  );
  console.log('Saved Hinglish PDF:', outHinglishPath);

  // Convert Hinglish PDF to PNG
  const docHinglish = mupdf.Document.openDocument(fs.readFileSync(outHinglishPath), 'application/pdf');
  const pixHinglish = docHinglish.loadPage(0).toPixmap(mupdf.Matrix.scale(2, 2), mupdf.ColorSpace.DeviceRGB, false, true);
  fs.writeFileSync('public/screenshot_pdf_hinglish.png', pixHinglish.asPNG());
  console.log('Saved Hinglish PDF Image: public/screenshot_pdf_hinglish.png');
}

generateDualLangPDFs().catch(e => {
  console.error(e);
  process.exit(1);
});
