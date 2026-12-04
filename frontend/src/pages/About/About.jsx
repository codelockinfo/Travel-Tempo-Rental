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
    title: 'Zero Brokerage',
    description:
      'Renters call tempo owners directly — no middlemen, no hidden booking charges.',
    delayClass: '',
  },
  {
    icon: ShieldCheck,
    title: 'Honest & Verified Fleet',
    description:
      'Every listing includes real vehicle photos, capacity, Surat area, and customer ratings.',
    delayClass: '[animation-delay:100ms]',
  },
  {
    icon: Users,
    title: 'Owner Empowerment',
    description:
      'Local drivers and tempo owners keep 100% of their trip earnings and full control.',
    delayClass: '[animation-delay:200ms]',
  },
  {
    icon: Truck,
    title: 'Every Tempo Size',
    description:
      'From Mini Tempos and Tata Ace for shifting to 17 Ft carriers and Tempo Travellers.',
    delayClass: '[animation-delay:300ms]',
  },
];

const DUAL_POINTS = [
  'Find tempos nearby in Adajan, Udhna, Varachha, Katargam, Vesu & Piplod.',
  'Agree on pickup time and fair rent directly with the vehicle owner.',
  'Tempo owners can list vehicles in minutes and pause availability anytime.',
];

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
          About <span className="text-primary">{APP_CONFIG.appName}</span>
        </h1>
        <p className="mt-1.5 max-w-[600px] text-xs leading-relaxed text-gray-300 lg:text-sm">
          Making local tempo rentals simple, direct, and commission-free for everyone in {APP_CONFIG.defaultCity}.
        </p>
      </section>
      <section className="mb-6 rounded-3xl border border-border-light bg-white p-5 shadow-sm lg:p-8">
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-10">
          <div className="relative">
            <div className="aspect-[16/10] overflow-hidden rounded-2xl border-[3px] border-primary shadow-md">
              <img
                src={VEHICLE_IMAGES.traveller}
                alt="Happy Traveller Surat Tempo Fleet"
                className="h-full w-full object-cover"
              />
            </div>
            <span className="mt-3 inline-flex items-center gap-2 rounded-full bg-secondary px-3.5 py-1.5 text-[11px] font-semibold text-white lg:absolute lg:-bottom-3.5 lg:left-4 lg:mt-0">
              <span className="h-2 w-2 rounded-full bg-primary" />
              Direct Owner Call Network
            </span>
          </div>

          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-[11px] font-semibold text-secondary">
              <Sparkles size={13} className="text-primary-hover" /> Who We Are
            </span>
            <h2 className="mt-2.5 text-xl font-bold leading-snug text-secondary lg:text-2xl">
              Built for Simple, Direct Tempo Rentals
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-gray-700 lg:text-sm">
              {APP_CONFIG.appName} ({APP_CONFIG.tagline}) brings local tempo owners and customers in {APP_CONFIG.defaultCity} together on one clean platform. Whether you are shifting a house, transporting commercial goods, or planning a family tour, you can find the right vehicle near you in seconds.
            </p>
            <p className="mt-2.5 text-xs leading-relaxed text-muted lg:text-sm">
              Instead of calling brokers or paying middleman fees, you speak straight to the vehicle owner, confirm availability, and agree on a fair fare.
            </p>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Button
                variant="primary"
                size="md"
                icon={<Search size={15} />}
                onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}
              >
                Browse Tempos
              </Button>
              <Button
                variant="outline"
                size="md"
                icon={<Plus size={15} />}
                onClick={() => requireMerchantAuth(ROUTES.ADD_TEMPO, navigate)}
              >
                Add Your Tempo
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
              Our Core Values
            </span>
            <h2 className="mt-2 text-xl font-bold text-white lg:text-2xl">
              What We Stand For
            </h2>
          </div>
          <p className="max-w-[420px] text-xs leading-relaxed text-gray-400">
            Four simple principles that guide every connection on {APP_CONFIG.appName}.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {STAND_FOR_ITEMS.map((item) => {
            const IconComponent = item.icon;
            return (
              <div
                key={item.title}
                className={`group relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 p-5 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary hover:bg-white/10 animate-fade-slide-up ${item.delayClass}`}
              >
                <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-300 ease-out group-hover:scale-x-100" />
                <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-primary group-hover:text-secondary">
                  <IconComponent size={19} />
                </div>
                <h3 className="text-sm font-bold text-white">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-gray-300">
                  {item.description}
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
              <Truck size={13} className="text-primary-hover" /> Built for Surat
            </span>
            <h2 className="mt-2.5 text-xl font-bold leading-snug text-secondary lg:text-2xl">
              Helpful for Both Renters &amp; Tempo Owners
            </h2>
            <p className="mt-2.5 text-xs leading-relaxed text-muted lg:text-sm">
              Whether you need a vehicle today for shifting or own a tempo looking for daily local trips, {APP_CONFIG.appName} keeps everything simple and transparent.
            </p>

            <ul className="mt-4 flex flex-col gap-2.5">
              {DUAL_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-2.5 rounded-xl bg-body-bg px-3.5 py-2.5 text-xs leading-relaxed text-gray-700 lg:text-[13px]"
                >
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0 text-primary-hover" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>

            <div className="mt-5 flex flex-wrap gap-2.5">
              <Button
                variant="secondary"
                size="md"
                onClick={() => navigate(ROUTES.CONTACT)}
              >
                Contact Us
              </Button>
              <Button
                variant="outline"
                size="md"
                onClick={() => navigate(ROUTES.NEARBY_TEMPOS)}
              >
                Browse Tempos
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
