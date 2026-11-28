'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  ArrowLeft,
  SlidersHorizontal,
  Plus,
  User,
  ChevronDown,
  ChevronUp,
  WifiOff,
  RotateCcw,
  X,
  Trash2,
  Lock,
} from 'lucide-react';
import { useQuoteEditorStore } from '@/store/useQuoteEditorStore';
import { TEMPLATES_DATA } from '@/lib/templates';
import { useI18nStore } from '@/store/useI18nStore';
import { archiveCurrentVersionAndEnableEditing, deleteQuotation, getNextRevisionInfo } from '@/lib/quotationActions';
import QuotationSectionItem from '@/components/quote/QuotationSectionItem';
import StickyFinancialFooter from '@/components/quote/StickyFinancialFooter';
import ColumnPickerModal from '@/components/quote/ColumnPickerModal';
import TemplateActionModal from '@/components/quote/TemplateActionModal';
import ValidationWarningModal, { ValidationIssue } from '@/components/quote/ValidationWarningModal';
import RevisionPromptModal from '@/components/quote/RevisionPromptModal';

export default function QuotationBuilderPage() {
  const params = useParams();
  const router = useRouter();
  const quoteId = params?.id as string;

  const {
    quote,
    isLoading,
    isSaving,
    loadQuote,
    updateClient,
    addSection,
    renameSection,
    deleteSection,
    reorderSection,
    addRow,
    updateRow,
    duplicateRow,
    deleteRow,
    undoDeleteRow,
    lastDeletedRow,
    clearDeletedNotice,
    updateDiscount,
    updateGst,
    updateAdvance,
    toggleColumn,
    applyTemplate,
  } = useQuoteEditorStore();

  const { t, language } = useI18nStore();

  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [isClientDetailsOpen, setIsClientDetailsOpen] = useState(false);
  const [isColumnPickerOpen, setIsColumnPickerOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<{ id: string; name: string } | null>(null);
  const [validationIssues, setValidationIssues] = useState<ValidationIssue[]>([]);
  const [isValidationModalOpen, setIsValidationModalOpen] = useState(false);
  const [isOffline, setIsOffline] = useState(false);

  // Revisions & Duplication state
  const [isRevisionModalOpen, setIsRevisionModalOpen] = useState(false);
  const [isCreatingRevision, setIsCreatingRevision] = useState(false);
  const [nextRevInfo, setNextRevInfo] = useState<{
    nextRevNumber: number;
    nextQuoteNumber: string;
    revisionLabel: string;
  } | null>(null);

  useEffect(() => {
    if (!quoteId) return;
    loadQuote(quoteId).then((success) => {
      if (!success) {
        router.replace('/');
      }
    });
  }, [quoteId, loadQuote, router]);

  useEffect(() => {
    if (quote && quote.status === 'shared') {
      getNextRevisionInfo(quote).then(setNextRevInfo);
    }
  }, [quote]);

  useEffect(() => {
    setIsOffline(!navigator.onLine);
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isLoading || !quote) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center p-4">
        <div className="text-center space-y-2">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-sm font-semibold text-ink-muted">{t('common.saving')}</p>
        </div>
      </div>
    );
  }

  const isLocked = quote.status === 'shared';

  const ensureEditable = (): boolean => {
    if (isLocked) {
      setIsRevisionModalOpen(true);
      return false;
    }
    return true;
  };

  const handleDeleteQuote = async () => {
    const proceed = typeof window !== 'undefined' ? window.confirm(t('builder.confirm_delete_quote')) : true;
    if (!proceed) return;
    try {
      await deleteQuotation(quote.id, true);
      router.replace('/');
    } catch (err) {
      console.error('Failed to delete quotation:', err);
    }
  };

  const handleUpdateQuotation = async () => {
    setIsCreatingRevision(true);
    try {
      const updated = await archiveCurrentVersionAndEnableEditing(quote.id);
      await loadQuote(updated.id);
      setIsRevisionModalOpen(false);
    } catch (err) {
      console.error('Failed to update quotation and store previous version:', err);
    } finally {
      setIsCreatingRevision(false);
    }
  };

  const hasClientData = Boolean(
    quote.client.name.trim() || quote.client.phone.trim() || quote.client.siteAddress.trim()
  );

  const handlePreviewPdfClick = () => {
    const issues: ValidationIssue[] = [];

    // 1. Client name check
    if (!quote.client.name.trim()) {
      issues.push({
        id: 'client_name',
        type: 'client_name',
        label: t('builder.validation_missing_client'),
      });
    }

    // 2. Row checks
    quote.sections.forEach((sec) => {
      sec.rows.forEach((row, rIdx) => {
        if (!row.description.trim()) {
          issues.push({
            id: `desc_${sec.id}_${row.id}`,
            type: 'missing_desc',
            sectionId: sec.id,
            rowId: row.id,
            roomName: sec.name,
            rowNumber: rIdx + 1,
            label: t('builder.validation_missing_desc'),
          });
        }
        if (row.rateInPaise === 0) {
          issues.push({
            id: `rate_${sec.id}_${row.id}`,
            type: 'missing_rate',
            sectionId: sec.id,
            rowId: row.id,
            roomName: sec.name,
            rowNumber: rIdx + 1,
            label: t('builder.validation_missing_rate'),
          });
        }
        if (row.unit === 'sqft') {
          const hasLen = Boolean(row.length?.raw && String(row.length.raw).trim());
          const hasHt = Boolean(row.heightBreadth?.raw && String(row.heightBreadth.raw).trim());
          if (!hasLen || !hasHt) {
            issues.push({
              id: `dim_${sec.id}_${row.id}`,
              type: 'missing_dimensions',
              sectionId: sec.id,
              rowId: row.id,
              roomName: sec.name,
              rowNumber: rIdx + 1,
              label: t('builder.validation_missing_dimensions'),
            });
          }
        }
      });
    });

    if (issues.length > 0) {
      setValidationIssues(issues);
      setIsValidationModalOpen(true);
    } else {
      router.push(`/quote/${quote.id}/preview`);
    }
  };

  const handleFixIssue = (issue: ValidationIssue) => {
    setIsValidationModalOpen(false);
    if (isLocked) {
      setIsRevisionModalOpen(true);
      return;
    }
    if (issue.type === 'client_name') {
      setIsClientDetailsOpen(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (issue.rowId) {
      setExpandedRowId(issue.rowId);
    }
  };

  const handleContinueAnyway = () => {
    setIsValidationModalOpen(false);
    router.push(`/quote/${quote.id}/preview`);
  };

  const handleAddRow = (sectionId: string) => {
    if (!ensureEditable()) return;
    const newId = addRow(sectionId);
    setExpandedRowId(newId);
  };

  return (
    <>
      <main className="min-h-screen bg-bg text-ink max-w-[420px] w-full mx-auto px-4 pt-3 pb-44 font-sans">
        {/* Top Header */}
        <header className="flex items-center justify-between pb-3 border-b border-border-warm/60">
          <Link
            href="/"
            className="flex items-center gap-1.5 text-sm font-semibold text-ink-muted hover:text-ink min-h-[44px] min-w-[44px] pressable-btn"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>{t('common.back')}</span>
          </Link>

          <div className="text-center">
            <div className="flex items-center justify-center gap-1.5">
              <h1 className="text-base font-bold text-ink tracking-tight leading-tight">
                {quote.quoteNumber}
              </h1>
              {quote.revisionNumber && (
                <span className="text-[10px] bg-primary/10 text-primary border border-primary/20 font-bold px-1.5 py-0.5 rounded-full">
                  R{quote.revisionNumber}
                </span>
              )}
            </div>
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-ink-muted">
              {isOffline && (
                <span
                  data-testid="offline-pill"
                  className="inline-flex items-center gap-1 bg-danger-bg text-danger-text border border-danger-border px-2.5 py-0.5 rounded-full font-bold shadow-warm-sm"
                >
                  <WifiOff className="w-3 h-3 text-danger-text" />
                  <span>{t('builder.offline_pill')}</span>
                </span>
              )}
              {isLocked ? (
                <span className="inline-flex items-center gap-1 text-ink-muted font-bold">
                  <Lock className="w-3 h-3 text-primary" />
                  <span>{t('dashboard.status_shared')}</span>
                </span>
              ) : (
                <>
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isSaving ? 'bg-primary animate-ping' : 'bg-money'
                    }`}
                  />
                  <span>{isSaving ? t('common.saving') : t('builder.saved_locally')}</span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Delete Quote Button */}
            <button
              type="button"
              data-testid="builder-delete-btn"
              onClick={handleDeleteQuote}
              className="px-2.5 py-1 bg-surface border border-border-warm rounded-2xl text-ink hover:text-danger-text hover:bg-danger-bg min-h-[44px] flex flex-col items-center justify-center shadow-warm-xs pressable-btn transition"
              title={t('builder.btn_delete_quote')}
              aria-label={t('builder.btn_delete_quote')}
            >
              <Trash2 className="w-3.5 h-3.5 text-danger-text" />
              <span className="text-[10px] font-bold text-danger-text leading-none mt-0.5">
                {t('builder.btn_delete_quote')}
              </span>
            </button>

            {/* Column Picker Button */}
            <button
              type="button"
              data-testid="columns-button"
              onClick={() => setIsColumnPickerOpen(true)}
              className="px-2.5 py-1 bg-surface border border-border-warm rounded-2xl text-ink hover:bg-surface-2 min-h-[44px] flex flex-col items-center justify-center shadow-warm-xs pressable-btn"
              title={t('builder.columns_btn')}
              aria-label={t('builder.columns_btn')}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 text-primary" />
              <span className="text-[10px] font-bold text-ink leading-none mt-0.5">
                {t('builder.columns_btn')}
              </span>
            </button>
          </div>
        </header>

        <div className="py-3 space-y-3.5">
          {/* Locked Quote Snapshot Banner (when quote is shared) */}
          {isLocked && (
            <div
              data-testid="locked-quote-banner"
              className="bg-surface border border-primary/30 rounded-3xl p-3.5 shadow-warm space-y-3 text-ink animate-in fade-in"
            >
              <div className="flex items-start gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center shrink-0 mt-0.5">
                  <Lock className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xs font-bold text-ink leading-snug">
                      {t('builder.locked_banner_title')}
                    </h3>
                    <span className="text-[10px] bg-[#E7F3EC] text-[#14532D] font-bold px-2 py-0.5 rounded-full border border-[#BCE1CD]">
                      {t('dashboard.status_shared')}
                    </span>
                  </div>
                  <p className="text-[11px] text-ink-muted leading-relaxed mt-0.5">
                    {t('builder.locked_banner_desc')}
                  </p>
                </div>
              </div>

              {/* Action buttons: Update Quotation & store previous version */}
              <div className="flex items-center gap-2 pt-1 border-t border-border-warm/60">
                <button
                  type="button"
                  data-testid="create-revision-banner-btn"
                  onClick={handleUpdateQuotation}
                  className="flex-1 py-2 px-3 bg-primary hover:bg-primary-hover active:bg-primary-active text-primary-ink text-xs font-bold rounded-full shadow-sm pressable-btn text-center"
                >
                  {t('builder.btn_update_quote')}
                </button>
              </div>
            </div>
          )}

          {/* Client Details Section (Collapsible) */}
          <div className="bg-surface border border-border-warm rounded-3xl p-4 shadow-warm transition">
            <button
              type="button"
              onClick={() => setIsClientDetailsOpen(!isClientDetailsOpen)}
              className="w-full flex items-center justify-between text-left min-h-[36px]"
            >
              <div className="flex items-center gap-2">
                <User className="w-4 h-4 text-primary" />
                <h2 className="text-sm font-bold text-ink">
                  {t('builder.client_section')}
                </h2>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-ink-muted font-semibold">
                {!isClientDetailsOpen && hasClientData && (
                  <span className="text-ink font-bold max-w-[120px] truncate">
                    {quote.client.name || quote.client.phone}
                  </span>
                )}
                {isClientDetailsOpen ? (
                  <ChevronUp className="w-4 h-4 text-ink-muted" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-ink-muted" />
                )}
              </div>
            </button>

            {isClientDetailsOpen && (
              <div className="pt-3 space-y-2.5 border-t border-border-warm/60 mt-2">
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">
                    {t('builder.client_name')}
                  </label>
                  <input
                    type="text"
                    value={quote.client.name}
                    onChange={(e) => {
                      if (!ensureEditable()) return;
                      updateClient({ name: e.target.value });
                    }}
                    onFocus={() => {
                      if (isLocked) ensureEditable();
                    }}
                    readOnly={isLocked}
                    placeholder={t('builder.client_name_placeholder')}
                    className="w-full px-3.5 py-2.5 bg-surface-2 border border-border-warm rounded-full text-base focus:outline-none focus:border-primary text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">
                    {t('builder.client_phone')}
                  </label>
                  <input
                    type="tel"
                    inputMode="tel"
                    value={quote.client.phone}
                    onChange={(e) => {
                      if (!ensureEditable()) return;
                      updateClient({ phone: e.target.value });
                    }}
                    onFocus={() => {
                      if (isLocked) ensureEditable();
                    }}
                    readOnly={isLocked}
                    placeholder="98XXXXXXXX"
                    className="w-full px-3.5 py-2.5 bg-surface-2 border border-border-warm rounded-full text-base focus:outline-none focus:border-primary text-ink"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">
                    {t('builder.client_site')}
                  </label>
                  <input
                    type="text"
                    value={quote.client.siteAddress}
                    onChange={(e) => {
                      if (!ensureEditable()) return;
                      updateClient({ siteAddress: e.target.value });
                    }}
                    onFocus={() => {
                      if (isLocked) ensureEditable();
                    }}
                    readOnly={isLocked}
                    placeholder={t('builder.client_site_placeholder')}
                    className="w-full px-3.5 py-2.5 bg-surface-2 border border-border-warm rounded-full text-base focus:outline-none focus:border-primary text-ink"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Quick Templates Bar */}
          <div>
            <div className="flex items-center justify-between mb-1.5 px-1">
              <span className="text-xs font-bold text-ink-muted">
                {t('builder.templates')}
              </span>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
              {TEMPLATES_DATA.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => {
                    if (!ensureEditable()) return;
                    setSelectedTemplate({
                      id: tpl.id,
                      name: t(tpl.nameKey),
                    });
                  }}
                  className="px-3.5 py-1.5 bg-surface border border-border-warm hover:border-primary text-ink rounded-full text-xs font-semibold whitespace-nowrap shadow-warm-xs pressable-btn"
                >
                  {t(tpl.nameKey)}
                </button>
              ))}
            </div>
          </div>

          {/* Sections (Rooms) List */}
          <div className="space-y-4">
            {quote.sections.map((section, sIdx) => (
              <QuotationSectionItem
                key={section.id}
                section={section}
                index={sIdx}
                totalSections={quote.sections.length}
                visibleColumns={quote.visibleColumns}
                expandedRowId={expandedRowId}
                onSetExpandedRowId={(rowId: string | null) => {
                  if (isLocked) {
                    setIsRevisionModalOpen(true);
                    return;
                  }
                  setExpandedRowId(rowId);
                }}
                onRename={(name: string) => {
                  if (!ensureEditable()) return;
                  renameSection(section.id, name);
                }}
                onDelete={() => {
                  if (!ensureEditable()) return;
                  deleteSection(section.id);
                }}
                onMoveUp={() => {
                  if (!ensureEditable()) return;
                  reorderSection(section.id, 'up');
                }}
                onMoveDown={() => {
                  if (!ensureEditable()) return;
                  reorderSection(section.id, 'down');
                }}
                onAddRow={() => handleAddRow(section.id)}
                onUpdateRow={(rowId: string, updates: Partial<any>) => {
                  if (!ensureEditable()) return;
                  updateRow(section.id, rowId, updates);
                }}
                onDuplicateRow={(rowId: string) => {
                  if (!ensureEditable()) return;
                  duplicateRow(section.id, rowId);
                }}
                onDeleteRow={(rowId: string) => {
                  if (!ensureEditable()) return;
                  deleteRow(section.id, rowId);
                }}
              />
            ))}
          </div>

          {/* Add Room Button */}
          <button
            type="button"
            onClick={() => {
              if (!ensureEditable()) return;
              addSection(String(quote.sections.length + 1));
            }}
            className="w-full bg-surface-2 border-2 border-dashed border-border-warm hover:border-primary text-primary font-bold py-3 px-4 rounded-full flex items-center justify-center gap-2 transition text-base min-h-[48px] shadow-warm-sm pressable-btn"
          >
            <Plus className="w-5 h-5" />
            <span>{t('builder.add_room')}</span>
          </button>
        </div>
      </main>

      {/* Floating Undo Toast for Deleted Row */}
      {lastDeletedRow && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 w-[90%] max-w-[390px] bg-ink text-primary-ink px-4 py-3 rounded-2xl shadow-warm-lg flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom duration-200">
          <span className="text-xs font-medium truncate">
            {t('builder.deleted_row_notice')}
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={undoDeleteRow}
              className="flex items-center gap-1 bg-primary hover:bg-primary-hover active:bg-primary-active text-primary-ink font-bold px-3 py-1.5 rounded-full text-xs min-h-[40px] pressable-btn"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t('common.undo')}</span>
            </button>
            <button
              type="button"
              onClick={clearDeletedNotice}
              className="p-1 text-primary-ink/70 hover:text-primary-ink min-h-[36px] min-w-[36px] flex items-center justify-center"
              aria-label={t('common.dismiss')}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Sticky Bottom Financial Summary Footer */}
      <StickyFinancialFooter
        quote={quote}
        onUpdateDiscount={(type, val) => {
          if (!ensureEditable()) return;
          updateDiscount(type, val);
        }}
        onUpdateGst={(enabled, rate) => {
          if (!ensureEditable()) return;
          updateGst(enabled, rate);
        }}
        onUpdateAdvance={(pct) => {
          if (!ensureEditable()) return;
          updateAdvance(pct);
        }}
        onPreviewClick={handlePreviewPdfClick}
        isSaving={isSaving}
      />

      {/* Column Picker Modal */}
      <ColumnPickerModal
        isOpen={isColumnPickerOpen}
        onClose={() => setIsColumnPickerOpen(false)}
        visibleColumns={quote.visibleColumns}
        onToggleColumn={toggleColumn}
      />

      {/* Template Confirmation Modal ("Add to quote" vs "Replace") */}
      {selectedTemplate && (
        <TemplateActionModal
          isOpen={true}
          templateName={selectedTemplate.name}
          onClose={() => setSelectedTemplate(null)}
          onConfirm={(mode) => {
            if (!ensureEditable()) return;
            applyTemplate(selectedTemplate.id, mode, language);
            setSelectedTemplate(null);
          }}
        />
      )}

      {/* Pre-PDF Validation Warning Modal */}
      <ValidationWarningModal
        isOpen={isValidationModalOpen}
        issues={validationIssues}
        onClose={() => setIsValidationModalOpen(false)}
        onFix={handleFixIssue}
        onContinueAnyway={handleContinueAnyway}
      />

      {/* Revision Confirmation Modal for Locked Shared Quotes */}
      <RevisionPromptModal
        isOpen={isRevisionModalOpen}
        revisionLabel={nextRevInfo?.revisionLabel || 'v2'}
        onConfirm={handleUpdateQuotation}
        onCancel={() => setIsRevisionModalOpen(false)}
        isCreating={isCreatingRevision}
      />
    </>
  );
}
