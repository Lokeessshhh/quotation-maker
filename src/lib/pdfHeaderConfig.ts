import type { HeaderTemplateId, HeaderAlignment, BusinessProfile, Quotation } from '../types/quotation';

export function sanitizeDevanagariForPDF(text: string | number | undefined | null): string {
  if (text === undefined || text === null) return '';
  const s = String(text).trim();
  if (s === 'undefined' || s === 'null' || s === 'NaN') return '';
  return s
    // Convert Devanagari numerals (०-९) to Western ASCII digits (0-9)
    .replace(/[\u0966-\u096F]/g, (d) => String(d.charCodeAt(0) - 0x0966))
    // Normalize decomposed Chandra A (अ + ॅ) to precomposed ॲ (U+0972)
    .replace(/\u0905[\u200B-\u200D\uFEFF]?\u0945/g, '\u0972')
    // Remove zero-width formatting characters
    .replace(/[\u200B-\u200D\uFEFF]/g, '');
}

export interface ColorPreset {
  id: string;
  nameKey: string;
  hex: string;
}

export const COLOR_PRESETS: ColorPreset[] = [
  { id: 'royal_blue', nameKey: 'color_royal_blue', hex: '#1E3A8A' },
  { id: 'terracotta', nameKey: 'color_terracotta', hex: '#B44018' },
  { id: 'forest_green', nameKey: 'color_forest_green', hex: '#1E5E3A' },
  { id: 'charcoal', nameKey: 'color_charcoal', hex: '#334155' },
  { id: 'maroon', nameKey: 'color_maroon', hex: '#831843' },
  { id: 'teal', nameKey: 'color_teal', hex: '#0F766E' },
  { id: 'mustard', nameKey: 'color_mustard', hex: '#845306' },
  { id: 'plum', nameKey: 'color_plum', hex: '#6B21A8' },
];

export const DEFAULT_ACCENT_COLOR = '#1E3A8A';

export interface HeaderTemplateDef {
  id: HeaderTemplateId;
  titleKey: string;
  descriptionKey: string;
  lockedAlign?: HeaderAlignment;
  lockReasonKey?: string;
}

export const HEADER_TEMPLATES: HeaderTemplateDef[] = [
  {
    id: 't1',
    titleKey: 'header.template_t1_title',
    descriptionKey: 'header.template_t1_desc',
  },
  {
    id: 't2',
    titleKey: 'header.template_t2_title',
    descriptionKey: 'header.template_t2_desc',
    lockedAlign: 'center',
    lockReasonKey: 'header.lock_reason_center',
  },
  {
    id: 't3',
    titleKey: 'header.template_t3_title',
    descriptionKey: 'header.template_t3_desc',
    lockedAlign: 'right',
    lockReasonKey: 'header.lock_reason_right',
  },
  {
    id: 't4',
    titleKey: 'header.template_t4_title',
    descriptionKey: 'header.template_t4_desc',
  },
  {
    id: 't5',
    titleKey: 'header.template_t5_title',
    descriptionKey: 'header.template_t5_desc',
  },
  {
    id: 't6',
    titleKey: 'header.template_t6_title',
    descriptionKey: 'header.template_t6_desc',
  },
];

// Color & Contrast Mathematics
export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  let fullHex = clean;
  if (clean.length === 3) {
    fullHex = clean.split('').map((c) => c + c).join('');
  }
  const num = parseInt(fullHex.slice(0, 6), 16);
  if (isNaN(num)) return [30, 58, 138];
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (c: number) => {
    const clamped = Math.max(0, Math.min(255, Math.round(c)));
    return clamped.toString(16).padStart(2, '0').toUpperCase();
  };
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

