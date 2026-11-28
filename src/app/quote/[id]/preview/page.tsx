'use client';

import React, { useEffect, useState, useMemo, use } from 'react';
import Link from 'next/link';
import { ArrowLeft, Share2, Download, Edit3, ZoomIn, ZoomOut, RotateCcw, Check, Loader2, Building, ArrowRight } from 'lucide-react';
import { useQuoteEditorStore } from '@/store/useQuoteEditorStore';
import { useProfileStore } from '@/store/useProfileStore';
import { useI18nStore, Language } from '@/store/useI18nStore';
import { QuotationPDFDocument } from '@/components/pdf/QuotationPDFDocument';
import PdfCanvasViewer from '@/components/pdf/PdfCanvasViewer';
import { COLOR_PRESETS } from '@/lib/pdfHeaderConfig';
import QRCode from 'qrcode';

export default function QuotePreviewPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const quoteId = unwrappedParams.id;

  const { quote, loadQuote, updatePdfLanguage, updateHeaderAccentColor, updateStatus } = useQuoteEditorStore();
  const { profile, loadProfile } = useProfileStore();
  const { t, language: appLanguage } = useI18nStore();

  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isPreparing, setIsPreparing] = useState(true);
  const [fallbackNotice, setFallbackNotice] = useState<string | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isSharing, setIsSharing] = useState(false);

  // Check if profile has required business details (name & phone)
  const isProfileIncomplete = !profile?.businessName?.trim() || !profile?.phone?.trim();

  // Active PDF language: defaults to quote.pdfLanguage, then appLanguage, then 'en'
  const activePdfLang: Language = (quote?.pdfLanguage || appLanguage || 'en') as Language;

  // 1. Initial Load
  useEffect(() => {
    loadQuote(quoteId);
    loadProfile();
  }, [quoteId, loadQuote, loadProfile]);

  // 2. Pre-generate / Regenerate PDF Blob on load or language/quote change
  useEffect(() => {
    let isCancelled = false;

    async function generatePdf() {
      if (!quote) return;
      if (isProfileIncomplete) {
        setIsPreparing(false);
        return;
      }
      setIsPreparing(true);

      try {
        // Small delay to ensure preparing state displays smoothly
        await new Promise((r) => setTimeout(r, 350));
        // Generate UPI QR if available
        let upiQrDataUrl: string | undefined = undefined;
        if (profile?.upiId && quote.advanceAmountInPaise > 0) {
          const advanceRupees = Math.round(quote.advanceAmountInPaise / 100);
          const upiString = `upi://pay?pa=${encodeURIComponent(profile.upiId)}&pn=${encodeURIComponent(
            profile.businessName || profile.contractorName || 'Contractor'
          )}&am=${advanceRupees}&cu=INR`;
          try {
            upiQrDataUrl = await QRCode.toDataURL(upiString, { margin: 1, width: 256 });
          } catch (e) {
            console.warn('Could not generate UPI QR:', e);
          }
        }

        // Lazy-load @react-pdf/renderer
        const { pdf } = await import('@react-pdf/renderer');

        const doc = React.createElement(QuotationPDFDocument, {
          quote,
          profile,
          upiQrDataUrl,
          lang: activePdfLang,
        });

        const blob = await pdf(doc as any).toBlob();
        if (isCancelled) return;

        if (pdfUrl) {
          URL.revokeObjectURL(pdfUrl);
        }

        const newUrl = URL.createObjectURL(blob);
        setPdfBlob(blob);
        setPdfUrl(newUrl);
        setIsPreparing(false);
      } catch (err) {
        console.error('Failed to pre-generate PDF blob:', err);
        if (!isCancelled) setIsPreparing(false);
      }
    }

    generatePdf();

    return () => {
      isCancelled = true;
    };
  }, [quote?.id, quote?.updatedAt, activePdfLang, profile?.businessName, profile?.phone]);

  // Clean filename keeping Devanagari safe, removing / \ : * ? " < > |
  const fileName = useMemo(() => {
    if (!quote) return 'Quotation.pdf';
    const cleanQuoteNo = (quote.quoteNumber || 'QT').replace(/[/\\?%*:|"<>]/g, '-');
    const rawClient = (quote.client.name || 'Client').trim().replace(/\s+/g, '_');
    const cleanClient = rawClient.replace(/[/\\?%*:|"<>]/g, '');
    return `${cleanQuoteNo}_${cleanClient || 'Client'}.pdf`;
  }, [quote?.quoteNumber, quote?.client.name]);

  const handleLanguageChange = (lang: Language) => {
    updatePdfLanguage(lang);
  };

  const handleDownload = () => {
    if (!pdfBlob || !pdfUrl) return;
    const a = document.createElement('a');
    a.href = pdfUrl;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const fallbackShare = async (shareMsg: string) => {
    if (!pdfBlob || !quote) return;
    handleDownload();

    const cleanPhone = quote.client.phone.replace(/[^0-9]/g, '');
    const waUrl = cleanPhone.length >= 10
      ? `https://wa.me/91${cleanPhone.slice(-10)}?text=${encodeURIComponent(shareMsg)}`
      : `https://wa.me/?text=${encodeURIComponent(shareMsg)}`;

    setFallbackNotice(t('preview.share_fallback_notice'));
    await updateStatus('shared');
    setTimeout(() => {
      try {
        window.open(waUrl, '_blank');
      } catch {
        // Ignore popup blocker in headless test
      }
    }, 400);
  };

  const handleShareWhatsApp = async () => {
    if (isSharing || !pdfBlob || !quote) return;
    setIsSharing(true);

    try {
      if (quote.grandTotalInPaise <= 0) {
        const proceed = typeof window !== 'undefined' ? window.confirm(t('preview.zero_total_warning')) : true;
        if (!proceed) return;
      }

      const file = new File([pdfBlob], fileName, { type: 'application/pdf' });
      const shareMsg = t('preview.whatsapp_msg')
        .replace('{client}', quote.client.name || 'Client')
        .replace('{quoteNumber}', quote.quoteNumber)
        .replace('{amount}', Math.round(quote.grandTotalInPaise / 100).toLocaleString('en-IN'))
        .replace('{business}', profile?.businessName || profile?.contractorName || 'Interior Contractor');

      // Check if browser supports sharing files directly via navigator.share
      if (typeof navigator !== 'undefined' && navigator.canShare && navigator.canShare({ files: [file] })) {
        try {
          await navigator.share({
            files: [file],
            title: fileName,
            text: shareMsg,
          });
          await updateStatus('shared');
        } catch (err: any) {
          if (err.name === 'AbortError') {
            return;
          }
          console.warn('Share file rejected, invoking fallback:', err);
          await fallbackShare(shareMsg);
        }
      } else {
        await fallbackShare(shareMsg);
      }
    } finally {
      setIsSharing(false);
    }
  };

  if (!quote) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center p-4">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  const pdfLanguages: Array<{ code: Language; label: string }> = [
    { code: 'en', label: 'English' },
    { code: 'hinglish', label: 'Hinglish' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'mr', label: 'मराठी' },
  ];

  return (
    <div className="min-h-screen bg-bg flex flex-col max-w-[420px] w-full mx-auto font-sans">
      {/* Header */}
      <header className="bg-surface border-b border-border-warm px-4 py-3 sticky top-0 z-30 space-y-2.5">
        <div className="flex items-center justify-between">
          <Link
            href={`/quote/${quote.id}`}
            className="flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-ink min-h-[44px] min-w-[44px] pressable-btn"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>{t('common.back')}</span>
          </Link>

          <div className="text-center">
            <h1 className="text-base font-bold text-ink leading-tight">
              {t('preview.title')}
            </h1>
            <p className="text-[11px] font-semibold text-ink-muted">
              {quote.quoteNumber}
            </p>
          </div>

          <div className="w-11" />
        </div>

        {/* PDF Language Switcher Bar */}
        <div className="flex items-center justify-between gap-1 pt-0.5 border-t border-border-warm/60">
          <span className="text-xs font-semibold text-ink-muted shrink-0">
            {t('preview.pdf_language')}:
          </span>
          <div className="flex items-center gap-1">
            {pdfLanguages.map((l) => (
              <button
                key={l.code}
                type="button"
                data-testid={`pdf-lang-${l.code}`}
                onClick={() => handleLanguageChange(l.code)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition min-h-[36px] ${
                  activePdfLang === l.code
                    ? 'bg-primary text-primary-ink shadow-xs'
                    : 'bg-surface-2 text-ink hover:bg-border-warm/50'
                }`}
              >
                {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* PDF Color Swatches Bar */}
        <div className="flex items-center justify-between gap-1 pt-0.5 border-t border-border-warm/60">
          <span className="text-xs font-semibold text-ink-muted shrink-0">
            {t('profile.header_color')}:
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar">
            {COLOR_PRESETS.map((preset) => {
              const currentAccent = quote.headerAccentColor || profile?.headerAccentColor || '#1E3A8A';
              const isSelected = currentAccent.toUpperCase() === preset.hex.toUpperCase();
              return (
                <button
                  key={preset.id}
                  type="button"
                  data-testid={`preview-color-${preset.id}`}
                  onClick={() => updateHeaderAccentColor(preset.hex)}
                  title={t(`colors.${preset.nameKey}`)}
                  className={`w-6 h-6 rounded-full flex items-center justify-center transition cursor-pointer min-h-[28px] min-w-[28px] ${
                    isSelected ? 'ring-2 ring-primary ring-offset-1 scale-110 shadow-xs' : 'opacity-80 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: preset.hex }}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 text-white" />}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Fallback Notice Toast */}
      {fallbackNotice && (
        <div className="bg-[#1B6B43] text-primary-ink text-xs font-bold px-4 py-2.5 text-center flex items-center justify-center gap-1.5 animate-in fade-in">
          <Check className="w-4 h-4" />
          <span>{fallbackNotice}</span>
        </div>
      )}

      {/* Viewer Main Body */}
      <main className="flex-1 p-3 pb-44 flex flex-col">
        {isProfileIncomplete ? (
          <div
            data-testid="missing-profile-warning"
            className="flex-1 min-h-[420px] bg-surface border border-warning-border rounded-3xl p-6 flex flex-col items-center justify-center text-center space-y-4 shadow-warm"
          >
            <div className="w-14 h-14 bg-warning-bg text-warning-text rounded-full flex items-center justify-center border border-warning-border">
              <Building className="w-7 h-7" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-base font-bold text-ink">
                {t('preview.missing_profile_title')}
              </h2>
              <p className="text-xs text-ink-muted max-w-xs">
                {t('preview.missing_profile_desc')}
              </p>
            </div>
            <Link
              href="/profile"
              data-testid="complete-profile-btn"
              className="bg-primary hover:bg-primary-hover active:bg-primary-active text-primary-ink font-bold py-3 px-6 rounded-full text-sm transition shadow-md shadow-[rgba(188,75,34,0.30)] flex items-center gap-2 min-h-[48px] pressable-btn"
            >
              <span>{t('preview.btn_complete_profile')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : isPreparing ? (
          <div
            data-testid="preparing-pdf-state"
            className="flex-1 min-h-[450px] bg-surface border border-border-warm rounded-3xl flex flex-col items-center justify-center p-6 space-y-3 shadow-warm-sm"
          >
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <span
              data-testid="preparing-pdf-pill"
              className="text-sm font-bold text-ink bg-surface-2 border border-border-warm px-4 py-1.5 rounded-full animate-pulse shadow-warm-sm"
            >
              {t('preview.preparing_pdf')}
            </span>
          </div>
        ) : (
          <div className="flex-1 flex flex-col space-y-2">
            {/* Zoom Controls Bar: Allow 50% to 300% */}
            <div className="flex items-center justify-between px-3 py-1.5 bg-surface/90 backdrop-blur rounded-full border border-border-warm text-xs text-ink shadow-warm-sm">
              <span className="text-[11px] font-medium text-ink-muted">
                {t('preview.zoom_hint')}
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
                  className="p-1 rounded-full hover:bg-surface-2 min-h-[32px] min-w-[32px] flex items-center justify-center text-ink-muted hover:text-ink"
                  aria-label={t('preview.zoom_out')}
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-[11px] font-bold w-12 text-center tabular-nums text-ink">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(3.0, Number((z + 0.25).toFixed(2))))}
                  className="p-1 rounded-full hover:bg-surface-2 min-h-[32px] min-w-[32px] flex items-center justify-center text-ink-muted hover:text-ink"
                  aria-label={t('preview.zoom_in')}
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomLevel(1)}
                  className="p-1 rounded-full hover:bg-surface-2 min-h-[32px] min-w-[32px] flex items-center justify-center text-ink-muted hover:text-ink"
                  aria-label={t('preview.reset_zoom')}
                >
                  <RotateCcw className="w-3 h-3" />
                </button>
              </div>
            </div>

            {/* Responsive Vector PDF Canvas Preview */}
            <div
              className="flex-1 min-h-[480px] bg-surface-2 rounded-3xl overflow-hidden border border-border-warm shadow-inner p-1 transition"
              style={{ touchAction: 'pan-x pan-y pinch-zoom' }}
            >
              <PdfCanvasViewer
                pdfBlob={pdfBlob}
                zoomLevel={zoomLevel}
                onZoomChange={setZoomLevel}
                lang={activePdfLang}
              />
            </div>
          </div>
        )}
      </main>

      {/* Sticky Bottom Action Buttons */}
      <footer className="fixed bottom-0 left-0 right-0 max-w-[420px] mx-auto bg-surface/95 backdrop-blur-md border-t border-border-warm p-3.5 space-y-2 z-40 shadow-warm-lg rounded-t-3xl">
        {/* Primary Share WhatsApp Button */}
        <button
          type="button"
          data-testid="share-whatsapp-btn"
          disabled={isProfileIncomplete || isPreparing || !pdfBlob || isSharing}
          onClick={handleShareWhatsApp}
          className="w-full bg-[#1B6B43] hover:bg-[#14532D] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed text-primary-ink font-bold py-3.5 px-4 rounded-full shadow-md shadow-[rgba(27,107,67,0.30)] flex items-center justify-center gap-2 text-base transition min-h-[50px] pressable-btn"
        >
          <Share2 className="w-5 h-5" />
          <span>{t('preview.share_whatsapp')}</span>
        </button>

        {/* Secondary Buttons Row */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-testid="download-pdf-btn"
            disabled={isProfileIncomplete || isPreparing || !pdfBlob}
            onClick={handleDownload}
            className="w-full bg-surface-2 hover:bg-border-warm/60 active:bg-border-warm disabled:opacity-50 disabled:cursor-not-allowed text-ink font-bold py-2.5 px-3 rounded-full flex items-center justify-center gap-1.5 transition text-xs min-h-[44px] pressable-btn"
          >
            <Download className="w-4 h-4 text-ink-muted" />
            <span>{t('preview.download_pdf')}</span>
          </button>

          <Link
            href={`/quote/${quote.id}`}
            data-testid="edit-quote-btn"
            className="w-full bg-surface-2 hover:bg-border-warm/60 active:bg-border-warm text-ink font-bold py-2.5 px-3 rounded-full flex items-center justify-center gap-1.5 transition text-xs min-h-[44px] pressable-btn"
          >
            <Edit3 className="w-4 h-4 text-ink-muted" />
            <span>{t('preview.edit_quote')}</span>
          </Link>
        </div>
      </footer>
    </div>
  );
}
