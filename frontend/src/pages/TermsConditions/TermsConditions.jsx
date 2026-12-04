import {
  AlertTriangle,
  CheckCircle2,
  FileCheck2,
  FileText,
  IndianRupee,
  Mail,
  MapPin,
  Phone,
  Scale,
  ShieldCheck,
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
    title: 'Direct Deal, Zero Fee',
    description:
      'Renters and tempo owners finalize fares and trip schedules directly over call with 0% commission.',
    delayClass: '',
  },
  {
    icon: ShieldCheck,
    title: 'Valid Permits & Info',
    description:
      'Listed owners are responsible for valid RTO documents, insurance, and accurate capacity details.',
    delayClass: '[animation-delay:110ms]',
  },
  {
    icon: Scale,
    title: 'Fair & Safe Usage',
    description:
      'Honest reviews, lawful cargo/travel, and mutual clarity before starting any trip.',
    delayClass: '[animation-delay:220ms]',
  },
];

const TERMS_SECTIONS = [
  {
    icon: Scale,
    title: '1. Platform Role (Zero-Brokerage Directory)',
    description: `${APP_CONFIG.appName} operates as a local discovery platform in ${APP_CONFIG.defaultCity}, Gujarat connecting renters directly with independent tempo owners:`,
    points: [
      'We do not own, operate, or manage the listed tempos, nor do we employ the drivers.',
      'We do not act as a booking agent or charge any middleman commission on your trip.',
      'Every rental arrangement is made directly between the customer and the tempo owner.',
    ],
  },
  {
    icon: Truck,
    title: '2. Tempo Owner / Merchant Responsibilities',
    description:
      'Owners who register and list their vehicles on Happy Traveller agree to maintain accurate and lawful listings:',
    points: [
      'Provide truthful owner name, active 10-digit mobile number, Surat area/address, vehicle number, load/seating capacity, and real vehicle photos.',
      'Maintain valid driving license, RC book, vehicle insurance, fitness certificate, and commercial/passenger permits as required by RTO rules.',
      'Keep listing status accurate using the Active / Inactive toggle inside "My Vehicles" whenever a vehicle is unavailable.',
    ],
  },
  {
    icon: Users,
    title: '3. Customer / Renter Responsibilities',
    description:
      'Customers browsing or calling owners to hire a tempo on rent agree to use the service responsibly:',
    points: [
      'Confirm vehicle size, pickup location, waiting time, toll/parking, and loading/unloading requirements directly with the owner before confirming.',
      'Never use rented vehicles for illegal, prohibited, or hazardous goods, and avoid overloading beyond the stated vehicle capacity.',
      'Provide clear pickup/drop details and inform the owner promptly in case of schedule changes or cancellations.',
    ],
  },
  {
    icon: IndianRupee,
    title: '4. Fares, Payments & Cancellations',
    description:
      'All pricing and payment terms are decided transparently between the customer and the tempo owner:',
    points: [
      'Happy Traveller does not collect trip fares, booking advances, or online payments through the website.',
      'Total rent, per-km/per-trip charges, extra waiting fees, and any cancellation terms must be mutually agreed upon during your phone call.',
    ],
  },
  {
    icon: FileCheck2,
    title: '5. Reviews, Content & Account Moderation',
    description:
      'We strive to keep Happy Traveller trustworthy for local Surat travellers and fleet owners:',
    points: [
      'Customer ratings and reviews must reflect genuine rental experiences and avoid abusive, false, or defamatory language.',
      'Happy Traveller reserves the right to edit, pause, or remove duplicate, spam, fake, or policy-violating listings or merchant accounts without prior notice.',
    ],
  },
  {
    icon: AlertTriangle,
    title: '6. Limitation of Liability',
    description:
      'While we verify basic owner details where possible, Happy Traveller provides listings on an "as-available" basis:',
    points: [
      'Happy Traveller is not liable for trip delays, fare disputes, vehicle breakdowns, transit damage, or loss of goods during a rental.',
      'Users are advised to verify vehicle condition, RC/permit documents, and agreed fare terms directly with the owner before loading goods or starting a journey.',
    ],
  },
];

export function TermsConditions() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { siteSettings } = useAppContext();
  const officeAddress = siteSettings?.office_address?.trim() || '';
  const supportPhone = siteSettings?.contact_phone?.trim() || '';
  const supportEmail = siteSettings?.contact_email?.trim() || '';

  return (
    <PageContainer title="Terms & Conditions">
      <Breadcrumb items={[{ label: 'Terms & Conditions' }]} />

      {/* Header Banner */}
      <section className="mb-5 rounded-3xl border-t-4 border-primary bg-gradient-to-br from-dark-surface to-[#232730] px-5 py-6 text-white shadow-sm lg:px-8 lg:py-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-[11px] font-semibold text-primary">
              <FileText size={13} /> Platform Guidelines &amp; Usage Rules
            </span>
            <h1 className="text-2xl font-bold leading-snug text-white lg:text-3xl">
              Terms &amp; Conditions
            </h1>
            <p className="mt-1.5 max-w-[680px] text-xs leading-relaxed text-gray-300 lg:text-sm">
              Clear rules for customers hiring a tempo on rent and owners listing vehicles on {APP_CONFIG.appName} in {APP_CONFIG.defaultCity}, Gujarat.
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

      {/* Terms Sections */}
      <div className="flex flex-col gap-3.5">
        {TERMS_SECTIONS.map((section) => {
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

      {/* Contact & Related Links Box */}
      <section className="mt-5 rounded-3xl border border-border-light bg-white p-5 shadow-sm lg:flex lg:items-center lg:justify-between lg:gap-6 lg:p-6">
        <div>
          <h2 className="text-base font-bold text-secondary">
            Need Clarification on These Terms?
          </h2>
          <p className="mt-1 text-xs text-muted lg:text-[13px]">
            Contact our {APP_CONFIG.defaultCity} support team for listing guidelines, dispute assistance, or policy questions.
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
            onClick={() => navigate(ROUTES.PRIVACY_POLICY)}
          >
            Privacy Policy
          </Button>
        </div>
      </section>
    </PageContainer>
  );
}
