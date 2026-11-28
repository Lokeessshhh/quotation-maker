import React from 'react';
import ReactPDF, { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import path from 'path';
import fs from 'fs';

// Try Hind font
Font.register({
  family: 'Hind',
  src: path.join(process.cwd(), 'public/fonts/Hind-Regular.ttf'),
});

const styles = StyleSheet.create({
  page: { padding: 30, fontFamily: 'Hind', fontSize: 12 },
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
    console.log('Testing Hind font in @react-pdf/renderer...');
    const out = path.join(process.cwd(), 'test-hind.pdf');
    await ReactPDF.renderToFile(React.createElement(TestDoc), out);
    console.log('SUCCESS: Rendered with Hind font!');
  } catch (e) {
    console.log('FAILED with Hind font:', e.message);
  }
}
test();
