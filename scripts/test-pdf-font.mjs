import React from 'react';
import ReactPDF, { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import path from 'path';
import fs from 'fs';

// Register fonts
const devanagariRegular = path.join(process.cwd(), 'public/fonts/NotoSansDevanagari-Regular.ttf');
const devanagariBold = path.join(process.cwd(), 'public/fonts/NotoSansDevanagari-Bold.ttf');
const notoSansRegular = path.join(process.cwd(), 'public/fonts/NotoSans-Regular.ttf');
const notoSansBold = path.join(process.cwd(), 'public/fonts/NotoSans-Bold.ttf');

Font.register({
  family: 'NotoSansDevanagari',
  fonts: [
    { src: devanagariRegular, fontWeight: 'normal' },
    { src: devanagariBold, fontWeight: 'bold' },
  ],
});

Font.register({
  family: 'NotoSans',
  fonts: [
    { src: notoSansRegular, fontWeight: 'normal' },
    { src: notoSansBold, fontWeight: 'bold' },
  ],
});

const styles = StyleSheet.create({
  page: {
    padding: 30,
    fontFamily: 'NotoSansDevanagari',
    fontSize: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#1a365d',
  },
  section: {
    marginVertical: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 4,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  text: {
    fontSize: 12,
    marginBottom: 4,
  },
  rupeeText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1e3a8a',
  }
});

const TestDocument = () => (
  React.createElement(Document, null,
    React.createElement(Page, { size: "A4", style: styles.page },
      React.createElement(Text, { style: styles.title }, "Quotation Font Test - फॉन्ट चाचणी (हिंदी / मराठी)"),
      
      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.label }, "1. Rupee Symbol Check:"),
        React.createElement(Text, { style: styles.rupeeText }, "₹ 1,50,000 / ₹ 45,250.00 / ₹ 999")
      ),

      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.label }, "2. Marathi Terms (मराठी शब्द व जोडाक्षरे):"),
        React.createElement(Text, { style: styles.text }, "खोली (Room)"),
        React.createElement(Text, { style: styles.text }, "एकूण रक्कम (Total Amount)"),
        React.createElement(Text, { style: styles.text }, "फर्निचर व सिलिंग काम (Furniture & Ceiling Work)"),
        React.createElement(Text, { style: styles.text }, "अ‍ॅडव्हान्स रक्कम: ₹ 75,000 (Advance 50%)"),
        React.createElement(Text, { style: styles.text }, "नियम व अटी (Terms & Conditions)")
      ),

      React.createElement(View, { style: styles.section },
        React.createElement(Text, { style: styles.label }, "3. Hindi / Hinglish Terms (हिंदी शब्द व जोडाक्षरे):"),
        React.createElement(Text, { style: styles.text }, "लिव्हिंग रूम / बैठक कक्ष"),
        React.createElement(Text, { style: styles.text }, "दर प्रति चौरस फूट: ₹ 1,200"),
        React.createElement(Text, { style: styles.text }, "मास्टर बेडरूम वॉर्डरोब (8x7 फूट = 56 चौ.फूट)"),
        React.createElement(Text, { style: styles.text }, "कोटेशन क्रमांक: QT-2026-001")
      )
    )
  )
);

async function runTest() {
  console.log('Starting PDF render test with Noto Sans Devanagari...');
  const outputPath = path.join(process.cwd(), 'test-font-output.pdf');
  await ReactPDF.renderToFile(React.createElement(TestDocument), outputPath);
  console.log(`Successfully generated PDF at: ${outputPath}`);
  const stats = fs.statSync(outputPath);
  console.log(`PDF File size: ${stats.size} bytes`);
}

runTest().catch((err) => {
  console.error('PDF Generation failed:', err);
  process.exit(1);
});