function sRGBtoLin(c: number): number {
  const v = c / 255;
  return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

export function getLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * sRGBtoLin(r) + 0.7152 * sRGBtoLin(g) + 0.0722 * sRGBtoLin(b);
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const l1 = getLuminance(hex1);
  const l2 = getLuminance(hex2);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Auto-darkens a color if its contrast on white (#FFFFFF) is below minRatio (4.5:1)
 */
export function autoDarkenColor(hex: string, minRatio = 4.5): { hex: string; adjusted: boolean; ratio: number } {
  let [r, g, b] = hexToRgb(hex);
  let currentHex = rgbToHex(r, g, b);
  let ratio = getContrastRatio(currentHex, '#FFFFFF');

  if (ratio >= minRatio) {
    return { hex: currentHex, adjusted: false, ratio };
  }

  // Iteratively scale down RGB channels until contrast >= minRatio
  const factor = 0.95;
  let iterations = 0;
  while (ratio < minRatio && iterations < 50 && (r > 5 || g > 5 || b > 5)) {
    r = Math.max(0, Math.round(r * factor));
    g = Math.max(0, Math.round(g * factor));
    b = Math.max(0, Math.round(b * factor));
    currentHex = rgbToHex(r, g, b);
    ratio = getContrastRatio(currentHex, '#FFFFFF');
    iterations++;
  }

  return { hex: currentHex, adjusted: true, ratio };
}

/**
 * Returns readable text color ('#FFFFFF' or '#1E293B') for a background colored with accentHex
 */
export function getReadableBandTextColor(bgHex: string): string {
  const whiteContrast = getContrastRatio('#FFFFFF', bgHex);
  const darkContrast = getContrastRatio('#1E293B', bgHex);
  return whiteContrast >= 4.5 || whiteContrast >= darkContrast ? '#FFFFFF' : '#1E293B';
}

/**
 * Computes a solid 12% light tint of the accent mixed with white (#FFFFFF)
 */
export function getTint12Color(accentHex: string): string {
  const [r, g, b] = hexToRgb(accentHex);
  const tintR = Math.round(r * 0.12 + 255 * 0.88);
  const tintG = Math.round(g * 0.12 + 255 * 0.88);
  const tintB = Math.round(b * 0.12 + 255 * 0.88);
  return rgbToHex(tintR, tintG, tintB);
}

/**
 * Computes a solid 6% ultra-light tint for table header backgrounds
 */
export function getTint6Color(accentHex: string): string {
  const [r, g, b] = hexToRgb(accentHex);
  const tintR = Math.round(r * 0.06 + 255 * 0.94);
  const tintG = Math.round(g * 0.06 + 255 * 0.94);
  const tintB = Math.round(b * 0.06 + 255 * 0.94);
  return rgbToHex(tintR, tintG, tintB);
}

export interface HeaderRenderData {
  templateId: HeaderTemplateId;
  alignment: HeaderAlignment;
  accentColor: string;
  tintColor: string;
  tableHeaderTintColor: string;
  bandTextColor: string;
  businessName: string;
  tagline: string | null;
  logoBase64: string | null;
  contractorName: string | null;
  phone: string | null;
  secondaryPhone: string | null;
  email: string | null;
  address: string | null;
  gstNumber: string | null;
  contactItems: string[];
  contactLine: string;
}

export function getHeaderRenderData(
  profile: Partial<BusinessProfile>,
  quote?: Partial<Quotation>,
  phoneLabel = 'Phone'
): HeaderRenderData {
  const templateId: HeaderTemplateId = (quote?.headerTemplateId || profile.headerTemplateId || 't1') as HeaderTemplateId;
  const templateDef = HEADER_TEMPLATES.find((t) => t.id === templateId) || HEADER_TEMPLATES[0];

  const alignment: HeaderAlignment = templateDef.lockedAlign
    ? templateDef.lockedAlign
    : (profile.headerAlign || 'left');

  const rawAccent = (quote?.headerAccentColor || profile.headerAccentColor || DEFAULT_ACCENT_COLOR).trim();
  const { hex: accentColor } = autoDarkenColor(rawAccent, 4.5);
  const tintColor = getTint12Color(accentColor);
  const tableHeaderTintColor = getTint6Color(accentColor);
  const bandTextColor = getReadableBandTextColor(accentColor);

  const fields = profile.headerFields || {
    logo: true,
    contractorName: true,
    phone: true,
    secondaryPhone: true,
    email: true,
    address: true,
    gstin: true,
    tagline: true,
  };

  const businessName = sanitizeDevanagariForPDF(profile.businessName || '');
  const tagline = (fields.tagline && profile.tagline && profile.tagline.trim())
    ? sanitizeDevanagariForPDF(profile.tagline.trim())
    : null;
  const logoBase64 = (fields.logo && profile.logoBase64 && profile.logoBase64.trim())
    ? profile.logoBase64
    : null;
  const contractorName = (fields.contractorName && profile.contractorName && profile.contractorName.trim())
    ? sanitizeDevanagariForPDF(profile.contractorName.trim())
    : null;
  const phone = (fields.phone && profile.phone && profile.phone.trim())
    ? sanitizeDevanagariForPDF(profile.phone.trim())
    : null;
  const secondaryPhone = (fields.secondaryPhone && profile.secondaryPhone && profile.secondaryPhone.trim())
    ? sanitizeDevanagariForPDF(profile.secondaryPhone.trim())
    : null;
  const email = (fields.email && profile.email && profile.email.trim())
    ? sanitizeDevanagariForPDF(profile.email.trim())
    : null;
  const address = (fields.address && profile.address && profile.address.trim())
    ? sanitizeDevanagariForPDF(profile.address.trim())
    : null;
  const gstNumber = (fields.gstin && profile.gstNumber && profile.gstNumber.trim())
    ? sanitizeDevanagariForPDF(profile.gstNumber.trim())
    : null;

  // Build clean contact items without stray separators
  const contactItems: string[] = [];
  if (contractorName) contactItems.push(contractorName);
  if (phone) contactItems.push(`${phoneLabel}: ${phone}`);
  if (secondaryPhone) contactItems.push(secondaryPhone);
  if (email) contactItems.push(email);

  const contactLine = contactItems.join(' | ');

  return {
    templateId,
    alignment,
    accentColor,
    tintColor,
    tableHeaderTintColor,
    bandTextColor,
    businessName,
    tagline,
    logoBase64,
    contractorName,
    phone,
    secondaryPhone,
    email,
    address,
    gstNumber,
    contactItems,
    contactLine,
  };
}
