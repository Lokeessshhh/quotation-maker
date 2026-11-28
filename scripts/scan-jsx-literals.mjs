import fs from 'fs';
import path from 'path';

function walk(dir) {
  let files = [];
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    if (fs.statSync(full).isDirectory()) {
      if (item !== 'node_modules' && item !== '.next') files.push(...walk(full));
    } else if (full.endsWith('.tsx')) {
      files.push(full);
    }
  }
  return files;
}

const files = walk('./src');
const literals = [];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  // Match text nodes in JSX: >Some text<
  const regex = />([A-Za-z][A-Za-z0-9 ,.'’"?!()/:#-]{2,})</g;
  let m;
  while ((m = regex.exec(content)) !== null) {
    const text = m[1].trim();
    if (['Mukta', 'SVG', 'PDF', 'A4', 'HEX', 'px', 'mm', '210', '297', 'A4 • 210 × 297 mm'].includes(text)) continue;
    if (text.startsWith('http')) continue;
    literals.push({ file: path.relative('.', file), text });
  }
}

console.log(JSON.stringify(literals, null, 2));
