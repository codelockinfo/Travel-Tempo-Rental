import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowUp,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Truck,
  Twitter,
  Youtube,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { APP_CONFIG } from '../../constants/appConfig';
import { SURAT_AREAS } from '../../constants/mockData';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { ExploreOptionsFooter } from './ExploreOptionsFooter';
import { localizeDynamicText, translateVehicleType } from '../../i18n/i18n';
import { fetchNearbyAreas } from '../../services/locationService';
import { formatPhoneLink } from '../../utils/formatters';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

function resolveAssetUrl(val) {
  if (!val) return '';
  if (val.startsWith('http') || val.startsWith('data:')) return val;
  if (val.startsWith('/uploads/')) return `${BACKEND_ORIGIN}${val}`;
  return val;
}

export function Footer() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const navigate = useNavigate();
  const {
    merchant,
    vehicleTypes,
    siteSettings,
    siteSettingsLoaded,
    selectedLocation,
    selectedCity,
    googleBusinesses,
    setFilters,
    requireMerchantAuth,
  } = useAppContext();
  const [showScrollTop, setShowScrollTop] = useState(false);
  const activeCity = selectedLocation?.city || selectedCity || APP_CONFIG.defaultCity || 'Surat';
  const [nearbyAreasData, setNearbyAreasData] = useState({ city: activeCity, areas: [] });

  const brandName = siteSettings?.site_name || APP_CONFIG.appName;
  const logoUrl = resolveAssetUrl(siteSettings?.footer_logo || siteSettings?.site_logo);
  const supportPhone = siteSettings?.contact_phone?.trim() || '';
  const supportEmail = siteSettings?.contact_email?.trim() || '';
  const socialLinks = [
    { key: 'facebook_url', label: 'Facebook', url: siteSettings?.facebook_url, icon: Facebook },
    { key: 'twitter_url', label: 'Twitter (X)', url: siteSettings?.twitter_url, icon: Twitter },
    { key: 'instagram_url', label: 'Instagram', url: siteSettings?.instagram_url, icon: Instagram },
    { key: 'youtube_url', label: 'YouTube', url: siteSettings?.youtube_url, icon: Youtube },
  ].filter((item) => Boolean(item.url && item.url.trim()));

  useEffect(() => {
    const onScroll = () => {
      setShowScrollTop(window.scrollY > 80);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    let active = true;
    fetchNearbyAreas({
      city: activeCity,
      area: selectedLocation?.area || '',
      lat: selectedLocation?.latitude ?? null,
      lng: selectedLocation?.longitude ?? null,
      limit: 6,
    })
      .then((res) => {
        if (!active) return;
        const data = res?.data;
        if (data && Array.isArray(data.areas)) {
          setNearbyAreasData({
            city: data.city || activeCity,
            areas: data.areas,
          });
        }
      })
      .catch(() => {
        if (!active) return;
        setNearbyAreasData({ city: activeCity, areas: [] });
      });

    return () => {
      active = false;
    };
  }, [activeCity, selectedLocation?.area, selectedLocation?.latitude, selectedLocation?.longitude]);

  const fleetTypes = vehicleTypes.slice(0, 6);
  const serviceAreas = useMemo(() => {
    const seen = new Set();
    const result = [];
    const currentAreaLower = String(selectedLocation?.area || '').trim().toLowerCase();
    const cityLower = String(nearbyAreasData.city || activeCity || '').trim().toLowerCase();

    const addArea = (raw) => {
      const clean = String(raw || '').trim();
      if (!clean) return;
      const lower = clean.toLowerCase();
      if (lower === 'all areas' || lower === cityLower || lower === 'india' || lower === 'gujarat') {
        return;
      }
      if (/^\d{5,6}$/.test(clean) || clean.length < 3 || clean.length > 36) return;
      if (seen.has(lower)) return;
      seen.add(lower);
      result.push(clean);
    };

    for (const a of nearbyAreasData.areas || []) {
      addArea(a);
    }

    // Supplement from already-loaded Google Businesses addresses if an unlisted city has < 6 areas
    if (result.length < 6 && Array.isArray(googleBusinesses) && googleBusinesses.length > 0) {
      for (const biz of googleBusinesses) {
        const parts = String(biz.address || '')
          .split(',')
          .map((p) => p.trim())
          .filter(Boolean);
        for (const part of parts) {
          if (part.toLowerCase() === currentAreaLower) continue;
          if (/gujarat|india|\d{6}/i.test(part)) continue;
          if (/road|rd|plot|shop|floor|opp|near|nr\.|behind|complex|arcade|building|tower|mart/i.test(part)) {
            continue;
          }
          addArea(part);
          if (result.length >= 6) break;
        }
        if (result.length >= 6) break;
      }
    }

    if (result.length === 0 && cityLower === 'surat') {
      return SURAT_AREAS.filter((area) => area !== 'All Areas').slice(0, 6);
    }

    return result.slice(0, 6);
  }, [nearbyAreasData.areas, nearbyAreasData.city, activeCity, selectedLocation?.area, googleBusinesses]);

  const areasHeadingCity = nearbyAreasData.city || activeCity;

  const handleCategoryClick = (category) => {
    setFilters((prev) => ({
      ...prev,
      query: '',
      vehicleType: category,
      area: 'All Areas',
    }));
    navigate(ROUTES.NEARBY_TEMPOS);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAreaClick = (area) => {
    setFilters((prev) => ({
      ...prev,
      query: '',
      vehicleType: 'All',
      area,
    }));
    navigate(ROUTES.NEARBY_TEMPOS);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="hidden border-t border-neutral-800 bg-dark-surface text-gray-300 lg:block">
      <div className="mx-auto max-w-[var(--desktop-container-max-width)] px-6 pb-7 pt-12">
        
        <div className="mb-10 grid grid-cols-[1.55fr_0.9fr_0.95fr_0.9fr_1.2fr] gap-8">
         
          <div>
            <Link to={ROUTES.HOME} onClick={scrollToTop} className="mb-3.5 inline-flex items-center gap-2.5">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={brandName}
                  className="max-w-[260px] rounded-lg object-contain"
                />
              ) : !siteSettingsLoaded ? (
                <div className="h-10 w-36 animate-pulse rounded-lg bg-white/10" />
              ) : (
                <div className="text-base font-bold leading-tight text-white">
                  {brandName}
                </div>
              )}
            </Link>

            <p className="mb-4 max-w-[300px] text-[13px] leading-relaxed text-gray-400">
              {t('footer.description', { city: localizeDynamicText('Surat, Gujarat', lang) })}
            </p>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-gray-200">
                <ShieldCheck size={13} className="text-primary" /> {t('footer.verifiedOwners')}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-gray-200">
                <Phone size={13} className="text-primary" /> {t('footer.directCalling')}
              </span>
            </div>

            {socialLinks.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {socialLinks.map(({ key, label, url, icon: SocialIcon }) => (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    title={label}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-primary bg-primary text-secondary transition hover:border-primary hover:bg-transparent hover:text-primary"
                  >
                    <SocialIcon size={15} />
                  </a>
                ))}
              </div>
            )}
          </div>
          <div>
            <h4 className="mb-3.5 text-[13px] font-bold uppercase tracking-wider text-white">
              {t('navigation.explore')}
            </h4>
            <ul className="flex flex-col gap-2.5 text-[13px]">
              <li>
                <Link to={ROUTES.NEARBY_TEMPOS} onClick={scrollToTop} className="text-gray-400 transition hover:text-primary">
                  {t('navigation.nearbyTempos')}
                </Link>
              </li>
              <li>
                <Link to={ROUTES.MY_VEHICLES} onClick={scrollToTop} className="text-gray-400 transition hover:text-primary">
                  {t('navigation.myVehicles')}
                </Link>
              </li>
              <li>
                <Link to={ROUTES.ABOUT} onClick={scrollToTop} className="text-gray-400 transition hover:text-primary">
                  {t('navigation.aboutUs')}
                </Link>
              </li>
              <li>
                <Link to={ROUTES.BLOGS} onClick={scrollToTop} className="text-gray-400 transition hover:text-primary">
                  {t('blogs.navLabel')}
                </Link>
              </li>
              <li>
                <Link to={ROUTES.CONTACT} onClick={scrollToTop} className="text-gray-400 transition hover:text-primary">
                  {t('navigation.contactUs')}
                </Link>
              </li>
              <li>
                <Link to={ROUTES.SETTINGS} onClick={scrollToTop} className="text-gray-400 transition hover:text-primary">
                  {t('navigation.settings')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Fleet Categories */}
          <div>
            <h4 className="mb-3.5 text-[13px] font-bold uppercase tracking-wider text-white">
              {t('navigation.fleetTypes')}
            </h4>
            <ul className="flex flex-col gap-2.5 text-[13px]">
              {fleetTypes.length > 0 ? (
                fleetTypes.map((category) => (
                  <li key={category}>
                    <button
                      type="button"
                      onClick={() => handleCategoryClick(category)}
                      className="cursor-pointer border-0 bg-transparent p-0 text-left text-gray-400 transition hover:text-primary"
                    >
                      {translateVehicleType(t, category)}
                    </button>
                  </li>
                ))
              ) : (
                <li>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick('All')}
                    className="cursor-pointer border-0 bg-transparent p-0 text-left text-gray-400 transition hover:text-primary"
                  >
                    {t('footer.allTempos')}
                  </button>
                </li>
              )}
            </ul>
          </div>
          {serviceAreas.length > 0 && (
            <div>
              <h4 className="mb-3.5 text-[13px] font-bold uppercase tracking-wider text-white">
                {t('navigation.cityAreas', { city: localizeDynamicText(areasHeadingCity, lang) })}
              </h4>
              <ul className="flex flex-col gap-2.5 text-[13px]">
                {serviceAreas.map((area) => (
                  <li key={area}>
                    <button
                      type="button"
                      onClick={() => handleAreaClick(area)}
                      className="cursor-pointer border-0 bg-transparent p-0 text-left text-gray-400 transition hover:text-primary"
                    >
                      {localizeDynamicText(area, lang)}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <h4 className="mb-3.5 text-[13px] font-bold uppercase tracking-wider text-white">
              {t('navigation.supportOffice')}
            </h4>
            <ul className="flex flex-col gap-3 text-[13px]">
              {supportPhone && (
                <li>
                  <a
                    href={formatPhoneLink(supportPhone)}
                    className="inline-flex items-center gap-2.5 text-gray-300 transition hover:text-primary"
                  >
                    <Phone size={15} className="shrink-0 text-primary" />
                    <span>{supportPhone}</span>
                  </a>
                </li>
              )}
              {supportEmail && (
                <li>
                  <a
                    href={`mailto:${supportEmail}`}
                    className="inline-flex items-center gap-2.5 text-gray-300 transition hover:text-primary"
                  >
                    <Mail size={15} className="shrink-0 text-primary" />
                    <span>{supportEmail}</span>
                  </a>
                </li>
              )}
            </ul>

            <div className="mt-4 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
              {merchant ? (
                <Link
                  to={ROUTES.MY_VEHICLES}
                  onClick={scrollToTop}
                  className="flex items-center justify-between text-xs font-medium text-gray-200 hover:text-primary"
                >
                  <span className="truncate">{t('footer.partnerPrefix')} {localizeDynamicText(merchant.name, lang)}</span>
                  <span className="ml-2 shrink-0 text-primary">{t('footer.manage')}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => requireMerchantAuth(ROUTES.MY_VEHICLES, navigate)}
                  className="flex w-full cursor-pointer items-center justify-between border-0 bg-transparent p-0 text-xs font-medium text-gray-200 transition hover:text-primary"
                >
                  <span>{t('footer.ownerPortal')}</span>
                  <span className="text-primary">{t('footer.loginArrow')}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        <ExploreOptionsFooter onNavigate={scrollToTop} />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-gray-400">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              {t('footer.copyright', { year: new Date().getFullYear(), brand: brandName })}
            </span>
            {siteSettings?.show_developed_by && siteSettings?.developed_by_text && (
              <>
                <span className="text-neutral-600">•</span>
                <span>
                  {t('footer.developedBy')}{' '}
                  {siteSettings.developed_by_link ? (
                    <a
                      href={siteSettings.developed_by_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-medium text-primary hover:underline"
                    >
                      {siteSettings.developed_by_text}
                    </a>
                  ) : (
                    <span className="font-medium text-white">
                      {siteSettings.developed_by_text}
                    </span>
                  )}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-5">
            <Link to={ROUTES.PRIVACY_POLICY} onClick={scrollToTop} className="transition hover:text-white">
              {t('navigation.privacyPolicy')}
            </Link>
            <Link to={ROUTES.TERMS_CONDITIONS} onClick={scrollToTop} className="transition hover:text-white">
              {t('navigation.termsConditions')}
            </Link>
          </div>
        </div>
      </div>
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll back to top"
        title="Back to top"
        className={`fixed bottom-6 right-6 z-40 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border-2 border-white/20 bg-primary text-secondary shadow-[0_8px_22px_rgba(255,185,0,0.35)] transition-all duration-300 hover:-translate-y-1 hover:bg-primary-hover active:scale-95 ${
          showScrollTop
            ? 'pointer-events-auto translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-3 opacity-0'
        }`}
      >
        <ArrowUp size={18} strokeWidth={2.5} />
      </button>
    </footer>
  );
}