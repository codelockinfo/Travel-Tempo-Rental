import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { APP_CONFIG } from '../../constants/appConfig';
import { FAQ_ITEMS } from '../../constants/mockData';
import { useAppContext } from '../../context/AppContext';
import apiClient from '../../services/apiClient';
import { normalizeVehicle } from '../../services/vehicleService';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');
const NOINDEX_PREFIXES = ['/admin', '/my-vehicles', '/add-tempo', '/settings'];

function resolveAssetUrl(val) {
  if (!val || typeof val !== 'string') return '';
  const trimmed = val.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('http') || trimmed.startsWith('data:')) return trimmed;
  if (trimmed.startsWith('/uploads/')) return `${window.location.origin}${trimmed}`;
  if (trimmed.startsWith('/')) return `${window.location.origin}${trimmed}`;
  return `${BACKEND_ORIGIN}/${trimmed}`;
}

function upsertMeta(attrName, attrValue, content) {
  const selector = `meta[${attrName}="${attrValue}"]`;
  let tag = document.head.querySelector(selector);
  if (!content) {
    if (tag) tag.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('meta');
    tag.setAttribute(attrName, attrValue);
    document.head.appendChild(tag);
  }
  tag.setAttribute('content', content);
}

function upsertLink(rel, href) {
  const selector = `link[rel="${rel}"]`;
  let tag = document.head.querySelector(selector);
  if (!href) {
    if (tag) tag.remove();
    return;
  }
  if (!tag) {
    tag = document.createElement('link');
    tag.setAttribute('rel', rel);
    document.head.appendChild(tag);
  }
  tag.setAttribute('href', href);
}

function replaceJsonLdScripts(schemas = []) {
  document.head
    .querySelectorAll('script[type="application/ld+json"]')
    .forEach((node) => node.remove());

  schemas.forEach((schema) => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-ht-seo-jsonld', 'true');
    script.textContent = JSON.stringify(schema);
    document.head.appendChild(script);
  });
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

