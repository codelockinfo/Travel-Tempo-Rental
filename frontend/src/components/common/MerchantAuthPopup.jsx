import { useState } from 'react';
import { Lock, Mail, MapPin, Phone, User, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppContext } from '../../context/AppContext';
import { loginMerchant, registerMerchant } from '../../services/merchantAuthService';
import { Button } from './Button';
import { Input } from './Input';

export function MerchantAuthPopup() {
  const navigate = useNavigate();
  const { isAuthPopupOpen, setIsAuthPopupOpen, setPendingAuthRoute, completeMerchantAuth } =
    useAppContext();

  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [loginForm, setLoginForm] = useState({ identifier: '', password: '' });
  const [registerForm, setRegisterForm] = useState({
    name: '',
    mobile_number: '',
    email: '',
    address: '',
    password: '',
  });

  if (!isAuthPopupOpen) return null;

  const closePopup = () => {
    setIsAuthPopupOpen(false);
    setPendingAuthRoute(null);
    setError('');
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
              {mode === 'login' ? 'Login' : 'Merchant Register'}
            </h2>
            <p className="text-xs text-muted">
              {mode === 'login'
                ? 'Login to add & manage your tempo'
                : 'Create a merchant account to list your tempo'}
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

        {mode === 'login' ? (
          <form onSubmit={handleLoginSubmit}>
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
            <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
              Login &amp; Continue
            </Button>
          </form>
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
              Already have a merchant account?{' '}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="cursor-pointer border-0 bg-transparent p-0 font-bold text-secondary underline hover:text-primary"
              > Login
              </button>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
