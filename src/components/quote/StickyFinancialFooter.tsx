'use client';

import React, { useState } from 'react';
import { ChevronUp, ChevronDown, FileText } from 'lucide-react';
import { useI18nStore } from '@/store/useI18nStore';
import { formatCurrencyIN } from '@/lib/calculations';
import { Quotation } from '@/types/quotation';

interface StickyFinancialFooterProps {
  quote: Quotation;
  onUpdateDiscount: (type: 'percentage' | 'fixed', value: number) => void;
  onUpdateGst: (enabled: boolean, rate?: number) => void;
  onUpdateAdvance: (percentage: number) => void;
  onPreviewClick: () => void;
  isSaving?: boolean;
}

export const StickyFinancialFooter: React.FC<StickyFinancialFooterProps> = ({
  quote,
  onUpdateDiscount,
  onUpdateGst,
  onUpdateAdvance,
  onPreviewClick,
}) => {
  const { t } = useI18nStore();
  const [isExpanded, setIsExpanded] = useState(false);
  const [isCustomGst, setIsCustomGst] = useState(![0, 5, 12, 18].includes(quote.gstRate));

  const standardGstRates = [0, 5, 12, 18];

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-40 bg-surface border-t border-border-warm shadow-[0_-8px_24px_rgba(42,32,24,0.08)]">
      <div className="max-w-[420px] w-full mx-auto px-4 py-2.5">
        {/* Expandable Commercials Details */}
        {isExpanded && (
          <div className="pb-3 pt-1 border-b border-border-warm/60 space-y-3 animate-in slide-in-from-bottom duration-200">
            {/* Subtotal Row */}
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-ink-muted">{t('builder.subtotal')}</span>
              <span data-testid="footer-subtotal" className="font-bold text-ink tabular-nums">{formatCurrencyIN(quote.subtotalInPaise)}</span>
            </div>

            {/* Discount Control */}
            <div className="bg-surface-2 p-3 rounded-2xl border border-border-warm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink">{t('builder.discount')}</span>
                <div className="flex items-center bg-surface border border-border-warm rounded-full p-0.5">
                  <button
                    type="button"
                    onClick={() => onUpdateDiscount('percentage', quote.discountValue)}
                    className={`px-3 py-0.5 rounded-full text-xs font-bold transition min-h-[32px] ${
                      quote.discountType === 'percentage'
                        ? 'bg-primary text-primary-ink shadow-xs'
                        : 'text-ink-muted'
                    }`}
                  >
                    %
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateDiscount('fixed', quote.discountValue)}
                    className={`px-3 py-0.5 rounded-full text-xs font-bold transition min-h-[32px] ${
                      quote.discountType === 'fixed'
                        ? 'bg-primary text-primary-ink shadow-xs'
                        : 'text-ink-muted'
                    }`}
                  >
                    ₹
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="number"
                  inputMode="numeric"
                  value={quote.discountValue === 0 ? '' : quote.discountValue}
                  onChange={(e) =>
                    onUpdateDiscount(quote.discountType, parseFloat(e.target.value) || 0)
                  }
                  placeholder="0"
                  className="w-24 bg-surface border border-border-warm rounded-xl px-2.5 py-1.5 text-[18px] font-bold text-ink focus:outline-none focus:ring-2 focus:ring-primary min-h-[44px]"
                />
                <span className="text-xs font-semibold text-ink-muted tabular-nums">
                  {quote.discountInPaise > 0 ? `-${formatCurrencyIN(quote.discountInPaise)}` : '₹0'}
                </span>
              </div>
            </div>

            {/* GST Control */}
            <div className="bg-surface-2 p-3 rounded-2xl border border-border-warm space-y-2">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={quote.gstEnabled}
                    onChange={(e) => onUpdateGst(e.target.checked)}
                    className="w-4 h-4 rounded text-primary border-border-warm focus:ring-primary"
                  />
                  <span className="text-xs font-bold text-ink">{t('builder.gst')}</span>
                </label>
                {quote.gstEnabled && (
                  <span className="text-xs font-bold text-ink tabular-nums">
                    +{formatCurrencyIN(quote.gstInPaise)}
                  </span>
                )}
              </div>

              {quote.gstEnabled && (
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center gap-1.5">
                    {standardGstRates.map((rate) => (
                      <button
                        key={rate}
                        type="button"
                        onClick={() => {
                          setIsCustomGst(false);
                          onUpdateGst(true, rate);
                        }}
                        className={`flex-1 py-1 rounded-full text-xs font-bold border transition min-h-[36px] ${
                          !isCustomGst && quote.gstRate === rate
                            ? 'bg-primary text-primary-ink border-primary shadow-xs'
                            : 'bg-surface text-ink border-border-warm hover:bg-border-warm/50'
                        }`}
                      >
                        {rate}%
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setIsCustomGst(true)}
                      className={`flex-1 py-1 rounded-full text-xs font-bold border transition min-h-[36px] ${
                        isCustomGst
                          ? 'bg-primary text-primary-ink border-primary shadow-xs'
                          : 'bg-surface text-ink border-border-warm hover:bg-border-warm/50'
                      }`}
                    >
                      {t('builder.custom_gst')}
                    </button>
                  </div>

                  {isCustomGst && (
                    <div className="flex items-center gap-2 pt-1 animate-in fade-in">
                      <input
                        type="number"
                        inputMode="numeric"
                        value={quote.gstRate}
                        onChange={(e) => onUpdateGst(true, parseFloat(e.target.value) || 0)}
                        placeholder={t('builder.custom_gst_placeholder')}
                        className="w-24 bg-surface border border-border-warm rounded-xl px-2.5 py-1 text-[16px] font-bold text-ink focus:outline-none focus:ring-2 focus:ring-primary min-h-[38px]"
                      />
                      <span className="text-xs font-bold text-ink-muted">% GST</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Advance % Control */}
            <div className="flex items-center justify-between bg-[#E7F3EC] p-3 rounded-2xl border border-[#BCE1CD]">
              <div>
                <span className="block text-xs font-bold text-[#14532D]">{t('builder.advance')}</span>
                <span className="text-xs text-money font-bold tabular-nums">
                  {formatCurrencyIN(quote.advanceAmountInPaise)}
                </span>
              </div>

              <div className="flex items-center gap-1">
                <input
                  type="number"
                  inputMode="numeric"
                  value={quote.advancePercentage}
                  onChange={(e) => onUpdateAdvance(parseFloat(e.target.value) || 0)}
                  className="w-16 bg-surface border border-[#BCE1CD] rounded-xl px-2 py-1 text-center text-[18px] font-bold text-[#14532D] focus:outline-none focus:ring-2 focus:ring-money min-h-[44px]"
                />
                <span className="text-xs font-bold text-[#14532D]">%</span>
              </div>
            </div>
          </div>
        )}

        {/* Collapsed / Main Summary Bar */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            data-testid="financial-drawer-toggle"
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex flex-col text-left group min-h-[48px] justify-center"
            aria-label={t('common.toggle_details')}
          >
            <div className="flex items-center gap-1 text-ink-muted text-xs font-bold">
              <span>{t('builder.grand_total')}</span>
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-ink-muted group-hover:text-ink" />
              ) : (
                <ChevronUp className="w-3.5 h-3.5 text-ink-muted group-hover:text-ink" />
              )}
            </div>
            <div data-testid="footer-grand-total" className="text-xl font-bold text-money tracking-tight leading-none mt-0.5 tabular-nums">
              {formatCurrencyIN(quote.grandTotalInPaise)}
            </div>
            <div data-testid="footer-advance" className="text-[11px] font-semibold text-ink-muted tabular-nums">
              {t('builder.advance')} ({quote.advancePercentage}%): {formatCurrencyIN(quote.advanceAmountInPaise)}
            </div>
          </button>

          <button
            type="button"
            data-testid="preview-pdf-btn"
            onClick={onPreviewClick}
            className="flex items-center justify-center gap-1.5 bg-primary hover:bg-primary-hover active:bg-primary-active text-primary-ink font-bold px-5 py-3 rounded-full shadow-md shadow-[rgba(188,75,34,0.30)] text-base min-h-[48px] shrink-0 pressable-btn transition"
          >
            <FileText className="w-5 h-5" />
            <span>{t('builder.preview_pdf')}</span>
          </button>
        </div>
      </div>
    </footer>
  );
};

export default StickyFinancialFooter;
