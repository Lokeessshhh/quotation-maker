'use client';

import React from 'react';
import { X, PlusCircle, RefreshCw } from 'lucide-react';
import { useI18nStore } from '@/store/useI18nStore';

interface TemplateActionModalProps {
  isOpen: boolean;
  templateName: string;
  onClose: () => void;
  onConfirm: (mode: 'append' | 'replace') => void;
}

export const TemplateActionModal: React.FC<TemplateActionModalProps> = ({
  isOpen,
  templateName,
  onClose,
  onConfirm,
}) => {
  const { t } = useI18nStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[rgba(42,32,24,0.6)] backdrop-blur-xs p-0 sm:p-4 animate-in fade-in">
      <div className="bg-surface w-full max-w-sm rounded-t-3xl sm:rounded-3xl p-5 shadow-warm-lg border border-border-warm space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between pb-2 border-b border-border-warm/60">
          <div>
            <h3 className="text-base font-bold text-ink">
              {t('builder.template_modal_title')}
            </h3>
            <p className="text-xs font-semibold text-primary mt-0.5">{templateName}</p>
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

        <p className="text-sm text-ink-muted leading-normal">
          {t('builder.template_modal_desc')}
        </p>

        {/* Options */}
        <div className="space-y-2.5 pt-1">
          {/* Default Recommended Option: Append */}
          <button
            type="button"
            onClick={() => onConfirm('append')}
            className="w-full flex items-center gap-3 p-3.5 rounded-2xl border-2 border-primary bg-surface-2 hover:bg-border-warm/50 transition text-left min-h-[56px] shadow-warm-sm pressable-btn"
          >
            <div className="w-9 h-9 rounded-full bg-primary text-primary-ink flex items-center justify-center shrink-0 shadow-xs">
              <PlusCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[15px] font-bold text-ink block leading-tight">
                {t('builder.template_action_append')}
              </span>
              <span className="text-xs text-ink-muted font-medium mt-0.5 block">
                Keep existing items and add template rooms
              </span>
            </div>
          </button>

          {/* Option 2: Replace */}
          <button
            type="button"
            onClick={() => onConfirm('replace')}
            className="w-full flex items-center gap-3 p-3.5 rounded-2xl border border-border-warm bg-surface hover:bg-surface-2 transition text-left min-h-[56px] pressable-btn"
          >
            <div className="w-9 h-9 rounded-full bg-surface-2 text-ink-muted flex items-center justify-center shrink-0">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[15px] font-bold text-ink-muted block leading-tight">
                {t('builder.template_action_replace')}
              </span>
              <span className="text-xs text-ink-muted/70 font-medium mt-0.5 block">
                Start fresh with only this template
              </span>
            </div>
          </button>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full bg-surface-2 text-ink font-bold py-3 px-4 rounded-full hover:bg-border-warm transition min-h-[48px] text-sm pressable-btn"
          >
            {t('common.cancel')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TemplateActionModal;
