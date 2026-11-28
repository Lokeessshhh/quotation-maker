import React from 'react';
import { Document, Page, Text, View, StyleSheet, Font, Image } from '@react-pdf/renderer';
import path from 'path';
import { formatCurrencyIN } from '../../lib/calculations';
import type { Quotation, BusinessProfile } from '../../types/quotation';
import en from '../../i18n/en.json';
import hinglish from '../../i18n/hinglish.json';
import hi from '../../i18n/hi.json';
import mr from '../../i18n/mr.json';

import { DEFAULT_TERMS_BY_LANG } from '../../store/useProfileStore';
import { getHeaderRenderData } from '../../lib/pdfHeaderConfig';
import { PDFHeaderRenderer } from './PDFHeaderRenderer';

const isBrowser = typeof window !== 'undefined';
const regularFontSrc = isBrowser
  ? `${window.location.origin}/fonts/Mukta-Regular.ttf`
  : (typeof process !== 'undefined' && process.cwd ? path.join(process.cwd(), 'public/fonts/Mukta-Regular.ttf') : '/fonts/Mukta-Regular.ttf');
const boldFontSrc = isBrowser
  ? `${window.location.origin}/fonts/Mukta-Bold.ttf`
  : (typeof process !== 'undefined' && process.cwd ? path.join(process.cwd(), 'public/fonts/Mukta-Bold.ttf') : '/fonts/Mukta-Bold.ttf');

try {
  Font.register({
    family: 'Mukta',
    fonts: [
      { src: regularFontSrc, fontWeight: 'normal' },
      { src: boldFontSrc, fontWeight: 'bold' },
    ],
  });
} catch {
  // Ignore re-registration
}

Font.registerHyphenationCallback((word) => [word]);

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

export function localizeRoomName(name: string | undefined | null, lang: string): string {
  if (!name) return '';
  const trimmed = String(name).trim();
  const match = trimmed.match(/^(\d+)$/) || trimmed.match(/^(?:Room|कमरा|खोली)\s*(\d+)$/i);
  if (match) {
    const num = match[1];
    if (lang === 'mr') return `खोली ${num}`;
    if (lang === 'hi') return `कमरा ${num}`;
    return `Room ${num}`;
  }
  return sanitizeDevanagariForPDF(trimmed);
}

const i18nMaps: Record<string, typeof en.pdf> = {
  en: en.pdf,
  hinglish: hinglish.pdf as typeof en.pdf,
  hi: hi.pdf as typeof en.pdf,
  mr: mr.pdf as typeof en.pdf,
};

const styles = StyleSheet.create({
  page: {
    paddingTop: 28,
    paddingBottom: 40,
    paddingHorizontal: 28,
    fontFamily: 'Mukta',
    fontSize: 9,
    color: '#1e293b',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderBottomWidth: 1.5,
    borderColor: '#1e3a8a',
    paddingBottom: 6,
    marginBottom: 8,
  },
  brandCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    maxWidth: '65%',
  },
  logo: {
    width: 48,
    height: 48,
    objectFit: 'contain',
  },
  businessTitle: {
    fontSize: 15,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  metaText: {
    fontSize: 8,
    color: '#475569',
  },
  clientBox: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    padding: 6,
    borderRadius: 4,
    marginBottom: 8,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  clientName: {
    fontSize: 10.5,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    color: '#0f172a',
  },
  sectionHeaderContainer: {
    backgroundColor: '#e2e8f0',
    paddingVertical: 3,
    paddingHorizontal: 6,
    marginTop: 6,
    marginBottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontSize: 10,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    color: '#1e293b',
  },
  table: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 6,
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#e2e8f0',
    minHeight: 22,
    alignItems: 'center',
  },
  tableHeader: {
    backgroundColor: '#f1f5f9',
    fontFamily: 'Mukta',
    fontWeight: 'bold',
  },
  colSr: { width: '6%', padding: 3, textAlign: 'center' },
  colDesc: { width: '46%', padding: 3 },
  colSize: { width: '20%', padding: 3, textAlign: 'right' },
  colRate: { width: '13%', padding: 3, textAlign: 'right' },
  colAmt: { width: '15%', padding: 3, textAlign: 'right' },
  
  sizePrimary: { fontSize: 8.5 },
  sizeSecondary: { fontSize: 7.5, color: '#64748b' },

  bottomSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  leftPaymentCol: {
    width: '52%',
  },
  rightTotalsCol: {
    width: '45%',
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    padding: 6,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 1.5,
  },
  grandTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1.5,
    borderColor: '#1e3a8a',
    marginTop: 3,
    paddingTop: 3,
  },
  grandTotalText: {
    fontSize: 11,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    color: '#1e3a8a',
  },
  advanceText: {
    fontSize: 9.5,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    color: '#059669',
  },
  paymentBox: {
    padding: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    marginBottom: 6,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  qrImage: {
    width: 60,
    height: 60,
  },
  paymentTitle: {
    fontSize: 9,
    fontFamily: 'Mukta',
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 2,
  },
  termsBox: {
    padding: 6,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    backgroundColor: '#fafafa',
  },
  signatureBox: {
    marginTop: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: 10,
    borderTopWidth: 0.5,
    borderColor: '#cbd5e1',
  },
  sigLine: {
    width: '45%',
    textAlign: 'center',
    fontSize: 8,
    color: '#64748b',
  },
  pageNumber: {
    position: 'absolute',
    bottom: 15,
    left: 28,
    right: 28,
    textAlign: 'center',
    color: '#94a3b8',
    fontSize: 8,
    borderTopWidth: 0.5,
    borderColor: '#e2e8f0',
    paddingTop: 4,
  },
});

