import Dexie, { type Table } from 'dexie';
import { Quotation, BusinessProfile } from '../types/quotation';

export * from '../types/quotation';

export class QuotationDatabase extends Dexie {
  quotations!: Table<Quotation, string>;
  businessProfile!: Table<BusinessProfile, string>;

  constructor() {
    super('InteriorQuotationDB');
    this.version(1).stores({
      quotations: 'id, quoteNumber, createdAt, updatedAt, status, [client.name], [client.phone]',
      businessProfile: 'id',
    });

    this.version(2).upgrade(async (tx) => {
      // One-time migration for our own preset strings that previously had decomposed Chandra A
      const profiles = await tx.table('businessProfile').toArray();
      for (const prof of profiles) {
        if (prof.defaultTerms && Array.isArray(prof.defaultTerms)) {
          const cleanedTerms = prof.defaultTerms.map((t: string) =>
            t.replace(/\u0905\u0945/g, '\u0972')
          );
          await tx.table('businessProfile').update(prof.id, { defaultTerms: cleanedTerms });
        }
      }
    });

    this.version(3).stores({
      quotations: 'id, quoteNumber, createdAt, updatedAt, status, rootQuoteId, parentQuoteId, [client.name], [client.phone]',
      businessProfile: 'id',
    });

    this.version(4).upgrade(async (tx) => {
      // Version 4 migration: populate header layout and accent color defaults for existing profiles
      const profiles = await tx.table('businessProfile').toArray();
      for (const prof of profiles) {
        await tx.table('businessProfile').update(prof.id, {
          headerTemplateId: prof.headerTemplateId || 't1',
          headerAlign: prof.headerAlign || 'left',
          headerFields: prof.headerFields || {
            logo: true,
            contractorName: true,
            phone: true,
            secondaryPhone: true,
            email: true,
            address: true,
            gstin: true,
            tagline: true,
          },
          tagline: prof.tagline || '',
          headerAccentColor: prof.headerAccentColor || '#1e3a8a',
        });
      }
    });
  }
}

export const db = new QuotationDatabase();

if (typeof window !== 'undefined') {
  (window as any).__db = db;
}
