import { useState } from 'react';
import { KeyRound, Lock, Mail, MapPin, Phone, ShieldCheck, User, X } from 'lucide-react';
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
  const [forgotStep, setForgotStep] = useState('request'); // 'request' | 'reset'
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
      setError('Please enter your mobile number/email and password.');
      return;
    }

    setLoading(true);
    try {
      const res = await loginMerchant(loginForm);
      await completeMerchantAuth(res.data, navigate);
      setLoginForm({ identifier: '', password: '' });
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!registerForm.name.trim()) {
      setError('Owner / Merchant name is required.');
      return;
    }
    if (!registerForm.mobile_number.trim() || registerForm.mobile_number.replace(/\D/g, '').length < 10) {
      setError('Valid 10-digit mobile number is required.');
      return;
    }
    if (!registerForm.password || registerForm.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await registerMerchant(registerForm);
      await completeMerchantAuth(res.data, navigate);
      setRegisterForm({ name: '', mobile_number: '', email: '', address: '', password: '' });
    } catch (err) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!forgotForm.identifier.trim()) {
      setError('Please enter your registered email or mobile number.');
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
          ? `OTP generated for ${data.email} (Test OTP: ${data.testOtp})`
          : `OTP sent to ${data.email}. Please check your inbox.`
      );
    } catch (err) {
      setError(err.message || 'Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!forgotForm.otp.trim()) {
      setError('Please enter the 6-digit OTP.');
      return;
    }

    setLoading(true);
    try {
      await verifyMerchantForgotOtp({
        identifier: forgotForm.identifier.trim(),
        otp: forgotForm.otp.trim(),
      });
      setForgotStep('reset');
      setSuccessMsg('OTP verified! Now enter your new password.');
    } catch (err) {
      setError(err.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotResetPassword = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!forgotForm.new_password || forgotForm.new_password.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (forgotForm.new_password !== forgotForm.confirm_password) {
      setError('Passwords do not match.');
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
      setError(err.message || 'Failed to reset password');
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
                ? 'Login'
                : mode === 'register'
                ? 'Merchant Register'
                : 'Forgot Password'}
            </h2>
            <p className="text-xs text-muted">
              {mode === 'login'
                ? 'Login to add & manage your tempo'
                : mode === 'register'
                ? 'Create a merchant account to list your tempo'
                : forgotStep === 'request'
                ? 'Enter your registered email or mobile to receive an OTP'
                : forgotStep === 'otp'
                ? `Enter the OTP sent to ${forgotMeta.email || 'your email'}`
                : 'Create a new password for your account'}
            </p>
          </div>
          <button
            type="button"
            onClick={closePopup}
            aria-label="Close popup"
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
              placeholder="Mobile Number or Email"
              icon={<Phone size={16} />}
              value={loginForm.identifier}
              onChange={(e) => setLoginForm((p) => ({ ...p, identifier: e.target.value }))}
            />
            <Input
              id="merchantLoginPassword"
              type="password"
              placeholder="Password"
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
                Forgot Password?
              </button>
            </div>
            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
              Login &amp; Continue
            </Button>
          </form>
        ) : mode === 'forgot' ? (
          forgotStep === 'request' ? (
            <form key="forgot-request-form" onSubmit={handleForgotSendOtp}>
              <Input
                id="merchantForgotIdentifier"
                name="forgot_identifier"
                placeholder="Registered Email or Mobile Number"
                icon={<Mail size={16} />}
                value={forgotForm.identifier}
                onChange={(e) => setForgotForm((p) => ({ ...p, identifier: e.target.value }))}
              />
              <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                Send OTP
              </Button>
            </form>
          ) : forgotStep === 'otp' ? (
            <form key="forgot-otp-form" onSubmit={handleForgotVerifyOtp} autoComplete="off">
              <Input
                id="merchantForgotOtp"
                name="otp"
                label="Enter 6-Digit OTP"
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoComplete="one-time-code"
                placeholder="Enter 6-digit OTP"
                icon={<ShieldCheck size={16} />}
                value={forgotForm.otp}
                onChange={(e) => setForgotForm((p) => ({ ...p, otp: e.target.value }))}
              />
              <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                Verify OTP
              </Button>
              <div className="mt-2.5 flex justify-center">
                <button
                  type="button"
                  onClick={handleForgotSendOtp}
                  disabled={loading}
                  className="cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-muted underline hover:text-secondary"
                >
                  Resend OTP
                </button>
              </div>
            </form>
          ) : (
            <form key="forgot-reset-form" onSubmit={handleForgotResetPassword} autoComplete="off">
              <Input
                id="merchantForgotNewPassword"
                name="new_password"
                label="New Password"
                type="password"
                autoComplete="new-password"
                placeholder="New Password (min 6 chars)"
                icon={<KeyRound size={16} />}
                value={forgotForm.new_password}
                onChange={(e) => setForgotForm((p) => ({ ...p, new_password: e.target.value }))}
              />
              <Input
                id="merchantForgotConfirmPassword"
                name="confirm_password"
                label="Confirm New Password"
                type="password"
                autoComplete="new-password"
                placeholder="Confirm New Password"
                icon={<Lock size={16} />}
                value={forgotForm.confirm_password}
                onChange={(e) =>
                  setForgotForm((p) => ({ ...p, confirm_password: e.target.value }))
                }
              />
              <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
                Reset Password
              </Button>
            </form>
          )
        ) : (
          <form onSubmit={handleRegisterSubmit}>
            <Input
              id="merchantRegName"
              placeholder="Owner / Merchant Name"
              icon={<User size={16} />}
              value={registerForm.name}
              onChange={(e) => setRegisterForm((p) => ({ ...p, name: e.target.value }))}
            />
            <Input
              id="merchantRegMobile"
              type="tel"
              placeholder="Mobile Number (e.g. +91 98765 43210)"
              icon={<Phone size={16} />}
              value={registerForm.mobile_number}
              onChange={(e) => setRegisterForm((p) => ({ ...p, mobile_number: e.target.value }))}
            />
            <Input
              id="merchantRegEmail"
              type="email"
              placeholder="Email (Optional)"
              icon={<Mail size={16} />}
              value={registerForm.email}
              onChange={(e) => setRegisterForm((p) => ({ ...p, email: e.target.value }))}
            />
            <Input
              id="merchantRegAddress"
              placeholder="Address (Area, Surat)"
              icon={<MapPin size={16} />}
              value={registerForm.address}
              onChange={(e) => setRegisterForm((p) => ({ ...p, address: e.target.value }))}
            />
            <Input
              id="merchantRegPassword"
              type="password"
              placeholder="Create Password (min 6 chars)"
              icon={<Lock size={16} />}
              value={registerForm.password}
              onChange={(e) => setRegisterForm((p) => ({ ...p, password: e.target.value }))}
            />
            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
              Register &amp; Continue
            </Button>
          </form>
        )}

        {/* Bottom Login / Register Toggle */}
        <div className="mt-4 border-t border-border-light pt-3.5 text-center text-xs text-muted">
          {mode === 'login' ? (
            <span>
              Don&apos;t have a merchant account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
                className="cursor-pointer border-0 bg-transparent p-0 font-bold text-secondary underline hover:text-primary"
              >
                Register New
              </button>
            </span>
          ) : (
            <span>
              {mode === 'forgot' ? 'Remembered your password? ' : 'Already have a merchant account? '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setSuccessMsg('');
                }}
                className="cursor-pointer border-0 bg-transparent p-0 font-bold text-secondary underline hover:text-primary"
              >
                Back to Login
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
