import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Mail, ShieldCheck, Truck } from 'lucide-react';
import { Button } from '../../components/common/Button';
import { InputField } from '../../components/forms/InputField';
import { APP_CONFIG } from '../../constants/appConfig';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import {
  getAdminToken,
  saveAdminSession,
  sendAdminOtp,
  verifyAdminOtp,
} from '../../services/adminService';

export function AdminLogin() {
  const navigate = useNavigate();
  const { siteName } = useAppContext();
  const [email, setEmail] = useState(APP_CONFIG.adminDefaultEmail);
  const [otp, setOtp] = useState('');
  const [step, setStep] = useState('email'); // 'email' | 'otp'
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [testOtpHint, setTestOtpHint] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (getAdminToken()) {
      navigate(ROUTES.ADMIN_DASHBOARD, { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const handleSendOtp = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setInfo('');
    setTestOtpHint('');
    setLoading(true);

    try {
      const res = await sendAdminOtp(email.trim());
      setStep('otp');
      setCooldown(30);
      setInfo(res.message || `OTP sent to ${email}`);
      if (res.data?.otpMode === 'test' && res.data?.testOtp) {
        setTestOtpHint(res.data.testOtp);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await verifyAdminOtp(email.trim(), otp.trim());
      saveAdminSession(res.data.token, res.data.admin);
      navigate(ROUTES.ADMIN_DASHBOARD, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5F5F5] px-4 py-10">
      <div className="w-full max-w-md rounded-3xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#FFB900] text-[#111111]">
            <Truck className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-[#111111]">
              {siteName} Admin
            </h1>
            <p className="text-xs font-normal text-gray-500">Sign in with Email OTP</p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        {info && (
          <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
            {info}
          </div>
        )}

        {testOtpHint && (
          <div className="mb-4 flex items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
            <span>
              Local Test Mode OTP: <strong className="font-mono text-sm">{testOtpHint}</strong>
            </span>
            <button
              type="button"
              onClick={() => setOtp(testOtpHint)}
              className="rounded-lg bg-[#FFB900] px-2.5 py-1 text-[11px] font-bold text-[#111111]"
            >
              Auto-fill
            </button>
          </div>
        )}

        {step === 'email' ? (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <InputField
              id="admin-email"
              type="email"
              label="Admin Email"
              placeholder="codelock2021@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <Button type="submit" className="w-full" disabled={loading}>
              <Mail className="h-4 w-4" />
              {loading ? 'Sending OTP...' : 'Send OTP'}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="rounded-xl bg-[#F5F5F5] px-3.5 py-2.5 text-xs text-gray-600">
              Logging in as <span className="font-semibold text-[#111111]">{email}</span>
              <button
                type="button"
                onClick={() => {
                  setStep('email');
                  setOtp('');
                  setError('');
                  setInfo('');
                  setTestOtpHint('');
                }}
                className="ml-2 font-semibold text-[#111111] underline"
              >
                Change
              </button>
            </div>

            <InputField
              id="admin-otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              label="Enter 6-Digit OTP"
              placeholder="123456"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
              required
            />

            <Button type="submit" className="w-full" disabled={loading || otp.length < 4}>
              <ShieldCheck className="h-4 w-4" />
              {loading ? 'Verifying...' : 'Verify & Login'}
            </Button>

            <div className="flex items-center justify-between pt-1 text-xs">
              <span className="flex items-center gap-1 text-gray-500">
                <KeyRound className="h-3.5 w-3.5" />
                Didn&apos;t receive OTP?
              </span>
              <button
                type="button"
                disabled={loading || cooldown > 0}
                onClick={handleSendOtp}
                className="font-semibold text-[#111111] underline disabled:opacity-40"
              >
                {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
