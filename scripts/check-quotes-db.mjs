import { chromium } from 'playwright';

async function checkQuotes() {
  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true,
  });
  const page = await browser.newPage();
  await page.goto('http://localhost:3000');
  const quotes = await page.evaluate(async () => {
    return new Promise((resolve) => {
      const req = indexedDB.open('InteriorQuotationDB');
      req.onsuccess = () => {
        const db = req.result;
        const tx = db.transaction('quotations', 'readonly');
        const store = tx.objectStore('quotations');
        const allReq = store.getAll();
        allReq.onsuccess = () => resolve(allReq.result);
      };
    });
  });

  console.log('Total quotes in DB:', quotes.length);
  quotes.forEach(q => {
    console.log(`\n========================================`);
    console.log(`Quote: ${q.quoteNumber} | ID: ${q.id} | Status: ${q.status}`);
    console.log(`Client: "${q.client?.name}"`);
    console.log(`grandTotalInPaise: ${q.grandTotalInPaise} (₹${q.grandTotalInPaise / 100})`);
    console.log(`Sections: ${q.sections?.length}`);
    q.sections?.forEach((s, si) => {
      console.log(`  Section ${si + 1}: "${s.name}" (subtotal: ₹${s.subtotalInPaise / 100})`);
      s.rows?.forEach((r, ri) => {
        console.log(`    Row ${ri + 1}: "${r.description}" | unit: ${r.unit} | length: ${r.length?.raw} | h: ${r.heightBreadth?.raw} | rate: ₹${r.rateInPaise / 100} | amt: ₹${r.amountInPaise / 100}`);
      });
    });
  });

  await browser.close();
}

checkQuotes().catch(console.error);
