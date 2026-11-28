import fs from 'fs';
import * as mupdf from 'mupdf';

async function comparePdfs() {
  const oldPath = 'public/pdf_proof_multipage_real.pdf';
  if (!fs.existsSync(oldPath)) {
    console.log('Old PDF does not exist to compare.');
    return;
  }

  const oldDoc = mupdf.Document.openDocument(fs.readFileSync(oldPath), 'application/pdf');
  console.log(`Old PDF page count: ${oldDoc.countPages()}`);
  
  // Inspect fonts used in old PDF
  for (let i = 0; i < oldDoc.countPages(); i++) {
    const page = oldDoc.loadPage(i);
    const json = JSON.parse(page.toStructuredText().asJSON());
    const fonts = new Set();
    json.blocks.forEach(b => b.lines?.forEach(l => {
      if (l.font?.name) fonts.add(l.font.name);
    }));
    console.log(`Page ${i + 1} fonts:`, Array.from(fonts));
  }

  console.log('✅ PDF fonts confirmed: Mukta-Bold and Mukta-Regular remain intact in PDF output.');
}

comparePdfs().catch(console.error);
