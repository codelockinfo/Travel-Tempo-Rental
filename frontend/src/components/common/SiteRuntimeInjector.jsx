import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { APP_CONFIG } from '../../constants/appConfig';
import { useAppContext } from '../../context/AppContext';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

function resolveAssetUrl(val) {
  if (!val) return '';
  if (val.startsWith('http') || val.startsWith('data:')) return val;
  if (val.startsWith('/uploads/')) return `${BACKEND_ORIGIN}${val}`;
  return val;
}

function upsertMeta(attrName, attrValue, content) {
  if (!content) return;
  let tag = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function injectHtmlNodes(htmlString, targetContainer, markerAttr) {
  if (!htmlString || !htmlString.trim()) return [];
  const template = document.createElement('template');
  template.innerHTML = htmlString.trim();
  const inserted = [];

  Array.from(template.content.childNodes).forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE && node.tagName === 'SCRIPT') {
      const script = document.createElement('script');
      Array.from(node.attributes).forEach((attr) => {
        script.setAttribute(attr.name, attr.value);
      });
      if (node.textContent) {
        script.textContent = node.textContent;
      }
      script.setAttribute(markerAttr, 'true');
      targetContainer.appendChild(script);
      inserted.push(script);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      const clone = node.cloneNode(true);
      clone.setAttribute(markerAttr, 'true');
      targetContainer.appendChild(clone);
      inserted.push(clone);
    }
  });

  return inserted;
}

export function SiteRuntimeInjector() {
  const { siteSettings } = useAppContext();
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  useEffect(() => {
    if (!siteSettings) return;

    if (!isAdminRoute && siteSettings.seo_title) {
      document.title = siteSettings.seo_title;
    } else if (isAdminRoute && siteSettings.site_name) {
      document.title = `${siteSettings.site_name} – Admin Panel`;
    }

    if (siteSettings.seo_description) {
      upsertMeta('name', 'description', siteSettings.seo_description);
      upsertMeta('property', 'og:description', siteSettings.seo_description);
    }
    if (siteSettings.seo_keywords) {
      upsertMeta('name', 'keywords', siteSettings.seo_keywords);
    }
    if (siteSettings.seo_title) {
      upsertMeta('property', 'og:title', siteSettings.seo_title);
    }
    if (siteSettings.share_banner) {
      upsertMeta('property', 'og:image', resolveAssetUrl(siteSettings.share_banner));
    }
    if (siteSettings.site_favicon) {
      let link = document.head.querySelector('link[rel="icon"]');
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'icon');
        document.head.appendChild(link);
      }
      link.setAttribute('href', resolveAssetUrl(siteSettings.site_favicon));
    }
  }, [siteSettings, isAdminRoute]);

  useEffect(() => {
    if (!siteSettings || isAdminRoute) return undefined;

    const headNodes = injectHtmlNodes(
      siteSettings.header_scripts,
      document.head,
      'data-ht-header-script'
    );
    const bodyNodes = injectHtmlNodes(
      siteSettings.footer_scripts,
      document.body,
      'data-ht-footer-script'
    );

    return () => {
      [...headNodes, ...bodyNodes].forEach((node) => {
        if (node && node.parentNode) {
          node.parentNode.removeChild(node);
        }
      });
    };
  }, [siteSettings, isAdminRoute]);

  return null;
}
