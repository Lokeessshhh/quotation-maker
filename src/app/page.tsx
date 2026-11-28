'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Download, Plus, HardDrive, Globe, X, Trash2, GitBranch, Check } from 'lucide-react';
import { db, Quotation } from '@/db';
import { formatCurrencyIN, recomputeQuotationTotals } from '@/lib/calculations';
import { requestPersistentStorage } from '@/lib/storage';
import { deleteQuotation } from '@/lib/quotationActions';
import { useI18nStore, Language } from '@/store/useI18nStore';
import BottomNav from '@/components/common/BottomNav';
import LanguagePickerModal from '@/components/common/LanguagePickerModal';
import InstallBanner from '@/components/common/InstallBanner';
import BackupRestoreModal from '@/components/common/BackupRestoreModal';

export default function HomePage() {
  const { t, language, setLanguage } = useI18nStore();
  const [quotes, setQuotes] = useState<Quotation[]>([]);
  const [showStrip, setShowStrip] = useState(true);
  const [showLangMenu, setShowLangMenu] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [showBackupModal, setShowBackupModal] = useState(false);

  const loadAllQuotes = async () => {
    const items = await db.quotations.toArray();
    setQuotes(items);
  };

  useEffect(() => {
    (window as unknown as { __db?: typeof db }).__db = db;
    requestPersistentStorage();
    let isMounted = true;
    db.quotations.toArray().then((items) => {
      if (isMounted) setQuotes(items);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleDeleteQuote = async (e: React.MouseEvent, quoteId: string, hasVersions: boolean) => {
    e.preventDefault();
    e.stopPropagation();
    const confirmMsg = hasVersions
      ? t('dashboard.confirm_delete_root_quote')
      : t('dashboard.confirm_delete_quote');
    const proceed = typeof window !== 'undefined' ? window.confirm(confirmMsg) : true;
    if (!proceed) return;

    try {
      await deleteQuotation(quoteId, hasVersions);
      await loadAllQuotes();
      setToastMessage(t('dashboard.delete_success'));
      setTimeout(() => setToastMessage(null), 3500);
    } catch (err) {
      console.error('Failed to delete quotation:', err);
    }
  };

  const languages: { code: Language; label: string }[] = [
    { code: 'en', label: 'English' },
    { code: 'hinglish', label: 'Hinglish' },
    { code: 'hi', label: 'हिन्दी' },
    { code: 'mr', label: 'मराठी' },
  ];

  // Group quotes into Root and Revisions
  const quoteIds = new Set(quotes.map((q) => q.id));
  const rootQuotes = quotes.filter((q) => !q.parentQuoteId || !quoteIds.has(q.parentQuoteId));
  rootQuotes.sort((a, b) => b.createdAt - a.createdAt);

  const getRevisions = (rootQuote: Quotation) => {
    const rootId = rootQuote.rootQuoteId || rootQuote.id;
    const baseNumber = rootQuote.quoteNumber.replace(/-R\d+$/i, '');
    return quotes
      .filter(
        (q) =>
          q.id !== rootQuote.id &&
          (q.rootQuoteId === rootId ||
            q.parentQuoteId === rootQuote.id ||
            q.quoteNumber.toUpperCase().startsWith(`${baseNumber.toUpperCase()}-R`))
      )
      .sort((a, b) => (a.revisionNumber || 0) - (b.revisionNumber || 0));
  };

  return (
    <>
      <LanguagePickerModal />

      <main className="min-h-screen bg-bg text-ink pb-24 max-w-[420px] w-full mx-auto font-sans">
        {/* Top Dismissible Safety Strip */}
        {showStrip && (
          <div className="bg-warning-bg border-b border-warning-border px-3.5 py-2 flex items-center justify-between text-xs text-warning-text">
            <div className="flex items-center gap-1.5 truncate">
              <HardDrive className="w-3.5 h-3.5 text-warning-text shrink-0" />
              <span className="truncate">{t('dashboard.storage_strip')}</span>
              <button
                type="button"
                data-testid="strip-backup-btn"
                onClick={() => setShowBackupModal(true)}
                className="font-bold underline text-warning-text ml-1 shrink-0 pressable-btn"
              >
                {t('common.backup')}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setShowStrip(false)}
              className="p-1 text-warning-text hover:opacity-80 shrink-0 min-h-[32px] min-w-[32px] flex items-center justify-center"
              aria-label={t('common.dismiss')}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Floating Toast Notification */}
        {toastMessage && (
          <div className="fixed top-12 left-1/2 -translate-x-1/2 z-50 bg-surface border border-money text-money text-xs font-bold px-4 py-2 rounded-full shadow-warm flex items-center gap-1.5 animate-bounce">
            <Check className="w-3.5 h-3.5 text-money" />
            <span>{toastMessage}</span>
          </div>
        )}

        <div className="p-4 space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between pt-1">
            <h1 className="text-xl font-bold text-ink">{t('dashboard.title')}</h1>

            <div className="flex items-center gap-2">
              {/* Language Switcher Button */}
              <div className="relative">
                <button
                  type="button"
                  aria-label={t('common.change_language')}
                  onClick={() => setShowLangMenu(!showLangMenu)}
                  className="px-3 py-1.5 bg-surface border border-border-warm rounded-full text-xs font-semibold text-ink hover:bg-surface-2 flex items-center gap-1 min-h-[44px] shadow-warm-sm pressable-btn"
                >
                  <Globe className="w-3.5 h-3.5 text-primary" />
                  <span className="uppercase">{language}</span>
                </button>

                {showLangMenu && (
                  <div className="absolute right-0 mt-1 w-32 bg-surface border border-border-warm rounded-2xl shadow-warm-lg z-30 py-1">
                    {languages.map((l) => (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => {
                          setLanguage(l.code);
                          setShowLangMenu(false);
                        }}
                        className={`w-full text-left px-3 py-2 text-xs font-medium ${
                          language === l.code ? 'bg-surface-2 text-primary font-bold' : 'text-ink hover:bg-surface-2'
                        }`}
                      >
                        {l.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Backup & Restore Button */}
              <button
                type="button"
                data-testid="btn-open-backup-modal"
                onClick={() => setShowBackupModal(true)}
                className="p-2.5 bg-surface border border-border-warm rounded-full text-ink hover:bg-surface-2 min-h-[44px] min-w-[44px] flex items-center justify-center shadow-warm-sm pressable-btn"
                title={t('backup.title')}
                aria-label={t('backup.title')}
              >
                <Download className="w-4 h-4 text-ink-muted" />
              </button>
            </div>
          </div>

          {/* PWA Install Banner */}
          <InstallBanner />

          {/* Quotes List / Empty State */}
          {quotes.length === 0 ? (
            <div className="text-center py-16 bg-surface border border-dashed border-border-warm rounded-3xl p-6 space-y-4 shadow-warm-sm">
              <div className="w-14 h-14 bg-surface-2 text-primary rounded-full flex items-center justify-center mx-auto shadow-xs">
                <Plus className="w-7 h-7" />
              </div>
              <div>
                <p className="text-base font-bold text-ink">{t('dashboard.make_first_quote')}</p>
                <p className="text-xs text-ink-muted mt-0.5">{t('dashboard.no_quotes_sub')}</p>
              </div>
              <Link
                href="/quote/new"
                className="inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-hover active:bg-primary-active text-primary-ink text-sm font-bold px-6 py-3.5 rounded-full shadow-md shadow-[rgba(188,75,34,0.30)] min-h-[48px] pressable-btn transition"
              >
                <Plus className="w-4 h-4" />
                <span>{t('dashboard.btn_new_quote')}</span>
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {rootQuotes.map((q) => {
                const recomputed = recomputeQuotationTotals(q);
                const hasItems = q.sections?.some(
                  (s) => s.rows && s.rows.some((r) => r.amountInPaise > 0 || (r.description?.trim() && r.rateInPaise > 0))
                );
                const revisions = getRevisions(q);

                return (
                  <div key={q.id} className="space-y-2">
                    {/* Root Quote Card */}
                    <div className="relative bg-surface border border-border-warm rounded-3xl p-4 shadow-warm hover:shadow-warm-lg transition">
                      <Link href={`/quote/${q.id}`} className="block">
                        <div className="flex justify-between items-start gap-2">
                          <div className="space-y-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[11px] font-bold text-primary bg-surface-2 px-2.5 py-0.5 rounded-full">
                                {q.quoteNumber}
                              </span>
                              {q.status === 'shared' ? (
                                <span className="text-[11px] bg-[#E7F3EC] text-[#14532D] border border-[#BCE1CD] font-bold px-2.5 py-0.5 rounded-full inline-flex items-center gap-0.5 shadow-xs">
                                  ✓ {t('dashboard.status_shared')}
                                </span>
                              ) : (
                                <span className="text-[11px] bg-surface-2 text-ink-muted border border-border-warm font-semibold px-2.5 py-0.5 rounded-full">
                                  {t('dashboard.status_draft')}
                                </span>
                              )}
                            </div>
                            <h3 className="font-bold text-ink text-base leading-snug truncate">
                              {q.client.name || t('dashboard.status_draft')}
                            </h3>
                            <p className="text-xs text-ink-muted truncate">{q.client.siteAddress || '-'}</p>
                            <p className="text-[11px] text-ink-muted/80">
                              {new Date(q.createdAt).toLocaleDateString('en-GB', {
                                day: '2-digit',
                                month: '2-digit',
                                year: 'numeric',
                              })}
                            </p>
                          </div>

                          <div className="text-right space-y-1 shrink-0">
                            {hasItems ? (
                              <>
                                <span className="text-base font-bold text-ink block tabular-nums">
                                  {formatCurrencyIN(recomputed.grandTotalInPaise)}
                                </span>
                                <span className="text-xs text-money font-bold block tabular-nums">
                                  {t('dashboard.advance_prefix')}: {formatCurrencyIN(recomputed.advanceAmountInPaise)}
                                </span>
                              </>
                            ) : (
                              <span className="text-xs font-semibold text-ink-muted block pt-1 italic">
                                {t('dashboard.no_items_yet')}
                              </span>
                            )}

                            {/* Delete Quote Button */}
                            <div className="pt-1 flex justify-end">
                              <button
                                type="button"
                                data-testid={`delete-quote-${q.id}`}
                                onClick={(e) => handleDeleteQuote(e, q.id, revisions.length > 0)}
                                className="p-1.5 bg-surface-2 hover:bg-danger-bg text-ink-muted hover:text-danger-text rounded-full pressable-btn flex items-center gap-1 text-[11px] font-medium px-2.5 border border-border-warm transition"
                                title={t('dashboard.btn_delete')}
                                aria-label={t('dashboard.btn_delete')}
                              >
                                <Trash2 className="w-3 h-3 text-danger-text" />
                                <span>{t('dashboard.btn_delete')}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </div>

                    {/* Grouped Revisions / Previous Versions under the parent quote */}
                    {revisions.length > 0 && (
                      <div className="ml-4 pl-3.5 border-l-2 border-primary/25 space-y-2 pt-1">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink-muted">
                          <GitBranch className="w-3.5 h-3.5 text-primary" />
                          <span>{t('dashboard.previous_versions', { count: revisions.length })}</span>
                        </div>

                        {revisions.map((rev) => {
                          const revTotals = recomputeQuotationTotals(rev);
                          const revHasItems = rev.sections?.some(
                            (s) => s.rows && s.rows.some((r) => r.amountInPaise > 0 || (r.description?.trim() && r.rateInPaise > 0))
                          );

                          return (
                            <div
                              key={rev.id}
                              className="bg-surface-2/60 border border-border-warm rounded-2xl p-3 shadow-xs hover:bg-surface-2 transition"
                            >
                              <Link href={`/quote/${rev.id}`} className="block">
                                <div className="flex justify-between items-start gap-2">
                                  <div className="space-y-1 min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <span className="text-[11px] font-bold text-primary bg-surface px-2 py-0.5 rounded-full border border-border-warm">
                                        {rev.quoteNumber}
                                      </span>
                                      <span className="text-[10px] bg-primary/10 text-primary border border-primary/20 font-bold px-2 py-0.5 rounded-full">
                                        {t('dashboard.version_badge', { ver: rev.revisionNumber || 1 })}
                                      </span>
                                      {rev.status === 'shared' ? (
                                        <span className="text-[10px] bg-[#E7F3EC] text-[#14532D] border border-[#BCE1CD] font-bold px-2 py-0.5 rounded-full">
                                          ✓ {t('dashboard.status_shared')}
                                        </span>
                                      ) : (
                                        <span className="text-[10px] bg-surface text-ink-muted border border-border-warm font-semibold px-2 py-0.5 rounded-full">
                                          {t('dashboard.status_draft')}
                                        </span>
                                      )}
                                    </div>
                                    <h4 className="font-bold text-ink text-sm truncate">
                                      {rev.client.name || t('dashboard.status_draft')}
                                    </h4>
                                    <p className="text-[10px] text-ink-muted/80">
                                      {new Date(rev.createdAt).toLocaleDateString('en-GB', {
                                        day: '2-digit',
                                        month: '2-digit',
                                        year: 'numeric',
                                      })}
                                    </p>
                                  </div>

                                  <div className="text-right space-y-1 shrink-0">
                                    {revHasItems ? (
                                      <span className="text-sm font-bold text-ink block tabular-nums">
                                        {formatCurrencyIN(revTotals.grandTotalInPaise)}
                                      </span>
                                    ) : (
                                      <span className="text-xs font-semibold text-ink-muted block italic">
                                        {t('dashboard.no_items_yet')}
                                      </span>
                                    )}

                                    {/* Delete Previous Version */}
                                    <div className="pt-0.5 flex justify-end">
                                      <button
                                        type="button"
                                        data-testid={`delete-rev-${rev.id}`}
                                        onClick={(e) => handleDeleteQuote(e, rev.id, false)}
                                        className="p-1 bg-surface hover:bg-danger-bg text-ink-muted hover:text-danger-text rounded-full pressable-btn flex items-center gap-1 text-[10px] font-medium px-2 border border-border-warm transition"
                                        title={t('dashboard.btn_delete')}
                                        aria-label={t('dashboard.btn_delete')}
                                      >
                                        <Trash2 className="w-2.5 h-2.5 text-danger-text" />
                                        <span>{t('dashboard.btn_delete')}</span>
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </Link>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <BackupRestoreModal
        isOpen={showBackupModal}
        onClose={() => setShowBackupModal(false)}
        onRestoreSuccess={loadAllQuotes}
      />

      <BottomNav />
    </>
  );
}
