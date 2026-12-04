const { pool } = require('../config/db');
const env = require('../config/env');
const { getSiteSettings } = require('../models/siteSettingsModel');
const { getPublicVehicleById } = require('../models/vehicleModel');
const {
  listIndexableProgrammaticSitemapUrls,
  resolveDynamicPath,
} = require('../models/seoProgrammaticService');

const PUBLIC_STATIC_ROUTES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/nearby', changefreq: 'daily', priority: '0.9' },
  { path: '/search', changefreq: 'daily', priority: '0.9' },
  { path: '/blogs', changefreq: 'daily', priority: '0.8' },
  { path: '/about', changefreq: 'monthly', priority: '0.6' },
  { path: '/contact', changefreq: 'monthly', priority: '0.6' },
  { path: '/privacy-policy', changefreq: 'yearly', priority: '0.3' },
  { path: '/terms-and-conditions', changefreq: 'yearly', priority: '0.3' },
];

const NOINDEX_PREFIXES = ['/admin', '/my-vehicles', '/add-tempo', '/settings'];

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function escapeXml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function safeJsonLd(schema) {
  return JSON.stringify(schema).replace(/</g, '\\u003c');
}

function normalizePathname(rawPath = '/') {
  const clean = String(rawPath || '/').split('?')[0].split('#')[0].trim();
  if (!clean || clean === '/') return '/';
  return clean.startsWith('/') ? clean.replace(/\/+$/, '') || '/' : `/${clean}`;
}

function resolveRequestOrigin(req) {
  const explicit = typeof req.query?.origin === 'string' ? req.query.origin.trim() : '';
  if (explicit && /^https?:\/\/[^/\s]+$/i.test(explicit)) {
    return explicit.replace(/\/+$/, '');
  }

  const forwardedProto = String(req.headers['x-forwarded-proto'] || '').split(',')[0].trim();
  const forwardedHost = String(req.headers['x-forwarded-host'] || '').split(',')[0].trim();
  const host = forwardedHost || req.get('host');
  const proto = forwardedProto || req.protocol || 'http';

  if (host) {
    return `${proto}://${host}`.replace(/\/+$/, '');
  }
  return String(env.clientUrl || 'http://localhost:5173').replace(/\/+$/, '');
}

function resolveAssetUrl(origin, value) {
  if (!value || typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (/^(https?:|data:)/i.test(trimmed)) return trimmed;
  if (trimmed.startsWith('/')) return `${origin}${trimmed}`;
  return `${origin}/${trimmed}`;
}

function parseVehiclePhotos(raw) {
  let list = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }
  }
  return list.filter((item) => typeof item === 'string' && item.trim());
}

