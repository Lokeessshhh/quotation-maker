export type UnitType = 'sqft' | 'rft' | 'nos' | 'lumpsum';
export type RowSource = 'manual' | 'voice' | 'photo';

export interface DimensionValue {
  raw: string;
  totalInches: number;
  feet: number;
}

export interface QuotationRow {
  id: string;
  order: number;
  description: string;
  unit: UnitType;
  source?: RowSource;
  length?: DimensionValue;
  heightBreadth?: DimensionValue;
  qty?: number;
  calculatedArea: number;
  rateInPaise: number;
  rateHint?: string;
  amountInPaise: number;
  remarks?: string;
}

export interface QuotationSection {
  id: string;
  name: string;
  order: number;
  rows: QuotationRow[];
  subtotalInPaise: number;
}

export type QuoteStatus = 'draft' | 'shared' | 'approved' | 'rejected';

export type HeaderTemplateId = 't1' | 't2' | 't3' | 't4' | 't5' | 't6';
export type HeaderAlignment = 'left' | 'center' | 'right';

export interface HeaderFieldsConfig {
  logo: boolean;
  contractorName: boolean;
  phone: boolean;
  secondaryPhone: boolean;
  email: boolean;
  address: boolean;
  gstin: boolean;
  tagline: boolean;
}

export interface Quotation {
  id: string;
  quoteNumber: string;
  createdAt: number;
  updatedAt: number;
  validTill: number;        // Epoch timestamp: createdAt + (validityDays * 86400000)
  status: QuoteStatus;
  parentQuoteId?: string;   // Direct parent quotation ID if this is a revision
  rootQuoteId?: string;     // Root original quotation ID in revision chain
  revisionNumber?: number;  // 1 for R1, 2 for R2, etc.
  client: {
    name: string;
    phone: string;
    siteAddress: string;
  };
  visibleColumns: {
    length: boolean;
    heightBreadth: boolean;
    unit: boolean;
    qty: boolean;
    area: boolean;
    remarks: boolean;
  };
  sections: QuotationSection[];
  subtotalInPaise: number;
  discountType: 'percentage' | 'fixed';
  discountValue: number;
  discountInPaise: number;
  gstEnabled: boolean;
  gstRate: number;
  gstInPaise: number;
  grandTotalInPaise: number;
  advancePercentage: number;
  advanceAmountInPaise: number;
  termsAndConditions: string[];
  pdfLanguage?: 'en' | 'hinglish' | 'hi' | 'mr';
  notes?: string;
  headerTemplateId?: HeaderTemplateId;
  headerAccentColor?: string;
}

export interface BusinessProfile {
  id: string; // 'primary_profile'
  businessName: string;
  contractorName: string;
  phone: string;
  secondaryPhone?: string;
  email?: string;
  address: string;
  gstNumber?: string;
  logoBase64?: string;
  tagline?: string;
  upiId?: string;
  bankDetails?: {
    accountName: string;
    accountNumber: string;
    ifscCode: string;
    bankName: string;
  };
  defaultAdvancePercentage: number;
  defaultGstRate: number;
  defaultValidityDays: number; // e.g. 15, 30
  defaultTerms: string[];
  quotePrefix: string;
  nextQuoteSequence: number;
  headerTemplateId?: HeaderTemplateId;
  headerAlign?: HeaderAlignment;
  headerFields?: HeaderFieldsConfig;
  headerAccentColor?: string;
}
