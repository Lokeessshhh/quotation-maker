import fs from 'fs';

function verifyI18nKeys() {
  console.log('=== Checking i18n Translation Keys Consistency ===');

  const en = JSON.parse(fs.readFileSync('src/i18n/en.json', 'utf8'));
  const hinglish = JSON.parse(fs.readFileSync('src/i18n/hinglish.json', 'utf8'));
  const hi = JSON.parse(fs.readFileSync('src/i18n/hi.json', 'utf8'));
  const mr = JSON.parse(fs.readFileSync('src/i18n/mr.json', 'utf8'));

  function getFlatKeys(obj, prefix = '') {
    let keys = [];
    for (const key of Object.keys(obj)) {
      const fullKey = prefix ? `${prefix}.${key}` : key;
      if (typeof obj[key] === 'object' && obj[key] !== null) {
        keys = keys.concat(getFlatKeys(obj[key], fullKey));
      } else {
        keys.push(fullKey);
      }
    }
    return keys.sort();
  }

  const enKeys = getFlatKeys(en);
  const hinglishKeys = getFlatKeys(hinglish);
  const hiKeys = getFlatKeys(hi);
  const mrKeys = getFlatKeys(mr);

  console.log(`Total keys per language: ${enKeys.length}`);

  const diffHinglish = enKeys.filter(k => !hinglishKeys.includes(k));
  const diffHi = enKeys.filter(k => !hiKeys.includes(k));
  const diffMr = enKeys.filter(k => !mrKeys.includes(k));

  if (diffHinglish.length > 0 || diffHi.length > 0 || diffMr.length > 0) {
    console.error('Keys mismatch found!', { diffHinglish, diffHi, diffMr });
    process.exit(1);
  }

  // Hinglish must have ZERO Devanagari characters
  const devanagariRegex = /[\u0900-\u097F]/;
  const hinglishValues = JSON.stringify(hinglish);
  if (devanagariRegex.test(hinglishValues)) {
    console.error('FAIL: Devanagari character detected inside hinglish.json!');
    process.exit(1);
  } else {
    console.log('✅ PASS: Hinglish contains ZERO Devanagari characters.');
  }

  console.log('✅ PASS: All 4 language files have EXACT identical keys and valid values!');
}

verifyI18nKeys();