function buildBusinessSchemas(settings, origin) {
  const siteName = settings?.site_name || '';
  if (!siteName) return [];

  const logoUrl = resolveAssetUrl(origin, settings?.site_logo || settings?.share_banner);
  const sameAs = [
    settings?.facebook_url,
    settings?.twitter_url,
    settings?.instagram_url,
    settings?.linkedin_url,
    settings?.youtube_url,
  ]
    .map((u) => (typeof u === 'string' ? u.trim() : ''))
    .filter(Boolean);

  const localBusiness = {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: siteName,
    url: origin,
    ...(settings?.seo_description ? { description: settings.seo_description } : {}),
    ...(logoUrl ? { image: logoUrl } : {}),
    ...(settings?.contact_phone ? { telephone: settings.contact_phone } : {}),
    ...(settings?.contact_email ? { email: settings.contact_email } : {}),
    ...(settings?.office_address
      ? {
          address: {
            '@type': 'PostalAddress',
            streetAddress: settings.office_address,
          },
        }
      : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  const webSite = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteName,
    url: origin,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${origin}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return [localBusiness, webSite];
}

function buildTempoSchema(vehicle, settings, origin, canonicalUrl, imageUrl) {
  const locationText = [vehicle.area, vehicle.city].filter(Boolean).join(', ');
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: `${vehicle.vehicle_name}${vehicle.vehicle_capacity ? ` (${vehicle.vehicle_capacity})` : ''}`,
    serviceType: vehicle.vehicle_name,
    url: canonicalUrl,
    ...(vehicle.description ? { description: vehicle.description } : {}),
    ...(imageUrl ? { image: imageUrl } : {}),
    provider: {
      '@type': 'LocalBusiness',
      name: vehicle.owner_name || settings?.site_name || '',
      ...(vehicle.owner_mobile ? { telephone: vehicle.owner_mobile } : {}),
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

  if (vehicle.review_count > 0 && vehicle.avg_rating !== null) {
    schema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: Number(vehicle.avg_rating),
      reviewCount: Number(vehicle.review_count),
      bestRating: 5,
      worstRating: 1,
    };
  }

  return schema;
}

async function buildSeoMetadata({ pathname = '/', origin = env.clientUrl } = {}) {
  const cleanPath = normalizePathname(pathname);
  const cleanOrigin = String(origin || env.clientUrl).replace(/\/+$/, '');
  const settings = await getSiteSettings();

  const siteName = settings?.site_name || '';
  const defaultTitle = settings?.seo_title || siteName;
  const defaultDescription = settings?.seo_description || '';
  const defaultKeywords = settings?.seo_keywords || '';
  const defaultImage = resolveAssetUrl(
    cleanOrigin,
    settings?.share_banner || settings?.site_logo
  );
  const faviconUrl = resolveAssetUrl(cleanOrigin, settings?.site_favicon);
  const canonicalUrl = `${cleanOrigin}${cleanPath}`;

  const isNoIndex = NOINDEX_PREFIXES.some(
    (prefix) => cleanPath === prefix || cleanPath.startsWith(`${prefix}/`)
  );

  if (isNoIndex) {
    const isAdmin = cleanPath.startsWith('/admin');
    return {
      title: isAdmin && siteName ? `${siteName} – Admin Panel` : defaultTitle,
      description: defaultDescription,
      keywords: '',
      robots: 'noindex, nofollow',
      canonical: canonicalUrl,
      favicon: faviconUrl,
      ogType: 'website',
      ogSiteName: siteName,
      ogTitle: isAdmin && siteName ? `${siteName} – Admin Panel` : defaultTitle,
      ogDescription: defaultDescription,
      ogUrl: canonicalUrl,
      ogImage: defaultImage,
      twitterCard: defaultImage ? 'summary_large_image' : 'summary',
      schemas: [],
    };
  }

  // Dynamic Tempo Detail route (/tempo/:id)
  const tempoMatch = cleanPath.match(/^\/tempo\/(\d+)$/);
  if (tempoMatch) {
    const tempoId = Number(tempoMatch[1]);
    const vehicle = await getPublicVehicleById(tempoId);
    if (vehicle) {
      const locationText = [vehicle.area, vehicle.city].filter(Boolean).join(', ');
      const photos = parseVehiclePhotos(vehicle.vehicle_photos);
      const vehicleImage = photos[0] ? resolveAssetUrl(cleanOrigin, photos[0]) : defaultImage;

      const title = `${vehicle.vehicle_name}${vehicle.vehicle_capacity ? ` (${vehicle.vehicle_capacity})` : ''}${locationText ? ` in ${locationText}` : ''} | ${vehicle.owner_name} – ${siteName}`;

      const description = vehicle.description
        ? `${vehicle.description} Book directly with ${vehicle.owner_name}${locationText ? ` in ${locationText}` : ''}.`
        : `${vehicle.vehicle_name} (${vehicle.vehicle_capacity}) available for rent${locationText ? ` in ${locationText}` : ''} via ${siteName}.`;

      const keywords = [
        vehicle.vehicle_name,
        vehicle.vehicle_capacity,
        vehicle.area,
        vehicle.city,
        vehicle.owner_name,
        siteName,
      ]
        .filter(Boolean)
        .join(', ');

      const vehicleSlug = vehicle.slug ? `/${vehicle.slug}` : `/tempo/${vehicle.id}`;
      const vehicleCanonical = `${cleanOrigin}${vehicleSlug}`;
      return {
        title,
        description,
        keywords,
        robots: 'index, follow',
        canonical: vehicleCanonical,
        favicon: faviconUrl,
        ogType: 'website',
        ogSiteName: siteName,
        ogTitle: title,
        ogDescription: description,
        ogUrl: vehicleCanonical,
        ogImage: vehicleImage,
        twitterCard: vehicleImage ? 'summary_large_image' : 'summary',
        schemas: [buildTempoSchema(vehicle, settings, cleanOrigin, vehicleCanonical, vehicleImage)],
      };
    }
  }

  // Programmatic Location & Vehicle SEO Resolution
  const programmatic = await resolveDynamicPath(cleanPath);
  if (
    programmatic?.kind &&
    !['HOME', 'RESERVED', 'NOT_FOUND', 'REDIRECT'].includes(programmatic.kind) &&
    programmatic.seo
  ) {
    const canonicalProgUrl = `${cleanOrigin}${programmatic.canonicalPath || cleanPath}`;
    const breadcrumbItems = [
      { '@type': 'ListItem', position: 1, name: 'Home', item: `${cleanOrigin}/` },
      ...(programmatic.breadcrumbs || []).map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 2,
        name: b.name,
        item: `${cleanOrigin}${b.url}`,
      })),
    ];

    return {
      title: programmatic.seo.title || defaultTitle,
      description: programmatic.seo.description || defaultDescription,
      keywords: Array.isArray(programmatic.seo.keywords)
        ? programmatic.seo.keywords.join(', ')
        : defaultKeywords,
      robots: programmatic.isIndexable ? 'index, follow' : 'noindex, follow',
      canonical: canonicalProgUrl,
      favicon: faviconUrl,
      ogType: 'website',
      ogSiteName: siteName,
      ogTitle: programmatic.seo.title || programmatic.seo.h1 || defaultTitle,
      ogDescription: programmatic.seo.description || defaultDescription,
      ogUrl: canonicalProgUrl,
      ogImage: defaultImage,
      twitterCard: defaultImage ? 'summary_large_image' : 'summary',
      schemas: [
        {
          '@context': 'https://schema.org',
          '@type': 'BreadcrumbList',
          itemListElement: breadcrumbItems,
        },
        {
          '@context': 'https://schema.org',
          '@type': 'Service',
          name: programmatic.seo.h1,
          serviceType: programmatic.vehicleType?.name || 'Tempo & Vehicle Rental',
          description: programmatic.seo.description || '',
          areaServed: {
            '@type': 'Place',
            name: [
              programmatic.location?.area?.name,
              programmatic.location?.city?.name,
              programmatic.location?.state?.name,
            ]
              .filter(Boolean)
              .join(', '),
          },
          offers: {
            '@type': 'AggregateOffer',
            offerCount: programmatic.listingCount || 0,
          },
        },
      ],
    };
  }

  // Route-specific dynamic titles & descriptions derived from site_settings
  const routeOverrides = {
    '/nearby': {
      title: siteName ? `Nearby Tempos | ${siteName}` : defaultTitle,
      description: defaultDescription,
    },
    '/search': {
      title: siteName ? `Search & Filter Tempos | ${siteName}` : defaultTitle,
      description: defaultDescription,
    },
    '/about': {
      title: siteName ? `About Us | ${siteName}` : defaultTitle,
      description: defaultDescription,
    },
    '/contact': {
      title: siteName ? `Contact Us | ${siteName}` : defaultTitle,
      description: [
        defaultDescription,
        settings?.contact_phone ? `Call: ${settings.contact_phone}` : '',
        settings?.office_address ? `Office: ${settings.office_address}` : '',
      ]
        .filter(Boolean)
        .join(' '),
    },
    '/privacy-policy': {
      title: siteName ? `Privacy Policy | ${siteName}` : defaultTitle,
      description: defaultDescription,
    },
    '/terms-and-conditions': {
      title: siteName ? `Terms & Conditions | ${siteName}` : defaultTitle,
      description: defaultDescription,
    },
  };

  const override = routeOverrides[cleanPath] || {};
  const title = override.title || defaultTitle;
  const description = override.description || defaultDescription;

  return {
    title,
    description,
    keywords: defaultKeywords,
    robots: 'index, follow',
    canonical: canonicalUrl,
    favicon: faviconUrl,
    ogType: 'website',
    ogSiteName: siteName,
    ogTitle: title,
    ogDescription: description,
    ogUrl: canonicalUrl,
    ogImage: defaultImage,
    twitterCard: defaultImage ? 'summary_large_image' : 'summary',
    schemas: cleanPath === '/' ? buildBusinessSchemas(settings, cleanOrigin) : [],
  };
}

