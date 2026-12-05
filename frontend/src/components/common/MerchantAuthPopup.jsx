import { useState } from 'react';
import { KeyRound, Lock, Mail, MapPin, Phone, ShieldCheck, User, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import {
  loginMerchant,
  registerMerchant,
  resetMerchantPassword,
  sendMerchantForgotOtp,
  verifyMerchantForgotOtp,
} from '../../services/merchantAuthService';
import { Button } from './Button';
import { Input } from './Input';

export function MerchantAuthPopup() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAuthPopupOpen, setIsAuthPopupOpen, setPendingAuthRoute, completeMerchantAuth } =
    useAppContext();

  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    name: '',
    mobile_number: '',
    email: '',
    address: '',
    password: '',
  });
  const [forgotStep, setForgotStep] = useState('request'); 
  const [forgotForm, setForgotForm] = useState({
    identifier: '',
    otp: '',
    new_password: '',
    confirm_password: '',
  });
  const [forgotMeta, setForgotMeta] = useState({ email: '', testOtp: '' });

  if (!isAuthPopupOpen) return null;

  const closePopup = () => {
    setIsAuthPopupOpen(false);
    setPendingAuthRoute(null);
    setError('');
    setSuccessMsg('');
  };

  const openForgotMode = () => {
    setMode('forgot');
    setForgotStep('request');
    setError('');
    setSuccessMsg('');
    setForgotMeta({ email: '', testOtp: '' });
    setForgotForm({
      identifier: loginForm.identifier || '',
      otp: '',
      new_password: '',
      confirm_password: '',
    });
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!loginForm.identifier.trim() || !loginForm.password) {
      setError(t('validation.loginRequiredFields'));
      return;
    }

    setLoading(true);
    try {
      const res = await loginMerchant(loginForm);
      await completeMerchantAuth(res.data, navigate);
      setLoginForm({ identifier: '', password: '' });
    } catch (err) {
      setError(err.message || t('messages.loginFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!registerForm.name.trim()) {
      setError(t('validation.merchantNameRequired'));
      return;
    }
    if (!/^\d{10}$/.test(registerForm.mobile_number.trim())) {
      setError(t('validation.mobileRequired'));
      return;
    }
    if (!registerForm.password || registerForm.password.length < 6) {
      setError(t('validation.passwordMinLength'));
      return;
    }

    setLoading(true);
    try {
      const res = await registerMerchant(registerForm);
      await completeMerchantAuth(res.data, navigate);
      setRegisterForm({ name: '', mobile_number: '', email: '', address: '', password: '' });
    } catch (err) {
      setError(err.message || t('messages.registerFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!forgotForm.identifier.trim()) {
      setError(t('validation.identifierRequired'));
      return;
    }

    setLoading(true);
    try {
      const res = await sendMerchantForgotOtp({ identifier: forgotForm.identifier.trim() });
      const data = res?.data || {};
      setForgotMeta({
        email: data.email || forgotForm.identifier.trim(),
        testOtp: data.testOtp || '',
      });
      setForgotStep('otp');
      setSuccessMsg(
        data.testOtp
          ? t('messages.otpGeneratedTest', { email: data.email, otp: data.testOtp })
          : t('messages.otpSentInbox', { email: data.email })
      );
    } catch (err) {
      setError(err.message || t('messages.sendOtpFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!forgotForm.otp.trim()) {
      setError(t('validation.otpRequired'));
      return;
    }

    setLoading(true);
    try {
      await verifyMerchantForgotOtp({
        identifier: forgotForm.identifier.trim(),
        otp: forgotForm.otp.trim(),
      });
      setForgotStep('reset');
      setSuccessMsg(t('messages.otpVerified'));
    } catch (err) {
      setError(err.message || t('messages.invalidOtp'));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!forgotForm.new_password || forgotForm.new_password.length < 6) {
      setError(t('validation.newPasswordMinLength'));
      return;
    }
    if (forgotForm.new_password !== forgotForm.confirm_password) {
      setError(t('validation.passwordsMismatch'));
      return;
    }

    setLoading(true);
    try {
      const res = await resetMerchantPassword({
        identifier: forgotForm.identifier.trim(),
        otp: forgotForm.otp.trim(),
        new_password: forgotForm.new_password,
      });
      await completeMerchantAuth(res.data, navigate);
      setMode('login');
      setForgotStep('request');
      setLoginForm({ identifier: '', password: '' });
      setForgotForm({ identifier: '', otp: '', new_password: '', confirm_password: '' });
      setForgotMeta({ email: '', testOtp: '' });
    } catch (err) {
      setError(err.message || t('messages.resetPasswordFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-[var(--mobile-container-padding)]"
      onClick={closePopup}
      role="dialog"
      aria-modal="true"
      aria-labelledby="merchant-auth-title"
    >
      <div
        className="max-h-[88vh] w-full max-w-[410px] overflow-y-auto rounded-[20px] bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 id="merchant-auth-title" className="text-lg font-bold text-secondary">
              {mode === 'login'
                ? t('auth.loginTitle')
                : mode === 'register'
                ? t('auth.registerTitle')
                : t('auth.forgotTitle')}
            </h2>
            <p className="text-xs text-muted">
              {mode === 'login'
                ? t('auth.loginSubtitle')
                : mode === 'register'
                ? t('auth.registerSubtitle')
                : forgotStep === 'request'
                ? t('auth.forgotStep1Subtitle')
                : forgotStep === 'otp'
                ? t('auth.forgotStep2Subtitle', { email: forgotMeta.email || '' })
                : t('auth.forgotStep3Subtitle')}
            </p>
          </div>
          <button
            type="button"
            onClick={closePopup}
            aria-label={t('common.close')}
            className="inline-flex cursor-pointer items-center justify-center rounded-full border-0 bg-gray-100 p-1.5 text-gray-600 hover:bg-gray-200"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="mb-3 rounded-xl bg-red-50 px-3 py-2 text-xs font-medium text-red-600">
            {error}
          </div>
        )}

        {successMsg && (
          <div className="mb-3 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
            {successMsg}
          </div>
        )}

        {mode === 'login' ? (
          <form key="login-form" onSubmit={handleLoginSubmit}>
            <Input
              id="merchantLoginIdentifier"
              placeholder={t('auth.identifierPlaceholder')}
              icon={<Phone size={16} />}
              value={loginForm.identifier}
              onChange={(e) => setLoginForm((p) => ({ ...p, identifier: e.target.value }))}
            />
            <Input
              id="merchantLoginPassword"
              type="password"
              placeholder={t('auth.passwordPlaceholder')}
              icon={<Lock size={16} />}
              value={loginForm.password}
              onChange={(e) => setLoginForm((p) => ({ ...p, password: e.target.value }))}
            />
            <div className="-mt-1 mb-3 flex justify-end">
              <button
                type="button"
                onClick={openForgotMode}
                className="cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-secondary underline decoration-primary hover:text-primary"
              >
                {t('auth.forgotPasswordLink')}
              </button>
            </div>
            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
              {t('auth.loginContinue')}
            </Button>
          </form>
        ) : mode === 'forgot' ? (
          forgotStep === 'request' ? (
            <form key="forgot-request-form" onSubmit={handleForgotSendOtp}>
              <Input
                id="merchantForgotIdentifier"
                name="forgot_identifier"
                placeholder={t('auth.forgotIdentifierPlaceholder')}
                icon={<Mail size={16} />}
                value={forgotForm.identifier}
                onChange={(e) => setForgotForm((p) => ({ ...p, identifier: e.target.value }))}
              />
              <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                {t('auth.sendOtp')}
              </Button>
            </form>
          ) : forgotStep === 'otp' ? (
            <form key="forgot-otp-form" onSubmit={handleForgotVerifyOtp} autoComplete="off">
              <Input
                id="merchantForgotOtp"
                name="otp"
                label={t('auth.otpLabel')}
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                placeholder={t('auth.otpPlaceholder')}
                icon={<ShieldCheck size={16} />}
                value={forgotForm.otp}
                onChange={(e) => setForgotForm((p) => ({ ...p, otp: e.target.value }))}
              />
              <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                {t('auth.verifyOtp')}
              </Button>
              <div className="mt-2.5 flex justify-center">
                <button
                  type="button"
                  onClick={handleForgotSendOtp}
                  disabled={loading}
                  className="cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-muted underline hover:text-secondary"
                >
                  {t('auth.resendOtp')}
                </button>
              </div>
            </form>
          ) : (
            <form key="forgot-reset-form" onSubmit={handleForgotResetPassword} autoComplete="off">
              <Input
                id="merchantForgotNewPassword"
                name="new_password"
                label={t('auth.newPasswordLabel')}
                type="password"
                autoComplete="new-password"
                placeholder={t('auth.newPasswordPlaceholder')}
                icon={<KeyRound size={16} />}
                value={forgotForm.new_password}
                onChange={(e) => setForgotForm((p) => ({ ...p, new_password: e.target.value }))}
              />
              <Input
                id="merchantForgotConfirmPassword"
                name="confirm_password"
                label={t('auth.confirmPasswordLabel')}
                type="password"
                autoComplete="new-password"
                placeholder={t('auth.confirmPasswordPlaceholder')}
                icon={<Lock size={16} />}
                value={forgotForm.confirm_password}
                onChange={(e) =>
                  setForgotForm((p) => ({ ...p, confirm_password: e.target.value }))
                }
              />
              <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                {t('auth.resetPassword')}
              </Button>
            </form>
          )
        ) : (
          <form onSubmit={handleRegisterSubmit}>
            <Input
              id="merchantRegName"
              placeholder={t('auth.ownerNamePlaceholder')}
              icon={<User size={16} />}
              value={registerForm.name}
              onChange={(e) => setRegisterForm((p) => ({ ...p, name: e.target.value }))}
            />
            <Input
              id="merchantRegMobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder={t('auth.mobilePlaceholder')}
              icon={<Phone size={16} />}
              value={registerForm.mobile_number}
              onChange={(e) =>
                setRegisterForm((p) => ({
                  ...p,
                  mobile_number: e.target.value.replace(/\D/g, '').slice(0, 10),
                }))
              }
            />
            <Input
              id="merchantRegEmail"
              type="email"
              placeholder={t('auth.emailPlaceholder')}
              icon={<Mail size={16} />}
              value={registerForm.email}
              onChange={(e) => setRegisterForm((p) => ({ ...p, email: e.target.value }))}
            />
            <Input
              id="merchantRegAddress"
              placeholder={t('auth.addressPlaceholder')}
              icon={<MapPin size={16} />}
              value={registerForm.address}
              onChange={(e) => setRegisterForm((p) => ({ ...p, address: e.target.value }))}
            />
            <Input
              id="merchantRegPassword"
              type="password"
              placeholder={t('auth.createPasswordPlaceholder')}
              icon={<Lock size={16} />}
              value={registerForm.password}
              onChange={(e) => setRegisterForm((p) => ({ ...p, password: e.target.value }))}
            />
            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
              {t('auth.registerContinue')}
            </Button>
          </form>
        )}
        <div className="mt-4 border-t border-border-light pt-3.5 text-center text-xs text-muted">
          {mode === 'login' ? (
            <span>
              {t('auth.noAccount')}{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className="cursor-pointer border-0 bg-transparent p-0 font-bold text-secondary underline hover:text-primary"
              >
                {t('auth.registerNew')}
              </button>
            </span>
          ) : (
            <span>
              {mode === 'forgot' ? `${t('auth.rememberedPassword')} ` : `${t('auth.haveAccount')} `}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setSuccessMsg('');
                }}
                className="cursor-pointer border-0 bg-transparent p-0 font-bold text-secondary underline hover:text-primary"
              >
                {t('auth.backToLogin')}
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
