'use client';

import React from 'react';
import { FileText } from 'lucide-react';
import { useI18nStore } from '@/store/useI18nStore';
import type { HeaderTemplateId } from '@/types/quotation';
import type { HeaderRenderData } from '@/lib/pdfHeaderConfig';

export interface HeaderLivePreviewProps {
  headerData: HeaderRenderData;
  quoteNumber?: string;
  formattedDate?: string;
  validUntilDate?: string;
  labels?: {
    quote_no?: string;
    date?: string;
    gst?: string;
    valid_till?: string;
  };
}

/**
 * Blueprint Wireframe Preview for Horizontal Template Cards
 */
export const TemplateWireframe: React.FC<{
  templateId: HeaderTemplateId;
  accentColor: string;
  tintColor: string;
}> = ({ templateId, accentColor, tintColor }) => {
  return (
    <div className="w-full h-full bg-white rounded-lg p-1.5 flex flex-col justify-between border border-slate-200/80 shadow-xs select-none">
      {/* T1: Classic Left */}
      {templateId === 't1' && (
        <div className="space-y-1 flex-1 flex flex-col justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5">
              <div className="w-3.5 h-3.5 rounded-xs bg-slate-300 shrink-0" />
              <div className="space-y-0.5 flex-1">
                <div className="h-2 w-4/5 rounded-xs" style={{ backgroundColor: accentColor }} />
                <div className="h-1 w-1/2 rounded-xs bg-slate-300" />
              </div>
            </div>
            <div className="h-1 w-5/6 rounded-xs bg-slate-200" />
            <div className="h-1 w-2/3 rounded-xs bg-slate-200" />
          </div>
          <div className="pt-1 border-t border-slate-200 flex items-center justify-between">
            <div className="h-1 w-5 rounded-xs bg-slate-400" />
            <div className="h-1 w-5 rounded-xs bg-slate-300" />
            <div className="h-1 w-5 rounded-xs bg-red-400" />
          </div>
        </div>
      )}

      {/* T2: Center Stack */}
      {templateId === 't2' && (
        <div className="space-y-1 flex-1 flex flex-col justify-between items-center text-center">
          <div className="space-y-1 flex flex-col items-center w-full">
            <div className="w-3 h-3 rounded-xs bg-slate-300" />
            <div className="h-2 w-3/4 rounded-xs" style={{ backgroundColor: accentColor }} />
            <div className="h-1 w-1/2 rounded-xs bg-slate-300" />
            <div className="h-1 w-4/5 rounded-xs bg-slate-200" />
          </div>
          <div className="w-full pt-1 border-t border-slate-200 flex items-center justify-between px-0.5">
            <div className="h-1 w-4 rounded-xs bg-slate-400" />
            <div className="h-1 w-4 rounded-xs bg-slate-300" />
            <div className="h-1 w-4 rounded-xs bg-red-400" />
          </div>
        </div>
      )}

      {/* T3: Right Aligned */}
      {templateId === 't3' && (
        <div className="space-y-1 flex-1 flex flex-col justify-between items-end">
          <div className="space-y-1 flex flex-col items-end w-full">
            <div className="flex items-center gap-1.5 justify-end w-full">
              <div className="space-y-0.5 flex-1 flex flex-col items-end">
                <div className="h-2 w-3/4 rounded-xs" style={{ backgroundColor: accentColor }} />
                <div className="h-1 w-1/2 rounded-xs bg-slate-300" />
              </div>
              <div className="w-3.5 h-3.5 rounded-xs bg-slate-300 shrink-0" />
            </div>
            <div className="h-1 w-5/6 rounded-xs bg-slate-200" />
            <div className="h-1 w-2/3 rounded-xs bg-slate-200" />
          </div>
          <div className="pt-1 border-t border-slate-200 flex items-center justify-end gap-1 w-full">
            <div className="h-1 w-5 rounded-xs bg-slate-400" />
            <div className="h-1 w-5 rounded-xs bg-slate-300" />
            <div className="h-1 w-5 rounded-xs bg-red-400" />
          </div>
        </div>
      )}

      {/* T4: Split Bar */}
      {templateId === 't4' && (
        <div className="space-y-1 flex-1 flex flex-col justify-between">
          <div>
            <div
              className="w-full h-4 rounded-xs px-1 flex items-center justify-between"
              style={{ backgroundColor: accentColor }}
            >
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 rounded-xs bg-white/50" />
                <div className="h-1 w-10 rounded-xs bg-white" />
              </div>
              <div className="h-1 w-4 rounded-xs bg-white/70" />
            </div>
            <div className="space-y-0.5 mt-1 px-0.5">
              <div className="h-1 w-4/5 rounded-xs bg-slate-200" />
              <div className="h-1 w-3/5 rounded-xs bg-slate-200" />
            </div>
          </div>
          <div className="pt-1 border-t border-slate-200 flex justify-end gap-1 px-0.5">
            <div className="h-1 w-4 rounded-xs bg-slate-300" />
            <div className="h-1 w-4 rounded-xs bg-red-400" />
          </div>
        </div>
      )}

      {/* T5: Minimal */}
      {templateId === 't5' && (
        <div className="space-y-1 flex-1 flex flex-col justify-between">
          <div className="space-y-1">
            <div className="h-2 w-3/4 rounded-xs" style={{ backgroundColor: accentColor }} />
            <div className="h-1 w-1/3 rounded-xs bg-slate-300" />
            <div className="h-1 w-4/5 rounded-xs bg-slate-200" />
            <div className="h-1 w-1/2 rounded-xs bg-slate-200" />
          </div>
          <div className="pb-0.5 border-b border-slate-200 flex justify-between items-center">
            <div className="h-1 w-6 rounded-xs bg-slate-400" />
            <div className="h-1 w-5 rounded-xs bg-red-400" />
          </div>
        </div>
      )}

      {/* T6: Boxed */}
      {templateId === 't6' && (
        <div className="space-y-1 flex-1 flex flex-col justify-between">
          <div className="flex items-stretch gap-1">
            <div
              className="flex-1 rounded-xs p-1 space-y-0.5"
              style={{ border: `0.8px solid ${accentColor}` }}
            >
              <div className="h-2 w-3/4 rounded-xs" style={{ backgroundColor: accentColor }} />
              <div className="h-1 w-1/2 rounded-xs bg-slate-300" />
              <div className="h-1 w-4/5 rounded-xs bg-slate-200" />
            </div>
            <div
              className="w-1/3 rounded-xs p-1 space-y-0.5"
              style={{ border: `0.8px solid ${accentColor}`, backgroundColor: tintColor }}
            >
              <div className="h-1 w-full rounded-xs bg-slate-400" />
              <div className="h-1 w-2/3 rounded-xs bg-red-400" />
            </div>
          </div>
        </div>
      )}

      {/* Miniature Blank Body Outline */}
      <div className="flex-1 my-1.5 border border-dashed border-slate-100 rounded-xs bg-slate-50/40" />
    </div>
  );
};

