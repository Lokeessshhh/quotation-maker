import React from 'react';
import ReactPDF, { Document, Page, Text, View, StyleSheet, Font } from '@react-pdf/renderer';
import path from 'path';

Font.register({
  family: 'Mukta',
  fonts: [
    { src: path.join(process.cwd(), 'public/fonts/Mukta-Regular.ttf'), fontWeight: 'normal' },
  ],
});

const styles = StyleSheet.create({
  page: { padding: 30, fontFamily: 'Mukta', fontSize: 10, color: '#1e293b' },
  header: { marginBottom: 15, borderBottom: '1px solid #2563eb', paddingBottom: 8 },
  title: { fontSize: 18, color: '#1e3a8a', marginBottom: 4 },
  section: { marginVertical: 6 },
  sectionTitle: { fontSize: 12, color: '#0f172a', marginBottom: 4, backgroundColor: '#f1f5f9', padding: 4 },
  table: { display: 'flex', width: 'auto', borderWidth: 1, borderColor: '#cbd5e1', marginBottom: 10 },
  tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderColor: '#e2e8f0', minHeight: 20, alignItems: 'center' },
  tableHeader: { backgroundColor: '#f8fafc', fontWeight: 'bold' },
  colSr: { width: '8%', padding: 4, textAlign: 'center' },
  colDesc: { width: '36%', padding: 4 },
  colRoom: { width: '20%', padding: 4 },
  colSize: { width: '14%', padding: 4, textAlign: 'right' },
  colRate: { width: '10%', padding: 4, textAlign: 'right' },
  colAmt: { width: '12%', padding: 4, textAlign: 'right' },
  totalBox: { marginTop: 10, padding: 8, backgroundColor: '#f8fafc', borderWidth: 1, borderColor: '#cbd5e1' },
});

// Create 35 rows to guarantee a clean 2-page document
const items = Array.from({ length: 35 }).map((_, i) => ({
  sr: i + 1,
  desc: i % 2 === 0 ? 'कमर्शियल प्लाय लॅमिनेट वॉर्डरोब' : 'जिप्सम फॉल्स सिलिंग विथ कोव्ह',
  room: i % 3 === 0 ? 'लिव्हिंग रूम' : i % 3 === 1 ? 'मास्टर बेडरूम' : 'किचन व डायनिंग',
  size: '8\'6" × 7\'3"',
  rate: '₹ 1,400',
  amount: '₹ 86,275',
}));

const MultiPageDoc = () => React.createElement(
  Document,
  null,
  React.createElement(
    Page,
    { size: 'A4', style: styles.page, wrap: true },
    React.createElement(
      View,
      { style: styles.header },
      React.createElement(Text, { style: styles.title }, 'श्री गणेश इंटेरियर्स (Shree Ganesh Interiors)'),
      React.createElement(Text, null, 'कोटेशन चाचणी (Devanagari Multi-Page Quotation) | ₹ 1,50,000'),
      React.createElement(Text, null, 'तपासणी: खोली | एकूण रक्कम | लॅमिनेट | अॅडव्हान्स | मास्टर बेडरूम')
    ),
    React.createElement(
      View,
      { style: styles.table },
      React.createElement(
        View,
        { style: [styles.tableRow, styles.tableHeader] },
        React.createElement(Text, { style: styles.colSr }, 'क्र.'),
        React.createElement(Text, { style: styles.colDesc }, 'विवरण (Description)'),
        React.createElement(Text, { style: styles.colRoom }, 'खोली (Room)'),
        React.createElement(Text, { style: styles.colSize }, 'माप (Size)'),
        React.createElement(Text, { style: styles.colRate }, 'दर (Rate)'),
        React.createElement(Text, { style: styles.colAmt }, 'रक्कम (₹)')
      ),
      items.map((it) => React.createElement(
        View,
        { key: it.sr, style: styles.tableRow, wrap: false },
        React.createElement(Text, { style: styles.colSr }, String(it.sr)),
        React.createElement(Text, { style: styles.colDesc }, it.desc),
        React.createElement(Text, { style: styles.colRoom }, it.room),
        React.createElement(Text, { style: styles.colSize }, it.size),
        React.createElement(Text, { style: styles.colRate }, it.rate),
        React.createElement(Text, { style: styles.colAmt }, it.amount)
      ))
    ),
    React.createElement(
      View,
      { style: styles.totalBox },
      React.createElement(Text, null, 'एकूण रक्कम (Grand Total): ₹ 30,19,625'),
      React.createElement(Text, null, '५०% अॅडव्हान्स रक्कम (50% Advance): ₹ 15,09,813'),
      React.createElement(Text, null, 'नियम व अटी: काम सुरू करण्यापूर्वी अॅडव्हान्स रक्कम देणे अनिवार्य आहे.')
    )
  )
);

async function run() {
  const outPath = path.join(process.cwd(), 'public/test-multipage.pdf');
  await ReactPDF.renderToFile(React.createElement(MultiPageDoc), outPath);
  console.log('Successfully generated public/test-multipage.pdf');
}
run();
