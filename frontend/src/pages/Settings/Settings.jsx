import { useState } from 'react';
import {
  Bell,
  BookOpen,
  Car,
  ChevronRight,
  FileText,
  Globe,
  Info,
  KeyRound,
  LogOut,
  Phone,
  Shield,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { ChangePasswordModal } from '../../components/common/ChangePasswordModal';
import { Modal } from '../../components/common/Modal';
import { ProfileForm } from '../../components/forms/ProfileForm';
import { PageContainer } from '../../components/layout/PageContainer';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';

const LANGUAGES = [
  { code: 'en', labelKey: 'settings.languages.en' },
  { code: 'gu', labelKey: 'settings.languages.gu' },
  { code: 'hi', labelKey: 'settings.languages.hi' },
];

export function Settings() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const {
    merchant,
    userProfile,
    setUserProfile,
    language,
    setLanguage,
    notificationsEnabled,
    setNotificationsEnabled,
    logoutMerchant,
  } = useAppContext();

  const [activeModal, setActiveModal] = useState(null);
  const [changePasswordOpen, setChangePasswordOpen] = useState(false);

  const initials = userProfile.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const activeLanguageLabel =
    t(`settings.languages.${language}`, { defaultValue: 'English' });

  return (
    <PageContainer title={t('settings.pageTitle')}>
      <Breadcrumb items={[{ label: t('settings.pageTitle') }]} />

      {merchant && (
        <div
          className="mb-3.5 flex cursor-pointer items-center gap-3 rounded-2xl bg-dark-surface p-4 text-white"
          onClick={() => setActiveModal('profile')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && setActiveModal('profile')}
        >
          <div className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary font-bold text-secondary">
            {initials}
          </div>
          <div className="flex-1">
            <div className="text-[15px] font-bold">{userProfile.name}</div>
            <div className="text-xs text-gray-300">{userProfile.mobileNumber}</div>
          </div>
          <ChevronRight size={18} className="text-gray-400" />
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-border-light bg-white">
        {merchant && (
          <>
            <button
              type="button"
              className="flex w-full cursor-pointer items-center justify-between border-0 border-b border-border-light bg-white px-4 py-3.5 text-left text-[13px] font-medium text-secondary"
              onClick={() => navigate(ROUTES.MY_VEHICLES)}
            >
              <span className="flex items-center gap-3">
                <Car size={18} />
                <span>{t('navigation.myVehicles')}</span>
              </span>
              <ChevronRight size={16} className="text-muted" />
            </button>

            <button
              type="button"
              className="flex w-full cursor-pointer items-center justify-between border-0 border-b border-border-light bg-white px-4 py-3.5 text-left text-[13px] font-medium text-secondary"
              onClick={() => setChangePasswordOpen(true)}
            >
              <span className="flex items-center gap-3">
                <KeyRound size={18} />
                <span>{t('navigation.changePassword')}</span>
              </span>
              <ChevronRight size={16} className="text-muted" />
            </button>
          </>
        )}

        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between border-0 border-b border-border-light bg-white px-4 py-3.5 text-left text-[13px] font-medium text-secondary"
          onClick={() => setActiveModal('language')}
        >
          <span className="flex items-center gap-3">
            <Globe size={18} />
            <span>{t('settings.changeLanguage')}</span>
          </span>
          <span className="flex items-center gap-1.5 text-xs text-muted">
            <span>{activeLanguageLabel}</span>
            <ChevronRight size={16} />
          </span>
        </button>

        <div className="flex w-full items-center justify-between border-b border-border-light bg-white px-4 py-3.5 text-[13px] font-medium text-secondary">
          <span className="flex items-center gap-3">
            <Bell size={18} />
            <span>{t('settings.notifications')}</span>
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={notificationsEnabled}
            className={`relative h-6 w-11 cursor-pointer rounded-full border-0 transition-colors ${
              notificationsEnabled ? 'bg-primary' : 'bg-gray-300'
            }`}
            onClick={() => setNotificationsEnabled((prev) => !prev)}
          >
            <span
              className={`absolute left-[3px] top-[3px] h-[18px] w-[18px] rounded-full bg-white transition-transform ${
                notificationsEnabled ? 'translate-x-5' : ''
              }`}
            />
          </button>
        </div>

        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between border-0 border-b border-border-light bg-white px-4 py-3.5 text-left text-[13px] font-medium text-secondary"
          onClick={() => navigate(ROUTES.BLOGS)}
        >
          <span className="flex items-center gap-3">
            <BookOpen size={18} />
            <span>{t('blogs.pageTitle')}</span>
          </span>
          <ChevronRight size={16} className="text-muted" />
        </button>

        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between border-0 border-b border-border-light bg-white px-4 py-3.5 text-left text-[13px] font-medium text-secondary"
          onClick={() => navigate(ROUTES.ABOUT)}
        >
          <span className="flex items-center gap-3">
            <Info size={18} />
            <span>{t('navigation.aboutUs')}</span>
          </span>
          <ChevronRight size={16} className="text-muted" />
        </button>

        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between border-0 border-b border-border-light bg-white px-4 py-3.5 text-left text-[13px] font-medium text-secondary"
          onClick={() => navigate(ROUTES.CONTACT)}
        >
          <span className="flex items-center gap-3">
            <Phone size={18} />
            <span>{t('navigation.contactUs')}</span>
          </span>
          <ChevronRight size={16} className="text-muted" />
        </button>

        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between border-0 border-b border-border-light bg-white px-4 py-3.5 text-left text-[13px] font-medium text-secondary"
          onClick={() => navigate(ROUTES.PRIVACY_POLICY)}
        >
          <span className="flex items-center gap-3">
            <Shield size={18} />
            <span>{t('navigation.privacyPolicy')}</span>
          </span>
          <ChevronRight size={16} className="text-muted" />
        </button>

        <button
          type="button"
          className={`flex w-full cursor-pointer items-center justify-between border-0 ${
            merchant ? 'border-b border-border-light' : ''
          } bg-white px-4 py-3.5 text-left text-[13px] font-medium text-secondary`}
          onClick={() => navigate(ROUTES.TERMS_CONDITIONS)}
        >
          <span className="flex items-center gap-3">
            <FileText size={18} />
            <span>{t('navigation.termsConditions')}</span>
          </span>
          <ChevronRight size={16} className="text-muted" />
        </button>

        {merchant && (
          <button
            type="button"
            className="flex w-full cursor-pointer items-center justify-between border-0 bg-white px-4 py-3.5 text-left text-[13px] font-medium text-red-600"
            onClick={() => setActiveModal('logout')}
          >
            <span className="flex items-center gap-3">
              <LogOut size={18} />
              <span>{t('navigation.logout')}</span>
            </span>
          </button>
        )}
      </div>

      {/* Edit Profile Modal */}
      <Modal
        open={activeModal === 'profile'}
        title={t('settings.editProfile')}
        onClose={() => setActiveModal(null)}
      >
        <ProfileForm
          profile={userProfile}
          onSave={(updated) => {
            setUserProfile(updated);
            setActiveModal(null);
          }}
        />
      </Modal>

      {/* Select Language Modal */}
      <Modal
        open={activeModal === 'language'}
        title={t('settings.selectLanguageTitle')}
        onClose={() => setActiveModal(null)}
      >
        <p className="mb-3 text-xs text-muted">{t('settings.selectLanguageDesc')}</p>
        <div className="overflow-hidden rounded-2xl border border-border-light bg-white">
          {LANGUAGES.map((lang) => {
            const isActive = language === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                className={`flex w-full cursor-pointer items-center justify-between border-0 border-b border-border-light px-4 py-3.5 text-left text-[13px] font-medium transition last:border-b-0 ${
                  isActive ? 'bg-amber-50/70 text-secondary' : 'bg-white text-secondary hover:bg-gray-50'
                }`}
                onClick={() => {
                  setLanguage(lang.code);
                  setActiveModal(null);
                }}
              >
                <span className={isActive ? 'font-bold' : ''}>{t(lang.labelKey)}</span>
                <span
                  className={`inline-flex h-4 w-4 items-center justify-center rounded-full border-2 ${
                    isActive ? 'border-primary' : 'border-gray-300'
                  }`}
                >
                  {isActive && <span className="h-2 w-2 rounded-full bg-primary" />}
                </span>
              </button>
            );
          })}
        </div>
      </Modal>

      {/* Logout Modal */}
      <Modal
        open={activeModal === 'logout'}
        title={t('navigation.logout')}
        onClose={() => setActiveModal(null)}
      >
        <p className="mb-4 text-sm text-gray-700">
          {t('settings.logoutConfirm', {
            defaultValue: 'Are you sure you want to logout from {{siteName}}?',
          })}
        </p>
        <div className="flex gap-2.5">
          <Button variant="outline" fullWidth onClick={() => setActiveModal(null)}>
            {t('common.cancel')}
          </Button>
          <Button
            variant="danger"
            fullWidth
            onClick={() => {
              logoutMerchant();
              setActiveModal(null);
            }}
          >
            {t('navigation.logout')}
          </Button>
        </div>
      </Modal>

      <ChangePasswordModal
        isOpen={changePasswordOpen}
        onClose={() => setChangePasswordOpen(false)}
      />
    </PageContainer>
  );
}
