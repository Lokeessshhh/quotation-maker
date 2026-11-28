'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Copy, Trash2, ChevronDown, ChevronUp, Check, AlertCircle } from 'lucide-react';
import { QuotationRow, Quotation, UnitType } from '@/types/quotation';
import { useI18nStore } from '@/store/useI18nStore';
import { formatCurrencyIN } from '@/lib/calculations';
import DimensionInput from './DimensionInput';

interface QuotationRowItemProps {
  row: QuotationRow;
  index: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  visibleColumns: Quotation['visibleColumns'];
  onUpdate: (updates: Partial<QuotationRow>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  autoFocusDesc?: boolean;
}

export const QuotationRowItem: React.FC<QuotationRowItemProps> = ({
  row,
  index,
  isExpanded,
  onToggleExpand,
  visibleColumns,
  onUpdate,
  onDuplicate,
  onDelete,
  autoFocusDesc = false,
}) => {
  const { t, language } = useI18nStore();
  const descInputRef = useRef<HTMLInputElement>(null);
  const rateInRupees = row.rateInPaise ? Math.round(row.rateInPaise / 100) : 0;
  const [prevRateInRupees, setPrevRateInRupees] = useState(rateInRupees);
  const [rateStr, setRateStr] = useState<string>(() =>
    rateInRupees > 0 ? rateInRupees.toLocaleString('en-IN') : ''
  );
  const [isFocused, setIsFocused] = useState(false);

  if (!isFocused && rateInRupees !== prevRateInRupees) {
    setPrevRateInRupees(rateInRupees);
    setRateStr(rateInRupees > 0 ? rateInRupees.toLocaleString('en-IN') : '');
  }

  useEffect(() => {
    if (isExpanded && autoFocusDesc) {
      descInputRef.current?.focus();
    }
  }, [isExpanded, autoFocusDesc]);

  const unitOptions: Array<{ value: UnitType; label: string }> = [
    { value: 'sqft', label: 'sqft' },
    { value: 'rft', label: 'rft' },
    { value: 'nos', label: 'nos' },
    { value: 'lumpsum', label: language === 'hi' ? 'एकमुश्त' : language === 'mr' ? 'एकरकमी' : 'lumpsum' },
  ];

  const handleRateFocus = () => {
    setIsFocused(true);
    setRateStr(rateInRupees > 0 ? String(rateInRupees) : '');
  };

  const handleRateBlur = () => {
    setIsFocused(false);
    const parsed = parseFloat(rateStr.replace(/,/g, '')) || 0;
    onUpdate({ rateInPaise: Math.round(parsed * 100) });
  };

  const handleRateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setRateStr(val);
    const parsed = parseFloat(val.replace(/,/g, '')) || 0;
    onUpdate({ rateInPaise: Math.round(parsed * 100) });
  };

