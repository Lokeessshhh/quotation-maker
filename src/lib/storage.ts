import { z } from 'zod';
import { db, Quotation, BusinessProfile } from '@/db';

/**
 * Zod Schemas for Backup Validation
 */
export const DimensionValueSchema = z.object({
  raw: z.string(),
  totalInches: z.number(),
  feet: z.number(),
});

export const QuotationRowSchema = z.object({
  id: z.string(),
  order: z.number(),
  description: z.string(),
  unit: z.enum(['sqft', 'rft', 'nos', 'lumpsum']),
  source: z.enum(['manual', 'voice', 'photo']).optional(),
  length: DimensionValueSchema.optional(),
  heightBreadth: DimensionValueSchema.optional(),
  qty: z.number().optional(),
  calculatedArea: z.number(),
  rateInPaise: z.number(),
  rateHint: z.string().optional(),
  amountInPaise: z.number(),
  remarks: z.string().optional(),
});

export const QuotationSectionSchema = z.object({
  id: z.string(),
  name: z.string(),
  order: z.number(),
  rows: z.array(QuotationRowSchema),
  subtotalInPaise: z.number(),
});

export const QuotationSchema = z.object({
  id: z.string(),
  quoteNumber: z.string(),
  createdAt: z.number(),
  updatedAt: z.number(),
  validTill: z.number().optional(),
  status: z.enum(['draft', 'shared', 'approved', 'rejected']),
  parentQuoteId: z.string().optional(),
  rootQuoteId: z.string().optional(),
  revisionNumber: z.number().optional(),
  client: z.object({
    name: z.string().default(''),
    phone: z.string().default(''),
    siteAddress: z.string().default(''),
  }),
  visibleColumns: z
    .object({
      length: z.boolean().optional(),
      heightBreadth: z.boolean().optional(),
      unit: z.boolean().optional(),
      qty: z.boolean().optional(),
      area: z.boolean().optional(),
      remarks: z.boolean().optional(),
    })
    .optional(),
  sections: z.array(QuotationSectionSchema),
  subtotalInPaise: z.number(),
  discountType: z.enum(['percentage', 'fixed']).optional(),
  discountValue: z.number().optional(),
  discountInPaise: z.number().optional(),
  gstEnabled: z.boolean().optional(),
  gstRate: z.number().optional(),
  gstInPaise: z.number().optional(),
  grandTotalInPaise: z.number(),
  advancePercentage: z.number().optional(),
  advanceAmountInPaise: z.number().optional(),
  termsAndConditions: z.array(z.string()).optional(),
  pdfLanguage: z.enum(['en', 'hinglish', 'hi', 'mr']).optional(),
  notes: z.string().optional(),
  headerTemplateId: z.string().optional(),
  headerAccentColor: z.string().optional(),
});

export const HeaderFieldsConfigSchema = z.object({
  logo: z.boolean().optional(),
  contractorName: z.boolean().optional(),
  phone: z.boolean().optional(),
  secondaryPhone: z.boolean().optional(),
  email: z.boolean().optional(),
  address: z.boolean().optional(),
  gstin: z.boolean().optional(),
  tagline: z.boolean().optional(),
});

export const BusinessProfileSchema = z.object({
  id: z.string(),
  businessName: z.string(),
  contractorName: z.string().optional(),
  phone: z.string(),
  secondaryPhone: z.string().optional(),
  email: z.string().optional(),
  address: z.string().optional(),
  gstNumber: z.string().optional(),
  logoBase64: z.string().optional(),
  upiId: z.string().optional(),
  headerTemplateId: z.string().optional(),
  headerAlign: z.string().optional(),
  headerAccentColor: z.string().optional(),
  tagline: z.string().optional(),
  headerFields: HeaderFieldsConfigSchema.optional(),
  defaultAdvancePercentage: z.number().optional(),
  defaultGstRate: z.number().optional(),
  defaultValidityDays: z.number().optional(),
  defaultTerms: z.array(z.string()).optional(),
  quotePrefix: z.string().optional(),
  nextQuoteSequence: z.number().optional(),
});

export const BackupPayloadSchema = z.object({
  version: z.number().int().min(1),
  exportedAt: z.string(),
  profile: BusinessProfileSchema.nullable().optional(),
  quotations: z.array(QuotationSchema),
});

export type BackupPayload = z.infer<typeof BackupPayloadSchema>;
export type ImportMode = 'merge' | 'replace';

/**
 * Request browser storage persistence to safeguard against Safari / mobile browser eviction
 */
export async function requestPersistentStorage(): Promise<boolean> {
  if (typeof window !== 'undefined' && navigator.storage && navigator.storage.persist) {
    const isPersisted = await navigator.storage.persist();
    console.log(`Storage persistent: ${isPersisted}`);
    return isPersisted;
  }
  return false;
}

/**
 * Export all local data to a JSON backup file
 */
export async function exportAllDataAsJSON(): Promise<void> {
  const quotes = await db.quotations.toArray();
  const profile = await db.businessProfile.get('primary_profile');

  const exportPayload: BackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: (profile as any) || null,
    quotations: quotes,
  };

  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const dateStr = new Date().toISOString().slice(0, 10);
  a.href = url;
  a.download = `quotations_backup_${dateStr}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/**
 * Import and validate data from a JSON backup file.
 * Safely validates against Zod schema before modifying IndexedDB.
 * Supports 'merge' (default) and 'replace' modes via Dexie transaction.
 */
export async function importDataFromJSON(
  fileOrContent: File | string,
  mode: ImportMode = 'merge'
): Promise<{ quoteCount: number; profileImported: boolean }> {
  let content: string;
  if (typeof fileOrContent === 'string') {
    content = fileOrContent;
  } else {
    content = await fileOrContent.text();
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Invalid JSON format: Corrupt or non-JSON file');
  }

  const result = BackupPayloadSchema.safeParse(parsed);
  if (!result.success) {
    const firstIssue = result.error.issues[0];
    const pathStr = firstIssue?.path.join('.') || 'root';
    const msg = firstIssue?.message || 'Invalid backup schema';
    throw new Error(`Backup validation failed at ${pathStr}: ${msg}`);
  }

  const validData = result.data;

  // Perform atomic Dexie transaction: if any error occurs, nothing is changed
  await db.transaction('rw', db.quotations, db.businessProfile, async () => {
    if (mode === 'replace') {
      await db.quotations.clear();
      await db.businessProfile.clear();
    }

    if (validData.profile) {
      const defaultHeaderFields = {
        logo: true,
        contractorName: true,
        phone: true,
        secondaryPhone: true,
        email: true,
        address: true,
        gstin: true,
        tagline: true,
      };
      await db.businessProfile.put({
        headerTemplateId: 't1',
        headerAlign: 'left',
        headerAccentColor: '#1e3a8a',
        tagline: '',
        ...validData.profile,
        headerFields: {
          ...defaultHeaderFields,
          ...(validData.profile.headerFields || {}),
        },
        id: 'primary_profile',
      } as BusinessProfile);
    }

    if (validData.quotations.length > 0) {
      await db.quotations.bulkPut(validData.quotations as Quotation[]);
    }
  });

  return {
    quoteCount: validData.quotations.length,
    profileImported: !!validData.profile,
  };
}
