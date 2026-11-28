import fs from 'fs';
import path from 'path';

function walk(dir) {
  let files = [];
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    if (fs.statSync(full).isDirectory()) {
      if (item !== 'node_modules' && item !== '.next') files.push(...walk(full));
    } else if (full.endsWith('.tsx') || full.endsWith('.ts')) {
      files.push(full);
    }
  }
  return files;
}

const files = walk('./src');
const issues = [];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    // 1. Literal placeholders
    const ph = line.match(/placeholder=["']([^"'{]+)["']/);
    if (ph) {
      const val = ph[1].trim();
      // Allow pure numbers or symbols like "0", "1", "98XXXXXXXX"
      if (!/^[0-9\s.,'"+-/*%]+$/.test(val) && !val.includes('XXXXX')) {
        issues.push({ file, line: idx + 1, type: 'literal_placeholder', text: val });
      }
    }

    // 2. Hardcoded aria-label
    const aria = line.match(/aria-label=["']([^"'{]+)["']/);
    if (aria) {
      const val = aria[1].trim();
      issues.push({ file, line: idx + 1, type: 'literal_aria_label', text: val });
    }

    // 3. Raw JSX text like <p ...>English Text</p> or <span>English</span>
    const jsxText = line.match(/>([A-Za-z][A-Za-z0-9 ,.'’"?!()/-]{2,})</);
    if (jsxText && !line.includes('//') && !line.includes('/*')) {
      const text = jsxText[1].trim();
      // Ignore common non-translatable text like units or technical tokens
      const ignore = ['Mukta', 'SVG', 'PDF', 'QR Code', 'px', 'A4', '₹', 'HTML', 'NaN'];
      if (!ignore.includes(text) && !text.startsWith('http')) {
        issues.push({ file, line: idx + 1, type: 'literal_jsx_text', text });
      }
    }
  });
}

console.log(`Found ${issues.length} potential i18n leaks:`);
for (const iss of issues) {
  console.log(`[${iss.type}] ${iss.file}:${iss.line} -> "${iss.text}"`);
}
