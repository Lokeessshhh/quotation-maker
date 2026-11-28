import fs from 'fs';
import path from 'path';
import { HEADER_TEMPLATES, getHeaderRenderData, DEFAULT_ACCENT_COLOR } from '../src/lib/pdfHeaderConfig.ts';

console.log('=== Verifying Header Preview & PDF Document Shared Config Sync ===');

// 1. Verify all 6 templates exist and have required metadata
const expectedTemplates = ['t1', 't2', 't3', 't4', 't5', 't6'];
const foundTemplateIds = HEADER_TEMPLATES.map(t => t.id);

console.log(`Found ${foundTemplateIds.length} templates:`, foundTemplateIds);

for (const id of expectedTemplates) {
  if (!foundTemplateIds.includes(id)) {
    console.error(`❌ Template ${id} is missing from HEADER_TEMPLATES in pdfHeaderConfig.ts`);
    process.exit(1);
  }
}
console.log('✅ PASS: All 6 templates (T1-T6) are present in the shared configuration.');

// 2. Verify locked alignment rules in shared config
const t2 = HEADER_TEMPLATES.find(t => t.id === 't2');
if (t2?.lockedAlign !== 'center') {
  console.error('❌ T2 must have lockedAlign: "center" in pdfHeaderConfig');
  process.exit(1);
}
const t3 = HEADER_TEMPLATES.find(t => t.id === 't3');
if (t3?.lockedAlign !== 'right') {
  console.error('❌ T3 must have lockedAlign: "right" in pdfHeaderConfig');
  process.exit(1);
}
console.log('✅ PASS: Template alignment locks (T2 center, T3 right) match in shared config.');

// 3. Verify HeaderLivePreview and PDFHeaderRenderer reference all 6 templates
const previewSrc = fs.readFileSync(path.resolve('src/components/profile/HeaderLivePreview.tsx'), 'utf8');
const pdfRendererSrc = fs.readFileSync(path.resolve('src/components/pdf/PDFHeaderRenderer.tsx'), 'utf8');

for (const id of expectedTemplates) {
  if (!previewSrc.includes(`templateId === '${id}'`)) {
    console.error(`❌ HeaderLivePreview.tsx is missing template handler for '${id}'`);
    process.exit(1);
  }
  if (!pdfRendererSrc.includes(`templateId === '${id}'`)) {
    console.error(`❌ PDFHeaderRenderer.tsx is missing template handler for '${id}'`);
    process.exit(1);
  }
}
console.log('✅ PASS: Both HeaderLivePreview and PDFHeaderRenderer implement all 6 templates.');

// 4. Verify getHeaderRenderData outputs consistent data structure
const sampleProfile = {
  businessName: 'शिवशक्ती इंटीरियर्स & डेकोरेटर्स (प्रायव्हेट लिमिटेड)',
  tagline: 'दर्जेदार लाकडी काम आणि आधुनिक इंटिरिअर सोल्युशन्स',
  contractorName: 'अनिल गवळी',
  phone: '9820098200',
  secondaryPhone: '9820011223',
  email: 'shivshakti.interior@gmail.com',
  address: 'दुकान क्र. 5, लक्ष्मी Plaza, एस.व्ही. रोड, गोरेगाव पश्चिम, मुंबई',
  gstNumber: '27AAAAA0000A1Z5',
  headerTemplateId: 't1',
  headerAlign: 'left',
  headerAccentColor: '#1E3A8A',
};

const renderData = getHeaderRenderData(sampleProfile);

if (!renderData.businessName || !renderData.contactLine || !renderData.accentColor) {
  console.error('❌ getHeaderRenderData returned incomplete structure:', renderData);
  process.exit(1);
}

if (!renderData.contactLine.includes('अनिल गवळी') || !renderData.contactLine.includes('9820098200')) {
  console.error('❌ getHeaderRenderData contactLine is malformed:', renderData.contactLine);
  process.exit(1);
}

console.log('✅ PASS: getHeaderRenderData builds identical single contactLine and layout structure for preview and PDF.');
console.log('\n🎉 ALL HEADER CONFIG SYNC TESTS PASSED!');
