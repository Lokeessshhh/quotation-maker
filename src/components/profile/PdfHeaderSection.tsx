'use client';

import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Lock,
  AlertTriangle,
  Palette,
  Layout,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import { useI18nStore } from '@/store/useI18nStore';
import type { BusinessProfile, HeaderTemplateId, HeaderAlignment } from '@/types/quotation';
import {
  HEADER_TEMPLATES,
  COLOR_PRESETS,
  DEFAULT_ACCENT_COLOR,
  getHeaderRenderData,
  autoDarkenColor,
  getContrastRatio,
} from '@/lib/pdfHeaderConfig';
import { HeaderLivePreview, TemplateWireframe } from './HeaderLivePreview';

export interface PdfHeaderSectionProps {
  formData: BusinessProfile;
  setFormData: React.Dispatch<React.SetStateAction<BusinessProfile>>;
}

export const PdfHeaderSection: React.FC<PdfHeaderSectionProps> = ({ formData, setFormData }) => {
  const { t } = useI18nStore();
  const [isOpen, setIsOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<'layout' | 'color' | 'fields'>('layout');
  const [customColorWarning, setCustomColorWarning] = useState<string | null>(null);

  const currentTemplateId = (formData.headerTemplateId || 't1') as HeaderTemplateId;
  const currentAlign = (formData.headerAlign || 'left') as HeaderAlignment;
  const currentAccent = formData.headerAccentColor || DEFAULT_ACCENT_COLOR;
  const currentFields = formData.headerFields || {
    logo: true,
    contractorName: true,
    phone: true,
    secondaryPhone: true,
    email: true,
    address: true,
    gstin: true,
    tagline: true,
  };

  const templateDef = HEADER_TEMPLATES.find((t) => t.id === currentTemplateId) || HEADER_TEMPLATES[0];

  // Alignment options
  const isAlignLocked = Boolean(templateDef.lockedAlign);
  const lockReason = templateDef.lockReasonKey ? t(templateDef.lockReasonKey) : '';

  // Get current render data for live preview
  const currentHeaderData = getHeaderRenderData(formData, undefined, t('pdf.phone'));

  // Calculate contrast for active color
  const activeContrastRatio = getContrastRatio(currentAccent, '#FFFFFF');

  // Find matching preset or custom
  const matchedPreset = COLOR_PRESETS.find(
    (p) => p.hex.toUpperCase() === currentAccent.toUpperCase()
  );

  // Template Selection
  const handleSelectTemplate = (id: HeaderTemplateId) => {
    const selectedDef = HEADER_TEMPLATES.find((t) => t.id === id);
    setFormData((prev) => ({
      ...prev,
      headerTemplateId: id,
      headerAlign: selectedDef?.lockedAlign ? selectedDef.lockedAlign : prev.headerAlign || 'left',
    }));
  };

  // Alignment Selection
  const handleSelectAlign = (align: HeaderAlignment) => {
    if (isAlignLocked) return;
    setFormData((prev) => ({
      ...prev,
      headerAlign: align,
    }));
  };

  // Preset Color Selection
  const handleSelectColor = (hex: string) => {
    setCustomColorWarning(null);
    setFormData((prev) => ({
      ...prev,
      headerAccentColor: hex,
    }));
  };

  // Custom Color Selection
  const handleCustomColorChange = (hex: string) => {
    const { hex: adjustedHex, adjusted } = autoDarkenColor(hex, 4.5);
    if (adjusted) {
      setCustomColorWarning(t('profile.color_warning'));
    } else {
      setCustomColorWarning(null);
    }
    setFormData((prev) => ({
      ...prev,
      headerAccentColor: adjustedHex,
    }));
  };

  // Field Toggle
  const handleToggleField = (fieldKey: keyof typeof currentFields) => {
    setFormData((prev) => {
      const nextFields = {
        ...(prev.headerFields || currentFields),
        [fieldKey]: !currentFields[fieldKey],
      };
      return {
        ...prev,
        headerFields: nextFields,
      };
    });
  };

  // Reset to Default
  const handleReset = () => {
    setCustomColorWarning(null);
    setFormData((prev) => ({
      ...prev,
      headerTemplateId: 't1',
      headerAlign: 'left',
      headerAccentColor: DEFAULT_ACCENT_COLOR,
      tagline: '',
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
    }));
  };

  return (
    <div className="bg-surface border border-border-warm rounded-3xl p-3.5 shadow-warm space-y-3.5">
      {/* Collapsible Section Header */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="w-full flex items-center justify-between text-left cursor-pointer min-h-[44px]"
        data-testid="toggle-pdf-header-section"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary shrink-0">
            <Palette className="w-3.5 h-3.5" />
          </div>
          <div>
            <h2 className="text-[13px] font-semibold text-ink leading-tight">
              {t('profile.pdf_header_section')}
            </h2>
            <p className="text-[10.5px] text-ink-muted leading-tight mt-0.5">
              {t(templateDef.titleKey)} • {matchedPreset ? t(`colors.${matchedPreset.nameKey}`) : currentAccent.toUpperCase()}
            </p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="w-4 h-4 text-ink-muted" />
        ) : (
          <ChevronDown className="w-4 h-4 text-ink-muted" />
        )}
      </button>

      {isOpen && (
        <div className="pt-2 border-t border-border-warm/60 space-y-3.5 animate-in fade-in duration-200">
          {/* 1. Miniature Proportional A4 Document Sheet Preview */}
          <div>
            <HeaderLivePreview
              headerData={currentHeaderData}
              labels={{
                quote_no: t('pdf.quote_no'),
                date: t('pdf.date'),
                gst: t('pdf.gst'),
                valid_till: t('pdf.valid_till'),
              }}
            />
          </div>

          {/* 2. Three-Tab Segmented Inspector */}
          <div className="flex items-center p-1 bg-surface-2 border border-border-warm rounded-xl gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('layout')}
              data-testid="tab-btn-layout"
              className={`flex-1 py-1.5 px-1 rounded-lg text-[11px] font-semibold transition flex items-center justify-center gap-1 min-h-[44px] cursor-pointer ${
                activeTab === 'layout'
                  ? 'bg-primary text-primary-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Layout className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t('profile.tab_layout') || 'Layout'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('color')}
              data-testid="tab-btn-color"
              className={`flex-1 py-1.5 px-1 rounded-lg text-[11px] font-semibold transition flex items-center justify-center gap-1 min-h-[44px] cursor-pointer ${
                activeTab === 'color'
                  ? 'bg-primary text-primary-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <Palette className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t('profile.tab_color') || 'Color'}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('fields')}
              data-testid="tab-btn-fields"
              className={`flex-1 py-1.5 px-1 rounded-lg text-[11px] font-semibold transition flex items-center justify-center gap-1 min-h-[44px] cursor-pointer ${
                activeTab === 'fields'
                  ? 'bg-primary text-primary-ink shadow-xs'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t('profile.tab_fields') || 'Fields'}</span>
            </button>
          </div>

          {/* TAB 1: Layout & Alignment */}
          {activeTab === 'layout' && (
            <div className="space-y-3.5 pt-0.5 animate-in fade-in duration-150">
              {/* Carousel of Wireframe Blueprint Cards */}
              <div>
                <div className="flex items-center justify-between mb-1.5 px-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                    {t('profile.header_template')}
                  </span>
                  <span className="text-[11px] font-semibold text-primary">
                    {t(templateDef.titleKey)}
                  </span>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1.5 pt-0.5 no-scrollbar snap-x">
                  {HEADER_TEMPLATES.map((tpl) => {
                    const isSelected = currentTemplateId === tpl.id;

                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => handleSelectTemplate(tpl.id)}
                        data-testid={`template-card-${tpl.id}`}
                        className={`flex-shrink-0 w-24 h-32 rounded-xl p-1 flex flex-col justify-between border transition-all cursor-pointer text-left snap-start ${
                          isSelected
                            ? 'border-primary ring-2 ring-primary/20 bg-surface shadow-warm-sm scale-[1.01]'
                            : 'border-border-warm bg-surface-2 hover:border-border-warm/80 opacity-90'
                        }`}
                      >
                        {/* High-Clarity Wireframe Blueprint */}
                        <div className="w-full h-22 rounded-md overflow-hidden">
                          <TemplateWireframe
                            templateId={tpl.id}
                            accentColor={currentAccent}
                            tintColor={currentHeaderData.tintColor}
                          />
                        </div>

                        {/* Title & Selection Badge */}
                        <div className="flex items-center justify-between px-1 pt-1">
                          <span className="text-[9px] font-semibold text-ink truncate">
                            {t(tpl.titleKey).replace(/^T\d+\s*/, '')}
                          </span>
                          {isSelected && (
                            <span className="w-3 h-3 rounded-full bg-primary text-white flex items-center justify-center shrink-0">
                              <Check className="w-2 h-2" />
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
                <p className="text-[10.5px] text-ink-muted mt-1 px-0.5">
                  {t(templateDef.descriptionKey)}
                </p>
              </div>

              {/* Text Alignment Selector */}
              <div className="pt-2 border-t border-border-warm/60">
                <div className="flex items-center justify-between mb-1.5 px-0.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                    {t('profile.header_alignment')}
                  </label>
                  {isAlignLocked && (
                    <span className="text-[10.5px] text-[#B44018] flex items-center gap-1 font-semibold">
                      <Lock className="w-2.5 h-2.5" />
                      {lockReason}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-1 p-1 bg-surface-2 border border-border-warm rounded-xl">
                  {(['left', 'center', 'right'] as HeaderAlignment[]).map((align) => {
                    const isSelected = currentAlign === align;
                    const isDisabled = isAlignLocked && templateDef.lockedAlign !== align;

                    return (
                      <button
                        key={align}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => handleSelectAlign(align)}
                        data-testid={`align-btn-${align}`}
                        className={`py-1.5 text-[11px] font-semibold rounded-lg transition cursor-pointer min-h-[44px] flex items-center justify-center ${
                          isSelected
                            ? 'bg-primary text-white shadow-warm-sm'
                            : isDisabled
                            ? 'opacity-40 cursor-not-allowed text-ink-muted'
                            : 'text-ink hover:bg-surface'
                        }`}
                      >
                        {t(`profile.align_${align}`)}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Accent Color */}
          {activeTab === 'color' && (
            <div className="space-y-3.5 pt-0.5 animate-in fade-in duration-150">
              {/* Active Color Info Card */}
              <div className="p-2.5 bg-surface-2 border border-border-warm rounded-xl flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className="w-6 h-6 rounded-full shadow-xs border border-black/10 shrink-0"
                    style={{ backgroundColor: currentAccent }}
                  />
                  <div>
                    <p className="text-[11.5px] font-semibold text-ink leading-tight">
                      {matchedPreset ? t(`colors.${matchedPreset.nameKey}`) : t('profile.color_custom')}
                    </p>
                    <p className="text-[9.5px] text-ink-muted font-mono leading-tight mt-0.5">
                      {currentAccent.toUpperCase()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[9.5px] font-semibold text-[#14532D] bg-[#E7F3EC] px-2 py-0.5 rounded-full border border-[#BCE1CD]">
                    ✓ {activeContrastRatio.toFixed(1)}:1 AA
                  </span>
                </div>
              </div>

              {/* Balanced 5x2 Swatch Grid (8 Presets + Rainbow Custom + Hex) */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-ink-muted mb-2 px-0.5">
                  {t('profile.header_color')}
                </label>

                <div className="grid grid-cols-5 gap-2 justify-items-center">
                  {/* Presets 1 to 5 (Row 1) */}
                  {COLOR_PRESETS.slice(0, 5).map((preset) => {
                    const isSelected = currentAccent.toUpperCase() === preset.hex.toUpperCase();
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectColor(preset.hex)}
                        data-testid={`color-preset-${preset.id}`}
                        title={t(`colors.${preset.nameKey}`)}
                        className={`w-11 h-11 rounded-full flex items-center justify-center transition cursor-pointer min-h-[44px] min-w-[44px] ${
                          isSelected
                            ? 'ring-2 ring-primary ring-offset-2 ring-offset-surface scale-105 shadow-warm'
                            : 'border border-black/10 hover:scale-102'
                        }`}
                        style={{ backgroundColor: preset.hex }}
                      >
                        {isSelected && <Check className="w-4 h-4 text-white drop-shadow" />}
                      </button>
                    );
                  })}

                  {/* Presets 6 to 8 (Row 2 items 1 to 3) */}
                  {COLOR_PRESETS.slice(5, 8).map((preset) => {
                    const isSelected = currentAccent.toUpperCase() === preset.hex.toUpperCase();
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleSelectColor(preset.hex)}
                        data-testid={`color-preset-${preset.id}`}
                        title={t(`colors.${preset.nameKey}`)}
                        className={`w-11 h-11 rounded-full flex items-center justify-center transition cursor-pointer min-h-[44px] min-w-[44px] ${
                          isSelected
                            ? 'ring-2 ring-primary ring-offset-2 ring-offset-surface scale-105 shadow-warm'
                            : 'border border-black/10 hover:scale-102'
                        }`}
                        style={{ backgroundColor: preset.hex }}
                      >
                        {isSelected && <Check className="w-4 h-4 text-white drop-shadow" />}
                      </button>
                    );
                  })}

                  {/* Custom Rainbow Swatch (Row 2 item 4) */}
                  <div className="relative inline-flex items-center justify-center">
                    <input
                      type="color"
                      value={currentAccent}
                      onChange={(e) => handleCustomColorChange(e.target.value)}
                      className="opacity-0 absolute inset-0 w-full h-full cursor-pointer z-10"
                      id="custom-accent-color-picker"
                      data-testid="custom-color-picker"
                    />
                    <label
                      htmlFor="custom-accent-color-picker"
                      className="w-11 h-11 rounded-full border border-border-warm flex items-center justify-center cursor-pointer transition min-h-[44px] min-w-[44px] shadow-xs hover:scale-102"
                      style={{
                        background:
                          'conic-gradient(from 180deg at 50% 50%, #EF4444 0deg, #F59E0B 72deg, #10B981 144deg, #3B82F6 216deg, #8B5CF6 288deg, #EF4444 360deg)',
                      }}
                      title={t('profile.color_custom')}
                    >
                      <div className="w-6 h-6 rounded-full bg-surface flex items-center justify-center shadow-xs">
                        <Sparkles className="w-3 h-3 text-ink" />
                      </div>
                    </label>
                  </div>

                  {/* Hex Value Indicator Pill (Row 2 item 5) */}
                  <div className="w-11 h-11 rounded-xl border border-border-warm bg-surface-2 flex flex-col items-center justify-center text-center p-0.5">
                    <span className="text-[8px] font-bold text-ink-muted uppercase">HEX</span>
                    <span className="text-[9.5px] font-bold text-ink font-mono leading-none">
                      {currentAccent.slice(1, 4)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Custom Color Warning if auto-adjusted */}
              {customColorWarning && (
                <div className="p-2 bg-[#FBEBC8] border border-[#DDD0BC] rounded-xl flex items-center gap-1.5 text-[11px] text-[#845306]">
                  <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                  <span>{customColorWarning}</span>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Header Fields */}
          {activeTab === 'fields' && (
            <div className="space-y-3 pt-0.5 animate-in fade-in duration-150">
              <div className="flex items-center justify-between px-0.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  {t('profile.header_fields')}
                </span>
              </div>

              {/* Grouped Field Rows */}
              <div className="bg-surface-2 border border-border-warm rounded-2xl divide-y divide-border-warm/60 overflow-hidden">
                {/* Business Name (Always ON) */}
                <div className="flex items-center justify-between p-2.5 min-h-[48px]">
                  <div className="flex items-center gap-2">
                    <Lock className="w-3 h-3 text-ink-muted" />
                    <span className="text-[11.5px] font-semibold text-ink">
                      {t('profile.field_business_name')}
                    </span>
                  </div>
                  <div className="w-11 h-6 bg-primary rounded-full flex items-center justify-end p-0.5 opacity-80 cursor-not-allowed shrink-0">
                    <div className="w-5 h-5 bg-white rounded-full shadow-xs" />
                  </div>
                </div>

                {/* Tagline / Slogan Toggle & Inline Input */}
                <div className="p-2.5 space-y-1.5">
                  <div className="flex items-center justify-between min-h-[44px]">
                    <span className="text-[11.5px] font-medium text-ink">
                      {t('profile.field_tagline')}
                    </span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={Boolean(currentFields.tagline)}
                      onClick={() => handleToggleField('tagline')}
                      data-testid="toggle-field-tagline"
                      className="min-h-[44px] min-w-[48px] flex items-center justify-end cursor-pointer pressable-btn"
                    >
                      <span
                        className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center shrink-0 ${
                          currentFields.tagline ? 'bg-primary justify-end' : 'bg-slate-300 justify-start'
                        }`}
                      >
                        <span className="w-5 h-5 bg-white rounded-full shadow inline-block" />
                      </span>
                    </button>
                  </div>

                  {currentFields.tagline && (
                    <div className="pt-0.5">
                      <input
                        type="text"
                        maxLength={60}
                        value={formData.tagline || ''}
                        onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                        placeholder={t('profile.tagline_placeholder')}
                        className="w-full text-xs bg-surface border border-border-warm rounded-xl p-2 text-ink min-h-[38px] focus:ring-1 focus:ring-primary focus:outline-none"
                        data-testid="input-header-tagline"
                      />
                      <div className="text-[9.5px] text-ink-muted text-right mt-0.5">
                        {(formData.tagline || '').length} / 60
                      </div>
                    </div>
                  )}
                </div>

                {/* Other Field Switches */}
                {[
                  { key: 'logo', labelKey: 'profile.field_logo' },
                  { key: 'contractorName', labelKey: 'profile.field_contractor' },
                  { key: 'phone', labelKey: 'profile.field_phone' },
                  { key: 'secondaryPhone', labelKey: 'profile.field_secondary_phone' },
                  { key: 'email', labelKey: 'profile.field_email' },
                  { key: 'address', labelKey: 'profile.field_address' },
                  { key: 'gstin', labelKey: 'profile.field_gstin' },
                ].map(({ key, labelKey }) => {
                  const isChecked = Boolean(currentFields[key as keyof typeof currentFields]);
                  return (
                    <div
                      key={key}
                      className="flex items-center justify-between p-2.5 min-h-[48px]"
                    >
                      <span className="text-[11.5px] font-medium text-ink">{t(labelKey)}</span>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isChecked}
                        onClick={() => handleToggleField(key as keyof typeof currentFields)}
                        data-testid={`toggle-field-${key}`}
                        className="min-h-[44px] min-w-[48px] flex items-center justify-end cursor-pointer pressable-btn"
                      >
                        <span
                          className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center shrink-0 ${
                            isChecked ? 'bg-primary justify-end' : 'bg-slate-300 justify-start'
                          }`}
                        >
                          <span className="w-5 h-5 bg-white rounded-full shadow inline-block" />
                        </span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Footer: Reset to Default */}
          <div className="pt-2.5 border-t border-border-warm/60 flex items-center justify-end">
            <button
              type="button"
              onClick={handleReset}
              data-testid="reset-header-settings-btn"
              className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-ink-muted hover:text-ink cursor-pointer min-h-[44px] py-1.5 px-3.5 rounded-full border border-border-warm bg-surface hover:bg-surface-2 transition shadow-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{t('profile.btn_reset_header')}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
