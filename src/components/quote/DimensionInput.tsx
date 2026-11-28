'use client';

import React from 'react';
import { parseFeetInches } from '@/lib/calculations';
import { DimensionValue } from '@/types/quotation';
import { useI18nStore } from '@/store/useI18nStore';

interface DimensionInputProps {
  label?: string;
  value?: DimensionValue;
  placeholder?: string;
  onChange: (dim: DimensionValue) => void;
  disabled?: boolean;
}

export const DimensionInput: React.FC<DimensionInputProps> = ({
  label,
  value,
  placeholder,
  onChange,
  disabled = false,
}) => {
  const { t } = useI18nStore();
  const rawText = value?.raw ?? '';
  const parsed = parseFeetInches(rawText);
  const effectivePlaceholder = placeholder ?? t('builder.dimension_placeholder');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const result = parseFeetInches(raw);
    onChange({
      raw,
      totalInches: result.totalInches,
      feet: result.feet,
    });
  };

  const cleanRaw = rawText.trim().replace(/\s+/g, '');
  const feetInchesFormatted = parsed.totalInches > 0 
    ? `${Math.floor(parsed.totalInches / 12)}' ${Math.round(parsed.totalInches % 12)}"`
    : '';
  const cleanFormatted = feetInchesFormatted.replace(/\s+/g, '');
  const shouldShowParsedHint = cleanRaw.length > 0 && 
    cleanFormatted.length > 0 && 
    cleanRaw !== cleanFormatted &&
    !cleanRaw.endsWith("'") &&
    !cleanRaw.endsWith('"');

  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs font-semibold text-ink-muted mb-1">
          {label}
        </label>
      )}
      <input
        type="text"
        inputMode="text"
        value={rawText}
        onChange={handleChange}
        placeholder={effectivePlaceholder}
        disabled={disabled}
        className="w-full bg-surface border border-border-warm rounded-2xl px-3 py-2 text-[18px] leading-tight font-medium text-ink placeholder:text-ink-muted/50 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent min-h-[48px]"
      />
      {shouldShowParsedHint && (
        <p className="text-[11px] font-semibold text-primary mt-1 pl-1">
          = {feetInchesFormatted} ({parsed.feet} ft)
        </p>
      )}
    </div>
  );
};

export default DimensionInput;
