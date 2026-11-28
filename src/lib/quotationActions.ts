import { db } from '@/db';
import { Quotation } from '@/types/quotation';
import { generateQuoteNumber, recomputeQuotationTotals } from '@/lib/calculations';

/**
 * Deletes a quotation from IndexedDB.
 * If deleteFamily is true, also deletes all linked revisions/previous versions.
 */
export async function deleteQuotation(quoteId: string, deleteFamily: boolean = false): Promise<void> {
  if (deleteFamily) {
    const allQuotes = await db.quotations.toArray();
    const toDelete = allQuotes.filter(
      (q) => q.id === quoteId || q.rootQuoteId === quoteId || q.parentQuoteId === quoteId
    );
    await db.quotations.bulkDelete(toDelete.map((q) => q.id));
  } else {
    await db.quotations.delete(quoteId);
  }
}

/**
 * Archives a snapshot of the current quotation as a stored previous version,
 * and sets the current quotation in-place to 'draft' status so the user
 * can continue editing the SAME quotation without losing history.
 */
export async function archiveCurrentVersionAndEnableEditing(quoteId: string): Promise<Quotation> {
  const currentQuote = await db.quotations.get(quoteId);
  if (!currentQuote) {
    throw new Error(`Quotation ${quoteId} not found`);
  }

  const rootId = currentQuote.rootQuoteId || currentQuote.id;
  const currentRev = currentQuote.revisionNumber || 1;
  const baseQuoteNumber = currentQuote.quoteNumber.replace(/-R\d+$/i, '').replace(/-V\d+$/i, '');

  // 1. Deep clone current state as the archived previous version
  const archivedSections = (currentQuote.sections || []).map((sec, sIdx) => ({
    ...sec,
    id: crypto.randomUUID(),
    order: sIdx + 1,
    rows: (sec.rows || []).map((row, rIdx) => ({
      ...row,
      id: crypto.randomUUID(),
      order: rIdx + 1,
    })),
  }));

  const snapshotId = crypto.randomUUID();
  const archivedSnapshot: Quotation = {
    ...currentQuote,
    id: snapshotId,
    quoteNumber: `${baseQuoteNumber}-V${currentRev}`,
    status: 'shared', // Historical snapshot remains locked
    createdAt: currentQuote.createdAt,
    updatedAt: Date.now(),
    sections: archivedSections,
    parentQuoteId: currentQuote.id,
    rootQuoteId: rootId,
    revisionNumber: currentRev,
  };

  const computedSnapshot = recomputeQuotationTotals(archivedSnapshot);
  await db.quotations.put(computedSnapshot);

  // 2. Update active quotation in place (same ID) to draft status and increment revision count
  const updatedActiveQuote: Quotation = {
    ...currentQuote,
    status: 'draft',
    revisionNumber: currentRev + 1,
    updatedAt: Date.now(),
    rootQuoteId: rootId,
  };

  const computedActive = recomputeQuotationTotals(updatedActiveQuote);
  await db.quotations.put(computedActive);

  return computedActive;
}

/**
 * Calculates the next revision number and label for a quote.
 */
export async function getNextRevisionInfo(sourceQuote: Quotation): Promise<{
  nextRevNumber: number;
  nextQuoteNumber: string;
  revisionLabel: string;
}> {
  const rootId = sourceQuote.rootQuoteId || sourceQuote.id;
  const baseQuoteNumber = sourceQuote.quoteNumber.replace(/-R\d+$/i, '').replace(/-V\d+$/i, '');

  const allQuotes = await db.quotations.toArray();
  const familyQuotes = allQuotes.filter(
    (q) =>
      q.rootQuoteId === rootId ||
      q.id === rootId ||
      q.quoteNumber.toUpperCase().startsWith(baseQuoteNumber.toUpperCase())
  );

  let maxRev = 0;
  for (const q of familyQuotes) {
    const match = q.quoteNumber.match(/-(?:R|V)(\d+)$/i);
    if (match) {
      const num = parseInt(match[1], 10);
      if (!isNaN(num) && num > maxRev) {
        maxRev = num;
      }
    }
    if (q.revisionNumber && q.revisionNumber > maxRev) {
      maxRev = q.revisionNumber;
    }
  }

  const nextRevNumber = maxRev + 1;
  const nextQuoteNumber = `${baseQuoteNumber}-R${nextRevNumber}`;
  const revisionLabel = `v${nextRevNumber}`;

  return { nextRevNumber, nextQuoteNumber, revisionLabel };
}

/**
 * Creates an independent duplicate of an existing quotation (internal/fallback).
 */
export async function duplicateQuotation(sourceQuoteId: string): Promise<Quotation> {
  const sourceQuote = await db.quotations.get(sourceQuoteId);
  if (!sourceQuote) {
    throw new Error(`Source quotation ${sourceQuoteId} not found`);
  }

  const profile = await db.businessProfile.get('primary_profile');
  const prefix = profile?.quotePrefix || 'QT-';
  const sequence = profile?.nextQuoteSequence || 1;

  const newQuoteNumber = generateQuoteNumber(prefix, sequence);

  if (profile) {
    await db.businessProfile.update('primary_profile', {
      nextQuoteSequence: sequence + 1,
    });
  }

  const clonedSections = (sourceQuote.sections || []).map((sec, sIdx) => ({
    ...sec,
    id: crypto.randomUUID(),
    order: sIdx + 1,
    rows: (sec.rows || []).map((row, rIdx) => ({
      ...row,
      id: crypto.randomUUID(),
      order: rIdx + 1,
    })),
  }));

  const newId = crypto.randomUUID();
  const duplicateQuote: Quotation = {
    ...sourceQuote,
    id: newId,
    quoteNumber: newQuoteNumber,
    status: 'draft',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    validTill: Date.now() + (profile?.defaultValidityDays || 15) * 86400000,
    sections: clonedSections,
    parentQuoteId: undefined,
    rootQuoteId: undefined,
    revisionNumber: undefined,
  };

  const computed = recomputeQuotationTotals(duplicateQuote);
  await db.quotations.put(computed);
  return computed;
}

export async function createRevision(sourceQuoteId: string): Promise<Quotation> {
  return archiveCurrentVersionAndEnableEditing(sourceQuoteId);
}

