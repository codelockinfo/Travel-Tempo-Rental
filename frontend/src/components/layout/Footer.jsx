import { useEffect, useState } from 'react';
import {
  ArrowUp,
  CheckCircle2,
  Clock,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Plus,
  Search,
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
import { formatPhoneLink } from '../../utils/formatters';
import { Button } from '../common/Button';

const SUPPORT_PHONE = '+91 98765 43210';
const SUPPORT_EMAIL = 'support@happytraveller.in';
const OFFICE_ADDRESS = 'Adajan, Surat, Gujarat 395009';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

function resolveAssetUrl(val) {
  if (!val) return '';
  if (val.startsWith('http') || val.startsWith('data:')) return val;
  if (val.startsWith('/uploads/')) return `${BACKEND_ORIGIN}${val}`;
  return val;
}

export function Footer() {
  const navigate = useNavigate();
  const { merchant, vehicleTypes, siteSettings, setFilters, requireMerchantAuth } = useAppContext();
  const [showScrollTop, setShowScrollTop] = useState(false);

  const brandName = siteSettings?.site_name || APP_CONFIG.appName;
  const logoUrl = resolveAssetUrl(siteSettings?.site_logo);
  const supportPhone = siteSettings?.contact_phone || SUPPORT_PHONE;
  const supportEmail = siteSettings?.contact_email || SUPPORT_EMAIL;
  const officeAddress = siteSettings?.office_address || OFFICE_ADDRESS;
  const socialLinks = [
    { key: 'facebook_url', label: 'Facebook', url: siteSettings?.facebook_url, icon: Facebook },
    { key: 'twitter_url', label: 'Twitter (X)', url: siteSettings?.twitter_url, icon: Twitter },
    { key: 'instagram_url', label: 'Instagram', url: siteSettings?.instagram_url, icon: Instagram },
    { key: 'linkedin_url', label: 'LinkedIn', url: siteSettings?.linkedin_url, icon: Linkedin },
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

  const fleetTypes = vehicleTypes.slice(0, 6);
  const serviceAreas = SURAT_AREAS.filter((area) => area !== 'All Areas');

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
    navigate(ROUTES.SEARCH_FILTER);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="hidden border-t border-neutral-800 bg-dark-surface text-gray-300 lg:block">
      <div className="mx-auto max-w-[var(--desktop-container-max-width)] px-6 pb-7 pt-12">
        {/* Top CTA Strip */}
        <div className="mb-10 flex items-center justify-between gap-6 rounded-3xl border border-white/10 bg-gradient-to-r from-[#1D2026] via-[#22262E] to-[#2A2618] px-8 py-6 shadow-md">
          <div>
            <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-[11px] font-semibold text-primary">
              <CheckCircle2 size={13} /> Zero Brokerage · Direct Owner Contact
            </span>
            <h3 className="text-xl font-bold text-white">
              Need a Tempo in {APP_CONFIG.defaultCity} or Own One?
            </h3>
            <p className="mt-1 text-[13px] text-gray-400">
              Browse verified local carriers nearby or list your tempo to receive direct customer calls.
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <Button
              variant="primary"
              size="md"
              icon={<Search size={15} />}
              onClick={() => {
                navigate(ROUTES.NEARBY_TEMPOS);
                scrollToTop();
              }}
            >
              Find Nearby Tempo
            </Button>
            <button
              type="button"
              onClick={() => requireMerchantAuth(ROUTES.ADD_TEMPO, navigate)}
              className="inline-flex h-[42px] cursor-pointer items-center justify-center gap-2 rounded-full border-[1.5px] border-white/20 bg-white/5 px-[18px] text-[13px] font-semibold whitespace-nowrap text-white transition hover:border-primary hover:text-primary active:scale-[0.98]"
            >
              <Plus size={15} />
              <span>Add Your Tempo</span>
            </button>
          </div>
        </div>

        {/* Main Footer Columns */}
        <div className="mb-10 grid grid-cols-[1.55fr_0.9fr_0.95fr_0.9fr_1.2fr] gap-8">
          {/* Brand & Trust */}
          <div>
            <Link to={ROUTES.HOME} onClick={scrollToTop} className="mb-3.5 inline-flex items-center gap-2.5">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={brandName}
                  className="h-10 max-w-[160px] rounded-lg object-contain"
                />
              ) : (
                <>
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-secondary shadow-sm">
                    <Truck size={22} />
                  </div>
                  <div>
                    <div className="text-base font-bold leading-tight text-white">
                      {brandName}
                    </div>
                    <div className="text-[11px] text-gray-400">{APP_CONFIG.tagline}</div>
                  </div>
                </>
              )}
            </Link>

            <p className="mb-4 max-w-[300px] text-[13px] leading-relaxed text-gray-400">
              Book verified local Mini Tempos, Tata Ace, 12–17 Ft carriers, and luxury Tempo Travellers across Surat, Gujarat with direct owner calling.
            </p>

            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-gray-200">
                <ShieldCheck size={13} className="text-primary" /> Verified Owners
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] font-medium text-gray-200">
                <Phone size={13} className="text-primary" /> Direct Calling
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
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/5 text-gray-300 transition hover:border-primary hover:bg-primary hover:text-secondary"
                  >
                    <SocialIcon size={15} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Explore */}
          <div>
            <h4 className="mb-3.5 text-[13px] font-bold uppercase tracking-wider text-white">
              Explore
            </h4>
            <ul className="flex flex-col gap-2.5 text-[13px]">
              <li>
                <Link to={ROUTES.HOME} onClick={scrollToTop} className="text-gray-400 transition hover:text-primary">
                  Home
                </Link>
              </li>
              <li>
                <Link to={ROUTES.NEARBY_TEMPOS} onClick={scrollToTop} className="text-gray-400 transition hover:text-primary">
                  Nearby Tempos
                </Link>
              </li>
              <li>
                <Link to={ROUTES.SEARCH_FILTER} onClick={scrollToTop} className="text-gray-400 transition hover:text-primary">
                  Search &amp; Filter
                </Link>
              </li>
              <li>
                <Link to={ROUTES.REVIEWS} onClick={scrollToTop} className="text-gray-400 transition hover:text-primary">
                  Customer Reviews
                </Link>
              </li>
              <li>
                <Link to={ROUTES.MY_VEHICLES} onClick={scrollToTop} className="text-gray-400 transition hover:text-primary">
                  My Vehicles
                </Link>
              </li>
              <li>
                <Link to={ROUTES.ABOUT} onClick={scrollToTop} className="text-gray-400 transition hover:text-primary">
                  About Us
                </Link>
              </li>
              <li>
                <Link to={ROUTES.CONTACT} onClick={scrollToTop} className="text-gray-400 transition hover:text-primary">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link to={ROUTES.SETTINGS} onClick={scrollToTop} className="text-gray-400 transition hover:text-primary">
                  Settings &amp; Info
                </Link>
              </li>
            </ul>
          </div>

          {/* Fleet Categories */}
          <div>
            <h4 className="mb-3.5 text-[13px] font-bold uppercase tracking-wider text-white">
              Fleet Types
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
                      {category}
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
                    All Tempos
                  </button>
                </li>
              )}
            </ul>
          </div>

          {/* Service Areas */}
          <div>
            <h4 className="mb-3.5 text-[13px] font-bold uppercase tracking-wider text-white">
              Surat Areas
            </h4>
            <ul className="flex flex-col gap-2.5 text-[13px]">
              {serviceAreas.map((area) => (
                <li key={area}>
                  <button
                    type="button"
                    onClick={() => handleAreaClick(area)}
                    className="cursor-pointer border-0 bg-transparent p-0 text-left text-gray-400 transition hover:text-primary"
                  >
                    {area}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact & Merchant Partner */}
          <div>
            <h4 className="mb-3.5 text-[13px] font-bold uppercase tracking-wider text-white">
              Support &amp; Office
            </h4>
            <ul className="flex flex-col gap-3 text-[13px]">
              <li className="flex items-start gap-2.5 text-gray-400">
                <MapPin size={15} className="mt-0.5 shrink-0 text-primary" />
                <span>{officeAddress}</span>
              </li>
              <li>
                <a
                  href={formatPhoneLink(supportPhone)}
                  className="inline-flex items-center gap-2.5 text-gray-300 transition hover:text-primary"
                >
                  <Phone size={15} className="shrink-0 text-primary" />
                  <span>{supportPhone}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${supportEmail}`}
                  className="inline-flex items-center gap-2.5 text-gray-300 transition hover:text-primary"
                >
                  <Mail size={15} className="shrink-0 text-primary" />
                  <span>{supportEmail}</span>
                </a>
              </li>
              <li className="flex items-center gap-2.5 text-gray-400">
                <Clock size={15} className="shrink-0 text-primary" />
                <span>Daily: 6:00 AM – 11:00 PM</span>
              </li>
            </ul>

            <div className="mt-4 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2.5">
              {merchant ? (
                <Link
                  to={ROUTES.MY_VEHICLES}
                  onClick={scrollToTop}
                  className="flex items-center justify-between text-xs font-medium text-gray-200 hover:text-primary"
                >
                  <span className="truncate">Partner: {merchant.name}</span>
                  <span className="ml-2 shrink-0 text-primary">Manage →</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={() => requireMerchantAuth(ROUTES.MY_VEHICLES, navigate)}
                  className="flex w-full cursor-pointer items-center justify-between border-0 bg-transparent p-0 text-xs font-medium text-gray-200 transition hover:text-primary"
                >
                  <span>Tempo Owner Portal</span>
                  <span className="text-primary">Login →</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-gray-400">
          <div className="flex flex-wrap items-center gap-3">
            <span>
              © {new Date().getFullYear()} {brandName}. All rights reserved.
            </span>
            {siteSettings?.show_developed_by && siteSettings?.developed_by_text && (
              <>
                <span className="text-neutral-600">•</span>
                <span>
                  Developed by{' '}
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
              Privacy Policy
            </Link>
            <Link to={ROUTES.TERMS_CONDITIONS} onClick={scrollToTop} className="transition hover:text-white">
              Terms &amp; Conditions
            </Link>
          </div>
        </div>
      </div>

      {/* Floating Round Back-to-Top Button */}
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