export const HeaderLivePreview: React.FC<HeaderLivePreviewProps> = ({
  headerData,
  quoteNumber = 'QT-2026-001',
  formattedDate = '24/11/2026',
  validUntilDate = '09/12/2026',
  labels = {
    quote_no: 'Quote No',
    date: 'Date',
    gst: 'GST',
    valid_till: 'Valid Till',
  },
}) => {
  const { t } = useI18nStore();
  const {
    templateId,
    alignment,
    accentColor,
    tintColor,
    bandTextColor,
    businessName,
    tagline,
    logoBase64,
    address,
    gstNumber,
    contactLine,
  } = headerData;

  const textAlignClass =
    alignment === 'center'
      ? 'text-center'
      : alignment === 'right'
      ? 'text-right'
      : 'text-left';

  /**
   * Compact 2x-Reduced Letterhead Renderer:
   * Proportionally scaled down so the header occupies only ~6% of the top of the A4 page,
   * with delicate, clean, high-precision typography.
   */
  const renderHeader = () => {
    // -------------------------------------------------------------
    // Template T1: Classic Left (logo left, business name + details right of logo, quote info right)
    // -------------------------------------------------------------
    if (templateId === 't1') {
      return (
        <div
          className="pb-1.5 mb-1 flex items-start justify-between w-full"
          style={{ borderBottom: `1px solid ${accentColor}` }}
        >
          {/* Left Group: Logo (if exists) + Business & Contact Info */}
          <div className="flex items-start gap-2 flex-1 min-w-0 mr-3">
            {logoBase64 && (
              <img
                src={logoBase64}
                alt="Logo"
                className="w-7 h-7 object-contain shrink-0 rounded-xs"
              />
            )}
            <div className="flex-1 min-w-0">
              <h2
                className="font-bold text-[10px] leading-tight break-words"
                style={{ color: accentColor }}
              >
                {businessName || 'Business Name'}
              </h2>
              {tagline && (
                <p className="text-[6px] text-slate-500 leading-normal mt-0.5">
                  {tagline}
                </p>
              )}
              {contactLine && (
                <p className="text-[6px] text-slate-700 leading-normal font-medium mt-0.5">
                  {contactLine}
                </p>
              )}
              {address && (
                <p className="text-[5.5px] text-slate-500 leading-normal mt-0.5">
                  {address}
                </p>
              )}
            </div>
          </div>
          {/* Right Block: Quote Info (fixed width) */}
          <div className="w-[140px] shrink-0 text-right space-y-0.5 text-[5.5px] leading-tight">
            <p className="font-bold text-slate-800">{labels.quote_no}: {quoteNumber}</p>
            <p className="text-slate-600">{labels.date}: {formattedDate}</p>
            {gstNumber && <p className="text-slate-600">{labels.gst}: {gstNumber}</p>}
            <p className="text-red-700 font-bold">{labels.valid_till}: {validUntilDate}</p>
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------
    // Template T2: Center Stack
    // -------------------------------------------------------------
    if (templateId === 't2') {
      return (
        <div
          className="pb-1.5 mb-1 flex flex-col items-center text-center w-full"
          style={{ borderBottom: `1px solid ${accentColor}` }}
        >
          {logoBase64 && (
            <img
              src={logoBase64}
              alt="Logo"
              className="w-7 h-7 object-contain mb-1 rounded-xs"
            />
          )}
          <h2
            className="font-bold text-[10px] leading-tight break-words w-full"
            style={{ color: accentColor }}
          >
            {businessName || 'Business Name'}
          </h2>
          {tagline && (
            <p className="text-[6px] text-slate-500 leading-normal mt-0.5">
              {tagline}
            </p>
          )}
          {contactLine && (
            <p className="text-[6px] text-slate-700 leading-normal font-medium mt-0.5">
              {contactLine}
            </p>
          )}
          {address && (
            <p className="text-[5.5px] text-slate-500 leading-normal mt-0.5">
              {address}
            </p>
          )}
          <div className="w-full flex items-center justify-between text-[5.5px] leading-tight border-t border-slate-200 pt-1 mt-1 px-1">
            <span className="font-bold text-slate-800">
              {labels.quote_no}: {quoteNumber}
            </span>
            <span className="text-slate-600">
              {labels.date}: {formattedDate}
            </span>
            {gstNumber && (
              <span className="text-slate-600">
                {labels.gst}: {gstNumber}
              </span>
            )}
            <span className="text-red-700 font-bold">
              {labels.valid_till}: {validUntilDate}
            </span>
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------
    // Template T3: Right Aligned
    // -------------------------------------------------------------
    if (templateId === 't3') {
      return (
        <div
          className="pb-1.5 mb-1 flex flex-col items-end text-right w-full"
          style={{ borderBottom: `1px solid ${accentColor}` }}
        >
          <div className="flex items-center justify-end gap-2.5 mb-1 w-full">
            <div className="flex-1 min-w-0">
              <h2
                className="font-bold text-[10px] leading-tight break-words"
                style={{ color: accentColor }}
              >
                {businessName || 'Business Name'}
              </h2>
              {tagline && (
                <p className="text-[6px] text-slate-500 leading-normal mt-0.5">
                  {tagline}
                </p>
              )}
            </div>
            {logoBase64 && (
              <img
                src={logoBase64}
                alt="Logo"
                className="w-7 h-7 object-contain shrink-0 rounded-xs"
              />
            )}
          </div>
          {contactLine && (
            <p className="text-[6px] text-slate-700 leading-normal font-medium">
              {contactLine}
            </p>
          )}
          {address && (
            <p className="text-[5.5px] text-slate-500 leading-normal mt-0.5">
              {address}
            </p>
          )}
          <div className="flex items-center justify-between w-full text-[5.5px] leading-tight border-t border-slate-200 pt-1 mt-1">
            <span className="font-bold text-slate-800">
              {labels.quote_no}: {quoteNumber}
            </span>
            <span className="text-slate-600">
              {labels.date}: {formattedDate}
            </span>
            {gstNumber && (
              <span className="text-slate-600">
                {labels.gst}: {gstNumber}
              </span>
            )}
            <span className="text-red-700 font-bold">
              {labels.valid_till}: {validUntilDate}
            </span>
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------
    // Template T4: Split Bar
    // -------------------------------------------------------------
    if (templateId === 't4') {
      return (
        <div className="w-full mb-1">
          <div
            className="w-full rounded-xs px-2.5 py-1 flex items-center justify-between mb-1 shadow-xs"
            style={{ backgroundColor: accentColor, color: bandTextColor }}
          >
            <div className="flex items-center gap-2 max-w-[70%]">
              {logoBase64 && (
                <img
                  src={logoBase64}
                  alt="Logo"
                  className="w-5 h-5 object-contain rounded-xs bg-white/20 p-0.5"
                />
              )}
              <div>
                <h2 className="font-bold text-[9px] leading-tight break-words">
                  {businessName || 'Business Name'}
                </h2>
                {tagline && (
                  <p className="opacity-90 text-[6px] leading-normal">
                    {tagline}
                  </p>
                )}
              </div>
            </div>
            <span className="font-bold text-[6px] whitespace-nowrap">
              {labels.quote_no}: {quoteNumber}
            </span>
          </div>
          <div className="flex justify-between items-start border-b border-slate-200 pb-1 text-[5.5px] leading-normal">
            <div className={`max-w-[65%] ${textAlignClass}`}>
              {contactLine && <p className="text-slate-700 font-medium">{contactLine}</p>}
              {address && <p className="text-slate-500">{address}</p>}
            </div>
            <div className="text-right shrink-0 space-y-0.5">
              <p className="text-slate-600">{labels.date}: {formattedDate}</p>
              {gstNumber && <p className="text-slate-600">{labels.gst}: {gstNumber}</p>}
              <p className="text-red-700 font-bold">{labels.valid_till}: {validUntilDate}</p>
            </div>
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------
    // Template T5: Minimal
    // -------------------------------------------------------------
    if (templateId === 't5') {
      return (
        <div className="w-full pb-1.5 mb-1 flex items-end justify-between border-b border-slate-200 gap-2">
          <div className={`max-w-[68%] ${textAlignClass}`}>
            {logoBase64 && (
              <img
                src={logoBase64}
                alt="Logo"
                className="w-6 h-6 object-contain mb-0.5 rounded-xs"
              />
            )}
            <h2
              className="font-bold text-[10px] leading-tight break-words"
              style={{ color: accentColor }}
            >
              {businessName || 'Business Name'}
            </h2>
            {tagline && (
              <p className="text-slate-500 text-[6px] leading-normal mt-0.5">
                {tagline}
              </p>
            )}
            {contactLine && (
              <p className="text-slate-600 text-[6px] leading-normal font-medium mt-0.5">
                {contactLine}
              </p>
            )}
            {address && (
              <p className="text-slate-400 text-[5.5px] leading-normal mt-0.5">
                {address}
              </p>
            )}
          </div>
          <div className="text-right shrink-0 leading-normal text-slate-600 text-[5.5px] space-y-0.5">
            <p className="font-bold text-slate-800">{labels.quote_no}: {quoteNumber}</p>
            <p>{labels.date}: {formattedDate}</p>
            {gstNumber && <p>{labels.gst}: {gstNumber}</p>}
            <p className="text-red-700 font-bold">{labels.valid_till}: {validUntilDate}</p>
          </div>
        </div>
      );
    }

    // -------------------------------------------------------------
    // Template T6: Boxed
    // -------------------------------------------------------------
    return (
      <div className="w-full mb-1 flex items-stretch gap-1.5">
        <div
          className={`flex-1 rounded-xs p-1.5 flex items-center gap-2 ${textAlignClass} bg-white shadow-xs`}
          style={{ border: `1px solid ${accentColor}` }}
        >
          {logoBase64 && (
            <img
              src={logoBase64}
              alt="Logo"
              className="w-6 h-6 object-contain shrink-0 rounded-xs"
            />
          )}
          <div className="flex-1 min-w-0">
            <h2
              className="font-bold text-[9px] leading-tight break-words"
              style={{ color: accentColor }}
            >
              {businessName || 'Business Name'}
            </h2>
            {tagline && <p className="text-slate-500 text-[6px] leading-normal mt-0.5">{tagline}</p>}
            {contactLine && <p className="text-slate-700 text-[6px] leading-normal font-medium mt-0.5">{contactLine}</p>}
            {address && <p className="text-slate-400 text-[5.5px] leading-normal mt-0.5">{address}</p>}
          </div>
        </div>
        <div
          className="w-[36%] rounded-xs p-1.5 flex flex-col justify-center leading-normal text-right text-[5.5px] space-y-0.5 shadow-xs"
          style={{
            border: `1px solid ${accentColor}`,
            backgroundColor: tintColor,
          }}
        >
          <p className="font-bold text-slate-800">{labels.quote_no}: {quoteNumber}</p>
          <p className="text-slate-600">{labels.date}: {formattedDate}</p>
          {gstNumber && <p className="text-slate-600">{labels.gst}: {gstNumber}</p>}
          <p className="text-red-700 font-bold">{labels.valid_till}: {validUntilDate}</p>
        </div>
      </div>
    );
  };

  // Scaled Miniature A4 Page Preview
  // Rendered at standard 595px x 842px A4 proportion, scaled cleanly to compact 238px x 337px.
  return (
    <div className="w-full flex flex-col items-center">
      {/* Top Document Label */}
      <div className="w-full flex items-center justify-between mb-2 px-1">
        <span className="text-[10px] font-bold uppercase tracking-wider text-ink-muted flex items-center gap-1.5">
          <FileText className="w-3.5 h-3.5 text-primary" />
          <span>{t('profile.a4_doc_preview')}</span>
        </span>
        <span className="text-[10px] font-medium text-ink-muted">
          A4 • 210 × 297 mm
        </span>
      </div>

      {/* Desk stage */}
      <div className="w-full bg-[#F3EFEA] dark:bg-[#1E1B18] rounded-2xl p-4 flex flex-col items-center justify-center border border-border-warm/60">
        {/* Compact Viewport Window (238px x 337px) */}
        <div
          data-testid="header-live-preview"
          className="w-[238px] h-[337px] rounded-xs shadow-warm-md border border-slate-300/80 bg-white overflow-hidden relative select-none"
        >
          {/* Full Standard A4 Sheet (595px x 842px) scaled to 0.4 */}
          <div
            className="w-[595px] h-[842px] p-5 bg-white flex flex-col justify-between"
            style={{
              transform: 'scale(0.4)',
              transformOrigin: 'top left',
            }}
          >
            {/* Header at Top (Reduced 2x Size) */}
            <div className="w-full">
              {renderHeader()}
            </div>

            {/* Expansive Blank Page Body - 100% Clean White Paper */}
            <div className="flex-1 w-full bg-white" />

            {/* Standard A4 Footer Marker */}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[7px] text-slate-400 font-mono select-none">
              <span>A4 • 210 × 297 mm</span>
              <span>{t('preview.page_x_of_y').replace('{page}', '1').replace('{total}', '1')}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