  const handleQtyChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const qty = parseFloat(e.target.value) || 0;
    onUpdate({ qty });
  };

  // Dimension / Size summary text for compact view
  let sizeSummary = '';
  if (row.unit === 'sqft') {
    const l = row.length?.raw || '';
    const h = row.heightBreadth?.raw || '';
    if (l && h) {
      sizeSummary = `${l} × ${h} (${row.calculatedArea} sqft)`;
    } else {
      sizeSummary = `${row.calculatedArea || 0} sqft`;
    }
  } else if (row.unit === 'rft') {
    const l = row.length?.raw || '';
    sizeSummary = l ? `${l} (${row.calculatedArea} rft)` : `${row.calculatedArea || 0} rft`;
  } else if (row.unit === 'nos') {
    sizeSummary = `${row.qty || 1} nos`;
  } else {
    sizeSummary = language === 'hi' ? 'एकमुश्त' : language === 'mr' ? 'एकरकमी' : 'lumpsum';
  }

  // -------------------------------------------------------------
  // 1. COMPACT COLLAPSED ROW (approx 72px)
  // -------------------------------------------------------------
  if (!isExpanded) {
    const isRateMissing = row.rateInPaise === 0;

    return (
      <div
        data-row-item="true"
        data-row-collapsed="true"
        onClick={onToggleExpand}
        className={`w-full bg-surface border rounded-2xl p-3 shadow-warm-sm hover:border-primary/50 hover:bg-surface-2/60 cursor-pointer flex items-center justify-between gap-2.5 transition active:scale-[0.99] min-h-[64px] ${
          isRateMissing ? 'border-warning-border bg-warning-bg/30' : 'border-border-warm'
        }`}
      >
        {/* Left: Row Number & Info */}
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          <span className="text-xs font-bold text-ink-muted w-5 shrink-0 text-center">
            #{index + 1}
          </span>

          <div className="min-w-0 flex-1">
            <h4 className="text-[15px] font-bold text-ink leading-snug line-clamp-2 break-words">
              {row.description || (
                <span className="text-ink-muted/60 italic font-normal text-xs">
                  {t('builder.desc_placeholder')}
                </span>
              )}
            </h4>
            <div className="text-xs text-ink-muted font-medium mt-0.5">
              <span>{sizeSummary}</span>
            </div>
            {rateInRupees > 0 && (
              <div className="text-xs font-semibold text-ink-muted mt-0.5">
                @ ₹{rateInRupees.toLocaleString('en-IN')}{row.unit !== 'lumpsum' ? ` / ${row.unit}` : ''}
              </div>
            )}
          </div>
        </div>

        {/* Right: Amount or Highlighted "Enter Rate" State */}
        <div className="flex items-center gap-1.5 shrink-0 text-right">
          {isRateMissing ? (
            <span className="inline-flex items-center gap-1 bg-warning-bg text-warning-text border border-warning-border px-3 py-1 rounded-full text-xs font-bold animate-pulse">
              <AlertCircle className="w-3.5 h-3.5 text-warning-text" />
              <span>{t('builder.enter_rate')}</span>
            </span>
          ) : (
            <span className="text-[16px] font-bold text-ink tracking-tight tabular-nums">
              {formatCurrencyIN(row.amountInPaise)}
            </span>
          )}
          <ChevronDown className="w-4 h-4 text-ink-muted shrink-0" />
        </div>
      </div>
    );
  }

  // -------------------------------------------------------------
  // 2. EXPANDED EDITING CARD (Only ONE open at a time)
  // -------------------------------------------------------------
  return (
    <div
      data-row-item="true"
      data-row-expanded="true"
      className="bg-surface border-2 border-primary rounded-3xl p-4 shadow-warm space-y-3 transition animate-in fade-in"
    >
      {/* Top Header of Row: Number & Actions */}
      <div className="flex items-center justify-between text-xs text-ink-muted pb-1 border-b border-border-warm/60">
        <div className="flex items-center gap-2">
          <span className="font-bold text-primary-ink bg-primary px-2.5 py-0.5 rounded-full text-xs">
            #{index + 1}
          </span>
          <span className="text-ink-muted font-medium">{t('builder.tap_to_edit')}</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onDuplicate}
            className="p-1.5 rounded-full text-ink-muted hover:text-primary hover:bg-surface-2 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
            title={t('common.duplicate')}
          >
            <Copy className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            className="p-1.5 rounded-full text-ink-muted hover:text-danger-text hover:bg-danger-bg transition min-h-[44px] min-w-[44px] flex items-center justify-center"
            title={t('common.delete')}
          >
            <Trash2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleExpand}
            className="p-1.5 rounded-full text-ink hover:text-ink bg-surface-2 hover:bg-border-warm transition min-h-[44px] min-w-[44px] flex items-center justify-center ml-1"
            title={t('builder.collapse')}
          >
            <ChevronUp className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-xs font-semibold text-ink-muted mb-1">
          {t('pdf.description')}
        </label>
        <input
          ref={descInputRef}
          type="text"
          value={row.description}
          onChange={(e) => onUpdate({ description: e.target.value })}
          placeholder={t('builder.desc_placeholder')}
          className="w-full bg-surface-2 border border-border-warm rounded-2xl px-3 py-2 text-[18px] font-medium text-ink placeholder:text-ink-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:bg-surface min-h-[48px]"
        />
      </div>

      {/* Unit Selector Pills */}
      {visibleColumns.unit && (
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {unitOptions.map((u) => {
            const isSelected = row.unit === u.value;
            return (
              <button
                key={u.value}
                type="button"
                onClick={() => onUpdate({ unit: u.value })}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition border min-h-[44px] ${
                  isSelected
                    ? 'bg-primary text-primary-ink border-primary shadow-xs'
                    : 'bg-surface-2 text-ink border-border-warm hover:bg-border-warm/50'
                }`}
              >
                {u.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Dynamic Dimensions by Unit */}
      {row.unit === 'sqft' && (
        <div className="grid grid-cols-2 gap-2">
          {visibleColumns.length && (
            <DimensionInput
              label={t('builder.col_length')}
              value={row.length}
              onChange={(dim) => onUpdate({ length: dim })}
            />
          )}
          {visibleColumns.heightBreadth && (
            <DimensionInput
              label={t('builder.col_height')}
              value={row.heightBreadth}
              onChange={(dim) => onUpdate({ heightBreadth: dim })}
            />
          )}
        </div>
      )}

      {row.unit === 'rft' && visibleColumns.length && (
        <div>
          <DimensionInput
            label={t('builder.col_length')}
            value={row.length}
            onChange={(dim) => onUpdate({ length: dim })}
          />
        </div>
      )}

      {row.unit === 'nos' && visibleColumns.qty && (
        <div>
          <label className="block text-xs font-semibold text-ink-muted mb-1">
            {t('builder.col_qty')}
          </label>
          <input
            type="number"
            inputMode="numeric"
            value={row.qty || ''}
            onChange={handleQtyChange}
            placeholder="1"
            className="w-full bg-surface-2 border border-border-warm rounded-2xl px-3 py-2 text-[18px] font-medium text-ink focus:outline-none focus:ring-2 focus:ring-primary focus:bg-surface min-h-[48px]"
          />
        </div>
      )}

      {/* Area & Calculated Info badge */}
      {visibleColumns.area && (row.unit === 'sqft' || row.unit === 'rft') && (
        <div className="text-xs font-semibold text-ink-muted bg-surface-2 px-3 py-1.5 rounded-xl border border-border-warm flex items-center justify-between">
          <span>{t('builder.col_area')}:</span>
          <span className="font-bold text-ink">
            {row.calculatedArea} {row.unit}
          </span>
        </div>
      )}

      {/* Rate & Amount */}
      <div className="grid grid-cols-2 gap-2 pt-1 border-t border-border-warm/60 items-start">
        <div>
          <label className="block text-xs font-semibold text-ink-muted mb-1">
            {t('builder.rate')} (₹)
          </label>
          <input
            type="text"
            inputMode="decimal"
            value={rateStr}
            onFocus={handleRateFocus}
            onBlur={handleRateBlur}
            onChange={handleRateChange}
            placeholder={t('builder.rate_placeholder')}
            className={`w-full bg-surface-2 border rounded-2xl px-3 py-2 text-[18px] font-bold text-ink focus:outline-none focus:ring-2 focus:ring-primary focus:bg-surface min-h-[48px] ${
              row.rateInPaise === 0 ? 'border-warning-border bg-warning-bg/30' : 'border-border-warm'
            }`}
          />
          {row.rateHint ? (
            <p className="text-[11px] text-ink-muted mt-1 pl-1">
              {row.rateHint}
            </p>
          ) : (
            <p className="text-[11px] text-ink-muted mt-1 pl-1">
              {t('builder.typical_rate_hint')}
            </p>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-ink-muted mb-1 text-right">
            {t('builder.amount')}
          </label>
          <div className="w-full bg-surface-2 border border-border-warm rounded-2xl px-3 py-2 text-[18px] font-bold text-ink text-right min-h-[48px] flex items-center justify-end tabular-nums">
            {formatCurrencyIN(row.amountInPaise)}
          </div>
        </div>
      </div>

      {/* Optional Remarks */}
      {visibleColumns.remarks && (
        <div className="pt-1">
          <input
            type="text"
            value={row.remarks || ''}
            onChange={(e) => onUpdate({ remarks: e.target.value })}
            placeholder={t('builder.col_remarks')}
            className="w-full bg-surface-2 border border-border-warm rounded-2xl px-3 py-1.5 text-sm text-ink placeholder:text-ink-muted/50 focus:outline-none focus:ring-2 focus:ring-primary min-h-[40px]"
          />
        </div>
      )}

      {/* Done Editing Button */}
      <div className="pt-1">
        <button
          type="button"
          onClick={onToggleExpand}
          className="w-full bg-surface-2 hover:bg-border-warm/60 text-ink font-bold py-2.5 px-3 rounded-full flex items-center justify-center gap-1.5 pressable-btn transition text-xs min-h-[44px]"
        >
          <Check className="w-3.5 h-3.5" />
          <span>{t('builder.close')}</span>
        </button>
      </div>
    </div>
  );
};

export default QuotationRowItem;
