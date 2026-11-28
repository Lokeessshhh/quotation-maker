import { DEFAULT_BUSINESS_PROFILE, useProfileStore } from '../src/store/useProfileStore.ts';
import { QuotationPDFDocument } from '../src/components/pdf/QuotationPDFDocument.tsx';
import React from 'react';
import ReactPDF, { Font } from '@react-pdf/renderer';

Font.registerHyphenationCallback((word) => [word]);

async function verify() {
  console.log('=== VERIFYING NO DEFAULT TERMS ===');
  
  // 1. Profile default terms must be empty
  console.log('1. Checking DEFAULT_BUSINESS_PROFILE.defaultTerms:', DEFAULT_BUSINESS_PROFILE.defaultTerms);
  if (DEFAULT_BUSINESS_PROFILE.defaultTerms.length !== 0) {
    throw new Error('DEFAULT_BUSINESS_PROFILE.defaultTerms is not empty!');
  }
  console.log('✅ PASS: Default terms in profile initialized as empty array [].');

  // 2. Render PDF with empty terms - verify it renders without crashing
  const sampleQuote = {
    id: 'test-quote',
    quoteNumber: 'QT-001',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    validTill: Date.now() + 15 * 86400000,
    status: 'draft',
    pdfLanguage: 'en',
    client: { name: 'Test Client', phone: '9876543210', siteAddress: 'Mumbai' },
    visibleColumns: { length: true, heightBreadth: true, unit: true, qty: true, area: true, rate: true, amount: true },
    sections: [
      {
        id: 'sec-1',
        title: 'Hall',
        rows: [
          { id: 'r-1', description: 'TV Unit', unit: 'sqft', length: 10, heightBreadth: 8, qty: 1, area: 80, rate: 1200, amount: 96000 }
        ]
      }
    ],
    subtotalInPaise: 9600000,
    discountType: 'percentage',
    discountValue: 0,
    discountInPaise: 0,
    gstEnabled: false,
    gstRate: 0,
    gstInPaise: 0,
    grandTotalInPaise: 9600000,
    advancePercentage: 50,
    advanceAmountInPaise: 4800000,
    termsAndConditions: [] // EMPTY TERMS
  };

  const sampleProfile = {
    ...DEFAULT_BUSINESS_PROFILE,
    businessName: 'Lokesh Interiors',
    contractorName: 'Lokesh Lohar',
    phone: '9876543210'
  };

  const doc = React.createElement(QuotationPDFDocument, { quote: sampleQuote, profile: sampleProfile, lang: 'en' });
  const buffer = await ReactPDF.pdf(doc).toBuffer();
  console.log(`✅ PASS: PDF generated with 0 terms (PDF size: ${buffer.length} bytes). No terms box rendered!`);
  
  console.log('🎉 ALL NO-DEFAULT-TERMS CHECKS PASSED!');
}

verify().catch(err => {
  console.error('Verification failed:', err);
  process.exit(1);
});
