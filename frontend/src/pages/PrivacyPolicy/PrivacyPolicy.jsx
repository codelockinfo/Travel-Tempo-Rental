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
    title: 'Direct Owner Calling',
    description:
      'Owner phone numbers are shown only so renters can call directly for tempo availability and fare.',
    delayClass: '',
  },
  {
    icon: Lock,
    title: 'No Payment Data Stored',
    description:
      'Zero brokerage platform — we never ask for or store your UPI, card, or bank details.',
    delayClass: '[animation-delay:110ms]',
  },
  {
    icon: SlidersHorizontal,
    title: 'Full Owner Control',
    description:
      'Edit, pause (Inactive), or delete your listed tempos anytime from My Vehicles.',
    delayClass: '[animation-delay:220ms]',
  },
];

const POLICY_SECTIONS = [
  {
    icon: Users,
    title: '1. Who This Policy Applies To',
    description:
      'Happy Traveller is a local tempo rental directory connecting two groups across Surat, Gujarat with zero brokerage:',
    points: [
      'Customers / Renters looking to hire a Mini Tempo, Tata Ace, Pickup, 12–17 Ft goods carrier, or Tempo Traveller on rent.',
      'Tempo Owners / Merchants who list their commercial or passenger tempos to receive direct rental calls from customers.',
    ],
  },
  {
    icon: Database,
    title: '2. Information We Collect',
    description:
      'We only collect information required to display genuine local tempo listings and help renters connect with owners:',
    points: [
      'Tempo Owner Account Details: Full name, 10-digit mobile number, optional email address, local area/address in Surat, and encrypted login password.',
      'Vehicle Listing Details: Vehicle type, registration number, load/seating capacity, rental purpose (goods shifting, commercial, group travel), and uploaded vehicle photos.',
      'Customer Activity & Reviews: Selected area/vehicle search filters and voluntary reviews (your name, star rating, comment, and optional review photo).',
    ],
  },
  {
    icon: PhoneCall,
    title: '3. Public Listing Visibility & Direct Calling',
    description:
      'To enable fast, commission-free rentals without middlemen, certain owner details are intentionally shown publicly on vehicle pages:',
    points: [
      'Owner name, mobile number (for one-tap Call Now), vehicle details, photos, and Surat pickup area/address are visible to visitors.',
      'Tapping "Call Now" opens your device phone dialer directly — Happy Traveller does not record your phone calls or collect online booking payments.',
      'We never sell, rent, or trade owner or customer phone numbers to third-party marketing agencies.',
    ],
  },
  {
    icon: Lock,
    title: '4. Data Storage & Security',
    description:
      'We follow practical safeguards to keep merchant accounts and uploaded vehicle data protected:',
    points: [
      'Merchant login sessions use token authentication stored in your browser (localStorage) so you stay signed in across visits.',
      'Passwords are stored securely on our backend and are never shown publicly on any listing or review.',
      'We do not collect credit card, debit card, UPI PIN, or bank account credentials on this website.',
    ],
  },
  {
    icon: SlidersHorizontal,
    title: '5. Your Control & Data Removal Rights',
    description:
      'Tempo owners and customers always remain in control of their information on Happy Traveller:',
    points: [
      'Hide or Pause Anytime: Toggle any listed vehicle between Active and Inactive from the "My Vehicles" page.',
      'Edit or Delete Listings: Update owner address, vehicle capacity, photos, or permanently delete a tempo listing from "My Vehicles".',
      'Account Removal: Contact our Surat support team to update or delete your merchant profile and associated data.',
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
    <PageContainer title="Privacy Policy">
      <Breadcrumb items={[{ label: 'Privacy Policy' }]} />

      {/* Header Banner */}
      <section className="mb-5 rounded-3xl border-t-4 border-primary bg-gradient-to-br from-dark-surface to-[#232730] px-5 py-6 text-white shadow-sm lg:px-8 lg:py-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-[11px] font-semibold text-primary">
              <ShieldCheck size={13} /> Trusted Tempo Rental Network
            </span>
            <h1 className="text-2xl font-bold leading-snug text-white lg:text-3xl">
              Privacy Policy
            </h1>
            <p className="mt-1.5 max-w-[660px] text-xs leading-relaxed text-gray-300 lg:text-sm">
              How {APP_CONFIG.appName} handles information for people renting a tempo and tempo owners listing vehicles in {APP_CONFIG.defaultCity}, Gujarat.
            </p>
          </div>

          <div className="inline-flex w-fit shrink-0 items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs text-gray-200">
            <Truck size={16} className="text-primary" />
            <span>Last Updated: December 2026</span>
          </div>
        </div>
      </section>

      {/* Quick Highlights */}
      <section className="mb-5 grid grid-cols-1 gap-3 md:grid-cols-3">
        {HIGHLIGHT_CARDS.map((card) => {
          const IconComponent = card.icon;
          return (
            <div
              key={card.title}
              className={`group relative overflow-hidden rounded-2xl border border-border-light bg-white p-4 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary hover:shadow-lg animate-fade-slide-up ${card.delayClass}`}
            >
              <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-300 ease-out group-hover:scale-x-100" />
              <div className="mb-2 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-secondary transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-primary">
                <IconComponent size={18} />
              </div>
              <h2 className="text-[13px] font-bold text-secondary">{card.title}</h2>
              <p className="mt-1 text-xs leading-relaxed text-muted">{card.description}</p>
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
              key={section.title}
              className="rounded-2xl border border-border-light bg-white p-4 shadow-sm lg:p-6"
            >
              <div className="mb-2.5 flex items-center gap-2.5">
                <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-secondary">
                  <IconComponent size={18} />
                </div>
                <h2 className="text-[15px] font-bold text-secondary lg:text-base">
                  {section.title}
                </h2>
              </div>

              <p className="mb-3 text-xs leading-relaxed text-gray-700 lg:text-[13px]">
                {section.description}
              </p>

              <ul className="flex flex-col gap-2">
                {section.points.map((point) => (
                  <li
                    key={point}
                    className="flex items-start gap-2 rounded-xl bg-body-bg px-3 py-2 text-xs leading-relaxed text-gray-700 lg:text-[13px]"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                    <span>{point}</span>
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
            Questions About Your Privacy or Listing?
          </h2>
          <p className="mt-1 text-xs text-muted lg:text-[13px]">
            Reach out to our {APP_CONFIG.defaultCity} support team for data updates, listing help, or account removal.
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
            Browse Tempos
          </Button>
          <Button
            variant="outline"
            size="md"
            onClick={() => navigate(ROUTES.MY_VEHICLES)}
          >
            My Vehicles
          </Button>
        </div>
      </section>
    </PageContainer>
  );
}
