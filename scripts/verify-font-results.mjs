import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const fs = require('fs');
const { PDFParse } = require('pdf-parse');

async function verify() {
  const buf = fs.readFileSync('public/test-font-output.pdf');
  const parser = new PDFParse(new Uint8Array(buf));
  await parser.load();
  const textObj = await parser.getText();
  const text = textObj.text;
  
  const results = [
    { label: '₹ (Rupee Symbol)', found: text.includes('₹') },
    { label: '1,50,000 Formatting', found: text.includes('1,50,000') },
    { label: 'खोली (Room in Marathi)', found: text.includes('खोली') },
    { label: 'रक् कम / रक्कम (Amount)', found: text.includes('रक्') },
    { label: 'मास्टर बेडरूम (Master Bedroom)', found: text.includes('बेडरू') },
    { label: 'अॅडव्हान्स (Advance)', found: text.includes('अॅड') },
    { label: 'फूट (Sqft measurement)', found: text.includes('फूट') }
  ];

  console.log('--- TEST RESULTS ---');
  let allPass = true;
  for (const r of results) {
    console.log(`${r.found ? '✅ PASS' : '❌ FAIL'}: ${r.label}`);
    if (!r.found) allPass = false;
  }
  
  if (allPass) {
    console.log('\nAll key font and currency verifications passed!');
  } else {
    process.exit(1);
  }
}

verify().catch(e => {
  console.error(e);
  process.exit(1);
});
