import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const pdf = require('pdf-parse');

async function checkPdf() {
  const dataBuffer = fs.readFileSync('public/test-font-output.pdf');
  const data = await pdf(dataBuffer);
  console.log('--- EXTRACTED PDF TEXT ---');
  console.log(data.text);
  console.log('--- END EXTRACTED TEXT ---');
  
  const checks = [
    { name: 'Rupee symbol (₹)', pass: data.text.includes('₹') },
    { name: 'Marathi "खोली" (Room)', pass: data.text.includes('खोली') },
    { name: 'Marathi "रक्कम" (Amount)', pass: data.text.includes('रक्कम') },
    { name: 'Conjunct "लॅमिनेट" (Laminate)', pass: data.text.includes('लॅमिनेट') },
    { name: 'Conjunct "अॅडव्हान्स" / "अ‍ॅडव्हान्स" (Advance)', pass: data.text.includes('अॅडव्हान्स') || data.text.includes('अ‍ॅडव्हान्स') },
    { name: 'Hindi "मास्टर बेडरूम"', pass: data.text.includes('मास्टर बेडरूम') },
    { name: 'Amount "₹ 1,50,000"', pass: data.text.includes('₹ 1,50,000') },
  ];

  console.log('\n--- VERIFICATION CHECKS ---');
  checks.forEach(c => console.log(`${c.pass ? '✅ PASS:' : '❌ FAIL:'} ${c.name}`));
}

checkPdf().catch(err => {
  console.error('Error verifying PDF:', err);
  process.exit(1);
});
