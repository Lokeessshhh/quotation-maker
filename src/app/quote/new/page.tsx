'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { db } from '@/db';
import { useProfileStore } from '@/store/useProfileStore';
import { useI18nStore } from '@/store/useI18nStore';
import { generateQuoteNumber, recomputeQuotationTotals } from '@/lib/calculations';
import { Quotation } from '@/types/quotation';

export default function NewQuoteRedirect() {
  const router = useRouter();
  const { loadProfile, incrementQuoteSequence } = useProfileStore();
  const { t, language } = useI18nStore();

  useEffect(() => {
    let isCancelled = false;

    async function createAndRedirect() {
      const loadedProfile = await loadProfile();
      if (isCancelled) return;

      const newId = crypto.randomUUID();
      const quoteNo = generateQuoteNumber(
        loadedProfile.quotePrefix || 'QT-',
        loadedProfile.nextQuoteSequence || 1
      );

      // Default room name is stored as a number ("1"), localized on display & PDF
      const defaultRoomName = '1';

      const initialQuote: Quotation = {
        id: newId,
        quoteNumber: quoteNo,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        validTill: Date.now() + (loadedProfile.defaultValidityDays || 15) * 86400000,
        status: 'draft',
        pdfLanguage: language,
        client: {
          name: '',
          phone: '',
          siteAddress: '',
        },
        visibleColumns: {
          length: true,
          heightBreadth: true,
          unit: true,
          qty: true,
          area: true,
          remarks: false,
        },
        sections: [
          {
            id: crypto.randomUUID(),
            name: defaultRoomName,
            order: 1,
            subtotalInPaise: 0,
            rows: [
              {
                id: crypto.randomUUID(),
                order: 1,
                description: '',
                unit: 'sqft',
                source: 'manual',
                length: undefined,
                heightBreadth: undefined,
                qty: 1,
                calculatedArea: 0,
                rateInPaise: 0,
                amountInPaise: 0,
                remarks: '',
              },
            ],
          },
        ],
        subtotalInPaise: 0,
        discountType: 'percentage',
        discountValue: 0,
        discountInPaise: 0,
        gstEnabled: loadedProfile.defaultGstRate > 0,
        gstRate: loadedProfile.defaultGstRate || 0,
        gstInPaise: 0,
        grandTotalInPaise: 0,
        advancePercentage: loadedProfile.defaultAdvancePercentage || 50,
        advanceAmountInPaise: 0,
        termsAndConditions: loadedProfile.defaultTerms || [],
      };

      const computed = recomputeQuotationTotals(initialQuote);
      await db.quotations.put(computed);
      await incrementQuoteSequence();

      if (!isCancelled) {
        router.replace(`/quote/${newId}`);
      }
    }

    createAndRedirect();

    return () => {
      isCancelled = true;
    };
  }, [loadProfile, incrementQuoteSequence, router, t]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="text-center space-y-2">
        <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-sm font-semibold text-slate-600">{t('common.saving')}</p>
      </div>
    </div>
  );
}
