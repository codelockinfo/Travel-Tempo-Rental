import { useEffect, useState } from 'react';
import { Lock, Mail, MapPin, Phone, User } from 'lucide-react';
import { AdminModal } from './AdminModal';
import { Button } from '../common/Button';
import { Input } from '../common/Input';

const EMPTY_FORM = {
  name: '',
  mobile_number: '',
  email: '',
  address: '',
  password: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function MerchantFormModal({ open, merchant = null, onClose, onSubmit }) {
  const isEdit = Boolean(merchant);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (merchant) {
      setForm({
        name: merchant.name || '',
        mobile_number: merchant.mobile_number || '',
        email: merchant.email || '',
        address: merchant.address || '',
        password: '',
      });
    } else {
      setForm(EMPTY_FORM);
    }
    setErrors({});
  }, [open, merchant]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key] || errors.submit) {
      setErrors((prev) => ({ ...prev, [key]: '', submit: '' }));
    }
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.name.trim()) {
      nextErrors.name = 'Owner / Merchant name is required.';
    }
    if (!/^\d{10}$/.test(form.mobile_number.trim())) {
      nextErrors.mobile_number = 'Valid 10-digit mobile number is required.';
    }
    if (form.email.trim() && !EMAIL_REGEX.test(form.email.trim())) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!isEdit && (!form.password || form.password.length < 6)) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }
    if (isEdit && form.password && form.password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setErrors((prev) => ({ ...prev, submit: '' }));
    try {
      const payload = {
        name: form.name.trim(),
        mobile_number: form.mobile_number.trim(),
        email: form.email.trim(),
        address: form.address.trim(),
      };
      if (form.password) {
        payload.password = form.password;
      }
      await onSubmit(payload);
    } catch (err) {
      setErrors((prev) => ({ ...prev, submit: err.message || 'Failed to save merchant.' }));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminModal
      open={open}
      onClose={() => !submitting && onClose()}
      title={isEdit ? 'Edit Merchant' : 'Add Merchant'}
      subtitle={
        isEdit
          ? 'Update merchant details (same fields as frontend registration).'
          : 'Create a merchant account using the same fields as frontend registration.'
      }
      maxWidth="max-w-md"
    >
      <form onSubmit={handleSubmit} noValidate>
        {errors.submit && (
          <div className="mb-3.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {errors.submit}
          </div>
        )}

        <Input
          id="adminMerchantName"
          label="Owner / Merchant Name *"
          placeholder="Owner / Merchant Name"
          icon={<User size={16} />}
          value={form.name}
          onChange={(e) => updateField('name', e.target.value)}
          error={errors.name}
        />

        <Input
          id="adminMerchantMobile"
          label="Mobile Number *"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          placeholder="10-digit mobile number"
          icon={<Phone size={16} />}
          value={form.mobile_number}
          onChange={(e) =>
            updateField('mobile_number', e.target.value.replace(/\D/g, '').slice(0, 10))
          }
          error={errors.mobile_number}
        />

        <Input
          id="adminMerchantEmail"
          label="Email (Optional)"
          type="email"
          placeholder="Email (Optional)"
          icon={<Mail size={16} />}
          value={form.email}
          onChange={(e) => updateField('email', e.target.value)}
          error={errors.email}
        />

        <Input
          id="adminMerchantAddress"
          label="Address (Area, Surat)"
          placeholder="Address (Area, Surat)"
          icon={<MapPin size={16} />}
          value={form.address}
          onChange={(e) => updateField('address', e.target.value)}
          error={errors.address}
        />

        <Input
          id="adminMerchantPassword"
          label={isEdit ? 'New Password (Optional)' : 'Password *'}
          type="password"
          placeholder={
            isEdit
              ? 'Leave blank to keep current password (min 6 chars)'
              : 'Create Password (min 6 chars)'
          }
          icon={<Lock size={16} />}
          value={form.password}
          onChange={(e) => updateField('password', e.target.value)}
          error={errors.password}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={submitting}
            className="!rounded-xl !font-medium"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            disabled={submitting}
            className="!rounded-xl !font-medium"
          >
            {submitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Merchant'}
          </Button>
        </div>
      </form>
    </AdminModal>
  );
}
