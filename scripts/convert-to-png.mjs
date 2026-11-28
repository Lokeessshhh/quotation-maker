import fs from 'fs';
import * as mupdf from 'mupdf';

async function convertPdfToPng() {
  console.log('Converting public/test-multipage.pdf to PNG...');
  const data = fs.readFileSync('public/test-multipage.pdf');
  const doc = mupdf.Document.openDocument(data, 'application/pdf');
  const numPages = doc.countPages();
  console.log(`Document has ${numPages} pages.`);

  for (let i = 0; i < numPages; i++) {
    const page = doc.loadPage(i);
    // Render at scale 2 (144 dpi) for high sharpness
    const pixmap = page.toPixmap(mupdf.Matrix.scale(2, 2), mupdf.ColorSpace.DeviceRGB, false, true);
    const pngData = pixmap.asPNG();
    const outFileName = `public/page_${i + 1}.png`;
    fs.writeFileSync(outFileName, pngData);
    console.log(`Exported page ${i + 1} to ${outFileName} (${pngData.length} bytes)`);
  }
}

convertPdfToPng().catch(err => {
  console.error('Error rendering PNG:', err);
  process.exit(1);
});