function renderSeoHeadHtml(seo) {
  const tags = [
    `<title>${escapeHtml(seo.title)}</title>`,
    seo.description ? `<meta name="description" content="${escapeHtml(seo.description)}" />` : '',
    seo.keywords ? `<meta name="keywords" content="${escapeHtml(seo.keywords)}" />` : '',
    `<meta name="robots" content="${escapeHtml(seo.robots)}" />`,
    '<meta name="theme-color" content="#FFB900" />',
    `<link rel="canonical" href="${escapeHtml(seo.canonical)}" />`,
    seo.favicon ? `<link rel="icon" href="${escapeHtml(seo.favicon)}" />` : '',
    `<meta property="og:type" content="${escapeHtml(seo.ogType)}" />`,
    seo.ogSiteName ? `<meta property="og:site_name" content="${escapeHtml(seo.ogSiteName)}" />` : '',
    seo.ogTitle ? `<meta property="og:title" content="${escapeHtml(seo.ogTitle)}" />` : '',
    seo.ogDescription
      ? `<meta property="og:description" content="${escapeHtml(seo.ogDescription)}" />`
      : '',
    `<meta property="og:url" content="${escapeHtml(seo.ogUrl)}" />`,
    seo.ogImage ? `<meta property="og:image" content="${escapeHtml(seo.ogImage)}" />` : '',
    `<meta name="twitter:card" content="${escapeHtml(seo.twitterCard)}" />`,
    seo.ogTitle ? `<meta name="twitter:title" content="${escapeHtml(seo.ogTitle)}" />` : '',
    seo.ogDescription
      ? `<meta name="twitter:description" content="${escapeHtml(seo.ogDescription)}" />`
      : '',
    seo.ogImage ? `<meta name="twitter:image" content="${escapeHtml(seo.ogImage)}" />` : '',
    ...(seo.schemas || []).map(
      (schema) => `<script type="application/ld+json">${safeJsonLd(schema)}</script>`
    ),
  ].filter(Boolean);

  return tags.join('\n    ');
}