function formatDDMMYYYY(timestamp: number): string {
  const d = new Date(timestamp);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

export interface QuotationPDFDocumentProps {
  quote: Quotation;
  profile: BusinessProfile;
  upiQrDataUrl?: string | null;
  lang?: 'en' | 'hinglish' | 'hi' | 'mr';
}

export const QuotationPDFDocument = ({ quote, profile, upiQrDataUrl, lang = 'en' }: QuotationPDFDocumentProps) => {
  const rawLabels = i18nMaps[lang] || i18nMaps.en;
  const labels: Record<string, string> = {};
  for (const [k, v] of Object.entries(rawLabels)) {
    labels[k] = sanitizeDevanagariForPDF(v as string);
  }

  const validUntilDate = quote.validTill
    ? formatDDMMYYYY(quote.validTill)
    : formatDDMMYYYY(quote.createdAt + (profile.defaultValidityDays || 15) * 86400000);

  const formattedCreatedDate = formatDDMMYYYY(quote.createdAt);

  const allDefaultTerms = Object.values(DEFAULT_TERMS_BY_LANG).flat();
  const isDefaultTermsList = !quote.termsAndConditions || quote.termsAndConditions.length === 0 ||
    quote.termsAndConditions.every((t) => allDefaultTerms.includes(t));

  const resolvedTerms = isDefaultTermsList
    ? (DEFAULT_TERMS_BY_LANG[lang] || DEFAULT_TERMS_BY_LANG.en)
    : quote.termsAndConditions;

  const headerData = getHeaderRenderData(profile, quote, labels.phone);

  return React.createElement(
    Document,
    null,
    React.createElement(
      Page,
      { size: 'A4', style: styles.page, wrap: true },

      // Header using chosen template and accent color
      React.createElement(PDFHeaderRenderer, {
        headerData,
        quoteNumber: quote.quoteNumber,
        formattedDate: formattedCreatedDate,
        validUntilDate,
        labels: {
          quote_no: labels.quote_no,
          date: labels.date,
          gst: labels.gst,
          valid_till: labels.valid_till,
          phone: labels.phone,
        },
      }),

      // Client Info
      React.createElement(
        View,
        { style: styles.clientBox },
        React.createElement(
          View,
          null,
          React.createElement(Text, { style: styles.clientName }, `${labels.client}: ${sanitizeDevanagariForPDF(quote.client.name)}`),
          React.createElement(Text, { style: styles.metaText }, `${labels.site}: ${sanitizeDevanagariForPDF(quote.client.siteAddress)}`)
        ),
        React.createElement(
          View,
          { style: { alignItems: 'flex-end' } },
          React.createElement(Text, { style: styles.metaText }, `${labels.phone}: ${quote.client.phone}`)
        )
      ),

      // Items Table with fixed header
      React.createElement(
        View,
        { style: styles.table },
        React.createElement(
          View,
          { style: [styles.tableRow, styles.tableHeader, { backgroundColor: headerData.tableHeaderTintColor }], fixed: true },
          React.createElement(Text, { style: styles.colSr }, labels.sr),
          React.createElement(Text, { style: styles.colDesc }, labels.description),
          React.createElement(Text, { style: styles.colSize }, labels.size_area),
          React.createElement(Text, { style: styles.colRate }, labels.rate),
          React.createElement(Text, { style: styles.colAmt }, labels.amount)
        ),
        quote.sections.map((sec) => [
          // Section Header (localized room name)
          React.createElement(
            View,
            { key: `title-${sec.id}`, style: [styles.sectionHeaderContainer, { backgroundColor: headerData.tintColor }], wrap: false },
            React.createElement(Text, { style: styles.sectionTitle }, localizeRoomName(sec.name, lang)),
            React.createElement(Text, { style: styles.sectionTitle }, `${labels.subtotal}: ${formatCurrencyIN(sec.subtotalInPaise)}`)
          ),
          // Rows
          ...sec.rows.map((row, rIdx) => {
            let sizeMarkup: any = null;
            let rateMarkup: string = '-';

            if (row.unit === 'sqft') {
              const hasLength = Boolean(row.length?.raw && String(row.length.raw).trim() && row.length.raw !== 'undefined');
              const hasHeight = Boolean(row.heightBreadth?.raw && String(row.heightBreadth.raw).trim() && row.heightBreadth.raw !== 'undefined');
              
              const sizeString = (hasLength && hasHeight)
                ? `${sanitizeDevanagariForPDF(row.length?.raw)} × ${sanitizeDevanagariForPDF(row.heightBreadth?.raw)}`
                : (hasLength ? sanitizeDevanagariForPDF(row.length?.raw) : (hasHeight ? sanitizeDevanagariForPDF(row.heightBreadth?.raw) : '-'));

              const areaString = (row.calculatedArea && row.calculatedArea > 0)
                ? `(${sanitizeDevanagariForPDF(row.calculatedArea)} sqft)`
                : null;

              sizeMarkup = React.createElement(
                View,
                null,
                React.createElement(Text, { style: styles.sizePrimary }, sizeString),
                areaString ? React.createElement(Text, { style: styles.sizeSecondary }, areaString) : null
              );
              rateMarkup = (row.rateInPaise && row.rateInPaise > 0) ? `${formatCurrencyIN(row.rateInPaise)} / sqft` : '-';
            } else if (row.unit === 'rft') {
              const hasLength = Boolean(row.length?.raw && String(row.length.raw).trim() && row.length.raw !== 'undefined');
              const sizeString = hasLength ? sanitizeDevanagariForPDF(row.length?.raw) : '-';
              const areaString = (row.calculatedArea && row.calculatedArea > 0)
                ? `(${sanitizeDevanagariForPDF(row.calculatedArea)} rft)`
                : null;

              sizeMarkup = React.createElement(
                View,
                null,
                React.createElement(Text, { style: styles.sizePrimary }, sizeString),
                areaString ? React.createElement(Text, { style: styles.sizeSecondary }, areaString) : null
              );
              rateMarkup = (row.rateInPaise && row.rateInPaise > 0) ? `${formatCurrencyIN(row.rateInPaise)} / rft` : '-';
            } else if (row.unit === 'nos') {
              const qtyVal = row.qty && row.qty > 0 ? row.qty : 1;
              sizeMarkup = React.createElement(
                View,
                null,
                React.createElement(Text, { style: styles.sizePrimary }, `${sanitizeDevanagariForPDF(qtyVal)} ${labels.pieces}`)
              );
              rateMarkup = (row.rateInPaise && row.rateInPaise > 0) ? `${formatCurrencyIN(row.rateInPaise)} / ${labels.pieces}` : '-';
            } else {
              // Lumpsum: show only amount in amount col, no "/ एकरकमी", no wrapping
              sizeMarkup = React.createElement(Text, { style: styles.sizePrimary }, labels.lumpsum);
              rateMarkup = (row.rateInPaise && row.rateInPaise > 0) ? formatCurrencyIN(row.rateInPaise) : '-';
            }

            return React.createElement(
              View,
              {
                key: row.id,
                style: styles.tableRow,
                wrap: rIdx === 0 ? false : undefined
              },
              React.createElement(Text, { style: styles.colSr }, String(row.order)),
              React.createElement(Text, { style: styles.colDesc }, sanitizeDevanagariForPDF(row.description) || '-'),
              React.createElement(View, { style: styles.colSize }, sizeMarkup),
              React.createElement(Text, { style: styles.colRate }, rateMarkup),
              React.createElement(Text, { style: styles.colAmt }, formatCurrencyIN(row.amountInPaise || 0))
            );
          })
        ])
      ),

      // Bottom Summary & Payment Section
      React.createElement(
        View,
        { style: styles.bottomSection, wrap: false },
        
        // Left: Payment & UPI QR Code + ALL Terms
        React.createElement(
          View,
          { style: styles.leftPaymentCol },
          (upiQrDataUrl || profile.upiId || profile.bankDetails?.bankName || profile.bankDetails?.accountNumber || profile.bankDetails?.ifscCode)
            ? React.createElement(
                View,
                { style: styles.paymentBox },
                upiQrDataUrl ? React.createElement(Image, { src: upiQrDataUrl, style: styles.qrImage }) : null,
                React.createElement(
                  View,
                  { style: { flex: 1 } },
                  React.createElement(Text, { style: styles.paymentTitle }, labels.payment_details),
                  profile.upiId ? React.createElement(Text, { style: styles.metaText }, `UPI ID: ${profile.upiId}`) : null,
                  profile.bankDetails?.bankName ? React.createElement(Text, { style: styles.metaText }, `Bank: ${profile.bankDetails.bankName}`) : null,
                  profile.bankDetails?.accountNumber ? React.createElement(Text, { style: styles.metaText }, `A/C: ${profile.bankDetails.accountNumber}`) : null,
                  profile.bankDetails?.ifscCode ? React.createElement(Text, { style: styles.metaText }, `IFSC: ${profile.bankDetails.ifscCode}`) : null
                )
              )
            : null,
          React.createElement(
            View,
            { style: styles.termsBox },
            React.createElement(Text, { style: styles.paymentTitle }, labels.terms_title),
            // Display terms matching language or contractor custom terms
            resolvedTerms.map((t, idx) => React.createElement(Text, { key: idx, style: styles.metaText }, `• ${sanitizeDevanagariForPDF(t)}`))
          )
        ),

        // Right: Totals
        React.createElement(
          View,
          { style: styles.rightTotalsCol },
          React.createElement(
            View,
            { style: styles.totalRow },
            React.createElement(Text, null, `${labels.subtotal}:`),
            React.createElement(Text, null, formatCurrencyIN(quote.subtotalInPaise))
          ),
          quote.discountInPaise > 0 ? React.createElement(
            View,
            { style: styles.totalRow },
            React.createElement(Text, null, `${labels.discount} (${quote.discountValue}%):`),
            React.createElement(Text, null, `-${formatCurrencyIN(quote.discountInPaise)}`)
          ) : null,
          quote.gstEnabled ? React.createElement(
            View,
            { style: styles.totalRow },
            React.createElement(Text, null, `${labels.gst} (${quote.gstRate}%):`),
            React.createElement(Text, null, `+${formatCurrencyIN(quote.gstInPaise)}`)
          ) : null,
          React.createElement(
            View,
            { style: [styles.grandTotalRow, { borderColor: headerData.accentColor }] },
            React.createElement(Text, { style: [styles.grandTotalText, { color: headerData.accentColor }] }, `${labels.grand_total}:`),
            React.createElement(Text, { style: [styles.grandTotalText, { color: headerData.accentColor }] }, formatCurrencyIN(quote.grandTotalInPaise))
          ),
          React.createElement(
            View,
            { style: [styles.totalRow, { marginTop: 4 }] },
            React.createElement(Text, { style: styles.advanceText }, `${labels.advance} (${quote.advancePercentage}%):`),
            React.createElement(Text, { style: styles.advanceText }, formatCurrencyIN(quote.advanceAmountInPaise))
          )
        )
      ),

      // Signature Area with 40px blank space
      React.createElement(
        View,
        { style: styles.signatureBox, wrap: false },
        React.createElement(Text, { style: styles.sigLine }, labels.client_sign),
        React.createElement(Text, { style: styles.sigLine }, labels.authorized_sign)
      ),

      // Footer
      React.createElement(Text, {
        style: styles.pageNumber,
        render: ({ pageNumber, totalPages }) => `${labels.quote_no} ${quote.quoteNumber} | ${labels.page} ${pageNumber} ${labels.of} ${totalPages}`,
        fixed: true
      })
    )
  );
};
