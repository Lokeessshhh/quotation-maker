import { create } from 'zustand';
import { db } from '@/db';
import { Quotation, QuotationSection, QuotationRow } from '@/types/quotation';
import { recomputeQuotationTotals, parseDimension } from '@/lib/calculations';
import { TEMPLATES_DATA } from '@/lib/templates';
import en from '@/i18n/en.json';
import hinglish from '@/i18n/hinglish.json';
import hi from '@/i18n/hi.json';
import mr from '@/i18n/mr.json';

const langMaps: Record<string, any> = { en, hinglish, hi, mr };

function getTranslation(lang: string, keyPath: string): string {
  const map = langMaps[lang] || langMaps.en;
  const parts = keyPath.split('.');
  let curr = map;
  for (const p of parts) {
    if (curr && typeof curr === 'object') {
      curr = curr[p];
    } else {
      return keyPath;
    }
  }
  return typeof curr === 'string' ? curr : keyPath;
}

let saveTimer: NodeJS.Timeout | null = null;

function scheduleAutosave(quote: Quotation, setSaving: (val: boolean) => void) {
  setSaving(true);
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(async () => {
    try {
      await db.quotations.put(quote);
    } catch (e) {
      console.error('Failed to autosave quote to Dexie:', e);
    } finally {
      setSaving(false);
    }
  }, 500);
}

interface QuoteEditorState {
  quote: Quotation | null;
  isLoading: boolean;
  isSaving: boolean;
  expandedRowId: string | null;
  lastDeletedRow: { sectionId: string; row: QuotationRow; index: number } | null;
  loadQuote: (id: string) => Promise<boolean>;
  setQuote: (quote: Quotation) => void;
  setExpandedRowId: (id: string | null) => void;
  updateClient: (clientUpdates: Partial<Quotation['client']>) => void;
  toggleColumn: (column: keyof Quotation['visibleColumns']) => void;
  addSection: (name?: string) => void;
  renameSection: (sectionId: string, name: string) => void;
  deleteSection: (sectionId: string) => void;
  reorderSection: (sectionId: string, direction: 'up' | 'down') => void;
  addRow: (sectionId: string, partial?: Partial<QuotationRow>) => string;
  updateRow: (sectionId: string, rowId: string, updates: Partial<QuotationRow>) => void;
  duplicateRow: (sectionId: string, rowId: string) => void;
  deleteRow: (sectionId: string, rowId: string) => void;
  undoDeleteRow: () => void;
  clearDeletedNotice: () => void;
  applyTemplate: (templateId: string, mode?: 'append' | 'replace', currentLang?: string) => void;
  updateDiscount: (type: 'percentage' | 'fixed', value: number) => void;
  updateGst: (enabled: boolean, rate?: number) => void;
  updateAdvance: (percentage: number) => void;
  updatePdfLanguage: (lang: 'en' | 'hinglish' | 'hi' | 'mr') => void;
  updateHeaderAccentColor: (color: string) => void;
  updateHeaderTemplate: (templateId: 't1' | 't2' | 't3' | 't4' | 't5' | 't6') => void;
  updateStatus: (status: Quotation['status']) => void;
}

