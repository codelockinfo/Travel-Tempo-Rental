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
        name: String(item.question || '').replace(/Happy Traveller/g, siteName),
        acceptedAnswer: {
          '@type': 'Answer',
          text: String(item.answer || '').replace(/Happy Traveller/g, siteName),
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

function buildLocationSeoSchemas(seoData, siteSettings, origin, canonicalUrl) {
  const seo = seoData?.seo;
  if (!seo) return [];

  const siteName = siteSettings?.site_name || 'Happy Traveller';
  const loc = seoData?.location || {};
  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: origin },
    ...(seoData.breadcrumbs || []).map((b, idx) => ({
      '@type': 'ListItem',
      position: idx + 2,
      name: b.name,
      item: `${origin}${b.url}`,
    })),
  ];

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: seo.h1 || seo.title,
      description: seo.description || '',
      serviceType: `${seoData.vehicleType?.name || 'Vehicle'} Rental`,
      url: canonicalUrl,
      areaServed: {
        '@type': 'Place',
        name: [loc.area?.name, loc.city?.name, loc.state?.name]
          .filter(Boolean)
          .join(', '),
      },
      provider: {
        '@type': 'Organization',
        name: siteName,
        url: origin,
      },
    },
  ];
}

const KNOWN_STATIC_PATHS = new Set([
  '/',
  '/nearby',
  '/search',
  '/add-tempo',
  '/my-vehicles',
  '/settings',
  '/about',
  '/contact',
  '/blogs',
  '/blog',
  '/privacy-policy',
  '/terms-and-conditions',
]);

export function SiteRuntimeInjector() {
  const { siteSettings, selectedLocation, filters, vehicles } = useAppContext();
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');
  const [fetchedTempo, setFetchedTempo] = useState(null);
  const [fetchedSeoPage, setFetchedSeoPage] = useState(null);

  const cleanPath = pathname === '/' ? '/' : pathname.replace(/\/+$/, '') || '/';
  const isLocationSeoPath =
    !isAdminRoute &&
    !KNOWN_STATIC_PATHS.has(cleanPath) &&
    !cleanPath.startsWith('/tempo/') &&
    !cleanPath.startsWith('/blog/') &&
    /^\/[a-z0-9-]+(\/[a-z0-9-]+){0,4}$/.test(cleanPath);

  const tempoMatch = pathname.match(/^\/tempo\/(\d+)$/);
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
    if (!isLocationSeoPath) {
      setFetchedSeoPage(null);
      return undefined;
    }
    let active = true;
    apiClient
      .get('/seo/resolve-path', { params: { path: cleanPath } })
      .then((res) => {
        if (!active) return;
        const payload = res?.data;
        setFetchedSeoPage(payload?.seo ? payload : null);
      })
      .catch(() => {
        if (active) setFetchedSeoPage(null);
      });
    return () => {
      active = false;
    };
  }, [isLocationSeoPath, cleanPath]);

  useEffect(() => {
    if (!siteSettings) return;

    const origin = window.location.origin;
    let canonicalUrl = `${origin}${cleanPath}`;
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
        title = `${activeVehicle.vehicleName}${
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
    } else if (isLocationSeoPath && fetchedSeoPage?.seo) {
      const seoMeta = fetchedSeoPage.seo;
      title = seoMeta.title || seoMeta.h1 || defaultTitle;
      description = seoMeta.description || defaultDescription;
      keywords =
        Array.isArray(seoMeta.keywords) && seoMeta.keywords.length > 0
          ? seoMeta.keywords.join(', ')
          : defaultKeywords;
      robots = fetchedSeoPage.isIndexable ? 'index, follow' : 'noindex, follow';
      canonicalUrl = `${origin}${fetchedSeoPage.canonicalPath || cleanPath}`;
      if (fetchedSeoPage.kind === 'VEHICLE' && fetchedSeoPage.vehicle) {
        const nv = normalizeVehicle(fetchedSeoPage.vehicle);
        const firstPhoto = nv.photos?.[0];
        if (firstPhoto && !firstPhoto.startsWith('data:')) {
          ogImage = resolveAssetUrl(firstPhoto);
        }
        schemas = [buildTempoSchema(nv, siteSettings, canonicalUrl, ogImage)];
      } else {
        schemas = buildLocationSeoSchemas(fetchedSeoPage, siteSettings, origin, canonicalUrl);
      }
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
    cleanPath,
    isAdminRoute,
    isLocationSeoPath,
    tempoId,
    contextVehicle,
    fetchedTempo,
    fetchedSeoPage,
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
