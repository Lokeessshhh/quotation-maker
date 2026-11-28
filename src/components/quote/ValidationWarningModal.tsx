'use client';

import React from 'react';
import { AlertTriangle, X, ArrowRight, User, DollarSign, FileText, Ruler } from 'lucide-react';
import { useI18nStore } from '@/store/useI18nStore';

export interface ValidationIssue {
  id: string;
  type: 'client_name' | 'missing_rate' | 'missing_desc' | 'missing_dimensions';
  sectionId?: string;
  rowId?: string;
  roomName?: string;
  rowNumber?: number;
  label: string;
}

interface ValidationWarningModalProps {
  isOpen: boolean;
  issues: ValidationIssue[];
  onClose: () => void;
  onFix: (issue: ValidationIssue) => void;
  onContinueAnyway: () => void;
}

export const ValidationWarningModal: React.FC<ValidationWarningModalProps> = ({
  isOpen,
  issues,
  onClose,
  onFix,
  onContinueAnyway,
}) => {
  const { t } = useI18nStore();

  if (!isOpen || issues.length === 0) return null;

  return (
    <div
      data-testid="validation-modal"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[rgba(42,32,24,0.6)] backdrop-blur-xs p-0 sm:p-4 animate-in fade-in"
    >
      <div className="bg-surface w-full max-w-sm rounded-t-3xl sm:rounded-3xl p-5 shadow-warm-lg border border-warning-border space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-border-warm/60">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-full bg-warning-bg text-warning-text flex items-center justify-center shrink-0 border border-warning-border">
              <AlertTriangle className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-ink">
              {t('builder.validation_title')}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-ink-muted hover:text-ink min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label={t('common.close')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-ink-muted font-medium">
          {t('builder.validation_issues_found').replace('{count}', String(issues.length))}
        </p>

        {/* List of issues with Fix buttons */}
        <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
          {issues.map((issue) => (
            <div
              key={issue.id}
              className="flex items-center justify-between gap-2 p-3 rounded-2xl border border-warning-border bg-warning-bg/40"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                {issue.type === 'client_name' && (
                  <User className="w-4 h-4 text-warning-text shrink-0" />
                )}
                {issue.type === 'missing_rate' && (
                  <DollarSign className="w-4 h-4 text-warning-text shrink-0" />
                )}
                {issue.type === 'missing_desc' && (
                  <FileText className="w-4 h-4 text-warning-text shrink-0" />
                )}
                {issue.type === 'missing_dimensions' && (
                  <Ruler className="w-4 h-4 text-warning-text shrink-0" />
                )}
                <div className="truncate">
                  <span className="text-xs font-bold text-ink block truncate">
                    {issue.label}
                  </span>
                  {issue.roomName && (
                    <span className="text-[11px] text-ink-muted font-medium truncate block">
                      {issue.roomName} {issue.rowNumber ? `• #${issue.rowNumber}` : ''}
                    </span>
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onFix(issue)}
                className="px-3.5 py-1.5 bg-primary hover:bg-primary-hover active:bg-primary-active text-primary-ink rounded-full text-xs font-bold shrink-0 min-h-[44px] flex items-center gap-1 shadow-warm-sm pressable-btn"
              >
                <span>{t('builder.validation_fix_btn')}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="pt-2 space-y-2">
          <button
            type="button"
            onClick={onContinueAnyway}
            className="w-full bg-surface-2 hover:bg-border-warm/60 text-ink font-bold py-3 px-4 rounded-full transition text-xs min-h-[44px] pressable-btn"
          >
            {t('builder.validation_continue_anyway')} →
          </button>
        </div>
      </div>
    </div>
  );
};

export default ValidationWarningModal;
