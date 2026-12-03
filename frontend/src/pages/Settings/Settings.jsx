import { useState } from 'react';
import {
  Bell,
  ChevronRight,
  FileText,
  Globe,
  Info,
  LogOut,
  Phone,
  Shield,
} from 'lucide-react';
import { Breadcrumb } from '../../components/common/Breadcrumb';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { ProfileForm } from '../../components/forms/ProfileForm';
import { PageContainer } from '../../components/layout/PageContainer';
import { useAppContext } from '../../context/AppContext';

const LANGUAGES = [
  { code: 'English', label: 'English' },
  { code: 'Gujarati', label: 'ગુજરાતી (Gujarati)' },
  { code: 'Hindi', label: 'हिन्दी (Hindi)' },
];

export function Settings() {
  const {
    userProfile,
    setUserProfile,
    language,
    setLanguage,
    notificationsEnabled,
    setNotificationsEnabled,
    logoutMerchant,
  } = useAppContext();

  const [activeModal, setActiveModal] = useState(null);

  const initials = userProfile.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <PageContainer title="Settings">
      <Breadcrumb items={[{ label: 'Settings' }]} />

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

      <div className="overflow-hidden rounded-2xl border border-border-light bg-white">
        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between border-0 border-b border-border-light bg-white px-4 py-3.5 text-left text-[13px] font-medium text-secondary"
          onClick={() => setActiveModal('language')}
        >
          <span className="flex items-center gap-3">
            <Globe size={18} />
            <span>Change Language</span>
          </span>
          <span className="flex items-center gap-1.5 text-xs text-muted">
            <span>{language}</span>
            <ChevronRight size={16} />
          </span>
        </button>

        <div className="flex w-full items-center justify-between border-b border-border-light bg-white px-4 py-3.5 text-[13px] font-medium text-secondary">
          <span className="flex items-center gap-3">
            <Bell size={18} />
            <span>Notifications</span>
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
          onClick={() => setActiveModal('about')}
        >
          <span className="flex items-center gap-3">
            <Info size={18} />
            <span>About Us</span>
          </span>
          <ChevronRight size={16} className="text-muted" />
        </button>

        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between border-0 border-b border-border-light bg-white px-4 py-3.5 text-left text-[13px] font-medium text-secondary"
          onClick={() => setActiveModal('contact')}
        >
          <span className="flex items-center gap-3">
            <Phone size={18} />
            <span>Contact Us</span>
          </span>
          <ChevronRight size={16} className="text-muted" />
        </button>

        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between border-0 border-b border-border-light bg-white px-4 py-3.5 text-left text-[13px] font-medium text-secondary"
          onClick={() => setActiveModal('privacy')}
        >
          <span className="flex items-center gap-3">
            <Shield size={18} />
            <span>Privacy Policy</span>
          </span>
          <ChevronRight size={16} className="text-muted" />
        </button>

        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between border-0 border-b border-border-light bg-white px-4 py-3.5 text-left text-[13px] font-medium text-secondary"
          onClick={() => setActiveModal('terms')}
        >
          <span className="flex items-center gap-3">
            <FileText size={18} />
            <span>Terms &amp; Conditions</span>
          </span>
          <ChevronRight size={16} className="text-muted" />
        </button>

        <button
          type="button"
          className="flex w-full cursor-pointer items-center justify-between border-0 bg-white px-4 py-3.5 text-left text-[13px] font-medium text-red-600"
          onClick={() => setActiveModal('logout')}
        >
          <span className="flex items-center gap-3">
            <LogOut size={18} />
            <span>Logout</span>
          </span>
        </button>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        open={activeModal === 'profile'}
        title="Edit Profile"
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
        title="Select Language"
        onClose={() => setActiveModal(null)}
      >
        <div className="overflow-hidden rounded-2xl border border-border-light bg-white">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.code}
              type="button"
              className="flex w-full cursor-pointer items-center justify-between border-0 border-b border-border-light bg-white px-4 py-3.5 text-left text-[13px] font-medium text-secondary last:border-b-0"
              onClick={() => {
                setLanguage(lang.code);
                setActiveModal(null);
              }}
            >
              <span>{lang.label}</span>
              {language === lang.code && (
                <span className="font-bold text-primary">Selected</span>
              )}
            </button>
          ))}
        </div>
      </Modal>

      {/* Info Modals */}
      <Modal
        open={activeModal === 'about'}
        title="About Happy Traveller"
        onClose={() => setActiveModal(null)}
      >
        <p className="text-sm leading-relaxed text-gray-700">
          Happy Traveller – Tempo Rental Near You connects customers in Surat, Gujarat directly with local tempo owners for goods shifting, commercial transport, and family group travel.
        </p>
      </Modal>

      <Modal
        open={activeModal === 'contact'}
        title="Contact Us"
        onClose={() => setActiveModal(null)}
      >
        <p className="text-sm leading-relaxed text-gray-700">
          <strong>Office:</strong> Surat, Gujarat 395009
          <br />
          <strong>Phone:</strong> +91 98765 43210
          <br />
          <strong>Email:</strong> support@happytraveller.in
        </p>
      </Modal>

      <Modal
        open={activeModal === 'privacy'}
        title="Privacy Policy"
        onClose={() => setActiveModal(null)}
      >
        <p className="text-sm leading-relaxed text-gray-700">
          We display owner contact details and vehicle information solely so customers can call tempo owners directly for rental inquiries.
        </p>
      </Modal>

      <Modal
        open={activeModal === 'terms'}
        title="Terms & Conditions"
        onClose={() => setActiveModal(null)}
      >
        <p className="text-sm leading-relaxed text-gray-700">
          Tempo owners are responsible for accurate vehicle details, valid permits, and agreed rental fares with customers.
        </p>
      </Modal>

      <Modal
        open={activeModal === 'logout'}
        title="Logout"
        onClose={() => setActiveModal(null)}
      >
        <p className="mb-4 text-sm text-gray-700">
          Are you sure you want to logout from Happy Traveller?
        </p>
        <div className="flex gap-2.5">
          <Button variant="outline" fullWidth onClick={() => setActiveModal(null)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            fullWidth
            onClick={() => {
              logoutMerchant();
              setActiveModal(null);
            }}
          >
            Confirm Logout
          </Button>
        </div>
      </Modal>
    </PageContainer>
  );
}
