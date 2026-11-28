'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Save, Upload, Trash2, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { useProfileStore } from '@/store/useProfileStore';
import { useI18nStore } from '@/store/useI18nStore';
import { compressImageToMax100KB, generateUpiQrDataUrl } from '@/lib/media';
import BottomNav from '@/components/common/BottomNav';
import { PdfHeaderSection } from '@/components/profile/PdfHeaderSection';

export default function ProfilePage() {
  const { profile, isLoading, saveProfile, loadProfile } = useProfileStore();
  const { t } = useI18nStore();
  const [formData, setFormData] = useState(profile);
  const [qrPreview, setQrPreview] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [logoSizeKb, setLogoSizeKb] = useState<number | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);

  // Collapsible section toggles
  const [openSections, setOpenSections] = useState({
    logo: false,
    payment: false,
    defaults: false,
    terms: false,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadProfile().then((loaded) => {
      setFormData(loaded);
      if (loaded.logoBase64) {
        setLogoSizeKb(Math.round((loaded.logoBase64.length * 0.75) / 1024));
      }
    });
  }, [loadProfile]);

  useEffect(() => {
    if (formData.upiId) {
      generateUpiQrDataUrl({
        upiId: formData.upiId,
        payeeName: formData.contractorName || formData.businessName,
        note: 'Advance Payment',
      }).then(setQrPreview);
    } else {
      setQrPreview(null);
    }
  }, [formData.upiId, formData.contractorName, formData.businessName]);

  const toggleSection = (key: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoError(null);

    try {
      const compressed = await compressImageToMax100KB(file);
      const sizeKb = Math.round((compressed.length * 0.75) / 1024);
      setFormData((prev) => ({ ...prev, logoBase64: compressed }));
      setLogoSizeKb(sizeKb);
    } catch (err: any) {
      setLogoError(err.message || 'Logo upload error');
    }
  };

  const handleRemoveLogo = () => {
    setFormData((prev) => ({ ...prev, logoBase64: '' }));
    setLogoSizeKb(null);
    setLogoError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleAddTerm = () => {
    setFormData((prev) => ({
      ...prev,
      defaultTerms: [...prev.defaultTerms, ''],
    }));
  };

  const handleUpdateTerm = (index: number, val: string) => {
    setFormData((prev) => {
      const next = [...prev.defaultTerms];
      next[index] = val;
      return { ...prev, defaultTerms: next };
    });
  };

  const handleRemoveTerm = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      defaultTerms: prev.defaultTerms.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await saveProfile(formData);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-bg flex items-center justify-center p-4">
        <p className="text-ink-muted">{t('common.saving')}</p>
      </div>
    );
  }

  return (
    <>
      <main className="min-h-screen bg-bg text-ink p-4 pb-52 max-w-[420px] w-full mx-auto font-sans">
        {/* Top Header */}
        <div className="flex items-center justify-between mb-4 pt-1">
          <h1 className="text-xl font-bold text-ink">{t('profile.title')}</h1>
        </div>

        {savedSuccess && (
          <div className="mb-4 bg-[#E7F3EC] border border-[#BCE1CD] text-[#14532D] p-3 rounded-2xl flex items-center gap-2 text-xs font-semibold shadow-warm-sm animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-money shrink-0" />
            <span>{t('profile.saved_success')}</span>
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          {/* Section 1: Basic Details (Always Open & Required) */}
          <div className="bg-surface border border-border-warm rounded-3xl p-4 shadow-warm space-y-3.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
              {t('profile.basic_section')}
            </h2>

            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">
                {t('profile.business_name')} *
              </label>
              <input
                type="text"
                name="businessName"
                required
                value={formData.businessName}
                onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                placeholder={t('profile.business_name_placeholder')}
                className="w-full text-base bg-surface-2 border border-border-warm rounded-2xl px-3 py-2.5 text-ink focus:ring-2 focus:ring-primary focus:bg-surface focus:outline-none min-h-[48px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">
                {t('profile.contractor_name')} *
              </label>
              <input
                type="text"
                name="contractorName"
                required
                value={formData.contractorName}
                onChange={(e) => setFormData({ ...formData, contractorName: e.target.value })}
                placeholder={t('profile.contractor_name_placeholder')}
                className="w-full text-base bg-surface-2 border border-border-warm rounded-2xl px-3 py-2.5 text-ink focus:ring-2 focus:ring-primary focus:bg-surface focus:outline-none min-h-[48px]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">
                {t('profile.whatsapp_phone')} *
              </label>
              <input
                type="tel"
                required
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder={t('profile.phone_placeholder')}
                className="w-full text-base bg-surface-2 border border-border-warm rounded-2xl px-3 py-2.5 text-ink focus:ring-2 focus:ring-primary focus:bg-surface focus:outline-none min-h-[48px]"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">
                  {t('profile.secondary_phone')}
                </label>
                <input
                  type="tel"
                  value={formData.secondaryPhone || ''}
                  onChange={(e) => setFormData({ ...formData, secondaryPhone: e.target.value })}
                  placeholder={t('profile.secondary_phone_placeholder')}
                  className="w-full text-sm bg-surface-2 border border-border-warm rounded-2xl px-3 py-2.5 text-ink focus:ring-2 focus:ring-primary focus:bg-surface focus:outline-none min-h-[44px]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-ink-muted mb-1">
                  {t('profile.field_email')}
                </label>
                <input
                  type="email"
                  value={formData.email || ''}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder={t('profile.email_placeholder')}
                  className="w-full text-sm bg-surface-2 border border-border-warm rounded-2xl px-3 py-2.5 text-ink focus:ring-2 focus:ring-primary focus:bg-surface focus:outline-none min-h-[44px]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">
                {t('profile.address')}
              </label>
              <textarea
                rows={2}
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder={t('profile.address_placeholder')}
                className="w-full text-base bg-surface-2 border border-border-warm rounded-2xl px-3 py-2 text-ink focus:ring-2 focus:ring-primary focus:bg-surface focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-ink-muted mb-1">
                {t('profile.gst_number')}
              </label>
              <input
                type="text"
                value={formData.gstNumber || ''}
                onChange={(e) => setFormData({ ...formData, gstNumber: e.target.value.toUpperCase() })}
                placeholder={t('profile.gst_placeholder')}
                className="w-full text-base bg-surface-2 border border-border-warm rounded-2xl px-3 py-2.5 text-ink focus:ring-2 focus:ring-primary focus:bg-surface focus:outline-none min-h-[48px]"
              />
            </div>
          </div>

          {/* Section 2: Logo (Collapsible - Add Later) */}
          <div className="bg-surface border border-border-warm rounded-3xl p-4 shadow-warm">
            <button
              type="button"
              onClick={() => toggleSection('logo')}
              className="w-full flex items-center justify-between text-left"
            >
              <div>
                <h3 className="text-sm font-bold text-ink">{t('profile.logo_title')}</h3>
                <span className="text-[11px] text-primary font-bold">{t('profile.optional')}</span>
              </div>
              {openSections.logo ? <ChevronUp className="w-5 h-5 text-ink-muted" /> : <ChevronDown className="w-5 h-5 text-ink-muted" />}
            </button>

            {openSections.logo && (
              <div className="pt-4 border-t border-border-warm/60 mt-3 space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-16 h-16 rounded-2xl border border-dashed border-border-warm bg-surface-2 flex items-center justify-center overflow-hidden shrink-0">
                    {formData.logoBase64 ? (
                      <img src={formData.logoBase64} alt="Logo" className="w-full h-full object-contain p-1" />
                    ) : (
                      <span className="text-[11px] text-ink-muted">{t('profile.no_logo')}</span>
                    )}
                  </div>
                  <div>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                      id="logo-upload-input"
                    />
                    <label
                      htmlFor="logo-upload-input"
                      className="inline-flex items-center gap-1.5 bg-surface-2 hover:bg-border-warm/60 text-ink text-xs font-semibold px-3.5 py-2 rounded-full cursor-pointer min-h-[44px] pressable-btn transition"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{formData.logoBase64 ? t('common.change') : t('common.upload')}</span>
                    </label>
                    {formData.logoBase64 && (
                      <button
                        type="button"
                        onClick={handleRemoveLogo}
                        className="text-xs text-danger-text font-semibold block pt-1.5"
                      >
                        {t('common.remove')}
                      </button>
                    )}
                    {logoSizeKb && <p className="text-[10px] text-ink-muted mt-1">{logoSizeKb} KB</p>}
                    {logoError && <p className="text-xs text-danger-text font-semibold mt-1.5">{logoError}</p>}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Section: PDF Header Builder & Colors */}
          <PdfHeaderSection formData={formData} setFormData={setFormData} />

          {/* Section 3: Payment & Bank (Collapsible - Add Later) */}
          <div className="bg-surface border border-border-warm rounded-3xl p-4 shadow-warm">
            <button
              type="button"
              onClick={() => toggleSection('payment')}
              className="w-full flex items-center justify-between text-left"
            >
              <div>
                <h3 className="text-sm font-bold text-ink">{t('profile.payment_section')}</h3>
                <span className="text-[11px] text-primary font-bold">{t('profile.optional')}</span>
              </div>
              {openSections.payment ? <ChevronUp className="w-5 h-5 text-ink-muted" /> : <ChevronDown className="w-5 h-5 text-ink-muted" />}
            </button>

            {openSections.payment && (
              <div className="pt-4 border-t border-border-warm/60 mt-3 space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-ink-muted mb-1">{t('profile.upi_id')}</label>
                  <input
                    type="text"
                    value={formData.upiId || ''}
                    onChange={(e) => setFormData({ ...formData, upiId: e.target.value })}
                    placeholder={t('profile.upi_placeholder')}
                    className="w-full text-base bg-surface-2 border border-border-warm rounded-2xl px-3 py-2.5 text-ink focus:ring-2 focus:ring-primary focus:bg-surface min-h-[48px]"
                  />
                  <p className="text-[11px] text-ink-muted mt-1">{t('profile.upi_help')}</p>
                </div>

                {qrPreview && (
                  <div className="p-3 bg-[#E7F3EC] border border-[#BCE1CD] rounded-2xl flex items-center gap-3">
                    <img src={qrPreview} alt="QR" className="w-14 h-14 bg-surface p-1 rounded-xl border border-[#BCE1CD] shrink-0" />
                    <div className="text-xs">
                      <p className="font-bold text-[#14532D]">{t('profile.qr_code_label')}</p>
                      <p className="text-money text-[11px] font-bold tabular-nums break-all">{formData.upiId}</p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border-warm/60">
                  <input
                    type="text"
                    value={formData.bankDetails?.bankName || ''}
                    onChange={(e) => setFormData({ ...formData, bankDetails: { ...formData.bankDetails!, bankName: e.target.value } })}
                    placeholder={t('profile.bank_name')}
                    className="w-full text-sm bg-surface-2 border border-border-warm rounded-xl p-2.5 text-ink min-h-[44px]"
                  />
                  <input
                    type="text"
                    value={formData.bankDetails?.accountNumber || ''}
                    onChange={(e) => setFormData({ ...formData, bankDetails: { ...formData.bankDetails!, accountNumber: e.target.value } })}
                    placeholder={t('profile.account_number')}
                    className="w-full text-sm bg-surface-2 border border-border-warm rounded-xl p-2.5 text-ink min-h-[44px]"
                  />
                  <input
                    type="text"
                    value={formData.bankDetails?.ifscCode || ''}
                    onChange={(e) => setFormData({ ...formData, bankDetails: { ...formData.bankDetails!, ifscCode: e.target.value.toUpperCase() } })}
                    placeholder={t('profile.ifsc_code')}
                    className="w-full text-sm bg-surface-2 border border-border-warm rounded-xl p-2.5 text-ink min-h-[44px]"
                  />
                  <input
                    type="text"
                    value={formData.bankDetails?.accountName || ''}
                    onChange={(e) => setFormData({ ...formData, bankDetails: { ...formData.bankDetails!, accountName: e.target.value } })}
                    placeholder={t('profile.account_name')}
                    className="w-full text-sm bg-surface-2 border border-border-warm rounded-xl p-2.5 text-ink min-h-[44px]"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Section 4: Defaults & Terms (Collapsible - Add Later) */}
          <div className="bg-surface border border-border-warm rounded-3xl p-4 shadow-warm">
            <button
              type="button"
              onClick={() => toggleSection('defaults')}
              className="w-full flex items-center justify-between text-left"
            >
              <div>
                <h3 className="text-sm font-bold text-ink">{t('profile.defaults_section')}</h3>
                <span className="text-[11px] text-primary font-bold">{t('profile.optional')}</span>
              </div>
              {openSections.defaults ? <ChevronUp className="w-5 h-5 text-ink-muted" /> : <ChevronDown className="w-5 h-5 text-ink-muted" />}
            </button>

            {openSections.defaults && (
              <div className="pt-4 border-t border-border-warm/60 mt-3 space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-muted mb-1">{t('profile.default_advance')}</label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={formData.defaultAdvancePercentage}
                      onChange={(e) => setFormData({ ...formData, defaultAdvancePercentage: Number(e.target.value) })}
                      className="w-full text-base bg-surface-2 border border-border-warm rounded-2xl px-3 py-2 text-ink min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-muted mb-1">{t('profile.default_validity')}</label>
                    <input
                      type="number"
                      min="1"
                      max="90"
                      value={formData.defaultValidityDays}
                      onChange={(e) => setFormData({ ...formData, defaultValidityDays: Number(e.target.value) })}
                      className="w-full text-base bg-surface-2 border border-border-warm rounded-2xl px-3 py-2 text-ink min-h-[44px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-ink-muted mb-1">{t('profile.quote_prefix')}</label>
                    <input
                      type="text"
                      value={formData.quotePrefix}
                      onChange={(e) => setFormData({ ...formData, quotePrefix: e.target.value })}
                      className="w-full text-base bg-surface-2 border border-border-warm rounded-2xl px-3 py-2 text-ink min-h-[44px]"
                    />
                  </div>
                </div>

                {/* Terms */}
                <div className="pt-3 border-t border-border-warm/60">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-xs font-bold text-ink">{t('profile.terms_section')}</span>
                    <button type="button" onClick={handleAddTerm} className="text-xs font-bold text-primary hover:underline">
                      + {t('profile.add_term')}
                    </button>
                  </div>
                  {formData.defaultTerms.length === 0 ? (
                    <p className="text-xs text-ink-muted italic py-1">{t('profile.no_terms_desc')}</p>
                  ) : (
                    <div className="space-y-2">
                      {formData.defaultTerms.map((term, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <span className="text-xs text-ink-muted font-bold w-4">{index + 1}.</span>
                          <input
                            type="text"
                            value={term}
                            placeholder={t('profile.term_placeholder')}
                            onChange={(e) => handleUpdateTerm(index, e.target.value)}
                            className="flex-1 text-xs bg-surface-2 border border-border-warm rounded-xl p-2 text-ink min-h-[40px]"
                          />
                          <button type="button" onClick={() => handleRemoveTerm(index)} className="text-ink-muted hover:text-danger-text p-1">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Save Button */}
          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-primary hover:bg-primary-hover active:bg-primary-active text-primary-ink font-bold py-3.5 px-4 rounded-full shadow-md shadow-[rgba(188,75,34,0.30)] pressable-btn transition flex items-center justify-center gap-2 min-h-[48px] text-base"
            >
              <Save className="w-5 h-5" />
              <span>{t('profile.save_profile')}</span>
            </button>
          </div>
        </form>
      </main>

      <BottomNav />
    </>
  );
}
