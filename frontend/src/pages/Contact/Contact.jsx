import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  CheckCircle2,
  Headphones,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Send,
  Tag,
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
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { submitContactInquiry } from '../../services/inquiryService';
import { formatPhoneLink } from '../../utils/formatters';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const TOPIC_OPTIONS = [
  { value: 'Looking for a Tempo on Rent', key: 'contact.topics.rent' },
  { value: 'Tempo Owner Listing Help', key: 'contact.topics.listing' },
  { value: 'My Vehicles / Account Support', key: 'contact.topics.account' },
  { value: 'Report a Listing or Review', key: 'contact.topics.report' },
  { value: 'General Inquiry', key: 'contact.topics.general' },
];

export function Contact() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { siteSettings, requireMerchantAuth } = useAppContext();

  const supportPhone = siteSettings?.contact_phone?.trim() || '';
  const supportEmail = siteSettings?.contact_email?.trim() || '';
  const officeAddress = siteSettings?.office_address?.trim() || '';
  const brandName = siteSettings?.site_name || APP_CONFIG.appName;

  const contactCards = [
    supportPhone
      ? {
          icon: Phone,
          title: t('contact.callSupport'),
          value: supportPhone,
          href: formatPhoneLink(supportPhone),
          delayClass: '',
        }
      : null,
    supportEmail
      ? {
          icon: Mail,
          title: t('contact.emailUs'),
          value: supportEmail,
          href: `mailto:${supportEmail}`,
          delayClass: '[animation-delay:110ms]',
        }
      : null,
    officeAddress
      ? {
          icon: MapPin,
          title: t('contact.officeAddress'),
          value: officeAddress,
          href: null,
          delayClass: '[animation-delay:220ms]',
        }
      : null,
  ].filter(Boolean);

  const [form, setForm] = useState({
    name: '',
    mobile: '',
    email: '',
    topic: TOPIC_OPTIONS[0],
    message: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const validateField = (field, value) => {
    const val = String(value || '');
    if (field === 'name') {
      const clean = val.trim();
      if (!clean) return 'Please enter your name';
      if (clean.length < 2) return 'Name must be at least 2 characters';
      return '';
    }
    if (field === 'mobile') {
      const digits = val.replace(/\D/g, '');
      if (!digits) return 'Please enter your mobile number';
      if (digits.length !== 10) return 'Please enter a valid 10-digit mobile number';
      return '';
    }
    if (field === 'email') {
      const clean = val.trim();
      if (!clean) return 'Please enter your email address';
      if (!EMAIL_REGEX.test(clean)) return 'Please enter a valid email address';
      return '';
    }
    if (field === 'topic') {
      if (!val.trim()) return 'Please select an inquiry topic';
      return '';
    }
    if (field === 'message') {
      const clean = val.trim();
      if (!clean) return 'Please enter your message';
      if (clean.length < 10) return 'Message must be at least 10 characters';
      return '';
    }
    return '';
  };

  const handleChange = (field, value) => {
    const nextValue =
      field === 'mobile' ? String(value).replace(/\D/g, '').slice(0, 10) : value;
    setForm((prev) => ({ ...prev, [field]: nextValue }));
    if (errors[field] || submitError) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
      setSubmitError('');
    }
  };

  const handleBlur = (field) => {
    const errMsg = validateField(field, form[field]);
    if (errMsg) {
      setErrors((prev) => ({ ...prev, [field]: errMsg }));
    }
  };

  const validate = () => {
    const next = {};
    ['name', 'mobile', 'email', 'topic', 'message'].forEach((field) => {
      const msg = validateField(field, form[field]);
      if (msg) next[field] = msg;
    });
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate() || submitting) return;
    setSubmitting(true);
    setSubmitError('');
    try {
      await submitContactInquiry({
        name: form.name.trim(),
        mobile_number: form.mobile.trim(),
        email: form.email.trim().toLowerCase(),
        topic: form.topic,
        message: form.message.trim(),
      });
      setSubmitted(true);
    } catch (err) {
      setSubmitError(err.message || 'Failed to submit inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setSubmitted(false);
    setForm({
      name: '',
      mobile: '',
      email: '',
      topic: TOPIC_OPTIONS[0],
      message: '',
    });
    setErrors({});
    setSubmitError('');
  };

  return (
    <PageContainer title={t('info.contactTitle')}>
      <Breadcrumb items={[{ label: t('info.contactTitle') }]} />

      {/* Header Banner */}
      <section className="relative mb-5 overflow-hidden rounded-3xl border-t-4 border-primary bg-gradient-to-br from-dark-surface via-[#1C2029] to-[#2B2412] px-5 py-6 text-white shadow-md lg:px-9 lg:py-8">
        <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-primary/15 blur-3xl" />

        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/15 px-3 py-1 text-[11px] font-semibold text-primary">
              <Headphones size={13} /> {t('contact.supportDesk', { city: APP_CONFIG.defaultCity })}
            </span>
            <h1 className="text-2xl font-bold leading-snug text-white lg:text-4xl">
              {t('contact.headingPrefix')}{' '}
              <span className="text-primary">
                {siteSettings?.site_name ? brandName : t('common.appName')}
              </span>
            </h1>
            <p className="mt-2 max-w-[600px] text-xs leading-relaxed text-gray-300 lg:text-sm">
              {t('contact.bannerDesc', { city: APP_CONFIG.defaultCity })}
            </p>
          </div>

          {(supportPhone || supportEmail) && (
            <div className="flex flex-wrap gap-2.5 lg:shrink-0">
              {supportPhone && (
                <a href={formatPhoneLink(supportPhone)}>
                  <Button variant="primary" size="md" icon={<Phone size={15} />}>
                    {t('contact.callSupport')}
                  </Button>
                </a>
              )}
              {supportEmail && (
                <a
                  href={`mailto:${supportEmail}`}
                  className="inline-flex h-[42px] items-center justify-center gap-2 rounded-full border-[1.5px] border-white/25 bg-white/5 px-[18px] text-[13px] font-semibold whitespace-nowrap text-white transition hover:border-primary hover:bg-primary/10 hover:text-primary"
                >
                  <Mail size={15} />
                  <span>{t('contact.emailUs')}</span>
                </a>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Quick Contact Cards (from Admin Site Settings) */}
      {contactCards.length > 0 && (
        <section className="mb-5 grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {contactCards.map((card) => {
            const IconComponent = card.icon;
            const cardBody = (
              <div
                className={`group relative h-full overflow-hidden rounded-2xl border border-border-light bg-white p-4 shadow-sm transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-primary hover:shadow-lg animate-fade-slide-up ${card.delayClass}`}
              >
                <span className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-300 ease-out group-hover:scale-x-100" />
                <div className="flex items-center gap-3.5">
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-secondary transition-all duration-300 group-hover:scale-110 group-hover:rotate-3 group-hover:bg-primary">
                    <IconComponent size={18} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      {card.title}
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-secondary">{card.value}</div>
                  </div>
                </div>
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
      )}

      {/* Main Contact Grid: Inquiry Form + Sidebar */}
      <section className="grid grid-cols-1 gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        {/* Contact Form */}
        <div className="rounded-3xl border border-border-light bg-white p-5 shadow-sm lg:p-6">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-secondary">
              <MessageSquare size={18} />
            </div>
            <div>
              <h2 className="text-base font-bold text-secondary">{t('contact.sendMessageTitle')}</h2>
              <p className="text-xs text-muted">
                {t('contact.sendMessageSubtitle')}
              </p>
            </div>
          </div>

          {submitted ? (
            <div className="rounded-2xl border border-green-200 bg-green-50 p-5 text-center">
              <div className="mx-auto mb-2.5 inline-flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-green-700">
                <CheckCircle2 size={22} />
              </div>
              <h3 className="text-base font-bold text-secondary">
                {t('contact.thankYouTitle', { name: form.name })}
              </h3>
              <p className="mx-auto mt-1 max-w-[420px] text-xs leading-relaxed text-gray-700">
                {t('contact.thankYouDesc', {
                  topic: form.topic,
                  email: form.email,
                  mobile: form.mobile,
                })}
              </p>
              <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                {supportPhone && (
                  <a href={formatPhoneLink(supportPhone)}>
                    <Button variant="primary" size="sm" icon={<Phone size={14} />}>
                      {t('contact.callPhone', { phone: supportPhone })}
                    </Button>
                  </a>
                )}
                <Button variant="outline" size="sm" onClick={handleReset}>
                  {t('contact.sendAnother')}
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate>
              <div className="grid grid-cols-1 sm:grid-cols-2 sm:gap-3">
                <Input
                  id="contactName"
                  label={t('contact.yourNameLabel')}
                  required
                  placeholder={t('contact.yourNamePlaceholder')}
                  icon={<User size={16} />}
                  maxLength={120}
                  value={form.name}
                  onChange={(e) => handleChange('name', e.target.value)}
                  onBlur={() => handleBlur('name')}
                  error={errors.name}
                />
                <Input
                  id="contactMobile"
                  type="tel"
                  inputMode="numeric"
                  label={t('contact.mobileLabel')}
                  required
                  placeholder={t('contact.mobilePlaceholder')}
                  icon={<Phone size={16} />}
                  maxLength={10}
                  value={form.mobile}
                  onChange={(e) => handleChange('mobile', e.target.value)}
                  onBlur={() => handleBlur('mobile')}
                  error={errors.mobile}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 sm:gap-3">
                <Input
                  id="contactEmail"
                  type="email"
                  label={t('contact.emailLabel')}
                  required
                  placeholder={t('contact.emailPlaceholder')}
                  icon={<Mail size={16} />}
                  maxLength={150}
                  value={form.email}
                  onChange={(e) => handleChange('email', e.target.value)}
                  onBlur={() => handleBlur('email')}
                  error={errors.email}
                />
                <Select
                  id="contactTopic"
                  label={t('contact.topicLabel')}
                  required
                  icon={<Tag size={16} />}
                  value={form.topic}
                  options={TOPIC_OPTIONS.map((opt) => ({
                    value: opt.value,
                    label: t(opt.key),
                  }))}
                  onChange={(e) => handleChange('topic', e.target.value)}
                  error={errors.topic}
                />
              </div>

              <Textarea
                id="contactMessage"
                label={t('contact.messageLabel')}
                required
                placeholder={t('contact.messagePlaceholder')}
                maxLength={1000}
                value={form.message}
                onChange={(e) => handleChange('message', e.target.value)}
                onBlur={() => handleBlur('message')}
                error={errors.message}
              />

              {submitError && (
                <div className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
                  {submitError}
                </div>
              )}

              <Button
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={submitting}
                icon={<Send size={16} />}
              >
                {submitting ? t('contact.sending') : t('info.sendMessage')}
              </Button>
            </form>
          )}
        </div>

        {/* Right Info Column */}
        <div className="flex flex-col gap-4">
          {/* Owner Onboarding Card */}
          <div className="rounded-3xl bg-gradient-to-br from-dark-surface to-[#232730] p-5 text-white shadow-sm lg:p-6">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/20 px-3 py-1 text-[11px] font-semibold text-primary">
              <Truck size={13} /> {t('contact.ownerSupportBadge')}
            </span>
            <h2 className="mt-3 text-base font-bold text-white lg:text-lg">
              {t('contact.wantToListTitle')}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-gray-300">
              {t('contact.wantToListDesc', { city: APP_CONFIG.defaultCity })}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <Button
                variant="primary"
                size="sm"
                icon={<Plus size={14} />}
                onClick={() => requireMerchantAuth(ROUTES.ADD_TEMPO, navigate)}
              >
                {t('about.addYourTempoBtn')}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate(ROUTES.MY_VEHICLES)}
              >
                {t('navigation.myVehicles')}
              </Button>
            </div>
          </div>

          {/* Quick Links */}
          <div className="rounded-3xl border border-border-light bg-white p-5 shadow-sm lg:p-6">
            <h2 className="text-sm font-bold text-secondary">{t('contact.quickLinks')}</h2>

            <div className="mt-3 flex flex-col gap-2 text-xs font-medium">
              <Link
                to={ROUTES.NEARBY_TEMPOS}
                className="flex items-center justify-between rounded-xl border border-border-light px-3.5 py-2.5 text-secondary transition hover:border-primary hover:bg-primary/10"
              >
                <span>{t('contact.browseNearbyTempos')}</span>
                <span className="text-primary-hover">→</span>
              </Link>
              <Link
                to={ROUTES.ABOUT}
                className="flex items-center justify-between rounded-xl border border-border-light px-3.5 py-2.5 text-secondary transition hover:border-primary hover:bg-primary/10"
              >
                <span>{t('contact.aboutBrand', { appName: t('common.appName') })}</span>
                <span className="text-primary-hover">→</span>
              </Link>
              <Link
                to={ROUTES.PRIVACY_POLICY}
                className="flex items-center justify-between rounded-xl border border-border-light px-3.5 py-2.5 text-secondary transition hover:border-primary hover:bg-primary/10"
              >
                <span>{t('navigation.privacyPolicy')}</span>
                <span className="text-primary-hover">→</span>
              </Link>
              <Link
                to={ROUTES.TERMS_CONDITIONS}
                className="flex items-center justify-between rounded-xl border border-border-light px-3.5 py-2.5 text-secondary transition hover:border-primary hover:bg-primary/10"
              >
                <span>{t('navigation.termsConditions')}</span>
                <span className="text-primary-hover">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </PageContainer>
  );
}
