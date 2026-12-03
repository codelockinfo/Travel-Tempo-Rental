import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Code2, Globe, ImagePlus, Mail, Save, Share2, X } from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { APP_CONFIG } from '../../constants/appConfig';
import { useAppContext } from '../../context/AppContext';
import { fetchAdminSettings, updateAdminSettings } from '../../services/adminService';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

const SETTINGS_TABS = [
  { id: 'seo', label: 'SEO & Identity', icon: Globe },
  { id: 'social', label: 'Social Media', icon: Share2 },
  { id: 'contact', label: 'Contact Information', icon: Mail },
  { id: 'scripts', label: 'Scripts & Advanced', icon: Code2 },
];

const DEFAULT_FORM = {
  seo_title: '',
  seo_description: '',
  seo_keywords: '',
  site_name: '',
  site_logo: null,
  share_banner: null,
  site_favicon: null,
  facebook_url: '',
  twitter_url: '',
  instagram_url: '',
  linkedin_url: '',
  youtube_url: '',
  contact_email: '',
  contact_phone: '',
  office_address: '',
  show_developed_by: true,
  developed_by_text: '',
  developed_by_link: '',
  header_scripts: '',
  footer_scripts: '',
};

function resolvePreviewUrl(val) {
  if (!val) return null;
  if (val.startsWith('data:') || val.startsWith('http')) return val;
  if (val.startsWith('/uploads/')) return `${BACKEND_ORIGIN}${val}`;
  return val;
}

