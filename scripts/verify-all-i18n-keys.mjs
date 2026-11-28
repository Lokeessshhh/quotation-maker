import fs from 'fs';
import path from 'path';

const i18nDir = path.resolve('src/i18n');
const langs = ['en', 'hi', 'mr', 'hinglish'];

console.log('=== Checking i18n Consistency Across All 4 Language Files ===');

// Flatten JSON to dot-separated keys
function flattenKeys(obj, prefix = '') {
  let keys = [];
  for (const [k, v] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys = keys.concat(flattenKeys(v, fullKey));
    } else {
      keys.push(fullKey);
    }
  }
  return keys;
}

const langKeyMaps = {};
for (const lang of langs) {
  const filePath = path.join(i18nDir, `${lang}.json`);
  const content = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  langKeyMaps[lang] = new Set(flattenKeys(content));
}

// 1. Cross-check all 4 JSON files against en.json
const enKeys = Array.from(langKeyMaps['en']);
let hasMismatches = false;

for (const lang of ['hi', 'mr', 'hinglish']) {
  const currentKeys = langKeyMaps[lang];
  const missingInLang = enKeys.filter(k => !currentKeys.has(k));
  const extraInLang = Array.from(currentKeys).filter(k => !langKeyMaps['en'].has(k));

  if (missingInLang.length > 0) {
    console.error(`❌ ${lang}.json is missing ${missingInLang.length} keys found in en.json:`, missingInLang);
    hasMismatches = true;
  }
  if (extraInLang.length > 0) {
    console.error(`❌ ${lang}.json has ${extraInLang.length} extra keys not in en.json:`, extraInLang);
    hasMismatches = true;
  }
}

if (!hasMismatches) {
  console.log(`✅ All 4 translation files (en, hi, mr, hinglish) have identical ${enKeys.length} keys!`);
}

// 2. Scan src/ for all t('...') calls
console.log('\n=== Scanning src/ for t("key") Usage ===');
const srcDir = path.resolve('src');

function getAllFiles(dir, exts = ['.ts', '.tsx', '.js', '.jsx']) {
  let files = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      files = files.concat(getAllFiles(full, exts));
    } else if (exts.includes(path.extname(e.name))) {
      files.push(full);
    }
  }
  return files;
}

const sourceFiles = getAllFiles(srcDir);
const tCallRegex = /\bt\(\s*['"]([a-zA-Z0-9_.-]+)['"]\s*[,)]/g;
let missingKeysFound = 0;
let totalTCalls = 0;

for (const file of sourceFiles) {
  const relPath = path.relative(process.cwd(), file);
  const code = fs.readFileSync(file, 'utf8');
  let match;
  while ((match = tCallRegex.exec(code)) !== null) {
    totalTCalls++;
    const key = match[1];
    // Check if key exists in en
    if (!langKeyMaps['en'].has(key)) {
      console.error(`❌ Raw / Missing key "${key}" used in ${relPath}`);
      missingKeysFound++;
      hasMismatches = true;
    }
  }
}

console.log(`Scanned ${totalTCalls} static t('key') calls across ${sourceFiles.length} files.`);

if (missingKeysFound > 0) {
  console.error(`❌ Found ${missingKeysFound} missing translation keys!`);
  process.exit(1);
} else {
  console.log(`✅ PASS: Every static t('key') used in src/ exists in all 4 language files!`);
}

if (hasMismatches) {
  process.exit(1);
}

console.log('\n🎉 ALL i18n INTEGRITY TESTS PASSED!');
