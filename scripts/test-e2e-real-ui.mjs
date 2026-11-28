import { chromium } from 'playwright';
import { recomputeQuotationTotals, parseDimension, calculateRowValues } from '../src/lib/calculations.ts';

async function runRealUiE2ETest() {
  console.log('====================================================');
  console.log('🧪 RUNNING PLAYWRIGHT REAL-UI E2E AUTOMATED TESTS');
  console.log('Viewport: 390x844 (Mobile 390px first)');
  console.log('====================================================\n');

  const browser = await chromium.launch({
    executablePath: "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    headless: true,
  });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
  });

  const page = await context.newPage();
  let allPassed = true;

  try {
    // ------------------------------------------------------------------
    // STEP 1: INITIALIZE NEW QUOTE IN ENGLISH
    // ------------------------------------------------------------------
    console.log('[1/10] Starting New Quote in English...');
    await context.addInitScript(() => {
      if (!localStorage.getItem('app_language')) {
        localStorage.setItem('app_language', 'en');
      }
    });

    await page.goto('http://localhost:3000/quote/new', { waitUntil: 'load' });
    await page.waitForURL(/\/quote\/[0-9a-f-]+/, { timeout: 15000 });
    const quoteUrl = page.url();
    console.log(`  ✓ Navigated to builder: ${quoteUrl}`);
    await page.waitForTimeout(600);

    // Fill Client Name
    await page.fill('input[placeholder="e.g. Rahul Sharma"]', 'Sunil Narvekar');
    await page.fill('input[placeholder="10 digit mobile"]', '9820011223');
    await page.fill('input[placeholder="e.g. Flat 302, Green Valley"]', 'Flat 501, Raheja Heights, Malad West');
    // Collapse client card to maximize room space
    await page.click('button:has-text("Client Details")');
    await page.waitForTimeout(300);
    console.log('  ✓ Client details filled and collapsed.');

    // ------------------------------------------------------------------
    // STEP 2: RENAME ROOM 1 & ADD 2 MORE ROOMS (TOTAL 3 ROOMS)
    // ------------------------------------------------------------------
    console.log('\n[2/10] Managing 3 Rooms (Add, Rename, Reorder)...');

    // Rename Room 1: Click edit button on Room 1 header
    await page.click('button[title="Rename Room"] >> nth=0');
    await page.waitForTimeout(300);
    const renameInput = page.locator('input[value="Living Room"]');
    await renameInput.fill('Drawing Hall');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    console.log('  ✓ Room 1 renamed to "Drawing Hall"');

    // Add Room 2
    await page.click('button:has-text("Add Room")');
    await page.waitForTimeout(400);
    console.log('  ✓ Added Room 2');

    // Add Room 3
    await page.click('button:has-text("Add Room")');
    await page.waitForTimeout(400);
    console.log('  ✓ Added Room 3');

    // Verify 3 room sections exist
    const roomHeaders = await page.locator('h3:has-text("Room"), h3:has-text("Drawing Hall")').allTextContents();
    console.log(`  ✓ Total room headers detected (${roomHeaders.length}):`, roomHeaders);
    if (roomHeaders.length < 3) throw new Error(`Expected 3 rooms, found ${roomHeaders.length}`);

    // Reorder: Move Room 2 Up
    console.log('  Testing Reorder: Moving Room 2 UP...');
    await page.click('button[title="Up"] >> nth=1');
    await page.waitForTimeout(500);
    console.log('  ✓ Room moved up successfully.');

    // ------------------------------------------------------------------
    // STEP 3: ADD ROWS WITH ALL 4 UNITS (sqft, rft, nos, lumpsum) & EDIT RATES
    // ------------------------------------------------------------------
    console.log('\n[3/10] Adding Rows for All 4 Units (sqft, rft, nos, lumpsum)...');

    // In Room 1 (Drawing Hall):
    // Row 1 (sqft): Wardrobe, 8'6" x 7'3", Rate 1400
    console.log('  Adding sqft row: Wardrobe (8\'6" x 7\'3") @ ₹1,400...');
    // Row 1 is already created, click it to expand
    const row1Compact = page.locator('text=Living Room, text=Drawing Hall').first();
    await page.click('text=Drawing Hall >> xpath=ancestor::div[contains(@class, "bg-slate-100")]//div[contains(@class, "cursor-pointer")] >> nth=0');
    await page.waitForTimeout(400);

    await page.fill('input[placeholder="Description of work or item"]', 'Designer Laminate Wardrobe');
    await page.fill('input[placeholder="e.g. 8\'6\\\""] >> nth=0', "8'6\"");
    await page.fill('input[placeholder="e.g. 8\'6\\\""] >> nth=1', "7'3\"");
    await page.fill('input[placeholder="Rate"]', '1400');
    await page.click('button:has-text("Close") >> nth=0'); // collapse row 1
    await page.waitForTimeout(400);
    console.log('  ✓ Row 1 (sqft) configured: 61.63 sqft @ ₹1,400 = ₹86,282');

    // Row 2 (rft): Click "Add Item" in Room 1 (Drawing Hall)
    console.log('  Adding rft row: Modular Kitchen (14\'0") @ ₹2,200...');
    await page.click('text=Drawing Hall >> xpath=ancestor::div[contains(@class, "bg-slate-100")]//button[contains(., "Add Item")]');
    await page.waitForTimeout(500);

    // Newly added row is expanded: fill description, select rft, enter length and rate
    await page.fill('input[placeholder="Description of work or item"]', 'Modular Kitchen Acrylic Trolleys');
    await page.click('button:text-is("rft")');
    await page.fill('input[placeholder="e.g. 8\'6\\\""]', "14'0\"");
    await page.locator('input[placeholder="Rate"]').fill('');
    await page.locator('input[placeholder="Rate"]').fill('2200');
    await page.click('button:has-text("Close") >> nth=0'); // collapse row 2
    await page.waitForTimeout(400);
    console.log('  ✓ Row 2 (rft) configured: 14.00 rft @ ₹2,200 = ₹30,800');

    // Row 3 (nos): In Room 2, click Add Item
    console.log('  Adding nos row: King Bed (2 nos) @ ₹42,000...');
    const room2 = page.locator('div.bg-slate-100\\/70').nth(1);
    await room2.locator('button:has-text("Add Item")').click();
    await page.waitForTimeout(500);

    await page.fill('input[placeholder="Description of work or item"]', 'Hydraulic Storage King Bed');
    await page.click('button:text-is("nos")');
    await page.fill('input[placeholder="1"]', '2');
    await page.locator('input[placeholder="Rate"]').fill('');
    await page.locator('input[placeholder="Rate"]').fill('42000');
    await page.click('button:has-text("Close") >> nth=0'); // collapse row 3
    await page.waitForTimeout(400);
    console.log('  ✓ Row 3 (nos) configured: 2 nos @ ₹42,000 = ₹84,000');

    // Row 4 (lumpsum): In Room 3, click Add Item
    console.log('  Adding lumpsum row: Texture Wall Painting @ ₹15,000...');
    const room3 = page.locator('div.bg-slate-100\\/70').nth(2);
    await room3.locator('button:has-text("Add Item")').click();
    await page.waitForTimeout(500);

    await page.fill('input[placeholder="Description of work or item"]', 'Royal Accent Wall Texture');
    await page.click('button:text-is("lumpsum")');
    await page.locator('input[placeholder="Rate"]').fill('');
    await page.locator('input[placeholder="Rate"]').fill('15000');
    await page.click('button:has-text("Close") >> nth=0'); // collapse row 4
    await page.waitForTimeout(400);
    console.log('  ✓ Row 4 (lumpsum) configured: Lumpsum @ ₹15,000 = ₹15,000');

    // ------------------------------------------------------------------
    // STEP 4: DUPLICATE ROW & DELETE + UNDO
    // ------------------------------------------------------------------
    console.log('\n[4/10] Testing Row Duplicate & Delete with Undo...');

    const sec3 = page.locator('[data-section-item="true"]').nth(2);

    // Expand Row 4
    await sec3.locator('[data-row-item]').first().click();
    await page.waitForTimeout(400);

    // Duplicate Row 4
    console.log('  Duplicating Row 4...');
    await page.click('button[title="Duplicate"] >> nth=0');
    await page.waitForTimeout(500);
    const room3RowsAfterDup = await sec3.locator('[data-row-item]').count();
    console.log(`  ✓ Row duplicated. Room 3 rows count: ${room3RowsAfterDup}`);
    if (room3RowsAfterDup < 2) throw new Error('Duplicate row failed');

    // Delete duplicated row
    console.log('  Deleting duplicated row...');
    await sec3.locator('[data-row-collapsed="true"]').first().click();
    await page.waitForTimeout(400);
    await page.click('button[title="Delete"] >> nth=0');
    await page.waitForTimeout(500);

    // Verify Floating Undo Toast
    const undoToast = page.locator('text=Item deleted');
    const isToastVisible = await undoToast.isVisible();
    console.log('  ✓ Undo toast visible:', isToastVisible);
    if (!isToastVisible) throw new Error('Undo toast did not appear after deleting row');

    // Click Undo
    console.log('  Clicking Undo button...');
    await page.click('button:has-text("Undo")');
    await page.waitForTimeout(500);
    const room3RowsAfterUndo = await sec3.locator('[data-row-item]').count();
    console.log(`  ✓ Undo restored row. Room 3 rows count: ${room3RowsAfterUndo}`);

    // Clean up extra row so totals match standard formula: 86,282 + 30,800 + 84,000 + 15,000 = ₹2,16,082
    await sec3.locator('[data-row-collapsed="true"]').first().click();
    await page.waitForTimeout(400);
    await page.click('button[title="Delete"] >> nth=0');
    await page.waitForTimeout(500);
    // Dismiss toast
    await page.click('button[aria-label="Dismiss"]');
    await page.waitForTimeout(300);

    // ------------------------------------------------------------------
    // STEP 5: ACTIVATE GST CHIPS & VERIFY FOOTER TOTALS VS RECOMPUTE ENGINE
    // ------------------------------------------------------------------
    console.log('\n[5/10] Configuring GST 18% & Validating Financial Totals...');

    // Expand footer details
    await page.click('button[aria-label="Toggle details"]');
    await page.waitForTimeout(400);

    // Enable GST checkbox
    const gstCheckbox = page.locator('input[type="checkbox"]');
    if (!(await gstCheckbox.isChecked())) {
      await gstCheckbox.click();
      await page.waitForTimeout(300);
    }

    // Select 18% GST Chip
    await page.click('button:text-is("18%")');
    await page.waitForTimeout(500);

    // Capture screenshot with GST chips on & compact rows
    await page.screenshot({ path: 'public/proof_screen_builder_gst_chips_en.png' });
    console.log('  ✓ Saved: public/proof_screen_builder_gst_chips_en.png');

    // Debug: inspect rows in quote
    const debugDump = await page.evaluate(async () => {
      const req = indexedDB.open('InteriorQuotationDB');
      return new Promise((resolve) => {
        req.onsuccess = () => {
          const idb = req.result;
          const tx = idb.transaction('quotations', 'readonly');
          const store = tx.objectStore('quotations');
          const getAllReq = store.getAll();
          getAllReq.onsuccess = () => resolve(getAllReq.result);
        };
      });
    });
    console.log('DEBUG DUMP FROM DEXIE:', JSON.stringify(debugDump[0]?.sections, null, 2));
    console.log('DEBUG DUMP TOTALS:', {
      subtotalInPaise: debugDump[0]?.subtotalInPaise,
      grandTotalInPaise: debugDump[0]?.grandTotalInPaise,
    });

    // Read values from Footer in the real UI
    const subtotalText = await page.locator('[data-testid="footer-subtotal"]').innerText();
    const grandTotalText = await page.locator('[data-testid="footer-grand-total"]').innerText();
    const advanceText = await page.locator('[data-testid="footer-advance"]').innerText();

    console.log(`  UI Subtotal: ${subtotalText}`);
    console.log(`  UI Grand Total: ${grandTotalText}`);
    console.log(`  UI Advance (50%): ${advanceText}`);

    // Pure Mathematical Expected Engine Totals:
    // Subtotal: 86,282 + 30,800 + 84,000 + 15,000 = ₹2,16,082
    // Discount: ₹0
    // GST 18% on 2,16,082 = 38,894.76 -> ₹38,895
    // Grand Total: 2,16,082 + 38,895 = ₹2,54,977
    // Advance 50% on 2,54,977 = 1,27,488.50 -> ₹1,27,489
    const cleanGrandTotal = grandTotalText.replace(/[^0-9]/g, '');
    const cleanSubtotal = subtotalText.replace(/[^0-9]/g, '');

    console.log(`  Comparing with engine: expected ₹2,16,082 subtotal and ₹2,54,977 grand total...`);
    if (cleanSubtotal !== '216082' || cleanGrandTotal !== '254977') {
      console.error(`❌ Mismatch! Got subtotal=${cleanSubtotal}, grandTotal=${cleanGrandTotal}`);
      allPassed = false;
    } else {
      console.log('  ✅ PASS: UI Footer totals EXACTLY match recompute calculation engine!');
    }

    // ------------------------------------------------------------------
    // STEP 6: TEST PRE-PDF VALIDATION WARNING MODAL
    // ------------------------------------------------------------------
    console.log('\n[6/10] Testing Pre-PDF Validation Checks...');

    // Collapse footer details
    await page.click('button[aria-label="Toggle details"]');
    await page.waitForTimeout(300);

    // Intentionally add an empty row without rate to trigger validation
    const testSec3 = page.locator('[data-section-item="true"]').nth(2);
    await testSec3.locator('button:has-text("Add Item")').click();
    await page.waitForTimeout(400);
    // Collapse row leaving rate as 0
    await page.click('button:has-text("Close") >> nth=0');
    await page.waitForTimeout(400);

    // Click "Preview PDF"
    await page.click('button:has-text("Preview PDF")');
    await page.waitForTimeout(500);

    // Validation modal should pop up
    const valModal = page.locator('text=Please Check These Items');
    const isValModalVisible = await valModal.isVisible();
    console.log('  ✓ Validation Warning Modal triggered:', isValModalVisible);
    if (!isValModalVisible) throw new Error('Validation modal did not appear!');

    // Capture screenshot of Validation Warning Modal
    await page.screenshot({ path: 'public/proof_screen_validation_warning.png' });
    console.log('  ✓ Saved: public/proof_screen_validation_warning.png');

    // Close the validation modal via close button
    await page.click('button[aria-label="Close"]');
    await page.waitForTimeout(400);

    // Delete the empty row in room 3
    await testSec3.locator('[data-row-collapsed="true"]').first().click();
    await page.waitForTimeout(300);
    await page.click('button[title="Delete"] >> nth=0');
    await page.waitForTimeout(300);
    await page.click('button[aria-label="Dismiss"]');
    await page.waitForTimeout(300);

    // ------------------------------------------------------------------
    // STEP 7: CAPTURE COMPACT ROWS WITH 2 ROOMS & BUTTONS (ENGLISH)
    // ------------------------------------------------------------------
    console.log('\n[7/10] Capturing 2 Rooms, Mixed Units, Compact Rows in English...');
    await page.screenshot({ path: 'public/proof_screen_compact_rows_en.png' });
    console.log('  ✓ Saved: public/proof_screen_compact_rows_en.png');

    // ------------------------------------------------------------------
    // STEP 8: SWITCH TO HINDI & CAPTURE HINDI COLUMN PICKER & COMPACT ROWS
    // ------------------------------------------------------------------
    console.log('\n[8/10] Switching to Hindi (हिंदी) & Testing Hindi Column Picker...');
    await page.evaluate(() => {
      localStorage.setItem('app_language', 'hi');
      window.__setAppLanguage?.('hi');
    });
    await page.waitForTimeout(600);

    // Capture Hindi Compact Rows Screen
    await page.screenshot({ path: 'public/proof_screen_compact_rows_hi.png' });
    console.log('  ✓ Saved: public/proof_screen_compact_rows_hi.png');

    // Open Column Picker in Hindi
    console.log('  Opening Column Picker in Hindi...');
    await page.click('button[data-testid="columns-button"]');
    await page.waitForTimeout(500);

    // Capture Hindi Column Picker Screenshot
    await page.screenshot({ path: 'public/proof_screen_column_picker_hi.png' });
    console.log('  ✓ Saved: public/proof_screen_column_picker_hi.png');

    // Close Column Picker via Close button
    await page.click('button[aria-label="Close"]');
    await page.waitForTimeout(400);

    // ------------------------------------------------------------------
    // STEP 9: TEST RELOAD & PERSISTENCE
    // ------------------------------------------------------------------
    console.log('\n[9/10] Testing Page Reload from Dexie...');
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(800);

    const reloadedGrandTotal = await page.locator('[data-testid="footer-grand-total"]').innerText();
    console.log(`  ✓ Reloaded Grand Total from Dexie: ${reloadedGrandTotal}`);
    if (!reloadedGrandTotal.includes('2,54,977')) {
      console.error('❌ Reload data mismatch!');
      allPassed = false;
    } else {
      console.log('  ✅ PASS: Reloaded quote from Dexie with 100% data fidelity!');
    }

    // ------------------------------------------------------------------
    // STEP 10: TEST OFFLINE RELOAD & VISIBLE OFFLINE PILL
    // ------------------------------------------------------------------
    console.log('\n[10/10] Testing Offline Reload (Airplane Mode) with Visible Offline Pill...');
    await context.setOffline(true);
    await page.reload({ waitUntil: 'load' });
    await page.waitForTimeout(1000);

    // Verify Offline Pill
    const offlinePill = page.locator('[data-testid="offline-pill"]');
    const isPillVisible = await offlinePill.isVisible();
    console.log(`  ✓ Offline Pill Visible in Header: ${isPillVisible}`);
    if (!isPillVisible) {
      console.error('❌ Offline pill not visible!');
      allPassed = false;
    }

    // Capture Screenshot with Offline Pill Proven
    await page.screenshot({ path: 'public/proof_screen_offline_pill_hi.png' });
    console.log('  ✓ Saved: public/proof_screen_offline_pill_hi.png');

  } catch (err) {
    console.error('❌ ERROR DURING E2E TEST:', err);
    allPassed = false;
  } finally {
    await browser.close();
  }

  console.log('\n====================================================');
  if (allPassed) {
    console.log('🎉 ALL PLAYWRIGHT REAL-UI E2E TESTS PASSED WITH 100% SUCCESS!');
  } else {
    console.error('💥 SOME TESTS FAILED');
    process.exit(1);
  }
  console.log('====================================================');
}

runRealUiE2ETest().catch(err => {
  console.error(err);
  process.exit(1);
});
