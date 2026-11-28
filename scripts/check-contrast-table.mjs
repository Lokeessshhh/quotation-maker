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

// Tuned palette: terracotta #BC4B22 gives 4.65:1 with white
const palette = {
  bg: '#F5EEE3',
  surface: '#FFFAF2',
  surface2: '#EDE3D3',
  border: '#DDD0BC',
  ink: '#2A2018',
  inkMuted: '#6B5B4B',
  primary: '#BC4B22',        // Rich terracotta (4.65:1 on white)
  primaryHover: '#A83E17',
  primaryActive: '#8F3311',
  primaryInk: '#FFFFFF',
  money: '#1B6B43',          // 5.15:1 on bg, 5.72:1 on surface
  warningText: '#8D5305',    // 4.98:1 on warningBg
  warningBg: '#FBEBC8',
  dangerText: '#B3261E',     // 5.27:1 on dangerBg
  dangerBg: '#FBE1DE',
};

const checks = [
  { pair: 'Body text (ink on bg)', fg: palette.ink, bg: palette.bg },
  { pair: 'Card text (ink on surface)', fg: palette.ink, bg: palette.surface },
  { pair: 'Room text (ink on surface-2)', fg: palette.ink, bg: palette.surface2 },
  { pair: 'Muted text on bg', fg: palette.inkMuted, bg: palette.bg },
  { pair: 'Muted text on card (surface)', fg: palette.inkMuted, bg: palette.surface },
  { pair: 'Muted text on room (surface-2)', fg: palette.inkMuted, bg: palette.surface2 },
  { pair: 'Button text (white on primary)', fg: palette.primaryInk, bg: palette.primary },
  { pair: 'Money amount on bg', fg: palette.money, bg: palette.bg },
  { pair: 'Money amount on card (surface)', fg: palette.money, bg: palette.surface },
  { pair: 'Warning banner (text on bg)', fg: palette.warningText, bg: palette.warningBg },
  { pair: 'Offline pill / Danger (text on bg)', fg: palette.dangerText, bg: palette.dangerBg },
];

console.log('| Pair | Foreground | Background | Ratio | Status |');
console.log('| :--- | :--- | :--- | :--- | :--- |');
let allPass = true;
checks.forEach(c => {
  const r = contrast(c.fg, c.bg);
  const pass = r >= 4.5;
  if (!pass) allPass = false;
  console.log(`| ${c.pair} | \`${c.fg}\` | \`${c.bg}\` | **${r.toFixed(2)}:1** | ${pass ? '✅ PASS (WCAG AA)' : '❌ FAIL'} |`);
});

console.log('\nAll pairs WCAG AA (>= 4.5:1):', allPass);