function ImageSettingField({ label, helper, value, onChange }) {
  const inputRef = useRef(null);
  const previewSrc = resolvePreviewUrl(value);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      onChange(String(reader.result || ''));
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-medium uppercase tracking-wide text-gray-700">
        {label}
      </label>
      <div className="relative flex h-28 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-gray-300 bg-[#FAFAFA] p-3 transition hover:border-[#FFB900]">
        {previewSrc ? (
          <>
            <img
              src={previewSrc}
              alt={label}
              className="max-h-full max-w-full object-contain"
            />
            <button
              type="button"
              onClick={() => onChange(null)}
              title={`Remove ${label}`}
              className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-[#111111] text-white shadow-xs transition hover:bg-red-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="absolute bottom-2 right-2.5 rounded-lg bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#111111] shadow-xs hover:bg-white"
            >
              Change
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex flex-col items-center gap-1.5 text-xs font-normal text-gray-500 hover:text-[#111111]"
          >
            <ImagePlus className="h-5 w-5 text-gray-400" />
            <span>Click to upload {label.toLowerCase()}</span>
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
      {helper && <p className="text-[11px] font-normal text-gray-500">{helper}</p>}
    </div>
  );
}

export function AdminSettings() {
  const { refreshSiteSettings } = useAppContext();
  const [activeTab, setActiveTab] = useState('seo');
  const [form, setForm] = useState(DEFAULT_FORM);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetchAdminSettings()
      .then((res) => {
        if (!active) return;
        const s = res.data?.settings || {};
        setForm({
          seo_title: s.seo_title || '',
          seo_description: s.seo_description || '',
          seo_keywords: s.seo_keywords || '',
          site_name: s.site_name || '',
          site_logo: s.site_logo || null,
          share_banner: s.share_banner || null,
          site_favicon: s.site_favicon || null,
          facebook_url: s.facebook_url || '',
          twitter_url: s.twitter_url || '',
          instagram_url: s.instagram_url || '',
          linkedin_url: s.linkedin_url || '',
          youtube_url: s.youtube_url || '',
          contact_email: s.contact_email || '',
          contact_phone: s.contact_phone || '',
          office_address: s.office_address || '',
          show_developed_by: s.show_developed_by !== false,
          developed_by_text: s.developed_by_text || '',
          developed_by_link: s.developed_by_link || '',
          header_scripts: s.header_scripts || '',
          footer_scripts: s.footer_scripts || '',
        });
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const res = await updateAdminSettings(form);
      const s = res.data?.settings;
      if (s) {
        setForm((prev) => ({
          ...prev,
          site_logo: s.site_logo || null,
          share_banner: s.share_banner || null,
          site_favicon: s.site_favicon || null,
        }));
      }
      await refreshSiteSettings();
      setSuccess('Settings saved successfully.');
      setTimeout(() => setSuccess(''), 3500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Settings"
      subtitle="Configure global SEO, branding, social links, contact info, and tracking scripts"
    >
      {loading ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8">
          <Loader label="Loading site settings..." />
        </div>
      ) : (
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
          {/* Left Vertical Tabs Card */}
          <aside className="w-full shrink-0 rounded-2xl border border-gray-200 bg-white p-2.5 shadow-xs lg:w-64">
            <nav className="space-y-1">
              {SETTINGS_TABS.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setActiveTab(id);
                      setError('');
                    }}
                    className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#111111] text-white'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-[#111111]'
                    }`}
                  >
                    <Icon className={`h-4 w-4 shrink-0 ${isActive ? 'text-[#FFB900]' : 'text-gray-400'}`} />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Right Settings Form Panel */}
          <form
            onSubmit={handleSave}
            className="min-w-0 flex-1 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs sm:p-6"
          >
            {error && (
              <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            {success && (
              <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-800">
                {success}
              </div>
            )}

            {/* TAB 1: SEO & Identity */}
            {activeTab === 'seo' && (
              <div className="space-y-5">
                <div className="border-b border-gray-100 pb-3.5">
                  <h2 className="text-base font-semibold text-[#111111]">SEO &amp; Identity Tags</h2>
                  <p className="mt-0.5 text-xs font-normal text-gray-500">
                    Manage global search engine data and branded visual assets.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="seo-title"
                    className="block text-[11px] font-medium uppercase tracking-wide text-gray-700"
                  >
                    Default SEO Title
                  </label>
                  <input
                    id="seo-title"
                    type="text"
                    value={form.seo_title}
                    onChange={(e) => updateField('seo_title', e.target.value)}
                    placeholder="Happy Traveller | Tempo Rental Near You"
                    required
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-normal text-[#111111] focus:border-[#FFB900] focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="seo-description"
                    className="block text-[11px] font-medium uppercase tracking-wide text-gray-700"
                  >
                    Site Description / Default SEO Description
                  </label>
                  <textarea
                    id="seo-description"
                    rows={3}
                    value={form.seo_description}
                    onChange={(e) => updateField('seo_description', e.target.value)}
                    placeholder="Describe your tempo rental platform..."
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-normal text-[#111111] focus:border-[#FFB900] focus:outline-none"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="seo-keywords"
                      className="block text-[11px] font-medium uppercase tracking-wide text-gray-700"
                    >
                      Default SEO Keywords
                    </label>
                    <input
                      id="seo-keywords"
                      type="text"
                      value={form.seo_keywords}
                      onChange={(e) => updateField('seo_keywords', e.target.value)}
                      placeholder="tempo rental, mini tempo, Tata Ace, Surat"
                      className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-normal text-[#111111] focus:border-[#FFB900] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="site-name"
                      className="block text-[11px] font-medium uppercase tracking-wide text-gray-700"
                    >
                      Site Name / Brand Text
                    </label>
                    <input
                      id="site-name"
                      type="text"
                      value={form.site_name}
                      onChange={(e) => updateField('site_name', e.target.value)}
                      placeholder="Happy Traveller"
                      required
                      className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-normal text-[#111111] focus:border-[#FFB900] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <ImageSettingField
                    label="Site Logo"
                    helper="Used in site-wide branded areas."
                    value={form.site_logo}
                    onChange={(val) => updateField('site_logo', val)}
                  />
                  <ImageSettingField
                    label="Share Preview Banner"
                    helper="Recommended 1200 x 630 for social sharing."
                    value={form.share_banner}
                    onChange={(val) => updateField('share_banner', val)}
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <ImageSettingField
                    label="Site Favicon"
                    helper="Displayed in browser tabs (PNG, SVG, or ICO)."
                    value={form.site_favicon}
                    onChange={(val) => updateField('site_favicon', val)}
                  />
                </div>
              </div>
            )}

            {/* TAB 2: Social Media */}
            {activeTab === 'social' && (
              <div className="space-y-4">
                <div className="border-b border-gray-100 pb-3.5">
                  <h2 className="text-base font-semibold text-[#111111]">
                    Social Media Integrations
                  </h2>
                  <p className="mt-0.5 text-xs font-normal text-gray-500">
                    Configure company profile links displayed across the website.
                  </p>
                </div>

                {[
                  { key: 'facebook_url', label: 'Facebook URL', placeholder: 'https://www.facebook.com/happytraveller' },
                  { key: 'twitter_url', label: 'Twitter (X) URL', placeholder: 'https://x.com/happytraveller' },
                  { key: 'instagram_url', label: 'Instagram URL', placeholder: 'https://www.instagram.com/happytraveller' },
                  { key: 'linkedin_url', label: 'LinkedIn URL', placeholder: 'https://www.linkedin.com/company/happytraveller' },
                  { key: 'youtube_url', label: 'YouTube URL', placeholder: 'https://www.youtube.com/@happytraveller' },
                ].map((item) => (
                  <div key={item.key} className="space-y-1.5">
                    <label
                      htmlFor={item.key}
                      className="block text-[11px] font-medium uppercase tracking-wide text-gray-700"
                    >
                      {item.label}
                    </label>
                    <input
                      id={item.key}
                      type="url"
                      value={form[item.key]}
                      onChange={(e) => updateField(item.key, e.target.value)}
                      placeholder={item.placeholder}
                      className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-normal text-[#111111] placeholder:text-gray-400 focus:border-[#FFB900] focus:outline-none"
                    />
                  </div>
                ))}

                <p className="text-xs font-normal text-gray-500">
                  Leave a field empty to hide that social icon from the website.
                </p>
              </div>
            )}

            {/* TAB 3: Contact Information */}
            {activeTab === 'contact' && (
              <div className="space-y-5">
                <div className="border-b border-gray-100 pb-3.5">
                  <h2 className="text-base font-semibold text-[#111111]">
                    Contact Information
                  </h2>
                  <p className="mt-0.5 text-xs font-normal text-gray-500">
                    Manage company contact details displayed across the website.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact_email"
                      className="block text-[11px] font-medium uppercase tracking-wide text-gray-700"
                    >
                      Contact Email
                    </label>
                    <input
                      id="contact_email"
                      type="email"
                      value={form.contact_email}
                      onChange={(e) => updateField('contact_email', e.target.value)}
                      placeholder="support@happytraveller.in"
                      className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-normal text-[#111111] focus:border-[#FFB900] focus:outline-none"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact_phone"
                      className="block text-[11px] font-medium uppercase tracking-wide text-gray-700"
                    >
                      Contact Phone
                    </label>
                    <input
                      id="contact_phone"
                      type="text"
                      value={form.contact_phone}
                      onChange={(e) => updateField('contact_phone', e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-normal text-[#111111] focus:border-[#FFB900] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="office_address"
                    className="block text-[11px] font-medium uppercase tracking-wide text-gray-700"
                  >
                    Office Address
                  </label>
                  <input
                    id="office_address"
                    type="text"
                    value={form.office_address}
                    onChange={(e) => updateField('office_address', e.target.value)}
                    placeholder="Adajan, Surat, Gujarat 395009"
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-normal text-[#111111] focus:border-[#FFB900] focus:outline-none"
                  />
                </div>

                <div className="space-y-4 border-t border-gray-100 pt-4">
                  <div>
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-[#111111]">
                      Developed By Footer Credit
                    </h3>
                    <p className="mt-0.5 text-xs font-normal text-gray-500">
                      Optionally display developer credit after the copyright line.
                    </p>
                  </div>

                  <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-[#FAFAFA] px-4 py-3">
                    <div>
                      <p className="text-sm font-medium text-[#111111]">Show Developed By</p>
                      <p className="text-xs font-normal text-gray-500">
                        Display developer credit in the website footer
                      </p>
                    </div>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={form.show_developed_by}
                      onClick={() => updateField('show_developed_by', !form.show_developed_by)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
                        form.show_developed_by ? 'bg-[#111111]' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                          form.show_developed_by ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="developed_by_text"
                        className="block text-[11px] font-medium uppercase tracking-wide text-gray-700"
                      >
                        Developed By Text
                      </label>
                      <input
                        id="developed_by_text"
                        type="text"
                        value={form.developed_by_text}
                        onChange={(e) => updateField('developed_by_text', e.target.value)}
                        placeholder="Codelock Solutions"
                        className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-normal text-[#111111] focus:border-[#FFB900] focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label
                        htmlFor="developed_by_link"
                        className="block text-[11px] font-medium uppercase tracking-wide text-gray-700"
                      >
                        Developed By Link
                      </label>
                      <input
                        id="developed_by_link"
                        type="url"
                        value={form.developed_by_link}
                        onChange={(e) => updateField('developed_by_link', e.target.value)}
                        placeholder="https://codelocksolutions.com/"
                        className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-normal text-[#111111] focus:border-[#FFB900] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: Scripts & Advanced */}
            {activeTab === 'scripts' && (
              <div className="space-y-5">
                <div className="border-b border-gray-100 pb-3.5">
                  <h2 className="text-base font-semibold text-[#111111]">
                    Advanced Configuration
                  </h2>
                  <p className="mt-0.5 text-xs font-normal text-gray-500">
                    Inject dynamic global scripts like Google Tag Manager, Analytics, or Ads codes.
                  </p>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-xs text-amber-900">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <div>
                    <p className="font-semibold">Advanced Configuration Warning</p>
                    <p className="mt-0.5 font-normal leading-relaxed text-amber-800">
                      Injected code runs on every public page. Only paste scripts from providers you trust. Broken tags can affect page behavior. Scripts are intentionally excluded from admin pages.
                    </p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="header_scripts"
                    className="block text-[11px] font-medium uppercase tracking-wide text-gray-700"
                  >
                    Header Scripts (Before &lt;/head&gt;)
                  </label>
                  <textarea
                    id="header_scripts"
                    rows={6}
                    value={form.header_scripts}
                    onChange={(e) => updateField('header_scripts', e.target.value)}
                    placeholder={'<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXX"></script>'}
                    spellCheck={false}
                    className="w-full rounded-xl border border-gray-800 bg-[#0F172A] px-4 py-3 font-mono text-xs leading-relaxed text-gray-100 placeholder:text-gray-500 focus:border-[#FFB900] focus:outline-none"
                  />
                  <p className="text-[11px] font-normal text-gray-500">
                    Loaded in the document head on public pages. Ideal for analytics, verification and tracking scripts.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="footer_scripts"
                    className="block text-[11px] font-medium uppercase tracking-wide text-gray-700"
                  >
                    Footer Scripts (Before &lt;/body&gt;)
                  </label>
                  <textarea
                    id="footer_scripts"
                    rows={5}
                    value={form.footer_scripts}
                    onChange={(e) => updateField('footer_scripts', e.target.value)}
                    placeholder={'<noscript><iframe src="..."></iframe></noscript>'}
                    spellCheck={false}
                    className="w-full rounded-xl border border-gray-800 bg-[#0F172A] px-4 py-3 font-mono text-xs leading-relaxed text-gray-100 placeholder:text-gray-500 focus:border-[#FFB900] focus:outline-none"
                  />
                  <p className="text-[11px] font-normal text-gray-500">
                    Loaded at the bottom of the document on public pages.
                  </p>
                </div>
              </div>
            )}

            {/* Save Button Bar */}
            <div className="mt-6 flex justify-end border-t border-gray-100 pt-4">
              <Button
                type="submit"
                variant="secondary"
                disabled={saving}
                className="!rounded-xl !font-medium"
                icon={<Save className="h-4 w-4" />}
              >
                {saving ? 'Saving...' : 'Save Settings'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </AdminLayout>
  );
}
