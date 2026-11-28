import * as mupdf from 'mupdf';
import fs from 'fs';

function cropPdfRegion(pdfPath, outPath, clip) {
  const doc = mupdf.Document.openDocument(fs.readFileSync(pdfPath), 'application/pdf');
  const page = doc.loadPage(0);
  const matrix = mupdf.Matrix.scale(3, 3); // 3x scale for ultra crisp crop
  const croppedPixmap = page.toPixmap(matrix, mupdf.ColorSpace.DeviceRGB, false, clip);
  fs.writeFileSync(outPath, croppedPixmap.asPNG());
  console.log('Saved cropped proof:', outPath);
}

// 1. Client name crop (Marathi PDF)
cropPdfRegion('public/pdf_proof_marathi.pdf', 'public/proof_crop_client_name.png', [25, 100, 350, 165]);

// 2. Terms crop (Marathi PDF)
cropPdfRegion('public/pdf_proof_marathi.pdf', 'public/proof_crop_marathi_terms.png', [25, 340, 310, 470]);

// 3. Hindi Totals crop (Hindi PDF)
cropPdfRegion('public/pdf_proof_hindi.pdf', 'public/proof_crop_hindi_totals.png', [315, 290, 565, 470]);
