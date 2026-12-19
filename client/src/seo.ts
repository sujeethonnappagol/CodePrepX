import { useEffect } from 'react';

type SeoOptions = {
  title: string;
  description: string;
  path?: string;
  noindex?: boolean;
  ogType?: 'website' | 'article';
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
};

const DEFAULT_SITE_URL = 'https://codeprepx.codeprepx-client.workers.dev';

export function getSiteUrl() {
  const configured = String(import.meta.env.VITE_SITE_URL || '').trim().replace(/\/$/, '');
  if (configured) return configured;
  if (typeof window !== 'undefined' && window.location?.origin) return window.location.origin;
  return DEFAULT_SITE_URL;
}

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setCanonical(url: string) {
  let link = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', url);
}

export function usePageSeo({ title, description, path, noindex = false, ogType = 'website', jsonLd }: SeoOptions) {
  const serializedLd = jsonLd ? JSON.stringify(jsonLd) : '';

  useEffect(() => {
    const base = getSiteUrl();
    const resolvedPath = path ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
    const canonicalUrl = `${base}${resolvedPath === '/' ? '/' : resolvedPath}`;
    const robotsValue = noindex
      ? 'noindex, nofollow'
      : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', robotsValue);
    setCanonical(canonicalUrl);

    setMeta('property', 'og:type', ogType);
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', canonicalUrl);

    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);

    const existing = document.getElementById('codeprepx-page-ld');
    if (serializedLd) {
      let script = existing as HTMLScriptElement | null;
      if (!script) {
        script = document.createElement('script');
        script.type = 'application/ld+json';
        script.id = 'codeprepx-page-ld';
        document.head.appendChild(script);
      }
      script.textContent = serializedLd;
    } else if (existing) {
      existing.remove();
    }
  }, [title, description, path, noindex, ogType, serializedLd]);
}