export const useQuoteEditorStore = create<QuoteEditorState>((set, get) => ({
  quote: null,
  isLoading: true,
  isSaving: false,
  expandedRowId: null,
  lastDeletedRow: null,

  setExpandedRowId: (id: string | null) => set({ expandedRowId: id }),

  loadQuote: async (id: string) => {
    set({ isLoading: true });
    try {
      const found = await db.quotations.get(id);
      if (found) {
        const recomputed = recomputeQuotationTotals(found);
        set({ quote: recomputed, isLoading: false });
        return true;
      }
      set({ isLoading: false });
      return false;
    } catch (err) {
      console.error('Error loading quotation from Dexie:', err);
      set({ isLoading: false });
      return false;
    }
  },

  setQuote: (newQuote: Quotation) => {
    const recomputed = recomputeQuotationTotals(newQuote);
    set({ quote: recomputed });
    scheduleAutosave(recomputed, (val) => set({ isSaving: val }));
  },

  updateClient: (clientUpdates: Partial<Quotation['client']>) => {
    const { quote } = get();
    if (!quote) return;
    const updated: Quotation = {
      ...quote,
      client: { ...quote.client, ...clientUpdates },
      updatedAt: Date.now(),
    };
    set({ quote: updated });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  toggleColumn: (column: keyof Quotation['visibleColumns']) => {
    const { quote } = get();
    if (!quote) return;
    const updated: Quotation = {
      ...quote,
      visibleColumns: {
        ...quote.visibleColumns,
        [column]: !quote.visibleColumns[column],
      },
      updatedAt: Date.now(),
    };
    set({ quote: updated });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  addSection: (name?: string) => {
    const { quote } = get();
    if (!quote) return;
    const roomCount = quote.sections.length + 1;
    const autoName = name || String(roomCount);
    const newSection: QuotationSection = {
      id: crypto.randomUUID(),
      name: autoName,
      order: roomCount,
      rows: [],
      subtotalInPaise: 0,
    };
    const updated = recomputeQuotationTotals({
      ...quote,
      sections: [...quote.sections, newSection],
    });
    set({ quote: updated });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  renameSection: (sectionId: string, name: string) => {
    const { quote } = get();
    if (!quote) return;
    const sections = quote.sections.map((sec) =>
      sec.id === sectionId ? { ...sec, name } : sec
    );
    const updated = recomputeQuotationTotals({ ...quote, sections });
    set({ quote: updated });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  deleteSection: (sectionId: string) => {
    const { quote } = get();
    if (!quote) return;
    const sections = quote.sections
      .filter((sec) => sec.id !== sectionId)
      .map((sec, idx) => ({ ...sec, order: idx + 1 }));
    const updated = recomputeQuotationTotals({ ...quote, sections });
    set({ quote: updated });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  reorderSection: (sectionId: string, direction: 'up' | 'down') => {
    const { quote } = get();
    if (!quote) return;
    const idx = quote.sections.findIndex((s) => s.id === sectionId);
    if (idx === -1) return;
    if (direction === 'up' && idx === 0) return;
    if (direction === 'down' && idx === quote.sections.length - 1) return;

    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    const newSections = [...quote.sections];
    const [moved] = newSections.splice(idx, 1);
    newSections.splice(targetIdx, 0, moved);

    const reordered = newSections.map((sec, i) => ({ ...sec, order: i + 1 }));
    const updated = recomputeQuotationTotals({ ...quote, sections: reordered });
    set({ quote: updated });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  addRow: (sectionId: string, partial?: Partial<QuotationRow>) => {
    const { quote } = get();
    if (!quote) return '';
    const targetSection = quote.sections.find((s) => s.id === sectionId);
    if (!targetSection) return '';

    // Copy unit and rate from previous row in this section if any
    const lastRow = targetSection.rows.length > 0 ? targetSection.rows[targetSection.rows.length - 1] : undefined;
    const defaultUnit = partial?.unit || lastRow?.unit || 'sqft';
    const defaultRate = partial?.rateInPaise !== undefined ? partial.rateInPaise : (lastRow?.rateInPaise || 0);

    const newId = crypto.randomUUID();
    const newRow: QuotationRow = {
      id: newId,
      order: targetSection.rows.length + 1,
      description: partial?.description || '',
      unit: defaultUnit,
      source: 'manual',
      length: partial?.length,
      heightBreadth: partial?.heightBreadth,
      qty: partial?.qty ?? (defaultUnit === 'nos' ? 1 : undefined),
      calculatedArea: 0,
      rateInPaise: defaultRate,
      rateHint: partial?.rateHint,
      amountInPaise: 0,
      remarks: partial?.remarks || '',
    };

    const sections = quote.sections.map((sec) => {
      if (sec.id !== sectionId) return sec;
      return {
        ...sec,
        rows: [...sec.rows, newRow],
      };
    });

    const updated = recomputeQuotationTotals({ ...quote, sections });
    set({ quote: updated, expandedRowId: newId });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
    return newId;
  },

  updateRow: (sectionId: string, rowId: string, updates: Partial<QuotationRow>) => {
    const { quote } = get();
    if (!quote) return;

    const sections = quote.sections.map((sec) => {
      if (sec.id !== sectionId) return sec;
      const rows = sec.rows.map((row) => {
        if (row.id !== rowId) return row;
        return { ...row, ...updates };
      });
      return { ...sec, rows };
    });

    const updated = recomputeQuotationTotals({ ...quote, sections });
    set({ quote: updated });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  duplicateRow: (sectionId: string, rowId: string) => {
    const { quote } = get();
    if (!quote) return;

    const sections = quote.sections.map((sec) => {
      if (sec.id !== sectionId) return sec;
      const rowIdx = sec.rows.findIndex((r) => r.id === rowId);
      if (rowIdx === -1) return sec;
      const original = sec.rows[rowIdx];
      const duplicated: QuotationRow = {
        ...original,
        id: crypto.randomUUID(),
        order: original.order + 1,
      };
      const newRows = [...sec.rows];
      newRows.splice(rowIdx + 1, 0, duplicated);
      return {
        ...sec,
        rows: newRows.map((r, i) => ({ ...r, order: i + 1 })),
      };
    });

    const updated = recomputeQuotationTotals({ ...quote, sections });
    set({ quote: updated });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  deleteRow: (sectionId: string, rowId: string) => {
    const { quote } = get();
    if (!quote) return;

    let deletedRow: QuotationRow | null = null;
    let deletedIndex = -1;

    const sections = quote.sections.map((sec) => {
      if (sec.id !== sectionId) return sec;
      deletedIndex = sec.rows.findIndex((r) => r.id === rowId);
      if (deletedIndex !== -1) {
        deletedRow = sec.rows[deletedIndex];
      }
      const newRows = sec.rows
        .filter((r) => r.id !== rowId)
        .map((r, idx) => ({ ...r, order: idx + 1 }));
      return { ...sec, rows: newRows };
    });

    const updated = recomputeQuotationTotals({ ...quote, sections });
    set({
      quote: updated,
      lastDeletedRow: deletedRow ? { sectionId, row: deletedRow, index: deletedIndex } : null,
    });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  undoDeleteRow: () => {
    const { quote, lastDeletedRow } = get();
    if (!quote || !lastDeletedRow) return;

    const { sectionId, row, index } = lastDeletedRow;
    const sections = quote.sections.map((sec) => {
      if (sec.id !== sectionId) return sec;
      const newRows = [...sec.rows];
      const insertAt = Math.min(index, newRows.length);
      newRows.splice(insertAt, 0, row);
      return {
        ...sec,
        rows: newRows.map((r, i) => ({ ...r, order: i + 1 })),
      };
    });

    const updated = recomputeQuotationTotals({ ...quote, sections });
    set({ quote: updated, lastDeletedRow: null });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  clearDeletedNotice: () => set({ lastDeletedRow: null }),

  applyTemplate: (templateId: string, mode: 'append' | 'replace' = 'append', currentLang: string = 'en') => {
    const { quote } = get();
    if (!quote) return;

    const tpl = TEMPLATES_DATA.find((t) => t.id === templateId);
    if (!tpl) return;

    const templateSections: QuotationSection[] = tpl.sections.map((sec, secIdx) => {
      const sectionName = getTranslation(currentLang, sec.nameKey);
      const rows: QuotationRow[] = sec.items.map((item, itemIdx) => {
        const itemDesc = getTranslation(currentLang, item.descKey);
        const lengthDim = item.length ? parseDimension(item.length) : undefined;
        const heightDim = item.height ? parseDimension(item.height) : undefined;

        return {
          id: crypto.randomUUID(),
          order: itemIdx + 1,
          description: itemDesc,
          unit: item.unit,
          source: 'manual',
          length: lengthDim,
          heightBreadth: heightDim,
          qty: item.qty ?? (item.unit === 'nos' ? 1 : undefined),
          calculatedArea: 0,
          rateInPaise: 0, // NO preset rates, contractor enters their own rate!
          rateHint: item.rateHint,
          amountInPaise: 0,
          remarks: '',
        };
      });

      return {
        id: crypto.randomUUID(),
        name: sectionName,
        order: secIdx + 1,
        rows,
        subtotalInPaise: 0,
      };
    });

    let finalSections: QuotationSection[];

    if (mode === 'replace') {
      finalSections = templateSections;
    } else {
      // Append mode: If current quote has only 1 empty section with no rows (or single empty row), replace cleanly
      const isCleanStart =
        quote.sections.length === 1 &&
        (quote.sections[0].rows.length === 0 ||
          (quote.sections[0].rows.length === 1 && !quote.sections[0].rows[0].description));

      if (isCleanStart) {
        finalSections = templateSections;
      } else {
        const currentCount = quote.sections.length;
        const renumbered = templateSections.map((s, i) => ({
          ...s,
          order: currentCount + i + 1,
        }));
        finalSections = [...quote.sections, ...renumbered];
      }
    }

    const updated = recomputeQuotationTotals({
      ...quote,
      sections: finalSections,
      updatedAt: Date.now(),
    });

    set({ quote: updated, expandedRowId: null });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  updateDiscount: (type: 'percentage' | 'fixed', value: number) => {
    const { quote } = get();
    if (!quote) return;
    const sanitizedVal = Math.max(0, isNaN(value) ? 0 : value);
    const updated = recomputeQuotationTotals({
      ...quote,
      discountType: type,
      discountValue: sanitizedVal,
    });
    set({ quote: updated });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  updateGst: (enabled: boolean, rate?: number) => {
    const { quote } = get();
    if (!quote) return;
    const gstRate = rate !== undefined ? rate : quote.gstRate;
    const updated = recomputeQuotationTotals({
      ...quote,
      gstEnabled: enabled,
      gstRate,
    });
    set({ quote: updated });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  updateAdvance: (percentage: number) => {
    const { quote } = get();
    if (!quote) return;
    const validPct = Math.min(100, Math.max(0, isNaN(percentage) ? 0 : percentage));
    const updated = recomputeQuotationTotals({
      ...quote,
      advancePercentage: validPct,
    });
    set({ quote: updated });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  updatePdfLanguage: (lang: 'en' | 'hinglish' | 'hi' | 'mr') => {
    const { quote } = get();
    if (!quote) return;
    const updated = { ...quote, pdfLanguage: lang, updatedAt: Date.now() };
    set({ quote: updated });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  updateHeaderAccentColor: (color: string) => {
    const { quote } = get();
    if (!quote) return;
    const updated = { ...quote, headerAccentColor: color, updatedAt: Date.now() };
    set({ quote: updated });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  updateHeaderTemplate: (templateId: 't1' | 't2' | 't3' | 't4' | 't5' | 't6') => {
    const { quote } = get();
    if (!quote) return;
    const updated = { ...quote, headerTemplateId: templateId, updatedAt: Date.now() };
    set({ quote: updated });
    scheduleAutosave(updated, (val) => set({ isSaving: val }));
  },

  updateStatus: async (status: Quotation['status']) => {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    const { quote } = get();
    if (!quote) return;
    const updated = { ...quote, status, updatedAt: Date.now() };
    set({ quote: updated, isSaving: false });
    try {
      await db.quotations.put(updated);
    } catch (e) {
      console.error('Failed to update quote status in Dexie:', e);
    }
  },
}));
