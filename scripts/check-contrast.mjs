function hexToRgb(hex) {
  hex = hex.replace('#', '');
  if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
  const num = parseInt(hex, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

function luminance(r, g, b) {
  const [rs, gs, bs] = [r, g, b].map(c => {
    c = c / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrast(hex1, hex2) {
  const [r1, g1, b1] = hexToRgb(hex1);
  const [r2, g2, b2] = hexToRgb(hex2);
  const l1 = luminance(r1, g1, b1);
  const l2 = luminance(r2, g2, b2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

const colors = {
  bg: '#F5EEE3',
  surface: '#FFFAF2',
  surface2: '#EDE3D3',
  border: '#DDD0BC',
  ink: '#2A2018',
  inkMuted: '#6B5B4B',
  primary: '#C4552D',
  primaryInk: '#FFFFFF',
  money: '#1F7A4D',
  warningText: '#B7791F',
  warningBg: '#FBEBC8',
  dangerText: '#B3261E',
  dangerBg: '#FBE1DE',
};

const pairs = [
  { name: 'ink on bg', fg: colors.ink, bg: colors.bg },
  { name: 'ink on surface', fg: colors.ink, bg: colors.surface },
  { name: 'ink on surface-2', fg: colors.ink, bg: colors.surface2 },
  { name: 'ink-muted on bg', fg: colors.inkMuted, bg: colors.bg },
  { name: 'ink-muted on surface', fg: colors.inkMuted, bg: colors.surface },
  { name: 'ink-muted on surface-2', fg: colors.inkMuted, bg: colors.surface2 },
  { name: 'primary-ink on primary', fg: colors.primaryInk, bg: colors.primary },
  { name: 'primary on bg', fg: colors.primary, bg: colors.bg },
  { name: 'primary on surface', fg: colors.primary, bg: colors.surface },
  { name: 'money on bg', fg: colors.money, bg: colors.bg },
  { name: 'money on surface', fg: colors.money, bg: colors.surface },
  { name: 'warning-text on warning-bg', fg: colors.warningText, bg: colors.warningBg },
  { name: 'danger-text on danger-bg', fg: colors.dangerText, bg: colors.dangerBg },
];

console.log('--- Initial Contrast Audit ---');
let hasFails = false;
pairs.forEach(p => {
  const cr = contrast(p.fg, p.bg);
  const passAA = cr >= 4.5;
  const passAALarge = cr >= 3.0;
  console.log(`${p.name.padEnd(28)} | ${p.fg} on ${p.bg} | Ratio: ${cr.toFixed(2)}:1 | ${passAA ? 'PASS (AA)' : (passAALarge ? 'PASS (Large AA)' : 'FAIL')}`);
  if (!passAA) hasFails = true;
});

// If any fail 4.5:1, optimize them
console.log('\n--- Optimization for 100% WCAG AA (>= 4.5:1) ---');
// Let's test darker ink-muted if needed
let optInkMuted = colors.inkMuted;
while (contrast(optInkMuted, colors.surface2) < 4.5) {
  const [r, g, b] = hexToRgb(optInkMuted);
  const nextR = Math.max(0, r - 2);
  const nextG = Math.max(0, g - 2);
  const nextB = Math.max(0, b - 2);
  optInkMuted = '#' + [nextR, nextG, nextB].map(c => c.toString(16).padStart(2, '0')).join('');
}
console.log(`Optimized inkMuted for surface-2: ${optInkMuted}`);
console.log(`  on bg (${colors.bg}): ${contrast(optInkMuted, colors.bg).toFixed(2)}:1`);
console.log(`  on surface (${colors.surface}): ${contrast(optInkMuted, colors.surface).toFixed(2)}:1`);
console.log(`  on surface-2 (${colors.surface2}): ${contrast(optInkMuted, colors.surface2).toFixed(2)}:1`);

// Let's test warningText on warningBg
let optWarningText = colors.warningText;
while (contrast(optWarningText, colors.warningBg) < 4.5) {
  const [r, g, b] = hexToRgb(optWarningText);
  const nextR = Math.max(0, r - 2);
  const nextG = Math.max(0, g - 2);
  const nextB = Math.max(0, b - 2);
  optWarningText = '#' + [nextR, nextG, nextB].map(c => c.toString(16).padStart(2, '0')).join('');
}
console.log(`Optimized warningText for warningBg: ${optWarningText}`);
console.log(`  on warningBg (${colors.warningBg}): ${contrast(optWarningText, colors.warningBg).toFixed(2)}:1`);

// Let's test dangerText on dangerBg
let optDangerText = colors.dangerText;
while (contrast(optDangerText, colors.dangerBg) < 4.5) {
  const [r, g, b] = hexToRgb(optDangerText);
  const nextR = Math.max(0, r - 2);
  const nextG = Math.max(0, g - 2);
  const nextB = Math.max(0, b - 2);
  optDangerText = '#' + [nextR, nextG, nextB].map(c => c.toString(16).padStart(2, '0')).join('');
}
console.log(`Optimized dangerText for dangerBg: ${optDangerText}`);
console.log(`  on dangerBg (${colors.dangerBg}): ${contrast(optDangerText, colors.dangerBg).toFixed(2)}:1`);
