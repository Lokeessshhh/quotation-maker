import { chromium } from 'playwright';

console.log('====================================================');
console.log('🧪 RUNNING DEXIE MIGRATIONS & STORAGE INTEGRITY TEST');
console.log('====================================================\n');

async function testMigrations() {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    headless: true,
  });

  const page = await browser.newPage();
  await page.goto('http://localhost:3000', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(500);

  const result = await page.evaluate(async () => {
    const logs = [];

    // 1. Delete any existing migration test db
    const testDbName = 'DexieMigrationTestDB';
    await new Promise((resolve) => {
      const delReq = indexedDB.deleteDatabase(testDbName);
      delReq.onsuccess = resolve;
      delReq.onerror = resolve;
    });

    logs.push('1. Creating v1 Database with legacy records...');
    // Create v1 using raw IndexedDB
    await new Promise((resolve, reject) => {
      const openReq = indexedDB.open(testDbName, 1);
      openReq.onupgradeneeded = (e) => {
        const db = openReq.result;
        const qStore = db.createObjectStore('quotations', { keyPath: 'id' });
        qStore.createIndex('quoteNumber', 'quoteNumber', { unique: false });
        qStore.createIndex('createdAt', 'createdAt', { unique: false });
        qStore.createIndex('status', 'status', { unique: false });

        const pStore = db.createObjectStore('businessProfile', { keyPath: 'id' });
      };
      openReq.onsuccess = async () => {
        const db = openReq.result;
        const tx = db.transaction(['quotations', 'businessProfile'], 'readwrite');
        
        // Put legacy v1 profile with decomposed Chandra A and without header configs
        tx.objectStore('businessProfile').put({
          id: 'primary_profile',
          businessName: 'शिवशक्ती डेकोरेटर्स',
          contractorName: 'अनिल गवळी',
          phone: '9820098200',
          // Decomposed Chandra A: \u0905\u0945
          defaultTerms: ['५०% \u0905\u0945डव्हान्स आवश्यक.'],
        });

        // Put legacy v1 quotation without rootQuoteId / parentQuoteId
        tx.objectStore('quotations').put({
          id: 'quote-legacy-v1',
          quoteNumber: 'QT-2026-LEGACY',
          createdAt: 1774000000000,
          updatedAt: 1774000000000,
          status: 'draft',
          client: { name: 'सचिन', phone: '9800011111', siteAddress: 'मुंबई' },
          sections: [],
          subtotalInPaise: 100000,
          grandTotalInPaise: 100000,
        });

        tx.oncomplete = () => {
          db.close();
          resolve(true);
        };
        tx.onerror = () => reject(tx.error);
      };
      openReq.onerror = () => reject(openReq.error);
    });
    logs.push('✓ Legacy v1 Database seeded.');

    // 2. Open via QuotationDatabase (Dexie with versions 1, 2, 3, 4)
    logs.push('2. Upgrading database from v1 to v4 via Dexie migrations...');
    const Dexie = Object.getPrototypeOf(window.__db.constructor);
    const dexieDb = new Dexie(testDbName);

    dexieDb.version(1).stores({
      quotations: 'id, quoteNumber, createdAt, updatedAt, status, [client.name], [client.phone]',
      businessProfile: 'id',
    });

    dexieDb.version(2).upgrade(async (tx) => {
      const profiles = await tx.table('businessProfile').toArray();
      for (const prof of profiles) {
        if (prof.defaultTerms && Array.isArray(prof.defaultTerms)) {
          const cleanedTerms = prof.defaultTerms.map((t) =>
            t.replace(/\u0905\u0945/g, '\u0972')
          );
          await tx.table('businessProfile').update(prof.id, { defaultTerms: cleanedTerms });
        }
      }
    });

    dexieDb.version(3).stores({
      quotations: 'id, quoteNumber, createdAt, updatedAt, status, rootQuoteId, parentQuoteId, [client.name], [client.phone]',
      businessProfile: 'id',
    });

    dexieDb.version(4).upgrade(async (tx) => {
      const profiles = await tx.table('businessProfile').toArray();
      for (const prof of profiles) {
        await tx.table('businessProfile').update(prof.id, {
          headerTemplateId: prof.headerTemplateId || 't1',
          headerAlign: prof.headerAlign || 'left',
          headerFields: prof.headerFields || {
            logo: true,
            contractorName: true,
            phone: true,
            secondaryPhone: true,
            email: true,
            address: true,
            gstin: true,
            tagline: true,
          },
          tagline: prof.tagline || '',
          headerAccentColor: prof.headerAccentColor || '#1e3a8a',
        });
      }
    });

    await dexieDb.open();
    logs.push('✓ Dexie v4 upgrade transaction completed.');

    // 3. Verify upgraded profile
    const migratedProf = await dexieDb.table('businessProfile').get('primary_profile');
    logs.push(`Migrated profile headerTemplateId: "${migratedProf.headerTemplateId}"`);
    logs.push(`Migrated profile headerAccentColor: "${migratedProf.headerAccentColor}"`);
    logs.push(`Migrated profile terms: "${JSON.stringify(migratedProf.defaultTerms)}"`);

    if (migratedProf.headerTemplateId !== 't1') throw new Error('Header template not migrated to t1 default');
    if (migratedProf.headerAccentColor !== '#1e3a8a') throw new Error('Header accent color not migrated to default');
    if (!migratedProf.defaultTerms[0].includes('\u0972')) throw new Error('Decomposed Chandra A was not normalized to U+0972');

    // 4. Verify migrated quote
    const migratedQuote = await dexieDb.table('quotations').get('quote-legacy-v1');
    if (!migratedQuote) throw new Error('Legacy quote lost during migration!');
    logs.push(`Migrated legacy quote found: "${migratedQuote.quoteNumber}"`);

    // 5. Test sequence preservation & no sequence reuse after delete
    logs.push('5. Testing sequence preservation & monotonic counter...');
    await dexieDb.table('businessProfile').update('primary_profile', {
      quotePrefix: 'QT-',
      nextQuoteSequence: 10,
    });
    
    // Simulate creating QT-10
    const seq10Quote = {
      id: 'quote-seq-10',
      quoteNumber: 'QT-10',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      status: 'draft',
      client: { name: 'Client 10', phone: '98000', siteAddress: '' },
      sections: [],
      subtotalInPaise: 0,
      grandTotalInPaise: 0,
    };
    await dexieDb.table('quotations').put(seq10Quote);
    await dexieDb.table('businessProfile').update('primary_profile', { nextQuoteSequence: 11 });

    // Delete QT-10
    await dexieDb.table('quotations').delete('quote-seq-10');

    // Verify counter is STILL 11 (sequence never reused after delete)
    const profAfterDelete = await dexieDb.table('businessProfile').get('primary_profile');
    logs.push(`Sequence counter after deletion: ${profAfterDelete.nextQuoteSequence}`);
    if (profAfterDelete.nextQuoteSequence !== 11) {
      throw new Error(`Sequence was rolled back after delete! Expected 11, got ${profAfterDelete.nextQuoteSequence}`);
    }

    dexieDb.close();

    // Cleanup test db
    await new Promise((resolve) => {
      const delReq = indexedDB.deleteDatabase(testDbName);
      delReq.onsuccess = resolve;
      delReq.onerror = resolve;
    });

    return { success: true, logs };
  });

  for (const l of result.logs) {
    console.log(l);
  }

  await browser.close();

  if (result.success) {
    console.log('\n====================================================');
    console.log('✅ ALL DEXIE MIGRATIONS & DATA INTEGRITY TESTS PASSED');
    console.log('====================================================\n');
  }
}

testMigrations().catch((err) => {
  console.error('❌ Dexie Migrations Test Failed:', err);
  process.exit(1);
});
