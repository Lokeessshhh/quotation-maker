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
const results = [];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const lines = content.split('\n');
  lines.forEach((line, idx) => {
    // 1. placeholder="English..."
    const ph = line.match(/placeholder=["']([^"'{]+)["']/);
    if (ph) {
      const val = ph[1].trim();
      if (!/^[0-9\s.,'"+-/*%]+$/.test(val) && !val.includes('XXXXX')) {
        results.push({ file: path.relative('.', file), line: idx + 1, kind: 'placeholder', text: val });
      }
    }
    // 2. default placeholder in component parameters e.g. placeholder = "e.g. 8'6\""
    const defPh = line.match(/placeholder\s*=\s*["']([^"'{]+)["']/);
    if (defPh && !line.includes('<input')) {
      results.push({ file: path.relative('.', file), line: idx + 1, kind: 'default_prop_placeholder', text: defPh[1].trim() });
    }
    // 3. aria-label="English..."
    const aria = line.match(/aria-label=["']([^"'{]+)["']/);
    if (aria) {
      results.push({ file: path.relative('.', file), line: idx + 1, kind: 'aria-label', text: aria[1].trim() });
    }
    // 4. Default array items or strings e.g. 'New Term'
    if (line.includes("'New Term'") || line.includes('"New Term"')) {
      results.push({ file: path.relative('.', file), line: idx + 1, kind: 'hardcoded_value', text: 'New Term' });
    }
    // 5. Hardcoded English sentences in JSX
    const sentence = line.match(/>([^<>{}]*(?:Found|Please|Select|Warning|Error|Failed|Cancel|Delete|Save|Close)[^<>{}]*)</);
    if (sentence && !line.includes('//')) {
      results.push({ file: path.relative('.', file), line: idx + 1, kind: 'jsx_sentence', text: sentence[1].trim() });
    }
  });
}

console.log(JSON.stringify(results, null, 2));
