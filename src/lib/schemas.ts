import { z } from 'zod';

export const UnitTypeSchema = z.enum(['sqft', 'rft', 'nos', 'lumpsum']);
export const RowSourceSchema = z.enum(['manual', 'voice', 'photo']);

export const DimensionValueSchema = z.object({
  raw: z.string(),
  totalInches: z.number().int().nonnegative(),
  feet: z.number().nonnegative(),
});

export const QuotationRowSchema = z.object({
  id: z.string(),
  order: z.number().int().nonnegative(),
  description: z.string().min(1, 'Description is required'),
  unit: UnitTypeSchema,
  source: RowSourceSchema.optional(),
  length: DimensionValueSchema.optional(),
  heightBreadth: DimensionValueSchema.optional(),
  qty: z.number().nonnegative().optional(),
  calculatedArea: z.number().nonnegative(),
  rateInPaise: z.number().int().nonnegative(),
  amountInPaise: z.number().int().nonnegative(),
  remarks: z.string().optional(),
});

export const QuotationSectionSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Section name is required'),
  order: z.number().int().nonnegative(),
  rows: z.array(QuotationRowSchema),
  subtotalInPaise: z.number().int().nonnegative(),
});

export const QuotationSchema = z.object({
  id: z.string(),
  quoteNumber: z.string(),
  createdAt: z.number().int(),
  updatedAt: z.number().int(),
  status: z.enum(['draft', 'shared', 'approved', 'rejected']),
  client: z.object({
    name: z.string(),
    phone: z.string(),
    siteAddress: z.string(),
  }),
  visibleColumns: z.object({
    length: z.boolean(),
    heightBreadth: z.boolean(),
    unit: z.boolean(),
    qty: z.boolean(),
    area: z.boolean(),
    remarks: z.boolean(),
  }),
  sections: z.array(QuotationSectionSchema),
  subtotalInPaise: z.number().int().nonnegative(),
  discountType: z.enum(['percentage', 'fixed']),
  discountValue: z.number().nonnegative(),
  discountInPaise: z.number().int().nonnegative(),
  gstEnabled: z.boolean(),
  gstRate: z.number().nonnegative(),
  gstInPaise: z.number().int().nonnegative(),
  grandTotalInPaise: z.number().int().nonnegative(),
  advancePercentage: z.number().min(0).max(100),
  advanceAmountInPaise: z.number().int().nonnegative(),
  termsAndConditions: z.array(z.string()),
  notes: z.string().optional(),
  headerTemplateId: z.enum(['t1', 't2', 't3', 't4', 't5', 't6']).optional(),
  headerAccentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
});

export const HeaderFieldsConfigSchema = z.object({
  logo: z.boolean().default(true),
  contractorName: z.boolean().default(true),
  phone: z.boolean().default(true),
  secondaryPhone: z.boolean().default(true),
  email: z.boolean().default(true),
  address: z.boolean().default(true),
  gstin: z.boolean().default(true),
  tagline: z.boolean().default(true),
});

export const BusinessProfileSchema = z.object({
  id: z.literal('primary_profile'),
  businessName: z.string().min(1, 'Business name is required'),
  contractorName: z.string().min(1, 'Contractor name is required'),
  phone: z.string().min(10, 'Valid WhatsApp number is required'),
  secondaryPhone: z.string().optional(),
  email: z.string().optional(),
  address: z.string(),
  gstNumber: z.string().optional(),
  logoBase64: z.string().optional(),
  tagline: z.string().max(60, 'Tagline must be at most 60 characters').optional(),
  upiId: z.string().optional(),
  bankDetails: z.object({
    accountName: z.string(),
    accountNumber: z.string(),
    ifscCode: z.string(),
    bankName: z.string(),
  }).optional(),
  defaultAdvancePercentage: z.number().min(0).max(100),
  defaultGstRate: z.number().nonnegative(),
  defaultTerms: z.array(z.string()),
  quotePrefix: z.string(),
  nextQuoteSequence: z.number().int().positive(),
  headerTemplateId: z.enum(['t1', 't2', 't3', 't4', 't5', 't6']).default('t1'),
  headerAlign: z.enum(['left', 'center', 'right']).default('left'),
  headerFields: HeaderFieldsConfigSchema.default({
    logo: true,
    contractorName: true,
    phone: true,
    secondaryPhone: true,
    email: true,
    address: true,
    gstin: true,
    tagline: true,
  }),
  headerAccentColor: z.string().regex(/^#[0-9A-Fa-f]{6}$/).default('#1e3a8a'),
});
