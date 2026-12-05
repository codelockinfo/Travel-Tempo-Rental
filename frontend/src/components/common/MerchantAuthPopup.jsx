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

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[6-9]\d{9}$/;
const LETTERS_ONLY_NAME = /[^a-zA-Z\s.'-]/g;

function normalizeMobileDigits(raw = '') {
  let digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1);
  }
  return digits;
}

export function MerchantAuthPopup() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isAuthPopupOpen, setIsAuthPopupOpen, setPendingAuthRoute, completeMerchantAuth } =
    useAppContext();

  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    name: '',
    mobile_number: '',
    email: '',
    address: '',
    password: '',
  });
  const [forgotStep, setForgotStep] = useState('request'); // 'request' | 'otp' | 'reset'
  const [forgotForm, setForgotForm] = useState({
    identifier: '',
    otp: '',
    new_password: '',
    confirm_password: '',
  });
  const [forgotMeta, setForgotMeta] = useState({ email: '', testOtp: '' });

  if (!isAuthPopupOpen) return null;

  const clearFieldError = (field) => {
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateIdentifier = (rawValue, requiredKey) => {
    const clean = String(rawValue || '').trim();
    if (!clean) return t(requiredKey);
    const isEmail = clean.includes('@');
    if (isEmail) {
      return EMAIL_REGEX.test(clean) ? '' : t('validation.identifierInvalid');
    }
    const isPhoneAttempt = /^[+\d\s-]+$/.test(clean);
    if (!isPhoneAttempt) {
      return t('validation.identifierInvalid');
    }
    const digits = normalizeMobileDigits(clean);
    return MOBILE_REGEX.test(digits) ? '' : t('validation.identifierInvalid');
  };

  const validateLoginField = (field, value) => {
    if (field === 'login_identifier') {
      return validateIdentifier(value, 'validation.identifierRequired');
    }
    if (field === 'login_password') {
      const val = String(value || '');
      if (!val) return t('validation.loginRequiredFields');
      if (val.length < 6) return t('validation.passwordMinLength');
      return '';
    }
    return '';
  };

  const validateRegisterField = (field, value) => {
    const val = String(value || '');
    if (field === 'reg_name') {
      const clean = val.trim();
      if (!clean) return t('validation.merchantNameRequired');
      const letterCount = (clean.match(/[a-zA-Z]/g) || []).length;
      if (letterCount < 2) return t('validation.merchantNameInvalid');
      return '';
    }
    if (field === 'reg_mobile') {
      const digits = val.replace(/\D/g, '');
      if (!digits || !MOBILE_REGEX.test(digits)) {
        return t('validation.mobileRequired');
      }
      return '';
    }
    if (field === 'reg_email') {
      const clean = val.trim();
      if (clean && !EMAIL_REGEX.test(clean)) return t('validation.emailInvalid');
      return '';
    }
    if (field === 'reg_address') {
      const clean = val.trim();
      if (clean && clean.length < 3) return t('validation.addressMinLength');
      return '';
    }
    if (field === 'reg_password') {
      if (!val || val.length < 6) return t('validation.passwordMinLength');
      return '';
    }
    return '';
  };

  const handleFieldBlur = (validator, field, value) => {
    const msg = validator(field, value);
    setFieldErrors((prev) => ({ ...prev, [field]: msg }));
  };

  const closePopup = () => {
    setIsAuthPopupOpen(false);
    setPendingAuthRoute(null);
    setError('');
    setSuccessMsg('');
    setFieldErrors({});
  };

  const openForgotMode = () => {
    setMode('forgot');
    setForgotStep('request');
    setError('');
    setSuccessMsg('');
    setFieldErrors({});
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
    const nextErrors = {
      login_identifier: validateLoginField('login_identifier', loginForm.identifier),
      login_password: validateLoginField('login_password', loginForm.password),
    };
    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) {
      setFieldErrors(nextErrors);
      return;
    }

    const cleanId = loginForm.identifier.trim();
    const isEmail = cleanId.includes('@');
    const normalizedIdentifier = isEmail ? cleanId.toLowerCase() : normalizeMobileDigits(cleanId);

    setLoading(true);
    try {
      const res = await loginMerchant({
        identifier: normalizedIdentifier,
        password: loginForm.password,
      });
      await completeMerchantAuth(res.data, navigate);
      setLoginForm({ identifier: '', password: '' });
      setFieldErrors({});
    } catch (err) {
      setError(err.message || t('messages.loginFailed'));
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const nextErrors = {
      reg_name: validateRegisterField('reg_name', registerForm.name),
      reg_mobile: validateRegisterField('reg_mobile', registerForm.mobile_number),
      reg_email: validateRegisterField('reg_email', registerForm.email),
      reg_address: validateRegisterField('reg_address', registerForm.address),
      reg_password: validateRegisterField('reg_password', registerForm.password),
    };
    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) {
      setFieldErrors(nextErrors);
      return;
    }

    setLoading(true);
    try {
      const res = await registerMerchant({
        name: registerForm.name.trim(),
        mobile_number: registerForm.mobile_number.replace(/\D/g, '').slice(0, 10),
        email: registerForm.email.trim(),
        address: registerForm.address.trim(),
        password: registerForm.password,
      });
      await completeMerchantAuth(res.data, navigate);
      setRegisterForm({ name: '', mobile_number: '', email: '', address: '', password: '' });
      setFieldErrors({});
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
    const idErr = validateIdentifier(forgotForm.identifier, 'validation.identifierRequired');
    if (idErr) {
      setFieldErrors({ forgot_identifier: idErr });
      return;
    }

    const cleanId = forgotForm.identifier.trim();
    const normalizedIdentifier = cleanId.includes('@')
      ? cleanId.toLowerCase()
      : normalizeMobileDigits(cleanId);

    setLoading(true);
    try {
      const res = await sendMerchantForgotOtp({ identifier: normalizedIdentifier });
      const data = res?.data || {};
      setForgotMeta({
        email: data.email || normalizedIdentifier,
        testOtp: data.testOtp || '',
      });
      setForgotStep('otp');
      setFieldErrors({});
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

    const cleanOtp = forgotForm.otp.replace(/\D/g, '');
    if (!cleanOtp) {
      setFieldErrors({ forgot_otp: t('validation.otpRequired') });
      return;
    }
    if (!/^\d{6}$/.test(cleanOtp)) {
      setFieldErrors({ forgot_otp: t('validation.otpInvalid') });
      return;
    }

    const cleanId = forgotForm.identifier.trim();
    const normalizedIdentifier = cleanId.includes('@')
      ? cleanId.toLowerCase()
      : normalizeMobileDigits(cleanId);

    setLoading(true);
    try {
      await verifyMerchantForgotOtp({
        identifier: normalizedIdentifier,
        otp: cleanOtp,
      });
      setForgotStep('reset');
      setFieldErrors({});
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

    const nextErrors = {
      forgot_new_password:
        !forgotForm.new_password || forgotForm.new_password.length < 6
          ? t('validation.newPasswordMinLength')
          : '',
      forgot_confirm_password:
        forgotForm.new_password !== forgotForm.confirm_password
          ? t('validation.passwordsMismatch')
          : '',
    };
    if (Object.values(nextErrors).some(Boolean)) {
      setFieldErrors(nextErrors);
      return;
    }

    const cleanId = forgotForm.identifier.trim();
    const normalizedIdentifier = cleanId.includes('@')
      ? cleanId.toLowerCase()
      : normalizeMobileDigits(cleanId);

    setLoading(true);
    try {
      const res = await resetMerchantPassword({
        identifier: normalizedIdentifier,
        otp: forgotForm.otp.replace(/\D/g, ''),
        new_password: forgotForm.new_password,
      });
      await completeMerchantAuth(res.data, navigate);
      setMode('login');
      setForgotStep('request');
      setLoginForm({ identifier: '', password: '' });
      setForgotForm({ identifier: '', otp: '', new_password: '', confirm_password: '' });
      setForgotMeta({ email: '', testOtp: '' });
      setFieldErrors({});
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
          <form key="login-form" onSubmit={handleLoginSubmit} noValidate>
            <Input
              id="merchantLoginIdentifier"
              maxLength={120}
              placeholder={t('auth.identifierPlaceholder')}
              icon={<Phone size={16} />}
              value={loginForm.identifier}
              onChange={(e) => {
                setLoginForm((p) => ({ ...p, identifier: e.target.value }));
                clearFieldError('login_identifier');
              }}
              onBlur={() => handleFieldBlur(validateLoginField, 'login_identifier', loginForm.identifier)}
              error={fieldErrors.login_identifier}
            />
            <Input
              id="merchantLoginPassword"
              type="password"
              maxLength={100}
              placeholder={t('auth.passwordPlaceholder')}
              icon={<Lock size={16} />}
              value={loginForm.password}
              onChange={(e) => {
                setLoginForm((p) => ({ ...p, password: e.target.value }));
                clearFieldError('login_password');
              }}
              onBlur={() => handleFieldBlur(validateLoginField, 'login_password', loginForm.password)}
              error={fieldErrors.login_password}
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
            <form key="forgot-request-form" onSubmit={handleForgotSendOtp} noValidate>
              <Input
                id="merchantForgotIdentifier"
                name="forgot_identifier"
                maxLength={120}
                placeholder={t('auth.forgotIdentifierPlaceholder')}
                icon={<Mail size={16} />}
                value={forgotForm.identifier}
                onChange={(e) => {
                  setForgotForm((p) => ({ ...p, identifier: e.target.value }));
                  clearFieldError('forgot_identifier');
                }}
                error={fieldErrors.forgot_identifier}
              />
              <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                {t('auth.sendOtp')}
              </Button>
            </form>
          ) : forgotStep === 'otp' ? (
            <form key="forgot-otp-form" onSubmit={handleForgotVerifyOtp} autoComplete="off" noValidate>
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
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, '').slice(0, 6);
                  setForgotForm((p) => ({ ...p, otp: digits }));
                  clearFieldError('forgot_otp');
                }}
                error={fieldErrors.forgot_otp}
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
            <form key="forgot-reset-form" onSubmit={handleForgotResetPassword} autoComplete="off" noValidate>
              <Input
                id="merchantForgotNewPassword"
                name="new_password"
                label={t('auth.newPasswordLabel')}
                type="password"
                maxLength={100}
                autoComplete="new-password"
                placeholder={t('auth.newPasswordPlaceholder')}
                icon={<KeyRound size={16} />}
                value={forgotForm.new_password}
                onChange={(e) => {
                  setForgotForm((p) => ({ ...p, new_password: e.target.value }));
                  clearFieldError('forgot_new_password');
                }}
                error={fieldErrors.forgot_new_password}
              />
              <Input
                id="merchantForgotConfirmPassword"
                name="confirm_password"
                label={t('auth.confirmPasswordLabel')}
                type="password"
                maxLength={100}
                autoComplete="new-password"
                placeholder={t('auth.confirmPasswordPlaceholder')}
                icon={<Lock size={16} />}
                value={forgotForm.confirm_password}
                onChange={(e) => {
                  setForgotForm((p) => ({ ...p, confirm_password: e.target.value }));
                  clearFieldError('forgot_confirm_password');
                }}
                error={fieldErrors.forgot_confirm_password}
              />
              <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                {t('auth.resetPassword')}
              </Button>
            </form>
          )
        ) : (
          <form onSubmit={handleRegisterSubmit} noValidate>
            <Input
              id="merchantRegName"
              maxLength={60}
              placeholder={t('auth.ownerNamePlaceholder')}
              icon={<User size={16} />}
              value={registerForm.name}
              onChange={(e) => {
                const cleaned = e.target.value.replace(LETTERS_ONLY_NAME, '');
                setRegisterForm((p) => ({ ...p, name: cleaned }));
                clearFieldError('reg_name');
              }}
              onBlur={() => handleFieldBlur(validateRegisterField, 'reg_name', registerForm.name)}
              error={fieldErrors.reg_name}
            />
            <Input
              id="merchantRegMobile"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder={t('auth.mobilePlaceholder')}
              icon={<Phone size={16} />}
              value={registerForm.mobile_number}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                setRegisterForm((p) => ({ ...p, mobile_number: digits }));
                clearFieldError('reg_mobile');
              }}
              onBlur={() => handleFieldBlur(validateRegisterField, 'reg_mobile', registerForm.mobile_number)}
              error={fieldErrors.reg_mobile}
            />
            <Input
              id="merchantRegEmail"
              type="email"
              maxLength={120}
              placeholder={t('auth.emailPlaceholder')}
              icon={<Mail size={16} />}
              value={registerForm.email}
              onChange={(e) => {
                setRegisterForm((p) => ({ ...p, email: e.target.value }));
                clearFieldError('reg_email');
              }}
              onBlur={() => handleFieldBlur(validateRegisterField, 'reg_email', registerForm.email)}
              error={fieldErrors.reg_email}
            />
            <Input
              id="merchantRegAddress"
              maxLength={200}
              placeholder={t('auth.addressPlaceholder')}
              icon={<MapPin size={16} />}
              value={registerForm.address}
              onChange={(e) => {
                setRegisterForm((p) => ({ ...p, address: e.target.value }));
                clearFieldError('reg_address');
              }}
              onBlur={() => handleFieldBlur(validateRegisterField, 'reg_address', registerForm.address)}
              error={fieldErrors.reg_address}
            />
            <Input
              id="merchantRegPassword"
              type="password"
              maxLength={100}
              placeholder={t('auth.createPasswordPlaceholder')}
              icon={<Lock size={16} />}
              value={registerForm.password}
              onChange={(e) => {
                setRegisterForm((p) => ({ ...p, password: e.target.value }));
                clearFieldError('reg_password');
              }}
              onBlur={() => handleFieldBlur(validateRegisterField, 'reg_password', registerForm.password)}
              error={fieldErrors.reg_password}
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
                  setFieldErrors({});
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
                  setFieldErrors({});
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
