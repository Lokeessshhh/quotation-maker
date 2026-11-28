import React from 'react';
import ReactPDF, { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import path from 'path';

Font.register({
  family: 'Mukta',
  src: path.join(process.cwd(), 'public/fonts/Mukta-Regular.ttf'),
});

const styles = StyleSheet.create({
  page: { padding: 30, fontFamily: 'Mukta', fontSize: 12 },
});

const TestDoc = () => React.createElement(
  Document,
  null,
  React.createElement(
    Page,
    { size: 'A4', style: styles.page },
    React.createElement(Text, null, '₹ 1,50,000 | खोली | एकूण रक्कम | लॅमिनेट | अॅडव्हान्स')
  )
);

async function test() {
  try {
    console.log('Testing Mukta font in @react-pdf/renderer...');
    const out = path.join(process.cwd(), 'test-mukta.pdf');
    await ReactPDF.renderToFile(React.createElement(TestDoc), out);
    console.log('SUCCESS: Rendered with Mukta font!');
  } catch (e) {
    console.log('FAILED with Mukta font:', e.message);
  }
}
test();
