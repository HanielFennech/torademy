import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { Capacitor } from '@capacitor/core';
import { Browser } from '@capacitor/browser';
import { getMediaUrl } from '../../utils/mediaUtils';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

const IS_NATIVE = Capacitor.isNativePlatform();
const IS_MOBILE_BROWSER = typeof navigator !== 'undefined' &&
  /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);

const TRUSTED_HOSTS = ['torademy.com', 'www.torademy.com'];

function isSameOrigin(url) {
  try {
    const parsed = new URL(url, window.location.origin);
    if (IS_NATIVE) return TRUSTED_HOSTS.includes(parsed.hostname);
    return parsed.origin === window.location.origin;
  } catch {
    return true;
  }
}

function isKnownCorsBlocked(url) {
  try {
    const parsed = new URL(url, window.location.origin);
    const blocked = ['files.dirshu.co.il', 'dirshu.co.il'];
    return blocked.some(h => parsed.hostname === h || parsed.hostname.endsWith('.' + h));
  } catch {
    return false;
  }
}

function getDownloadUrl(url) {
  return getMediaUrl(url, 'download');
}

function openExternal(url) {
  if (IS_NATIVE) {
    Browser.open({ url }).catch(() => window.open(url, '_blank'));
  } else {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

function DownloadButton({ url, className = '' }) {
  const downloadUrl = getDownloadUrl(url);
  const isDrive = url.includes('drive.google.com');

  if (isDrive || IS_NATIVE) {
    return (
      <button
        type="button"
        onClick={() => openExternal(downloadUrl)}
        className={className}
        title="Telecharger le support de cours"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        <span>Telecharger le support</span>
      </button>
    );
  }

  return (
    <a
      href={downloadUrl}
      download
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      title="Telecharger le support de cours"
    >
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
      </svg>
      <span>Telecharger le support</span>
    </a>
  );
}

function ExternalPDFViewer({ url }) {
  const [iframeError, setIframeError] = useState(false);
  const showFallback = IS_NATIVE || IS_MOBILE_BROWSER || iframeError;

  if (showFallback) {
    return (
      <div
        className="w-full flex flex-col items-center justify-center gap-5 p-8 bg-gray-50"
        style={{ minHeight: '70vh' }}
      >
        <div className="w-20 h-20 bg-blue-50 rounded-2xl flex items-center justify-center">
          <svg className="w-10 h-10 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
        </div>
        <p className="text-gray-700 font-semibold text-center text-lg">Support de cours (PDF)</p>
        <div className="flex flex-col gap-3 w-full max-w-xs">
          <button
            type="button"
            onClick={() => openExternal(url)}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors shadow-md"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            Consulter le PDF
          </button>
          <DownloadButton
            url={url}
            className="w-full flex items-center justify-center gap-2 px-5 py-3 bg-white text-gray-700 border border-gray-300 rounded-xl font-medium hover:bg-gray-50 transition-colors"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-100">
      <div className="sticky top-0 z-10 bg-white border-b px-3 py-2 flex justify-end">
        <DownloadButton
          url={url}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg font-medium hover:bg-blue-700 transition-colors"
        />
      </div>
      <iframe
        src={url}
        className="w-full flex-grow border-0 min-h-[80vh]"
        title="PDF viewer"
        onError={() => setIframeError(true)}
      />
    </div>
  );
}

export function PDFJSRenderer({ url }) {
  const containerRef = useRef(null);
  const observerRef = useRef(null);

  const [pdf, setPdf] = useState(null);
  const [scale, setScale] = useState(1.2);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  const isExternal = !isSameOrigin(url) || isKnownCorsBlocked(url);
  const [corsBlocked, setCorsBlocked] = useState(false);

  useEffect(() => {
    if (isExternal) {
      setIsLoading(false);
      return;
    }

    let cancelled = false;

    const loadPdf = async () => {
      try {
        setIsLoading(true);
        const response = await fetch(url);
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const arrayBuffer = await response.arrayBuffer();
        if (cancelled) return;
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const loadedPdf = await loadingTask.promise;
        if (!cancelled) setPdf(loadedPdf);
      } catch (err) {
        console.error("Erreur chargement PDF:", err);
        if (!cancelled) {
          if (err.name === 'TypeError' || err.message?.includes('Failed to fetch') || err.message?.includes('NetworkError')) {
            setCorsBlocked(true);
          } else {
            setError(err);
          }
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadPdf();
    return () => { cancelled = true; };
  }, [url, isExternal]);

  useEffect(() => {
    if (!pdf) return;

    const container = containerRef.current;
    container.innerHTML = '';

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const pageDiv = document.createElement('div');
      pageDiv.className = "pdf-page mb-4 flex justify-center";
      pageDiv.dataset.page = pageNum;

      const placeholder = document.createElement('div');
      placeholder.className = "h-[420px] w-[300px] bg-gray-200 animate-pulse rounded-lg";

      pageDiv.appendChild(placeholder);
      container.appendChild(pageDiv);
    }

    if (observerRef.current) observerRef.current.disconnect();

    observerRef.current = new IntersectionObserver(
      async entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;

          const pageDiv = entry.target;
          if (pageDiv.dataset.rendered) continue;

          const pageNum = parseInt(pageDiv.dataset.page);
          const page = await pdf.getPage(pageNum);
          const viewport = page.getViewport({ scale });

          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');

          canvas.height = viewport.height;
          canvas.width = viewport.width;
          canvas.className = "shadow-lg rounded-lg max-w-full";

          pageDiv.innerHTML = '';
          pageDiv.appendChild(canvas);

          await page.render({ canvasContext: context, viewport }).promise;

          pageDiv.dataset.rendered = true;
        }
      },
      { root: containerRef.current, rootMargin: "600px" }
    );

    document.querySelectorAll('.pdf-page').forEach(el =>
      observerRef.current.observe(el)
    );
  }, [pdf, scale]);

  const zoomIn = () => setScale(s => Math.min(s + 0.2, 3));
  const zoomOut = () => setScale(s => Math.max(s - 0.2, 0.6));

  if (isExternal || corsBlocked) return <ExternalPDFViewer url={url} />;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        Chargement du PDF...
      </div>
    );
  }

  if (error && !pdf) {
    return (
      <div className="flex flex-col items-center justify-center h-full gap-4 p-8 text-center">
        <p className="text-gray-600">Impossible de charger le PDF dans le navigateur.</p>
        <DownloadButton
          url={url}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
        />
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gray-100">
      <div className="sticky top-0 z-10 bg-white border-b px-3 py-2 flex items-center gap-2">
        <div className="flex items-center gap-1">
          <button
            onClick={zoomOut}
            className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded font-bold text-lg leading-none transition-colors"
            title="Zoom arriere"
          >
            −
          </button>
          <span className="text-xs text-gray-500 w-10 text-center">{Math.round(scale * 100)}%</span>
          <button
            onClick={zoomIn}
            className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded font-bold text-lg leading-none transition-colors"
            title="Zoom avant"
          >
            +
          </button>
        </div>
        <div className="flex-1" />
        <DownloadButton
          url={url}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-sm rounded-lg font-medium hover:bg-blue-700 transition-colors"
        />
      </div>

      <div
        ref={containerRef}
        className="flex flex-col items-center overflow-auto p-4"
      />
    </div>
  );
}
