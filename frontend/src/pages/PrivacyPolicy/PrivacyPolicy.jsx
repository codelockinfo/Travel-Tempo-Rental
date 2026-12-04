import {
  CheckCircle2,
  Database,
  Lock,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
  ShieldCheck,
  SlidersHorizontal,
  Truck,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { PageContainer } from '../../components/layout/PageContainer';
import { APP_CONFIG } from '../../constants/appConfig';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { formatPhoneLink } from '../../utils/formatters';

const HIGHLIGHT_CARDS = [
  {
    icon: CheckCircle2,
    titleKey: 'privacy.highlights.directTitle',
    descKey: 'privacy.highlights.directDesc',
    delayClass: '',
  },
  {
    icon: Lock,
    titleKey: 'privacy.highlights.noPayTitle',
    descKey: 'privacy.highlights.noPayDesc',
    delayClass: '[animation-delay:110ms]',
  },
  {
    icon: SlidersHorizontal,
    titleKey: 'privacy.highlights.controlTitle',
    descKey: 'privacy.highlights.controlDesc',
    delayClass: '[animation-delay:220ms]',
  },
];

const POLICY_SECTIONS = [
  {
    icon: Users,
    titleKey: 'privacy.sections.s1Title',
    descKey: 'privacy.sections.s1Desc',
    pointKeys: ['privacy.sections.s1P1', 'privacy.sections.s1P2'],
  },
  {
    icon: Database,
    titleKey: 'privacy.sections.s2Title',
    descKey: 'privacy.sections.s2Desc',
    pointKeys: [
      'privacy.sections.s2P1',
      'privacy.sections.s2P2',
      'privacy.sections.s2P3',
    ],
  },
  {
    icon: PhoneCall,
    titleKey: 'privacy.sections.s3Title',
    descKey: 'privacy.sections.s3Desc',
    pointKeys: [
      'privacy.sections.s3P1',
      'privacy.sections.s3P2',
      'privacy.sections.s3P3',
    ],
  },
  {
    icon: Lock,
    titleKey: 'privacy.sections.s4Title',
    descKey: 'privacy.sections.s4Desc',
    pointKeys: [
      'privacy.sections.s4P1',
      'privacy.sections.s4P2',
      'privacy.sections.s4P3',
    ],
  },
  {
    icon: SlidersHorizontal,
    titleKey: 'privacy.sections.s5Title',
    descKey: 'privacy.sections.s5Desc',
    pointKeys: [
      'privacy.sections.s5P1',
      'privacy.sections.s5P2',
      'privacy.sections.s5P3',
    ],
  },
];

export function PrivacyPolicy() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { siteSettings } = useAppContext();
  const officeAddress = siteSettings?.office_address?.trim() || '';
  const supportPhone = siteSettings?.contact_phone?.trim() || '';
  const supportEmail = siteSettings?.contact_email?.trim() || '';

  return (
    <PageContainer title={t('settings.privacyPolicy')}>
      <Breadcrumb items={[{ label: t('settings.privacyPolicy') }]} />

      {/* Header Banner */}
      <section className="mb-5 rounded-3xl border-t-4 border-primary bg-gradient-to-br from-dark-surface to-[#232730] px-5 py-6 text-white shadow-sm lg:px-8 lg:py-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-[11px] font-semibold text-primary">
              <ShieldCheck size={13} /> {t('legal.trustedNetwork')}
            </span>
            <h1 className="text-2xl font-bold leading-snug text-white lg:text-3xl">
              {t('settings.privacyPolicy')}
            </h1>
            <p className="mt-1.5 max-w-[660px] text-xs leading-relaxed text-gray-300 lg:text-sm">
              {t('legal.privacyBannerDesc', {
                appName: APP_CONFIG.appName,
                city: APP_CONFIG.defaultCity,
              })}
            </p>
          </div>

          <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-gray-200">
            <Truck size={16} className="text-primary" />
            <span>{t('legal.lastUpdated')}</span>
          </div>
        </div>
      </section>

      {/* Quick Highlights */}
      <section className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
        {HIGHLIGHT_CARDS.map((card) => {
          const IconComponent = card.icon;
          return (
            <div
              key={card.titleKey}
              className={`group relative overflow-hidden rounded-2xl border border-border-light bg-white p-4 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary hover:shadow-lg animate-fade-slide-up ${card.delayClass}`}
            >
              <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-300 ease-out group-hover:scale-x-100" />
              <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-secondary transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-primary">
                <IconComponent size={18} />
              </div>
              <h2 className="text-[13px] font-bold text-secondary">{t(card.titleKey)}</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">{t(card.descKey)}</p>
            </div>
          );
        })}
      </section>

      {/* Policy Sections */}
      <div className="flex flex-col gap-3.5">
        {POLICY_SECTIONS.map((section) => {
          const IconComponent = section.icon;
          return (
            <section
              key={section.titleKey}
              className="rounded-2xl border border-border-light bg-white p-4 shadow-sm lg:p-6"
            >
              <div className="mb-2.5 flex items-center gap-2.5">
                <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-secondary">
                  <IconComponent size={18} />
                </div>
                <h2 className="text-[15px] font-bold text-secondary lg:text-base">
                  {t(section.titleKey)}
                </h2>
              </div>

              <p className="mb-3 text-xs leading-relaxed text-gray-700 lg:text-[13px]">
                {t(section.descKey)}
              </p>

              <ul className="flex flex-col gap-2">
                {section.pointKeys.map((pointKey) => (
                  <li
                    key={pointKey}
                    className="flex items-start gap-2 rounded-xl bg-body-bg px-3 py-2 text-xs leading-relaxed text-gray-700 lg:text-[13px]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{t(pointKey)}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>

      {/* Contact & Support Box */}
      <section className="mt-5 rounded-3xl border border-border-light bg-white p-5 shadow-sm lg:flex lg:items-center lg:justify-between lg:gap-6 lg:p-6">
        <div>
          <h2 className="text-base font-bold text-secondary">
            {t('privacy.ctaTitle')}
          </h2>
          <p className="mt-1 text-xs text-muted lg:text-[13px]">
            {t('privacy.ctaDesc', { city: APP_CONFIG.defaultCity })}
          </p>
          {(officeAddress || supportPhone || supportEmail) && (
            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-secondary">
              {officeAddress && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={14} className="text-primary" />
                  {officeAddress}
                </span>
              )}
              {supportPhone && (
                <a
                  href={formatPhoneLink(supportPhone)}
                  className="inline-flex items-center gap-1.5 font-semibold hover:text-primary-hover"
                >
                  <Phone size={14} className="text-primary" />
                  {supportPhone}
                </a>
              )}
              {supportEmail && (
                <a
                  href={`mailto:${supportEmail}`}
                  className="inline-flex items-center gap-1.5 font-semibold hover:text-primary-hover"
                >
                  <Mail size={14} className="text-primary" />
                  {supportEmail}
                </a>
              )}
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2.5 lg:mt-0 lg:shrink-0">
          <Button
            variant="primary"
            size="md"
            onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}
          >
            {t('common.browseTempos')}
          </Button>
          <Button
            variant="outline"
            size="md"
            onClick={() => navigate(ROUTES.MY_VEHICLES)}
          >
            {t('navigation.myVehicles')}
          </Button>
        </div>
      </section>
    </PageContainer>
  );
}
