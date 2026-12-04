import { useState } from 'react';
import { KeyRound, Lock, X } from 'lucide-react';
import { changeMerchantPasswordApi } from '../../services/merchantAuthService';
import { Button } from './Button';
import { Input } from './Input';

export function ChangePasswordModal({ isOpen, onClose }) {
  const [form, setForm] = useState({
    current_password: '',
    new_password: '',
    confirm_password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  if (!isOpen) return null;

  const handleClose = () => {
    setForm({ current_password: '', new_password: '', confirm_password: '' });
    setError('');
    setSuccessMsg('');
    onClose?.();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!form.current_password) {
      setError('Please enter your current password.');
      return;
    }
    if (!form.new_password || form.new_password.length < 6) {
      setError('New password must be at least 6 characters.');
      return;
    }
    if (form.new_password !== form.confirm_password) {
      setError('New passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await changeMerchantPasswordApi({
        current_password: form.current_password,
        new_password: form.new_password,
      });
      setSuccessMsg('Password changed successfully!');
      setForm({ current_password: '', new_password: '', confirm_password: '' });
      setTimeout(() => {
        handleClose();
      }, 1200);
    } catch (err) {
      setError(err.message || 'Failed to change password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-password-title"
    >
      <div
        className="w-full max-w-[400px] rounded-[20px] bg-white p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 id="change-password-title" className="text-lg font-bold text-secondary">
              Change Password
            </h2>
            <p className="text-xs text-muted">Update your merchant account password</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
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

        <form onSubmit={handleSubmit}>
          <Input
            id="currentPasswordInput"
            type="password"
            placeholder="Current Password"
            icon={<Lock size={16} />}
            value={form.current_password}
            onChange={(e) => setForm((p) => ({ ...p, current_password: e.target.value }))}
          />
          <Input
            id="newPasswordInput"
            type="password"
            placeholder="New Password (min 6 chars)"
            icon={<KeyRound size={16} />}
            value={form.new_password}
            onChange={(e) => setForm((p) => ({ ...p, new_password: e.target.value }))}
          />
          <Input
            id="confirmNewPasswordInput"
            type="password"
            placeholder="Confirm New Password"
            icon={<Lock size={16} />}
            value={form.confirm_password}
            onChange={(e) => setForm((p) => ({ ...p, confirm_password: e.target.value }))}
          />
          <Button type="submit" variant="primary" size="lg" fullWidth loading={loading}>
            Update Password
          </Button>
        </form>
      </div>
    </div>
  );
}
