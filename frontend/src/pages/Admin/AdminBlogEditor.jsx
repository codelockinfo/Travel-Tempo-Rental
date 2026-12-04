import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import JoditEditor from 'jodit-react';
import {
  ArrowLeft,
  Calendar,
  FileText,
  Globe,
  Image as ImageIcon,
  Star,
  Tag,
  UploadCloud,
  X,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import { APP_CONFIG } from '../../constants/appConfig';
import { ROUTES } from '../../constants/routes';
import {
  createAdminBlog,
  createAdminBlogCategory,
  fetchAdminBlogById,
  fetchAdminBlogCategories,
  updateAdminBlog,
} from '../../services/adminService';
import { resolveBlogMediaUrl } from '../../services/blogService';

const DEFAULT_FORM = {
  title: '',
  slug: '',
  shortDescription: '',
  categoryId: '',
  authorName: 'Happy Traveller Team',
  tags: [],
  isFeatured: false,
  status: 'Draft',
  publishedAt: new Date().toISOString().slice(0, 16),
  featuredImage: '',
  featuredImageAlt: '',
  bannerImage: '',
  content: '',
  seoTitle: '',
  metaDescription: '',
  focusKeyword: '',
  canonicalUrl: '',
  metaRobots: 'index, follow',
};

const AUTHOR_OPTIONS = [
  'Happy Traveller Team',
  'Logistics Editorial Desk',
  'Alpesh Panchal',
  'Rohan Mehta',
  'Priya Patel',
  'Aarav Sharma',
];

const TAG_SUGGESTIONS = [
  'Tempo Rental',
  'House Shifting',
  'Surat Transport',
  'Goods Carrier',
  'Mini Tempo',
  'Outstation Trips',
  'Moving Guide',
];

function makeSlug(value = '') {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

function BlogImageUpload({ label, value, onChange }) {
  const inputRef = useRef(null);
  const [error, setError] = useState('');

  const handleFile = async (file) => {
    if (!file) return;
    setError('');
    if (file.size > 6 * 1024 * 1024) {
      setError('Image must be 6 MB or smaller.');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      onChange(dataUrl);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
        {label}
      </label>
      <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50/70 p-3">
        {value ? (
          <div className="relative overflow-hidden rounded-lg border border-gray-200 bg-white">
            <img
              src={resolveBlogMediaUrl(value)}
              alt={label}
              className="h-36 w-full object-cover"
            />
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label={`Remove ${label}`}
              className="absolute right-2 top-2 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/70 text-white hover:bg-black"
            >
              <X size={14} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="flex h-36 w-full cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-0 bg-transparent text-gray-600 transition hover:bg-gray-100"
          >
            <UploadCloud className="h-6 w-6 text-gray-500" />
            <span className="text-xs font-semibold text-[#111111]">Upload {label}</span>
            <span className="text-[11px] text-gray-400">JPG, PNG, WEBP</span>
          </button>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleFile(e.target.files?.[0])}
        />
        {error && <p className="mt-1.5 text-[11px] font-medium text-red-600">{error}</p>}
      </div>
    </div>
  );
}

function BlogTagInput({ tags = [], onChange }) {
  const [inputVal, setInputVal] = useState('');

  const addTag = (val) => {
    const clean = String(val || '').trim().replace(/^#/, '');
    if (clean && !tags.includes(clean)) {
      onChange([...tags, clean]);
    }
    setInputVal('');
  };

  const removeTag = (indexToRemove) => {
    onChange(tags.filter((_, idx) => idx !== indexToRemove));
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(inputVal);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex min-h-[44px] flex-wrap items-center gap-2 rounded-xl border border-gray-300 bg-white px-3 py-2">
        {tags.map((tag, idx) => (
          <span
            key={`${tag}-${idx}`}
            className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-semibold text-[#111111]"
          >
            #{tag}
            <button
              type="button"
              onClick={() => removeTag(idx)}
              className="text-gray-500 hover:text-red-600"
              aria-label={`Remove tag ${tag}`}
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          type="text"
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={() => inputVal.trim() && addTag(inputVal)}
          placeholder={tags.length ? 'Add more tags...' : 'Type tags and press Enter...'}
          className="min-w-[140px] flex-1 border-0 bg-transparent text-xs text-[#111111] outline-none"
        />
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-gray-500">
        <span className="font-medium">Suggestions:</span>
        {TAG_SUGGESTIONS.filter((s) => !tags.includes(s))
          .slice(0, 5)
          .map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => addTag(s)}
              className="rounded-md border border-gray-200 bg-gray-50 px-2 py-0.5 font-medium text-gray-700 hover:border-[#FFB900] hover:bg-amber-50"
            >
              +{s}
            </button>
          ))}
      </div>
    </div>
  );
}

function GoogleSerpPreview({ title, url, description }) {
  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-4 shadow-xs sm:p-5">
      <div className="mb-1.5 flex items-center gap-2 text-xs text-gray-700">
        <div className="grid h-5 w-5 place-items-center rounded-full bg-[#FFB900] text-[10px] font-black text-[#111111]">
          H
        </div>
        <div className="flex flex-col leading-tight">
          <span className="text-[11px] font-semibold text-gray-900">{APP_CONFIG.appName}</span>
          <span className="max-w-sm truncate text-[11px] text-gray-500">{url}</span>
        </div>
      </div>
      <h4 className="mb-1 truncate text-[17px] font-medium leading-snug text-[#1a0dab]">
        {title || `Blog Post Title - ${APP_CONFIG.appName}`}
      </h4>
      <p className="m-0 line-clamp-2 text-xs leading-relaxed text-gray-600">
        {description ||
          'Practical tempo rental guides, shifting checklists, and commercial transport tips for Surat & Gujarat.'}
      </p>
    </div>
  );
}

export function AdminBlogEditor() {
  const { blogId } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(blogId);

  const [form, setForm] = useState(DEFAULT_FORM);
  const [categories, setCategories] = useState([]);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [activeTab, setActiveTab] = useState('basic');
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const [catRes, blogRes] = await Promise.all([
          fetchAdminBlogCategories(),
          isEdit ? fetchAdminBlogById(blogId) : Promise.resolve(null),
        ]);
        if (!active) return;

        setCategories(catRes.data?.categories || []);
        if (blogRes?.data?.blog) {
          const b = blogRes.data.blog;
          setForm({
            ...DEFAULT_FORM,
            ...b,
            shortDescription: b.rawShortDescription ?? b.shortDescription ?? '',
            categoryId: b.categoryId ? String(b.categoryId) : '',
            tags: Array.isArray(b.tags) ? b.tags : [],
            isFeatured: Boolean(b.isFeatured),
            featuredImage: b.featuredImage || '',
            featuredImageAlt: b.featuredImageAlt || '',
            bannerImage: b.bannerImage || '',
            publishedAt: b.publishedAt
              ? new Date(b.publishedAt).toISOString().slice(0, 16)
              : new Date().toISOString().slice(0, 16),
          });
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load blog editor');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    return () => {
      active = false;
    };
  }, [blogId, isEdit]);

  const update = (key, value) => {
    setForm((current) => {
      const next = { ...current, [key]: value };
      if (key === 'title' && !isEdit) {
        next.slug = makeSlug(value);
      }
      return next;
    });
    if (error) setError('');
  };

  const editorConfig = useMemo(
    () => ({
      readonly: false,
      placeholder: 'Write blog content here...',
      height: 460,
      uploader: {
        insertImageAsBase64URI: true,
      },
      buttons: [
        'source',
        '|',
        'bold',
        'strikethrough',
        'underline',
        'italic',
        '|',
        'ul',
        'ol',
        '|',
        'outdent',
        'indent',
        '|',
        'font',
        'fontsize',
        'brush',
        'paragraph',
        '|',
        'image',
        'table',
        'link',
        '|',
        'align',
        'undo',
        'redo',
        '|',
        'hr',
        'eraser',
        'splitBlock',
        'fullsize',
      ],
      controls: {
        splitBlock: {
          icon: 'columns',
          tooltip: 'Insert Image & Text Side-by-Side',
          exec: (editor) => {
            editor.selection.insertHTML(`
              <table style="width: 100%; border: none; margin-bottom: 15px;">
                <tbody>
                  <tr>
                    <td style="width: 50%; vertical-align: top; padding-right: 15px; border: none;">
                      <img src="https://placehold.co/400x300?text=Add+Image" style="max-width: 100%; height: auto; border-radius: 8px;" alt="Tempo illustration" />
                    </td>
                    <td style="width: 50%; vertical-align: top; border: none;">
                      <h3 style="margin-top: 0;">Heading Here</h3>
                      <p>Write your content here...</p>
                    </td>
                  </tr>
                </tbody>
              </table><p><br></p>
            `);
          },
        },
      },
    }),
    []
  );

  const handleSave = async (e, forcedStatus = null) => {
    if (e) e.preventDefault();
    if (!form.title.trim()) {
      setActiveTab('basic');
      setError('Blog title is required.');
      return;
    }
    if (!form.content || !form.content.replace(/<[^>]+>/g, '').trim()) {
      setActiveTab('content');
      setError('Blog content is required.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      let resolvedCategoryId = form.categoryId ? Number(form.categoryId) : null;
      if (newCategoryName.trim()) {
        const catRes = await createAdminBlogCategory({ name: newCategoryName.trim() });
        if (catRes.data?.category?.id) {
          resolvedCategoryId = catRes.data.category.id;
        }
      }

      const resolvedStatus =
        forcedStatus || (!isEdit && form.status === 'Draft' ? 'Published' : form.status);

      const payload = {
        ...form,
        status: resolvedStatus,
        categoryId: resolvedCategoryId,
        slug: form.slug || makeSlug(form.title),
      };

      if (isEdit) {
        await updateAdminBlog(blogId, payload);
      } else {
        await createAdminBlog(payload);
      }
      navigate(ROUTES.ADMIN_BLOGS);
    } catch (err) {
      setError(err.message || 'Failed to save blog.');
    } finally {
      setSaving(false);
    }
  };

  const isScheduled =
    form.status === 'Published' &&
    form.publishedAt &&
    new Date(form.publishedAt) > new Date();
  const siteOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://happytraveller.in';
  const displayCanonicalUrl =
    form.canonicalUrl || `${siteOrigin}/blog/${form.slug || 'your-post-slug'}`;
  const displaySeoTitle =
    form.seoTitle || form.title || `Post Title - ${APP_CONFIG.appName}`;
  const displayMetaDescription =
    form.metaDescription ||
    form.shortDescription ||
    (form.content
      ? `${form.content.replace(/<[^>]+>/g, ' ').trim().slice(0, 155)}...`
      : `Explore verified local tempo rental guides and tips on ${APP_CONFIG.appName}.`);

  return (
    <AdminLayout
      title={isEdit ? 'Edit Blog Post' : 'New Blog Post'}
      subtitle={
        isEdit
          ? 'Update content, media, and SEO settings for this blog post'
          : 'Compose and publish a new SEO blog article'
      }
      actions={
        <Link
          to={ROUTES.ADMIN_BLOGS}
          className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-medium text-[#111111] hover:bg-gray-50"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Blogs
        </Link>
      }
    >
      {loading ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-8">
          <Loader label="Loading blog editor..." />
        </div>
      ) : (
        <form onSubmit={(e) => handleSave(e)} className="space-y-5">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {/* 3-Tab Switcher (Matching Findora) */}
          <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 pb-3">
            {[
              { id: 'basic', label: '1. Basic Information', icon: Tag },
              { id: 'content', label: '2. Blog Content', icon: FileText },
              { id: 'seo', label: '3. SEO Settings & Metadata', icon: Globe },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                  activeTab === id
                    ? 'bg-[#111111] text-white'
                    : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:text-[#111111]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {/* TAB 1: BASIC INFORMATION */}
          {activeTab === 'basic' && (
            <div className="grid gap-5 lg:grid-cols-[1.25fr_1fr]">
              {/* Post Details Card */}
              <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
                <h3 className="border-b border-gray-100 pb-3 text-xs font-bold uppercase tracking-wider text-gray-700">
                  Post Details
                </h3>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                    Post Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => update('title', e.target.value)}
                    placeholder="e.g. Complete Guide to Hiring a Tempo for House Shifting in Surat"
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm text-[#111111] focus:border-[#FFB900] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                    Permalink (Slug) <span className="text-red-500">*</span>
                  </label>
                  <div className="flex overflow-hidden rounded-xl border border-gray-300 bg-white focus-within:border-[#FFB900]">
                    <span className="flex items-center border-r border-gray-200 bg-gray-50 px-3 text-xs font-medium text-gray-500">
                      /blog/
                    </span>
                    <input
                      type="text"
                      required
                      value={form.slug}
                      onChange={(e) => update('slug', makeSlug(e.target.value))}
                      placeholder="permalink-slug"
                      className="min-w-0 flex-1 border-0 px-3 py-2.5 text-sm text-[#111111] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Short Description / Excerpt
                    </label>
                    <span
                      className={`text-[11px] font-semibold ${
                        (form.shortDescription || '').length > 300
                          ? 'text-red-500'
                          : 'text-gray-500'
                      }`}
                    >
                      {(form.shortDescription || '').length} / 300
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    maxLength={350}
                    value={form.shortDescription}
                    onChange={(e) => update('shortDescription', e.target.value)}
                    placeholder="A short 1–2 sentence summary shown on blog cards and social previews..."
                    className="w-full rounded-xl border border-gray-300 bg-white p-3 text-xs text-[#111111] focus:border-[#FFB900] focus:outline-none"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Blog Category
                    </label>
                    <select
                      value={form.categoryId}
                      onChange={(e) => update('categoryId', e.target.value)}
                      className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs font-medium text-[#111111] focus:border-[#FFB900] focus:outline-none"
                    >
                      <option value="">Select Category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Or Create Category
                    </label>
                    <input
                      type="text"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      placeholder="Type new category name"
                      className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs text-[#111111] focus:border-[#FFB900] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                    Author Name
                  </label>
                  <select
                    value={form.authorName}
                    onChange={(e) => update('authorName', e.target.value)}
                    className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs font-medium text-[#111111] focus:border-[#FFB900] focus:outline-none"
                  >
                    {AUTHOR_OPTIONS.map((name) => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                    {form.authorName && !AUTHOR_OPTIONS.includes(form.authorName) && (
                      <option value={form.authorName}>{form.authorName}</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                    Blog Tags
                  </label>
                  <BlogTagInput tags={form.tags} onChange={(tags) => update('tags', tags)} />
                </div>
              </div>

              {/* Right Column: Publishing & Media */}
              <div className="space-y-5">
                <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
                  <h3 className="border-b border-gray-100 pb-3 text-xs font-bold uppercase tracking-wider text-gray-700">
                    Publishing Settings
                  </h3>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                        Status
                      </label>
                      <select
                        value={form.status}
                        onChange={(e) => update('status', e.target.value)}
                        className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs font-medium text-[#111111] focus:border-[#FFB900] focus:outline-none"
                      >
                        <option value="Draft">Draft</option>
                        <option value="Published">Published</option>
                      </select>
                    </div>

                    <div>
                      <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                        Publish Date &amp; Time
                      </label>
                      <input
                        type="datetime-local"
                        value={form.publishedAt}
                        onChange={(e) => update('publishedAt', e.target.value)}
                        className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs text-[#111111] focus:border-[#FFB900] focus:outline-none"
                      />
                    </div>
                  </div>

                  {isScheduled && (
                    <div className="flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-medium text-blue-800">
                      <Calendar size={14} /> Scheduled for future publish
                    </div>
                  )}

                  <label className="flex cursor-pointer items-center justify-between rounded-xl border border-gray-200 bg-gray-50 px-3.5 py-3">
                    <div className="pr-3">
                      <span className="flex items-center gap-1.5 text-xs font-semibold text-[#111111]">
                        <Star
                          size={14}
                          className={
                            form.isFeatured ? 'fill-amber-400 text-amber-500' : 'text-gray-400'
                          }
                        />
                        Featured Blog
                      </span>
                      <span className="mt-0.5 block text-[11px] text-gray-500">
                        Pin this article at the top of the public blogs page.
                      </span>
                    </div>
                    <input
                      type="checkbox"
                      checked={form.isFeatured}
                      onChange={(e) => update('isFeatured', e.target.checked)}
                      className="h-4 w-4 cursor-pointer accent-[#FFB900]"
                    />
                  </label>
                </div>

                <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
                  <h3 className="flex items-center gap-1.5 border-b border-gray-100 pb-3 text-xs font-bold uppercase tracking-wider text-gray-700">
                    <ImageIcon size={14} /> Featured Image &amp; Banner
                  </h3>

                  <div className="grid gap-3 sm:grid-cols-2">
                    <BlogImageUpload
                      label="Featured Image"
                      value={form.featuredImage}
                      onChange={(val) => update('featuredImage', val)}
                    />
                    <BlogImageUpload
                      label="Banner Image"
                      value={form.bannerImage}
                      onChange={(val) => update('bannerImage', val)}
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                      Featured Image ALT Text (SEO)
                    </label>
                    <input
                      type="text"
                      value={form.featuredImageAlt}
                      onChange={(e) => update('featuredImageAlt', e.target.value)}
                      placeholder="e.g. White container tempo ready for shifting in Surat"
                      className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-xs text-[#111111] focus:border-[#FFB900] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: BLOG CONTENT */}
          {activeTab === 'content' && (
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
              <div className="mb-4 border-b border-gray-100 pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  Article Body Content <span className="text-red-500">*</span>
                </h3>
                <p className="mt-0.5 text-[11px] text-gray-500">
                  Use H2 headings to auto-generate the Table of Contents sidebar on the public article page.
                </p>
              </div>
              <JoditEditor
                value={form.content}
                config={editorConfig}
                onBlur={(newContent) => update('content', newContent)}
              />
            </div>
          )}

          {/* TAB 3: SEO SETTINGS & METADATA */}
          {activeTab === 'seo' && (
            <div className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-xs">
              <div className="border-b border-gray-100 pb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  SEO Settings &amp; Google Preview
                </h3>
                <p className="mt-0.5 text-[11px] text-gray-500">
                  Customize meta title, focus keyword, and description for search engines.
                </p>
              </div>

              <div>
                <span className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                  Google Search Preview
                </span>
                <GoogleSerpPreview
                  title={displaySeoTitle}
                  url={displayCanonicalUrl}
                  description={displayMetaDescription}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                      SEO Title
                    </label>
                    <span
                      className={`text-[11px] font-semibold ${
                        (form.seoTitle || '').length > 60 ? 'text-amber-600' : 'text-gray-500'
                      }`}
                    >
                      {(form.seoTitle || '').length} / 60
                    </span>
                  </div>
                  <input
                    type="text"
                    value={form.seoTitle}
                    onChange={(e) => update('seoTitle', e.target.value)}
                    placeholder="Defaults to Post Title if left empty"
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-xs text-[#111111] focus:border-[#FFB900] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                    Focus Keyword
                  </label>
                  <input
                    type="text"
                    value={form.focusKeyword}
                    onChange={(e) => update('focusKeyword', e.target.value)}
                    placeholder="e.g. tempo rental surat"
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-xs text-[#111111] focus:border-[#FFB900] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wide text-gray-600">
                    Meta Description
                  </label>
                  <span
                    className={`text-[11px] font-semibold ${
                      (form.metaDescription || '').length > 160
                        ? 'text-amber-600'
                        : 'text-gray-500'
                    }`}
                  >
                    {(form.metaDescription || '').length} / 160
                  </span>
                </div>
                <textarea
                  rows={3}
                  value={form.metaDescription}
                  onChange={(e) => update('metaDescription', e.target.value)}
                  placeholder="Concise summary for search engines (recommended 150–160 chars)..."
                  className="w-full rounded-xl border border-gray-300 bg-white p-3 text-xs text-[#111111] focus:border-[#FFB900] focus:outline-none"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                    Canonical URL
                  </label>
                  <input
                    type="text"
                    value={form.canonicalUrl}
                    onChange={(e) => update('canonicalUrl', e.target.value)}
                    placeholder="Leave blank to auto-generate"
                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-xs text-[#111111] focus:border-[#FFB900] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-600">
                    Meta Robots
                  </label>
                  <select
                    value={form.metaRobots}
                    onChange={(e) => update('metaRobots', e.target.value)}
                    className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-xs font-medium text-[#111111] focus:border-[#FFB900] focus:outline-none"
                  >
                    <option value="index, follow">index, follow</option>
                    <option value="noindex, follow">noindex, follow</option>
                    <option value="noindex, nofollow">noindex, nofollow</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Bottom Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white px-5 py-3.5 shadow-xs">
            <div className="flex items-center gap-2">
              {activeTab === 'basic' && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab('content')}
                  className="!rounded-xl"
                >
                  Next: Blog Content →
                </Button>
              )}
              {activeTab === 'content' && (
                <>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab('basic')}
                    className="!rounded-xl"
                  >
                    ← Back to Basic Info
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setActiveTab('seo')}
                    className="!rounded-xl"
                  >
                    Next: SEO Settings →
                  </Button>
                </>
              )}
              {activeTab === 'seo' && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab('content')}
                  className="!rounded-xl"
                >
                  ← Back to Blog Content
                </Button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => navigate(ROUTES.ADMIN_BLOGS)}
                disabled={saving}
                className="!rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={saving}
                onClick={() => handleSave(null, 'Draft')}
                className="!rounded-xl"
              >
                Save as Draft
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                loading={saving}
                className="!rounded-xl"
              >
                {isEdit ? 'Update Post' : 'Save & Publish'}
              </Button>
            </div>
          </div>
        </form>
      )}
    </AdminLayout>
  );
}
