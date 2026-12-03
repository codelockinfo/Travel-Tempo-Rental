import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Headphones,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Send,
  Truck,
  User,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Textarea } from '../../components/common/Textarea';
import { PageContainer } from '../../components/layout/PageContainer';
import { APP_CONFIG } from '../../constants/appConfig';
import { SURAT_AREAS } from '../../constants/mockData';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { formatPhoneLink } from '../../utils/formatters';

const DEFAULT_SUPPORT_PHONE = '+91 98765 43210';
const DEFAULT_SUPPORT_EMAIL = 'support@happytraveller.in';
const DEFAULT_OFFICE_ADDRESS = 'Adajan, Surat, Gujarat 395009';

const TOPIC_OPTIONS = [
  'Looking for a Tempo on Rent',
  'Tempo Owner Listing Help',
  'My Vehicles / Account Support',
  'Report a Listing or Review',
  'General Inquiry',
];

export function Contact() {
  const navigate = useNavigate();
  const { siteSettings, requireMerchantAuth } = useAppContext();

  const supportPhone = siteSettings?.contact_phone || DEFAULT_SUPPORT_PHONE;
  const supportEmail = siteSettings?.contact_email || DEFAULT_SUPPORT_EMAIL;
  const officeAddress = siteSettings?.office_address || DEFAULT_OFFICE_ADDRESS;
  const brandName = siteSettings?.site_name || APP_CONFIG.appName;

  const contactCards = [
    {
      icon: Phone,
      title: 'Call Support',
      value: supportPhone,
      subtext: 'Daily: 6:00 AM – 11:00 PM',
      href: formatPhoneLink(supportPhone),
      delayClass: '',
    },
    {
      icon: Mail,
      title: 'Email Us',
      value: supportEmail,
      subtext: 'Response within 24 hours',
      href: `mailto:${supportEmail}`,
      delayClass: '[animation-delay:110ms]',
    },
    {
      icon: MapPin,
      title: 'Surat Office',
      value: officeAddress,
      subtext: 'Serving all Surat zones',
      href: null,
      delayClass: '[animation-delay:220ms]',
    },
  ];

  const areaOptions = [
    ...SURAT_AREAS.filter((area) => area !== 'All Areas'),
    'Other Surat Area',
  ];

  const [form, setForm] = useState({
    name: '',
    mobile: '',
    topic: TOPIC_OPTIONS[0],
    area: areaOptions[0],
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim()) next.name = 'Please enter your name';
    if (!form.mobile.trim() || form.mobile.replace(/\D/g, '').length < 10) {
      next.mobile = 'Please enter a valid 10-digit mobile number';
    }
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please enter at least 10 characters in your message';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setForm({
      name: '',
      mobile: '',
      topic: TOPIC_OPTIONS[0],
      area: areaOptions[0],
      message: '',
    });
    setErrors({});
  };

  return (
    <PageContainer title="Contact Us">
      <Breadcrumb items={[{ label: 'Contact Us' }]} />

      {/* Header Banner */}
      <section className="relative mb-5 overflow-hidden rounded-3xl border-t-4 border-primary bg-gradient-to-br from-dark-surface via-[#1C2029] to-[#2B2412] px-5 py-6 text-white shadow-md lg:px-9 lg:py-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-primary/15 blur-3xl" />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/15 px-3 py-1 text-[11px] font-semibold text-primary">
              <Headphones size={13} /> {APP_CONFIG.defaultCity} Support Desk
            </span>
            <h1 className="text-2xl font-bold leading-snug text-white lg:text-4xl">
              Contact <span className="text-primary">{brandName}</span>
            </h1>
            <p className="mt-2 max-w-[600px] text-xs leading-relaxed text-gray-300 lg:text-sm">
              Need help finding a tempo on rent or listing your vehicle in {APP_CONFIG.defaultCity}? Reach out to our local team directly by phone, email, or the inquiry form below.
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5 lg:shrink-0">
            <a href={formatPhoneLink(supportPhone)}>
              <Button variant="primary" size="md" icon={<Phone size={15} />}>
                Call Support
              </Button>
            </a>
            <a
              href={`mailto:${supportEmail}`}
              className="inline-flex h-[42px] items-center justify-center gap-2 rounded-full border-[1.5px] border-white/25 bg-white/5 px-[18px] text-[13px] font-semibold whitespace-nowrap text-white transition hover:border-primary hover:bg-primary/10 hover:text-primary"
            >
              <Mail size={15} />
              <span>Email Us</span>
            </a>
          </div>
        </div>
      </section>

      {/* 3 Animated Quick Contact Cards */}
      <section className="mb-5 grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {contactCards.map((card) => {
          const IconComponent = card.icon;
          const cardBody = (
            <div
              className={`group relative h-full overflow-hidden rounded-2xl border border-border-light bg-white p-4 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary hover:shadow-lg animate-fade-slide-up ${card.delayClass}`}
            >
              <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-300 ease-out group-hover:scale-x-100" />
              <div className="mb-2.5 inline-flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-secondary transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-primary">
                <IconComponent size={18} />
              </div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                {card.title}
              </div>
              <div className="mt-0.5 text-sm font-bold text-secondary">{card.value}</div>
              <p className="mt-1 text-xs text-muted">{card.subtext}</p>
            </div>
          );

          return card.href ? (
            <a key={card.title} href={card.href} className="block">
              {cardBody}
            </a>
          ) : (
            <div key={card.title}>{cardBody}</div>
          );
        })}
      </section>

      {/* Main Contact Grid: Inquiry Form + Sidebar */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Contact Form */}
        <div className="rounded-3xl border border-border-light bg-white p-5 shadow-sm lg:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-secondary">
              <MessageSquare size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-secondary">Send Us a Message</h2>
              <p className="text-xs text-muted">
                Share your rental query or vehicle listing question
              </p>
            </div>
          </div>

          {submitted ? (
            <div className="rounded-2xl border border-green-200 bg-green-50 p-5 text-center">
              <div className="mx-auto mb-2.5 inline-flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-green-700">
                <CheckCircle2 size={22} />
              </div>
              <h3 className="text-base font-bold text-secondary">
                Thank You, {form.name}!
              </h3>
              <p className="mx-auto mt-1 max-w-[420px] text-xs leading-relaxed text-gray-700">
                Your inquiry regarding <strong>{form.topic}</strong> ({form.area}) has been noted. For urgent tempo availability, you can also call our support desk directly.
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                <a href={formatPhoneLink(supportPhone)}>
                  <Button variant="primary" size="sm" icon={<Phone size={14} />}>
                    Call {supportPhone}
                  </Button>
                </a>
                <Button variant="outline" size="sm" onClick={handleReset}>
                  Send Another Message
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 sm:gap-3">
                <Input
                  id="contactName"
                  label="Your Name"
                  placeholder="Enter your full name"
                  icon={<User size={16} />}
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  error={errors.name}
                />
                <Input
                  id="contactMobile"
                  type="tel"
                  label="Mobile Number"
                  placeholder="+91 98765 43210"
                  icon={<Phone size={16} />}
                  value={form.mobile}
                  onChange={(e) => handleChange('mobile', e.target.value)}
                  error={errors.mobile}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 sm:gap-3">
                <Select
                  id="contactTopic"
                  label="Inquiry Topic"
                  value={form.topic}
                  options={TOPIC_OPTIONS}
                  onChange={(e) => handleChange('topic', e.target.value)}
                />
                <Select
                  id="contactArea"
                  label="Surat Area"
                  icon={<MapPin size={16} />}
                  value={form.area}
                  options={areaOptions}
                  onChange={(e) => handleChange('area', e.target.value)}
                />
              </div>

              <Textarea
                id="contactMessage"
                label="Message"
                placeholder="Tell us what tempo size you need, your route, or how we can help..."
                value={form.message}
                onChange={(e) => handleChange('message', e.target.value)}
                error={errors.message}
              />

              <Button type="submit" variant="primary" size="lg" fullWidth icon={<Send size={16} />}>
                Send Message
              </Button>
            </form>
          )}
        </div>

        {/* Right Info Column */}
        <div className="flex flex-col gap-4">
          {/* Owner Onboarding Card */}
          <div className="rounded-3xl bg-gradient-to-br from-dark-surface to-[#232730] p-5 text-white shadow-sm lg:p-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-3 py-1 text-[11px] font-semibold text-primary">
              <Truck size={13} /> Tempo Owner Support
            </span>
            <h2 className="mt-3 text-base font-bold text-white lg:text-lg">
              Want to List Your Tempo?
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-300">
              Add your Mini Tempo, Tata Ace, 12–17 Ft carrier, or Tempo Traveller and start receiving direct calls from Surat customers.
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Button
                variant="primary"
                size="sm"
                icon={<Plus size={14} />}
                onClick={() => requireMerchantAuth(ROUTES.ADD_TEMPO, navigate)}
              >
                Add Your Tempo
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(ROUTES.MY_VEHICLES)}
              >
                My Vehicles
              </Button>
            </div>
          </div>

          {/* Hours & Helpful Links */}
          <div className="rounded-3xl border border-border-light bg-white p-5 shadow-sm lg:p-6">
            <h2 className="text-sm font-bold text-secondary">Support Hours &amp; Quick Links</h2>
            <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-body-bg px-3.5 py-2.5 text-xs text-secondary">
              <Clock size={15} className="shrink-0 text-primary-hover" />
              <span>
                <strong>Mon – Sun:</strong> 6:00 AM – 11:00 PM IST
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-2 text-xs font-medium">
              <Link
                to={ROUTES.NEARBY_TEMPOS}
                className="flex items-center justify-between rounded-xl border border-border-light px-3.5 py-2.5 text-secondary transition hover:border-primary hover:bg-primary/10"
              >
                <span>Browse Nearby Tempos</span>
                <span className="text-primary-hover">→</span>
              </Link>
              <Link
                to={ROUTES.ABOUT}
                className="flex items-center justify-between rounded-xl border border-border-light px-3.5 py-2.5 text-secondary transition hover:border-primary hover:bg-primary/10"
              >
                <span>About {APP_CONFIG.appName}</span>
                <span className="text-primary-hover">→</span>
              </Link>
              <Link
                to={ROUTES.PRIVACY_POLICY}
                className="flex items-center justify-between rounded-xl border border-border-light px-3.5 py-2.5 text-secondary transition hover:border-primary hover:bg-primary/10"
              >
                <span>Privacy Policy</span>
                <span className="text-primary-hover">→</span>
              </Link>
              <Link
                to={ROUTES.TERMS_CONDITIONS}
                className="flex items-center justify-between rounded-xl border border-border-light px-3.5 py-2.5 text-secondary transition hover:border-primary hover:bg-primary/10"
              >
                <span>Terms &amp; Conditions</span>
                <span className="text-primary-hover">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageContainer>
  );
}
