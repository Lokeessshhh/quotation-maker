'use client';

import React, { useState } from 'react';
import { Plus, ChevronUp, ChevronDown, Edit2, Trash2, Check } from 'lucide-react';
import { QuotationSection, QuotationRow, Quotation } from '@/types/quotation';
import { useI18nStore } from '@/store/useI18nStore';
import { formatCurrencyIN } from '@/lib/calculations';
import QuotationRowItem from './QuotationRowItem';

interface QuotationSectionItemProps {
  section: QuotationSection;
  index: number;
  totalSections: number;
  visibleColumns: Quotation['visibleColumns'];
  expandedRowId: string | null;
  onSetExpandedRowId: (id: string | null) => void;
  onRename: (newName: string) => void;
  onDelete: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onAddRow: () => void;
  onUpdateRow: (rowId: string, updates: Partial<QuotationRow>) => void;
  onDuplicateRow: (rowId: string) => void;
  onDeleteRow: (rowId: string) => void;
}

export const QuotationSectionItem: React.FC<QuotationSectionItemProps> = ({
  section,
  index,
  totalSections,
  visibleColumns,
  expandedRowId,
  onSetExpandedRowId,
  onRename,
  onDelete,
  onMoveUp,
  onMoveDown,
  onAddRow,
  onUpdateRow,
  onDuplicateRow,
  onDeleteRow,
}) => {
  const { t } = useI18nStore();
  const displayName = /^\d+$/.test(section.name.trim())
    ? `${t('builder.room_prefix')} ${section.name.trim()}`
    : section.name;
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(displayName);

  const handleSaveName = () => {
    if (nameInput.trim()) {
      onRename(nameInput.trim());
    }
    setIsEditingName(false);
  };

  return (
    <div
      data-section-item="true"
      data-section-id={section.id}
      className="bg-surface-2 border border-border-warm rounded-3xl p-4 space-y-3.5 shadow-warm-sm"
    >
      {/* Section Header */}
      <div className="flex items-center justify-between gap-2 pb-1 border-b border-border-warm/60">
        <div className="flex items-center gap-1.5 flex-1 min-w-0">
          {isEditingName ? (
            <div className="flex items-center gap-1.5 flex-1">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                autoFocus
                className="w-full bg-surface border border-primary rounded-xl px-2.5 py-1 text-base font-bold text-ink focus:outline-none min-h-[44px]"
              />
              <button
                type="button"
                onClick={handleSaveName}
                className="p-2 bg-primary text-primary-ink rounded-full min-h-[44px] min-w-[44px] flex items-center justify-center pressable-btn"
              >
                <Check className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 flex-1 min-w-0">
              <h3 className="text-base font-bold text-ink break-words leading-snug">{displayName}</h3>
              <button
                type="button"
                onClick={() => {
                  setNameInput(displayName);
                  setIsEditingName(true);
                }}
                className="p-1 text-ink-muted hover:text-ink rounded-full min-h-[36px] min-w-[36px] flex items-center justify-center shrink-0"
                title={t('builder.rename_room')}
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>

        {/* Section Subtotal & Reorder Actions */}
        <div className="flex items-center gap-1 shrink-0">
          {section.rows.length === 0 ? (
            <span className="text-[11px] font-bold bg-warning-bg border border-warning-border text-warning-text px-2.5 py-0.5 rounded-full shadow-warm-sm">
              {t('builder.no_items_yet')}
            </span>
          ) : (
            <span className="text-xs font-bold bg-surface border border-border-warm text-ink px-2.5 py-1 rounded-full shadow-warm-sm tabular-nums">
              {formatCurrencyIN(section.subtotalInPaise)}
            </span>
          )}

          <div className="flex items-center">
            <button
              type="button"
              onClick={onMoveUp}
              disabled={index === 0}
              className="p-1 text-ink-muted hover:text-ink disabled:opacity-25 min-h-[36px] min-w-[32px] flex items-center justify-center"
              title={t('builder.move_up')}
            >
              <ChevronUp className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onMoveDown}
              disabled={index === totalSections - 1}
              className="p-1 text-ink-muted hover:text-ink disabled:opacity-25 min-h-[36px] min-w-[32px] flex items-center justify-center"
              title={t('builder.move_down')}
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {totalSections > 1 && (
            <button
              type="button"
              onClick={onDelete}
              className="p-1 text-ink-muted hover:text-danger-text min-h-[36px] min-w-[32px] flex items-center justify-center"
              title={t('builder.delete_room')}
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {/* Rows in Section */}
      <div className="space-y-2">
        {section.rows.map((row, rowIdx) => (
          <QuotationRowItem
            key={row.id}
            row={row}
            index={rowIdx}
            isExpanded={expandedRowId === row.id}
            onToggleExpand={() => onSetExpandedRowId(expandedRowId === row.id ? null : row.id)}
            visibleColumns={visibleColumns}
            onUpdate={(updates) => onUpdateRow(row.id, updates)}
            onDuplicate={() => onDuplicateRow(row.id)}
            onDelete={() => onDeleteRow(row.id)}
            autoFocusDesc={expandedRowId === row.id}
          />
        ))}
      </div>

      {/* Add Row Button */}
      <button
        type="button"
        onClick={onAddRow}
        className="w-full bg-surface border border-dashed border-border-warm hover:border-primary text-primary font-bold py-2.5 px-3 rounded-full flex items-center justify-center gap-1.5 transition text-sm min-h-[48px] shadow-warm-sm pressable-btn"
      >
        <Plus className="w-4 h-4" />
        <span>{t('builder.add_row')}</span>
      </button>
    </div>
  );
};

export default QuotationSectionItem;
