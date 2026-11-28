'use client';

import React from 'react';
import { X, Check } from 'lucide-react';
import { useI18nStore } from '@/store/useI18nStore';
import { Quotation } from '@/types/quotation';

interface ColumnPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  visibleColumns: Quotation['visibleColumns'];
  onToggleColumn: (column: keyof Quotation['visibleColumns']) => void;
}

export const ColumnPickerModal: React.FC<ColumnPickerModalProps> = ({
  isOpen,
  onClose,
  visibleColumns,
  onToggleColumn,
}) => {
  const { t } = useI18nStore();

  if (!isOpen) return null;

  const columns: Array<{ key: keyof Quotation['visibleColumns']; label: string }> = [
    { key: 'length', label: t('builder.col_length') },
    { key: 'heightBreadth', label: t('builder.col_height') },
    { key: 'unit', label: t('builder.col_unit') },
    { key: 'qty', label: t('builder.col_qty') },
    { key: 'area', label: t('builder.col_area') },
    { key: 'remarks', label: t('builder.col_remarks') },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[rgba(42,32,24,0.6)] backdrop-blur-xs p-0 sm:p-4 animate-in fade-in">
      <div className="bg-surface w-full max-w-sm rounded-t-3xl sm:rounded-3xl p-5 shadow-warm-lg border border-border-warm">
        <div className="flex items-center justify-between pb-3 border-b border-border-warm/60">
          <h3 className="text-base font-bold text-ink">
            {t('builder.col_picker_title')}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-ink-muted hover:text-ink min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label={t('common.close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="py-3 space-y-2">
          {columns.map((col) => {
            const isChecked = visibleColumns[col.key];
            return (
              <button
                key={col.key}
                type="button"
                onClick={() => onToggleColumn(col.key)}
                className="w-full flex items-center justify-between p-3 rounded-2xl border border-border-warm hover:bg-surface-2 transition min-h-[48px]"
              >
                <span className="text-base font-semibold text-ink">{col.label}</span>
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center border transition ${
                    isChecked
                      ? 'bg-primary border-primary text-primary-ink'
                      : 'border-border-warm bg-surface-2'
                  }`}
                >
                  {isChecked && <Check className="w-4 h-4 stroke-[3]" />}
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full bg-primary text-primary-ink font-bold py-3 px-4 rounded-full hover:bg-primary-hover active:bg-primary-active pressable-btn transition min-h-[48px] text-base shadow-md shadow-[rgba(188,75,34,0.25)]"
          >
            {t('builder.close')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ColumnPickerModal;
