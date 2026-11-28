'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Language, getTranslation } from '@/store/useI18nStore';

interface PdfCanvasViewerProps {
  pdfBlob: Blob | null;
  zoomLevel?: number;
  onZoomChange?: (newZoom: number) => void;
  lang?: Language;
}

export default function PdfCanvasViewer({
  pdfBlob,
  zoomLevel = 1.0,
  onZoomChange,
  lang,
}: PdfCanvasViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pagesData, setPagesData] = useState<string[]>([]);
  const [numPages, setNumPages] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Touch pinch-to-zoom state
  const touchStartDistRef = useRef<number | null>(null);
  const initialZoomRef = useRef<number>(zoomLevel);

  useEffect(() => {
    initialZoomRef.current = zoomLevel;
  }, [zoomLevel]);

  // Render PDF pages onto off-screen canvases and convert to crisp data URLs
  useEffect(() => {
    let isCancelled = false;

    async function renderPdf() {
      if (!pdfBlob) {
        setPagesData([]);
        setNumPages(0);
        return;
      }

      setIsLoading(true);
      setError(null);

      try {
        const pdfjsLib = await import('pdfjs-dist');
        // Point to self-hosted worker in public/
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

        const buffer = await pdfBlob.arrayBuffer();
        if (isCancelled) return;

        const loadingTask = pdfjsLib.getDocument({
          data: new Uint8Array(buffer),
        });

        const pdf = await loadingTask.promise;
        if (isCancelled) return;

        setNumPages(pdf.numPages);
        const renderedUrls: string[] = [];

        for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
          if (isCancelled) return;
          const page = await pdf.getPage(pageNum);

          // Render at 2.5x scale for sharp text rendering on mobile high-DPI screens
          const viewport = page.getViewport({ scale: 2.5 });
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d', { willReadFrequently: true });

          if (!context) continue;

          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);

          await page.render({
            canvasContext: context,
            viewport: viewport,
            canvas: canvas as any,
          }).promise;

          if (isCancelled) return;
          renderedUrls.push(canvas.toDataURL('image/png'));
        }

        if (!isCancelled) {
          setPagesData(renderedUrls);
          setIsLoading(false);
        }
      } catch (err: any) {
        console.error('PdfCanvasViewer render error:', err?.name, err?.message, err?.stack || err);
        if (!isCancelled) {
          setError(err?.message || 'Failed to render PDF preview');
          setIsLoading(false);
        }
      }
    }

    renderPdf();

    return () => {
      isCancelled = true;
    };
  }, [pdfBlob]);

  // Touch event handlers for pinch zoom
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      touchStartDistRef.current = Math.hypot(dx, dy);
      initialZoomRef.current = zoomLevel;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && touchStartDistRef.current && onZoomChange) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const currentDist = Math.hypot(dx, dy);
      const ratio = currentDist / touchStartDistRef.current;
      const nextZoom = Math.min(2.5, Math.max(0.7, Number((initialZoomRef.current * ratio).toFixed(2))));
      onZoomChange(nextZoom);
    }
  };

  const handleTouchEnd = () => {
    touchStartDistRef.current = null;
  };

  if (isLoading) {
    return (
      <div
        data-testid="pdf-canvas-loading"
        className="flex-1 min-h-[460px] bg-surface border border-border-warm rounded-3xl flex flex-col items-center justify-center p-6 space-y-2 text-center"
      >
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
        <span className="text-xs font-semibold text-ink-muted">
          {getTranslation(lang || 'en', 'preview.rendering_preview')}
        </span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex-1 min-h-[300px] bg-danger-bg border border-danger-border rounded-3xl flex flex-col items-center justify-center p-6 text-center space-y-2 text-danger-text">
        <p className="text-sm font-bold">{getTranslation(lang || 'en', 'preview.failed_to_display')}</p>
        <p className="text-xs text-danger-text/90">{error}</p>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-testid="pdf-canvas-container"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      className="flex-1 flex flex-col items-center space-y-4 overflow-x-auto overflow-y-visible py-2 select-none"
      style={{ touchAction: 'pan-x pan-y pinch-zoom' }}
    >
      <div
        className="transition-transform duration-150 origin-top flex flex-col items-center space-y-4 w-full"
        style={{
          transform: `scale(${zoomLevel})`,
          width: zoomLevel > 1 ? `${Math.round(100 * zoomLevel)}%` : '100%',
        }}
      >
        {pagesData.map((imgUrl, idx) => (
          <div
            key={idx}
            className="w-full bg-surface rounded-2xl shadow-warm border border-border-warm overflow-hidden flex flex-col"
          >
            {/* Page header tag */}
            <div className="bg-surface-2 border-b border-border-warm px-3 py-1.5 flex items-center justify-between text-[11px] font-semibold text-ink-muted">
              <span>{getTranslation(lang || 'en', 'preview.doc_label')}</span>
              <span>
                {getTranslation(lang || 'en', 'preview.page_x_of_y')
                  .replace('{page}', String(idx + 1))
                  .replace('{total}', String(numPages))}
              </span>
            </div>

            {/* Rendered Page Image */}
            <div className="w-full bg-white relative">
              <img
                src={imgUrl}
                alt={`Quotation Page ${idx + 1}`}
                data-testid={`pdf-page-image-${idx}`}
                className="w-full h-auto block select-none"
                style={{ imageRendering: '-webkit-optimize-contrast' }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
