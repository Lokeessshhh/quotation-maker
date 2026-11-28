import { create } from 'zustand';
import { db } from '../db';
import { BusinessProfile } from '../types/quotation';

export const DEFAULT_TERMS_BY_LANG: Record<string, string[]> = {
  en: [
    'Work will commence after receipt of advance payment.',
    'Remaining balance to be paid immediately upon completion of work.',
    'Quotation rates are valid for the specified period only.',
    'Any extra work beyond scope will be charged additionally.'
  ],
  hinglish: [
    'Kaam advance payment milne ke baad hi shuru hoga.',
    'Baki payment kaam poora hote hi turant dena hoga.',
    'Quotation ke rate validity period tak hi maanya hain.',
    'Extra kaam ka charge alag se liya jayega.'
  ],
  hi: [
    'कार्य की शुरुआत एडवांस भुगतान प्राप्त होने के बाद ही होगी।',
    'शेष भुगतान कार्य पूरा होते ही तुरंत करना होगा।',
    'कोटेशन की दरें निर्धारित अवधि तक ही मान्य रहेंगी।',
    'अतिरिक्त कार्य का शुल्क अलग से लिया जाएगा।'
  ],
  mr: [
    'कामाची सुरुवात 50% ॲडव्हान्स मिळाल्यावरच होईल.',
    'उर्वरित रक्कम काम पूर्ण झाल्यावर त्वरित द्यावी लागेल.',
    'कोटेशनमधील दर नमूद केलेल्या कालावधीसाठीच वैध राहतील.',
    'अतिरिक्त कामाचे दर वेगळे आकारले जातील.'
  ]
};

export const DEFAULT_BUSINESS_PROFILE: BusinessProfile = {
  id: 'primary_profile',
  businessName: '',
  contractorName: '',
  phone: '',
  secondaryPhone: '',
  email: '',
  address: '',
  gstNumber: '',
  logoBase64: '',
  tagline: '',
  upiId: '',
  bankDetails: {
    accountName: '',
    accountNumber: '',
    ifscCode: '',
    bankName: '',
  },
  defaultAdvancePercentage: 50,
  defaultGstRate: 0,
  defaultValidityDays: 15,
  defaultTerms: [],
  quotePrefix: 'QT-',
  nextQuoteSequence: 1,
  headerTemplateId: 't1',
  headerAlign: 'left',
  headerFields: {
    logo: true,
    contractorName: true,
    phone: true,
    secondaryPhone: true,
    email: true,
    address: true,
    gstin: true,
    tagline: true,
  },
  headerAccentColor: '#1e3a8a',
};

interface ProfileState {
  profile: BusinessProfile;
  isLoading: boolean;
  isSaving: boolean;
  loadProfile: () => Promise<BusinessProfile>;
  updateProfile: (updates: Partial<BusinessProfile>) => Promise<void>;
  saveProfile: (newProfile: BusinessProfile) => Promise<void>;
  incrementQuoteSequence: () => Promise<number>;
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profile: DEFAULT_BUSINESS_PROFILE,
  isLoading: true,
  isSaving: false,

  loadProfile: async () => {
    set({ isLoading: true });
    try {
      const stored = await db.businessProfile.get('primary_profile');
      if (stored) {
        const defFields = DEFAULT_BUSINESS_PROFILE.headerFields!;
        const storedFields = (stored.headerFields || {}) as Partial<typeof defFields>;
        const mergedFields = {
          logo: storedFields.logo ?? defFields.logo,
          contractorName: storedFields.contractorName ?? defFields.contractorName,
          phone: storedFields.phone ?? defFields.phone,
          secondaryPhone: storedFields.secondaryPhone ?? defFields.secondaryPhone,
          email: storedFields.email ?? defFields.email,
          address: storedFields.address ?? defFields.address,
          gstin: storedFields.gstin ?? defFields.gstin,
          tagline: storedFields.tagline ?? defFields.tagline,
        };
        // If stored defaultTerms only has legacy automatic defaults, purge them to []
        const allLegacyDefaults = Object.values(DEFAULT_TERMS_BY_LANG).flat();
        let cleanedTerms = stored.defaultTerms || [];
        if (cleanedTerms.length > 0 && cleanedTerms.every((term) => allLegacyDefaults.includes(term))) {
          cleanedTerms = [];
          await db.businessProfile.update('primary_profile', { defaultTerms: [] });
        }

        const merged: BusinessProfile = {
          ...DEFAULT_BUSINESS_PROFILE,
          ...stored,
          defaultTerms: cleanedTerms,
          headerFields: mergedFields,
        };
        set({ profile: merged, isLoading: false });
        return merged;
      } else {
        // Save default profile to Dexie so it exists
        await db.businessProfile.put(DEFAULT_BUSINESS_PROFILE);
        set({ profile: DEFAULT_BUSINESS_PROFILE, isLoading: false });
        return DEFAULT_BUSINESS_PROFILE;
      }
    } catch (err) {
      console.error('Failed to load profile from Dexie:', err);
      set({ isLoading: false });
      return DEFAULT_BUSINESS_PROFILE;
    }
  },

  updateProfile: async (updates) => {
    const current = get().profile;
    const updated = { ...current, ...updates, id: 'primary_profile' };
    set({ profile: updated });
    await db.businessProfile.put(updated);
  },

  saveProfile: async (newProfile) => {
    set({ isSaving: true });
    try {
      const toSave = { ...newProfile, id: 'primary_profile' };
      await db.businessProfile.put(toSave);
      set({ profile: toSave, isSaving: false });
    } catch (err) {
      console.error('Failed to save profile:', err);
      set({ isSaving: false });
      throw err;
    }
  },

  incrementQuoteSequence: async () => {
    const current = get().profile;
    const nextSeq = (current.nextQuoteSequence || 1) + 1;
    await get().updateProfile({ nextQuoteSequence: nextSeq });
    return current.nextQuoteSequence || 1;
  },
}));
