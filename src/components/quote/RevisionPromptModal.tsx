'use client';

import React from 'react';
import { GitBranch, X, Lock } from 'lucide-react';
import { useI18nStore } from '@/store/useI18nStore';

interface RevisionPromptModalProps {
  isOpen: boolean;
  revisionLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
  isCreating?: boolean;
}

export default function RevisionPromptModal({
  isOpen,
  revisionLabel,
  onConfirm,
  onCancel,
  isCreating = false,
}: RevisionPromptModalProps) {
  const { t } = useI18nStore();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div
        id="revision-prompt-modal"
        className="w-full max-w-sm bg-surface border border-border-warm rounded-3xl p-5 shadow-warm-lg space-y-4 font-sans text-ink"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
              <Lock className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-base font-bold text-ink leading-tight">
                {t('builder.btn_update_quote')}
              </h3>
              <span className="text-[11px] bg-primary/10 text-primary border border-primary/20 font-bold px-2 py-0.5 rounded-full inline-block mt-0.5">
                {t('dashboard.version_badge', { ver: revisionLabel.replace(/^v/i, '') || '2' })}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="p-1.5 text-ink-muted hover:text-ink rounded-full pressable-btn"
            aria-label={t('common.cancel')}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-ink-muted leading-relaxed">
          {t('builder.update_quote_desc')}
        </p>

        <div className="pt-2 flex flex-col gap-2">
          <button
            type="button"
            id="confirm-create-revision-btn"
            disabled={isCreating}
            onClick={onConfirm}
            className="w-full py-3 px-4 bg-primary hover:bg-primary-hover active:bg-primary-active text-primary-ink font-bold text-sm rounded-full shadow-md shadow-[rgba(188,75,34,0.25)] flex items-center justify-center gap-2 min-h-[48px] pressable-btn transition disabled:opacity-50"
          >
            {isCreating ? (
              <div className="w-4 h-4 border-2 border-primary-ink border-t-transparent rounded-full animate-spin" />
            ) : (
              <GitBranch className="w-4 h-4" />
            )}
            <span>{t('builder.btn_update_quote')}</span>
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="w-full py-2.5 px-4 bg-surface-2 hover:bg-border-warm text-ink-muted hover:text-ink font-semibold text-xs rounded-full border border-border-warm min-h-[44px] pressable-btn transition"
          >
            {t('builder.revision_modal_btn_cancel')}
          </button>
        </div>
      </div>
    </div>
  );
}
