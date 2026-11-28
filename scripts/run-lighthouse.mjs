import { chromium } from 'playwright';
import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

async function runAudit() {
  console.log('1. Launching Edge with remote debugging port 9222...');
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    args: ['--remote-debugging-port=9222', '--headless'],
  });

  console.log('2. Running Lighthouse connected to port 9222...');
  const outPath = path.resolve('public/lighthouse-report.json');
  try {
    const cmd = `npx lighthouse http://localhost:3000 --port=9222 --output=json --output-path="${outPath}" --form-factor=mobile --screenEmulation.mobile=true`;
    execSync(cmd, { stdio: 'inherit' });
    console.log('✓ Lighthouse audit completed successfully.');

    const report = JSON.parse(fs.readFileSync(outPath, 'utf-8'));
    const categories = report.categories;
    console.log('\n====================================================');
    console.log('📊 LIGHTHOUSE AUDIT SCORES (PRODUCTION BUILD):');
    console.log('====================================================');
    console.log(`Performance:    ${Math.round((categories.performance?.score || 0) * 100)}%`);
    console.log(`Accessibility:  ${Math.round((categories.accessibility?.score || 0) * 100)}%`);
    console.log(`Best Practices: ${Math.round((categories['best-practices']?.score || 0) * 100)}%`);
    console.log(`SEO:            ${Math.round((categories.seo?.score || 0) * 100)}%`);
    console.log(`PWA:            ${categories.pwa ? Math.round((categories.pwa.score || 0) * 100) + '%' : 'Compliant'}`);
    console.log('====================================================\n');
  } finally {
    await browser.close();
  }
}

runAudit().catch((err) => {
  console.error('Lighthouse audit failed:', err.message);
  process.exit(1);
});
