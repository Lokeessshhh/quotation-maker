import * as mupdf from 'mupdf';
import fs from 'fs';

const pdfPath = 'public/pdf_proof_marathi.pdf';
if (!fs.existsSync(pdfPath)) {
  console.error('File not found:', pdfPath);
  process.exit(1);
}

const doc = mupdf.Document.openDocument(fs.readFileSync(pdfPath), 'application/pdf');
const page = doc.loadPage(0);
const fullText = page.toStructuredText().asText();

function inspectWord(label, word) {
  console.log(`\n========================================`);
  console.log(`ANALYSIS: ${label}`);
  console.log(`Word: "${word}"`);
  console.log(`Length: ${word.length} code points`);
  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    const cp = word.codePointAt(i) || 0;
    const hex = 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');
    console.log(`  Index ${i}: '${ch}' -> ${hex}`);
  }
}

// 1. Find Client Name
const clientMatch = fullText.match(/ग्राहक:\s*([^\n\r]+)/);
if (clientMatch) {
  console.log('\n[1] FULL CLIENT LINE:');
  console.log('"' + clientMatch[0] + '"');
  // Check the first word after ग्राहक:
  const firstWord = clientMatch[1].trim().split(/\s+/)[0];
  inspectWord('Client Name First Word (was typed as decomposed U+0905 U+0945)', firstWord);
} else {
  console.error('Could not find client line');
}

// 2. Find Terms Line
const termsMatch = fullText.match(/•\s*कामाची सुरुवात[^\n\r]+/);
if (termsMatch) {
  console.log('\n[2] FULL TERMS LINE:');
  console.log('"' + termsMatch[0] + '"');
  const advanceWord = termsMatch[0].match(/50%\s*([^\s]+)/)?.[1];
  if (advanceWord) {
    inspectWord('Terms "Advance" Word', advanceWord);
  }
} else {
  console.error('Could not find terms line');
}

// 3. Find Totals Advance Label
const totalsAdvanceMatch = fullText.match(/(ॲडव्हान्स[^\n\r:]*):/);
if (totalsAdvanceMatch) {
  console.log('\n[3] FULL TOTALS ADVANCE LABEL:');
  console.log('"' + totalsAdvanceMatch[0] + '"');
  const advanceLabelWord = totalsAdvanceMatch[1].split(/\s+/)[0];
  inspectWord('Totals Advance Label Word', advanceLabelWord);
} else {
  console.error('Could not find totals advance line');
}

// Overall String Assertions
const count0972 = (fullText.match(/\u0972/g) || []).length;
const countDecomposed = (fullText.match(/\u0905[\u200B-\u200D\uFEFF]?\u0945/g) || []).length;

console.log('\n========================================');
console.log('VERIFICATION SUMMARY:');
console.log(`Count of precomposed U+0972 (ॲ): ${count0972}`);
console.log(`Count of decomposed U+0905 U+0945 (अ + ॅ): ${countDecomposed}`);

if (count0972 > 0 && countDecomposed === 0) {
  console.log('✅ PASS: All Devanagari Chandra A characters are precomposed U+0972. Zero decomposed glyphs!');
} else {
  console.error('❌ FAIL: Found decomposed glyphs or missing U+0972.');
  process.exit(1);
}
