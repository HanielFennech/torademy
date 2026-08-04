import { useEffect } from 'react';
import { useSEOSettings, usePageSEO } from '../../hooks/useSEOSettings';

export function SEOHead({
  pageType,
  pageId,
  defaultTitle,
  defaultDescription,
  defaultImage,
  defaultKeywords = []
}) {
  const { data: seoSettings } = useSEOSettings();
  const { data: pageSEO } = usePageSEO(pageType, pageId);

  const globalEnabled = seoSettings?.global_seo_enabled?.enabled || false;
  const isPageIndexable = pageSEO?.is_indexable || false;

  const isIndexable = globalEnabled && (pageType === 'home' || isPageIndexable);

  const siteName = seoSettings?.global_seo_enabled?.site_name || 'Torademy';

  const title = pageSEO?.meta_title || defaultTitle || seoSettings?.default_meta?.title || 'Torademy';
  const description = pageSEO?.meta_description || defaultDescription || seoSettings?.default_meta?.description || '';
  const keywords = pageSEO?.meta_keywords || defaultKeywords || seoSettings?.default_meta?.keywords || [];
  const ogImage = pageSEO?.og_image || defaultImage || 'https://torademy.com/Torademy/Images/Logo1.png';

  const fullTitle = title.includes(siteName) ? title : `${title} | ${siteName}`;

  useEffect(() => {
    document.title = fullTitle;

    const updateOrCreateMeta = (selector, attribute, value) => {
      let element = document.querySelector(selector);
      if (!element) {
        element = document.createElement('meta');
        if (attribute === 'name' || attribute === 'property') {
          element.setAttribute(attribute, selector.match(/\[.*?="(.*)"\]/)?.[1]);
        }
        document.head.appendChild(element);
      }
      element.setAttribute('content', value);
    };

    updateOrCreateMeta('meta[name="description"]', 'name', description);

    if (keywords.length > 0) {
      updateOrCreateMeta('meta[name="keywords"]', 'name', keywords.join(', '));
    }

    if (isIndexable) {
      updateOrCreateMeta('meta[name="robots"]', 'name', 'index, follow');
    } else {
      updateOrCreateMeta('meta[name="robots"]', 'name', 'noindex, nofollow');
    }

    updateOrCreateMeta('meta[property="og:title"]', 'property', fullTitle);
    updateOrCreateMeta('meta[property="og:description"]', 'property', description);
    updateOrCreateMeta('meta[property="og:image"]', 'property', ogImage);
    updateOrCreateMeta('meta[property="og:type"]', 'property', 'website');
    updateOrCreateMeta('meta[property="og:site_name"]', 'property', siteName);

    updateOrCreateMeta('meta[name="twitter:card"]', 'name', 'summary_large_image');
    updateOrCreateMeta('meta[name="twitter:title"]', 'name', fullTitle);
    updateOrCreateMeta('meta[name="twitter:description"]', 'name', description);
    updateOrCreateMeta('meta[name="twitter:image"]', 'name', ogImage);

    const canonicalLink = document.querySelector('link[rel="canonical"]') || document.createElement('link');
    canonicalLink.rel = 'canonical';
    canonicalLink.href = window.location.href;
    if (!canonicalLink.parentNode) {
      document.head.appendChild(canonicalLink);
    }
  }, [fullTitle, description, keywords, ogImage, siteName, isIndexable]);

  return null;
}
