'use client';

import React, { useState, useRef } from 'react';
import { X, Download, Upload, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import { useI18nStore } from '@/store/useI18nStore';
import { exportAllDataAsJSON, importDataFromJSON, ImportMode } from '@/lib/storage';

interface BackupRestoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRestoreSuccess?: () => void;
}

export default function BackupRestoreModal({ isOpen, onClose, onRestoreSuccess }: BackupRestoreModalProps) {
  const { t } = useI18nStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [mode, setMode] = useState<ImportMode>('merge');
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleExport = async () => {
    try {
      await exportAllDataAsJSON();
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to export backup');
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setErrorMsg(null);
    setSuccessMsg(null);
    setIsProcessing(true);

    try {
      const result = await importDataFromJSON(file, mode);
      setSuccessMsg(t('backup.restore_success').replace('{count}', String(result.quoteCount)));
      if (fileInputRef.current) fileInputRef.current.value = '';
      if (onRestoreSuccess) {
        onRestoreSuccess();
      }
    } catch (err: any) {
      console.error('Restore error:', err);
      setErrorMsg(err.message || t('backup.invalid_file'));
      if (fileInputRef.current) fileInputRef.current.value = '';
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="backup-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in"
    >
      <div className="bg-surface border border-border-warm rounded-3xl max-w-sm w-full p-5 shadow-warm-lg space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border-warm pb-3">
          <h2 id="backup-modal-title" className="text-lg font-bold text-ink">
            {t('backup.title')}
          </h2>
          <button
            type="button"
            aria-label={t('common.close')}
            onClick={onClose}
            className="p-1.5 text-ink-muted hover:text-ink rounded-full hover:bg-surface-2 min-h-[36px] min-w-[36px] flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback Messages */}
        {errorMsg && (
          <div
            data-testid="backup-error-banner"
            className="p-3 bg-red-50 border border-red-200 text-red-800 rounded-2xl text-xs flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <span className="leading-snug break-words">{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div
            data-testid="backup-success-banner"
            className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successMsg}</span>
          </div>
        )}

        {/* 1. Export Section */}
        <div className="p-3.5 bg-surface-2 border border-border-warm/60 rounded-2xl space-y-2.5">
          <div className="flex items-center gap-2">
            <Download className="w-4 h-4 text-primary shrink-0" />
            <h3 className="text-sm font-bold text-ink">{t('backup.export_title')}</h3>
          </div>
          <p className="text-xs text-ink-muted leading-relaxed">{t('backup.export_desc')}</p>
          <button
            type="button"
            data-testid="btn-export-backup"
            onClick={handleExport}
            className="w-full bg-primary hover:bg-primary-hover active:scale-[0.98] text-primary-ink font-bold py-2.5 px-3 rounded-full text-xs shadow-warm-sm flex items-center justify-center gap-1.5 transition min-h-[44px] pressable-btn"
          >
            <Download className="w-4 h-4" />
            <span>{t('backup.btn_export')}</span>
          </button>
        </div>

        {/* 2. Restore Section */}
        <div className="p-3.5 bg-surface-2 border border-border-warm/60 rounded-2xl space-y-3">
          <div className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-primary shrink-0" />
            <h3 className="text-sm font-bold text-ink">{t('backup.import_title')}</h3>
          </div>
          <p className="text-xs text-ink-muted leading-relaxed">{t('backup.import_desc')}</p>

          {/* Mode Selector */}
          <div className="space-y-1.5 pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-ink font-medium">
              <input
                type="radio"
                name="restore-mode"
                data-testid="mode-merge"
                checked={mode === 'merge'}
                onChange={() => setMode('merge')}
                className="w-4 h-4 text-primary accent-primary"
              />
              <span>{t('backup.mode_merge')}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-xs text-ink font-medium">
              <input
                type="radio"
                name="restore-mode"
                data-testid="mode-replace"
                checked={mode === 'replace'}
                onChange={() => setMode('replace')}
                className="w-4 h-4 text-primary accent-primary"
              />
              <span>{t('backup.mode_replace')}</span>
            </label>
          </div>

          {/* Hidden File Input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            data-testid="backup-file-input"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            data-testid="btn-select-backup-file"
            disabled={isProcessing}
            onClick={() => fileInputRef.current?.click()}
            className="w-full bg-surface border border-border-warm hover:bg-border-warm/30 active:scale-[0.98] disabled:opacity-50 text-ink font-bold py-2.5 px-3 rounded-full text-xs shadow-warm-sm flex items-center justify-center gap-1.5 transition min-h-[44px] pressable-btn"
          >
            {isProcessing ? (
              <RefreshCw className="w-4 h-4 animate-spin text-primary" />
            ) : (
              <Upload className="w-4 h-4 text-ink-muted" />
            )}
            <span>{t('backup.btn_select_file')}</span>
          </button>
        </div>

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="w-full bg-surface-2 hover:bg-border-warm/50 text-ink font-medium py-2 rounded-full text-xs min-h-[40px] transition"
        >
          {t('common.close')}
        </button>
      </div>
    </div>
  );
}