function injectSeoIntoHtml(html, seo) {
  const headHtml = renderSeoHeadHtml(seo);
  const markerRegex = /<!--\s*SEO_HEAD_START\s*-->[\s\S]*?<!--\s*SEO_HEAD_END\s*-->/;
  if (markerRegex.test(html)) {
    return html.replace(
      markerRegex,
      `<!-- SEO_HEAD_START -->\n    ${headHtml}\n    <!-- SEO_HEAD_END -->`
    );
  }
  return html.replace('</head>', `    ${headHtml}\n  </head>`);
}

function generateRobotsTxt(origin) {
  const cleanOrigin = String(origin || env.clientUrl).replace(/\/+$/, '');
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /admin',
    'Disallow: /api',
    'Disallow: /my-vehicles',
    'Disallow: /add-tempo',
    'Disallow: /settings',
    '',
    `Sitemap: ${cleanOrigin}/sitemap.xml`,
    '',
  ].join('\n');
}

async function generateSitemapXml(origin) {
  const cleanOrigin = String(origin || env.clientUrl).replace(/\/+$/, '');
  const todayIso = new Date().toISOString().split('T')[0];

  const [vehicleRows] = await pool.query(
    `SELECT v.id, v.slug, v.updated_at
     FROM vehicles v
     INNER JOIN merchants m ON m.id = v.merchant_id
     WHERE v.status = 'active' AND m.status = 'active'
     ORDER BY v.updated_at DESC, v.id DESC`
  );

  const [blogRows] = await pool.query(
    `SELECT slug, updated_at, published_at
     FROM blogs
     WHERE status = 'Published' AND published_at <= NOW()
     ORDER BY published_at DESC`
  );

  const programmaticSitemapUrls = await listIndexableProgrammaticSitemapUrls();

  const staticEntries = PUBLIC_STATIC_ROUTES.map((route) => {
    const loc = route.path === '/' ? `${cleanOrigin}/` : `${cleanOrigin}${route.path}`;
    return [
      '  <url>',
      `    <loc>${escapeXml(loc)}</loc>`,
      `    <lastmod>${todayIso}</lastmod>`,
      `    <changefreq>${route.changefreq}</changefreq>`,
      `    <priority>${route.priority}</priority>`,
      '  </url>',
    ].join('\n');
  });

  const vehicleEntries = vehicleRows.map((row) => {
    const lastMod = row.updated_at
      ? new Date(row.updated_at).toISOString().split('T')[0]
      : todayIso;
    const vehiclePath = row.slug ? `/${row.slug}` : `/tempo/${row.id}`;
    return [
      '  <url>',
      `    <loc>${escapeXml(`${cleanOrigin}${vehiclePath}`)}</loc>`,
      `    <lastmod>${lastMod}</lastmod>`,
      '    <changefreq>weekly</changefreq>',
      '    <priority>0.8</priority>',
      '  </url>',
    ].join('\n');
  });

  const blogEntries = blogRows.map((row) => {
    const dateVal = row.updated_at || row.published_at;
    const lastMod = dateVal ? new Date(dateVal).toISOString().split('T')[0] : todayIso;
    return [
      '  <url>',
      `    <loc>${escapeXml(`${cleanOrigin}/blog/${row.slug}`)}</loc>`,
      `    <lastmod>${lastMod}</lastmod>`,
      '    <changefreq>weekly</changefreq>',
      '    <priority>0.75</priority>',
      '  </url>',
    ].join('\n');
  });

  const seoLandingEntries = programmaticSitemapUrls.map((row) => {
    const lastMod = row.updated_at
      ? new Date(row.updated_at).toISOString().split('T')[0]
      : todayIso;
    return [
      '  <url>',
      `    <loc>${escapeXml(`${cleanOrigin}${row.url_path}`)}</loc>`,
      `    <lastmod>${lastMod}</lastmod>`,
      '    <changefreq>weekly</changefreq>',
      `    <priority>${row.priority || '0.80'}</priority>`,
      '  </url>',
    ].join('\n');
  });

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...staticEntries,
    ...vehicleEntries,
    ...blogEntries,
    ...seoLandingEntries,
    '</urlset>',
    '',
  ].join('\n');
}

module.exports = {
  buildSeoMetadata,
  renderSeoHeadHtml,
  injectSeoIntoHtml,
  generateRobotsTxt,
  generateSitemapXml,
  resolveRequestOrigin,
};