function buildHomeSchemas(siteSettings, origin) {
  const siteName = siteSettings?.site_name || '';
  if (!siteName) return [];

  const logoUrl = resolveAssetUrl(siteSettings?.site_logo || siteSettings?.share_banner);
  const sameAs = [
    siteSettings?.facebook_url,
    siteSettings?.twitter_url,
    siteSettings?.instagram_url,
    siteSettings?.linkedin_url,
    siteSettings?.youtube_url,
  ]
    .map((u) => (typeof u === 'string' ? u.trim() : ''))
    .filter(Boolean);

  const schemas = [
    {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: siteName,
      url: origin,
      ...(siteSettings?.seo_description ? { description: siteSettings.seo_description } : {}),
      ...(logoUrl ? { image: logoUrl } : {}),
      ...(siteSettings?.contact_phone ? { telephone: siteSettings.contact_phone } : {}),
      ...(siteSettings?.contact_email ? { email: siteSettings.contact_email } : {}),
      ...(siteSettings?.office_address
        ? {
            address: {
              '@type': 'PostalAddress',
              streetAddress: siteSettings.office_address,
            },
          }
        : {}),
      ...(sameAs.length > 0 ? { sameAs } : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: siteName,
      url: origin,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${origin}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];

  if (Array.isArray(FAQ_ITEMS) && FAQ_ITEMS.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ_ITEMS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return schemas;
}

function buildTempoSchema(vehicle, siteSettings, canonicalUrl, imageUrl) {
  const locationText = [vehicle.area, vehicle.city].filter(Boolean).join(', ');
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${vehicle.vehicleName}${vehicle.vehicleCapacity ? ` (${vehicle.vehicleCapacity})` : ''}`,
    serviceType: vehicle.vehicleName,
    url: canonicalUrl,
    ...(vehicle.rentalFor ? { description: vehicle.rentalFor } : {}),
    ...(imageUrl ? { image: imageUrl } : {}),
    provider: {
      '@type': 'LocalBusiness',
      name: vehicle.ownerName || siteSettings?.site_name || '',
      ...(vehicle.mobileNumber ? { telephone: vehicle.mobileNumber } : {}),
      ...(locationText
        ? {
            address: {
              '@type': 'PostalAddress',
              addressLocality: vehicle.area || vehicle.city,
              addressRegion: vehicle.city || undefined,
              streetAddress: vehicle.address || locationText,
            },
          }
        : {}),
    },
  };

  if (vehicle.reviewCount > 0 && vehicle.rating) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(vehicle.rating),
      reviewCount: Number(vehicle.reviewCount),
      bestRating: 5,
      worstRating: 1,
    };
  }

  return schema;
}

export function SiteRuntimeInjector() {
  const { siteSettings, selectedLocation, filters, vehicles } = useAppContext();
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');
  const [fetchedTempo, setFetchedTempo] = useState(null);

  const tempoMatch = pathname.match(/^\/tempo\/(\d+)(?:\/review)?$/);
  const tempoId = tempoMatch ? tempoMatch[1] : null;
  const contextVehicle = tempoId
    ? vehicles.find((v) => String(v.id) === String(tempoId)) || null
    : null;

  useEffect(() => {
    if (!tempoId || contextVehicle) {
      setFetchedTempo(null);
      return undefined;
    }
    let active = true;
    apiClient
      .get(`/vehicles/${tempoId}`)
      .then((res) => {
        if (!active) return;
        const row = res?.data?.vehicle;
        setFetchedTempo(row ? normalizeVehicle(row) : null);
      })
      .catch(() => {
        if (active) setFetchedTempo(null);
      });
    return () => {
      active = false;
    };
  }, [tempoId, contextVehicle]);

  useEffect(() => {
    if (!siteSettings) return;

    const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/';
    const origin = window.location.origin;
    const canonicalUrl = `${origin}${cleanPath}`;
    const siteName = siteSettings.site_name || '';
    const defaultTitle = siteSettings.seo_title || siteName;
    const defaultDescription = siteSettings.seo_description || '';
    const defaultKeywords = siteSettings.seo_keywords || '';
    const defaultImage = resolveAssetUrl(siteSettings.share_banner || siteSettings.site_logo);
    const faviconUrl = resolveAssetUrl(siteSettings.site_favicon);

    const isNoIndex = NOINDEX_PREFIXES.some(
      (prefix) => cleanPath === prefix || cleanPath.startsWith(`${prefix}/`)
    );

    let title = defaultTitle;
    let description = defaultDescription;
    let keywords = defaultKeywords;
    let ogImage = defaultImage;
    let robots = isNoIndex ? 'noindex, nofollow' : 'index, follow';
    let schemas = [];

    if (isNoIndex) {
      title = isAdminRoute && siteName ? `${siteName} – Admin Panel` : defaultTitle;
      keywords = '';
    } else if (tempoId) {
      const activeVehicle = contextVehicle || fetchedTempo;
      if (activeVehicle) {
        const locationText = [activeVehicle.area, activeVehicle.city].filter(Boolean).join(', ');
        const isReviewSubroute = cleanPath.endsWith('/review');
        title = isReviewSubroute
          ? `Reviews for ${activeVehicle.vehicleName} – ${activeVehicle.ownerName} | ${siteName}`
          : `${activeVehicle.vehicleName}${
              activeVehicle.vehicleCapacity ? ` (${activeVehicle.vehicleCapacity})` : ''
            }${locationText ? ` in ${locationText}` : ''} | ${activeVehicle.ownerName} – ${siteName}`;

        description = activeVehicle.rentalFor
          ? `${activeVehicle.rentalFor}. Book directly with ${activeVehicle.ownerName}${
              locationText ? ` in ${locationText}` : ''
            }.`
          : `${activeVehicle.vehicleName} (${activeVehicle.vehicleCapacity}) available for rent${
              locationText ? ` in ${locationText}` : ''
            } via ${siteName}.`;

        keywords = [
          activeVehicle.vehicleName,
          activeVehicle.vehicleCapacity,
          activeVehicle.area,
          activeVehicle.city,
          activeVehicle.ownerName,
          siteName,
        ]
          .filter(Boolean)
          .join(', ');

        const firstPhoto = activeVehicle.photos?.[0];
        if (firstPhoto && !firstPhoto.startsWith('data:')) {
          ogImage = resolveAssetUrl(firstPhoto);
        }
        schemas = [buildTempoSchema(activeVehicle, siteSettings, canonicalUrl, ogImage)];
      }
    } else if (cleanPath === '/nearby' || cleanPath === '/search') {
      const locLabel = [selectedLocation?.area, selectedLocation?.city].filter(Boolean).join(', ');
      const typeLabel =
        filters?.vehicleType && filters.vehicleType !== 'All' ? filters.vehicleType : 'Tempos';
      const prefix = cleanPath === '/search' ? 'Search' : 'Nearby';
      title = siteName
        ? `${prefix} ${typeLabel}${locLabel ? ` in ${locLabel}` : ''} | ${siteName}`
        : defaultTitle;
      description = defaultDescription;
    } else if (cleanPath === '/reviews') {
      title = siteName ? `Customer Reviews | ${siteName}` : defaultTitle;
    } else if (cleanPath === '/about') {
      title = siteName ? `About Us | ${siteName}` : defaultTitle;
    } else if (cleanPath === '/contact') {
      title = siteName ? `Contact Us | ${siteName}` : defaultTitle;
      description = [
        defaultDescription,
        siteSettings.contact_phone ? `Call: ${siteSettings.contact_phone}` : '',
        siteSettings.office_address ? `Office: ${siteSettings.office_address}` : '',
      ]
        .filter(Boolean)
        .join(' ');
    } else if (cleanPath === '/privacy-policy') {
      title = siteName ? `Privacy Policy | ${siteName}` : defaultTitle;
    } else if (cleanPath === '/terms-and-conditions') {
      title = siteName ? `Terms & Conditions | ${siteName}` : defaultTitle;
    } else if (cleanPath === '/') {
      schemas = buildHomeSchemas(siteSettings, origin);
    }

    if (title) {
      document.title = title;
    }

    upsertMeta('name', 'description', description);
    upsertMeta('name', 'keywords', keywords);
    upsertMeta('name', 'robots', robots);
    upsertMeta('name', 'theme-color', '#FFB900');

    upsertLink('canonical', canonicalUrl);
    upsertLink('icon', faviconUrl);

    upsertMeta('property', 'og:type', 'website');
    upsertMeta('property', 'og:site_name', siteName);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', ogImage);

    upsertMeta('name', 'twitter:card', ogImage ? 'summary_large_image' : 'summary');
    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', ogImage);

    replaceJsonLdScripts(schemas);
  }, [
    siteSettings,
    pathname,
    isAdminRoute,
    tempoId,
    contextVehicle,
    fetchedTempo,
    selectedLocation,
    filters,
  ]);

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
