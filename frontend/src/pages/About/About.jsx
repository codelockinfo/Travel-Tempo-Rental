import {
  CheckCircle2,
  MapPin,
  PhoneCall,
  Plus,
  Search,
  ShieldCheck,
  Sparkles,
  Truck,
  Users,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { PageContainer } from '../../components/layout/PageContainer';
import { APP_CONFIG } from '../../constants/appConfig';
import { VEHICLE_IMAGES } from '../../constants/images';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';

const STAND_FOR_ITEMS = [
  {
    icon: PhoneCall,
    titleKey: 'about.v1Title',
    descKey: 'about.v1Desc',
    delayClass: '',
  },
  {
    icon: ShieldCheck,
    titleKey: 'about.v2Title',
    descKey: 'about.v2Desc',
    delayClass: '[animation-delay:100ms]',
  },
  {
    icon: Users,
    titleKey: 'about.v3Title',
    descKey: 'about.v3Desc',
    delayClass: '[animation-delay:200ms]',
  },
  {
    icon: Truck,
    titleKey: 'about.v4Title',
    descKey: 'about.v4Desc',
    delayClass: '[animation-delay:300ms]',
  },
];

const DUAL_POINT_KEYS = ['about.p1', 'about.p2', 'about.p3'];

export function About() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { requireMerchantAuth } = useAppContext();

  return (
    <PageContainer title={t('info.aboutTitle')}>
      <Breadcrumb items={[{ label: t('info.aboutTitle') }]} />

      <section className="mb-6 rounded-3xl border-t-4 border-primary bg-gradient-to-br from-dark-surface to-[#232730] px-5 py-6 text-white shadow-sm lg:px-9 lg:py-8">
        <span className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-[11px] font-semibold text-primary">
          <MapPin size={13} /> {APP_CONFIG.defaultCity}, Gujarat
        </span>
        <h1 className="text-2xl font-bold leading-snug text-white lg:text-4xl">
          {t('about.headingPrefix')} <span className="text-primary">{t('common.appName')}</span>
        </h1>
        <p className="mt-1.5 max-w-[600px] text-xs leading-relaxed text-gray-300 lg:text-sm">
          {t('about.bannerSubtitle', { city: APP_CONFIG.defaultCity })}
        </p>
      </section>
      <section className="mb-6 rounded-3xl border border-border-light bg-white p-5 shadow-sm lg:p-8">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-10">
          <div className="relative">
            <div className="aspect-[16/10] overflow-hidden rounded-2xl border-[3px] border-primary shadow-md">
              <img
                src={VEHICLE_IMAGES.traveller}
                alt={t('common.appName')}
                className="h-full w-full object-cover"
              />
            </div>
            <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-secondary px-3.5 py-1.5 text-[11px] font-semibold text-white lg:absolute lg:-bottom-3.5 lg:left-4 lg:mt-0">
              <span className="h-2 w-2 rounded-full bg-primary" />
              {t('about.directOwnerNetwork')}
            </span>
          </div>

          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-[11px] font-semibold text-secondary">
              <Sparkles size={13} className="text-primary-hover" /> {t('about.whoWeAre')}
            </span>
            <h2 className="mt-2.5 text-xl font-bold leading-snug text-secondary lg:text-2xl">
              {t('about.builtForSimple')}
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-gray-700 lg:text-sm">
              {t('about.whoDesc1', {
                appName: t('common.appName'),
                tagline: t('common.tagline'),
                city: APP_CONFIG.defaultCity,
              })}
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-muted lg:text-sm">
              {t('about.whoDesc2')}
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Button
                variant="primary"
                size="md"
                icon={<Search size={15} />}
                onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}
              >
                {t('info.browseTempos')}
              </Button>
              <Button
                variant="outline"
                size="md"
                icon={<Plus size={15} />}
                onClick={() => requireMerchantAuth(ROUTES.ADD_TEMPO, navigate)}
              >
                {t('about.addYourTempoBtn')}
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: What We Stand For */}
      <section className="mb-6 rounded-3xl bg-dark-surface px-5 py-7 text-white shadow-sm lg:px-8 lg:py-9">
        <div className="mb-6 flex flex-col justify-between gap-2 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-[11px] font-semibold text-primary">
              {t('about.ourCoreValues')}
            </span>
            <h2 className="mt-2 text-xl font-bold text-white lg:text-2xl">
              {t('about.whatWeStandFor')}
            </h2>
          </div>
          <p className="max-w-[420px] text-xs leading-relaxed text-gray-400">
            {t('about.valuesSubtitle', { appName: t('common.appName') })}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STAND_FOR_ITEMS.map((item) => {
            const IconComponent = item.icon;
            return (
              <div
                key={item.titleKey}
                className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-5 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary hover:bg-white/10 animate-fade-slide-up ${item.delayClass}`}
              >
                <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-300 ease-out group-hover:scale-x-100" />
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-primary group-hover:text-secondary">
                  <IconComponent size={19} />
                </div>
                <h3 className="text-sm font-bold text-white">{t(item.titleKey)}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gray-300">
                  {t(item.descKey)}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 3: Text with Image (For Both Customers & Owners) */}
      <section className="rounded-3xl border border-border-light bg-white p-5 shadow-sm lg:p-8">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-10">
          <div className="order-2 lg:order-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-[11px] font-semibold text-secondary">
              <Truck size={13} className="text-primary-hover" /> {t('about.builtForCity', { city: APP_CONFIG.defaultCity })}
            </span>
            <h2 className="mt-2.5 text-xl font-bold leading-snug text-secondary lg:text-2xl">
              {t('about.helpfulTitle')}
            </h2>
            <p className="mt-2.5 text-xs leading-relaxed text-muted lg:text-sm">
              {t('about.helpfulDesc', { appName: t('common.appName') })}
            </p>

            <ul className="mt-4 flex flex-col gap-2.5">
              {DUAL_POINT_KEYS.map((pointKey) => (
                <li
                  key={pointKey}
                  className="flex items-start gap-2.5 rounded-xl bg-body-bg px-3.5 py-2.5 text-xs leading-relaxed text-gray-700 lg:text-[13px]"
                >
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-primary-hover" />
                  <span>{t(pointKey)}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Button
                variant="secondary"
                size="md"
                onClick={() => navigate(ROUTES.CONTACT)}
              >
                {t('navigation.contactUs')}
              </Button>
              <Button
                variant="outline"
                size="md"
                onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}
              >
                {t('info.browseTempos')}
              </Button>
            </div>
          </div>

          <div className="order-1 aspect-[16/10] overflow-hidden rounded-2xl border border-border-light bg-gray-100 shadow-sm lg:order-2">
            <img
              src={VEHICLE_IMAGES.pickup}
              alt="Commercial Pickup and Goods Tempo in Surat"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </section>
    </PageContainer>
  );
}
