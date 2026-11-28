import fs from 'fs';
import path from 'path';

function walk(dir) {
  let files = [];
  for (const item of fs.readdirSync(dir)) {
    const full = path.join(dir, item);
    if (fs.statSync(full).isDirectory()) files.push(...walk(full));
    else if (full.endsWith('.ts') || full.endsWith('.tsx') || full.endsWith('.json')) files.push(full);
  }
  return files;
}

function testDevanagariIntegrity() {
  console.log('=== Checking Devanagari Integrity Across All src/ Files ===');

  const files = walk('src');
  let passed = true;

  files.forEach(f => {
    const raw = fs.readFileSync(f, 'utf8');

    // 1. Check for invisible characters (ZWJ U+200D, ZWNJ U+200C, LTR/RTL marks)
    for (let i = 0; i < raw.length; i++) {
      const code = raw.charCodeAt(i);
      if (code === 0x200D || code === 0x200C || (code >= 0x2000 && code <= 0x200F)) {
        console.error(`❌ FAIL: File ${f} contains invisible character U+${code.toString(16).toUpperCase()}`);
        passed = false;
      }
    }

    // 2. Check for broken decomposed Chandra A (U+0905 + U+0945)
    if (raw.includes('\u0905\u0945')) {
      console.error(`❌ FAIL: File ${f} contains broken decomposed Chandra A (U+0905 + U+0945) instead of standard U+0972!`);
      passed = false;
    }
  });

  if (passed) {
    console.log(`✅ PASS: Checked ${files.length} files in src/ - Zero U+200D/invisible characters and zero decomposed Chandra A!`);
  } else {
    process.exit(1);
  }
}

testDevanagariIntegrity();
