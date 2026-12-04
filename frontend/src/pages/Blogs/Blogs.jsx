import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  ArrowUpDown,
  BookOpen,
  Check,
  ChevronDown,
  LayoutGrid,
  LayoutList,
  MapPin,
  Share2,
  Star,
  Truck,
} from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageContainer } from '../../components/layout/PageContainer';
import { APP_CONFIG } from '../../constants/appConfig';
import { ROUTES } from '../../constants/routes';
import { useAppContext } from '../../context/AppContext';
import { localizeDynamicText, translateVehicleType } from '../../i18n/i18n';
import {
  fetchBlogBySlug,
  fetchPublicBlogCategories,
  fetchPublicBlogs,
  resolveBlogMediaUrl,
} from '../../services/blogService';
import { getFallbackVehicleImage } from '../../utils/formatters';

const BLOGS_PER_PAGE = 9;

const SORT_OPTIONS = [
  { value: 'Latest', labelKey: 'blogs.sortLatest' },
  { value: 'Popular', labelKey: 'blogs.sortPopular' },
  { value: 'Oldest', labelKey: 'blogs.sortOldest' },
];

function stripHtmlExcerpt(html = '', max = 145) {
  return String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, max);
}

function parseVehiclePhoto(raw, fallbackName = '') {
  let list = [];
  if (Array.isArray(raw)) {
    list = raw;
  } else if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) list = parsed;
    } catch {
      list = [];
    }
  }
  const first = list.find((p) => typeof p === 'string' && p.trim());
  return first ? resolveBlogMediaUrl(first) : getFallbackVehicleImage(fallbackName);
}

function BlogListingSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="h-64 rounded-3xl bg-gray-200" />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="hidden space-y-2 lg:block">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="h-11 rounded-xl bg-gray-200" />
          ))}
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-72 rounded-2xl bg-gray-200" />
          ))}
        </div>
      </div>
    </div>
  );
}

function BlogDetailSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-8 animate-pulse lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-5">
        <div className="h-5 w-48 rounded bg-gray-200" />
        <div className="h-10 w-5/6 rounded-xl bg-gray-200" />
        <div className="h-72 rounded-2xl bg-gray-200" />
        <div className="space-y-3">
          <div className="h-4 w-full rounded bg-gray-200" />
          <div className="h-4 w-11/12 rounded bg-gray-200" />
          <div className="h-4 w-4/5 rounded bg-gray-200" />
        </div>
      </div>
      <div className="space-y-4">
        <div className="h-44 rounded-2xl bg-gray-200" />
        <div className="h-56 rounded-2xl bg-gray-200" />
      </div>
    </div>
  );
}

export function Blogs() {
  const { t, i18n } = useTranslation();
  const lang = i18n.language;
  const { slug } = useParams();
  const navigate = useNavigate();
  const { vehicleTypes, siteSettings, setFilters } = useAppContext();

  const brandName = localizeDynamicText(siteSettings?.site_name || APP_CONFIG.appName, lang);
  const [blogs, setBlogs] = useState([]);
  const [blog, setBlog] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('Latest');
  const [isSortOpen, setIsSortOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [shareCopied, setShareCopied] = useState(false);
  const [helpfulFeedback, setHelpfulFeedback] = useState(null);
  const sortDropdownRef = useRef(null);

  useEffect(() => {
    if (!isSortOpen) return undefined;
    const handleOutside = (e) => {
      if (sortDropdownRef.current && !sortDropdownRef.current.contains(e.target)) {
        setIsSortOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isSortOpen]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, sortBy]);

  useEffect(() => {
    setHelpfulFeedback(null);
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        if (slug) {
          const [detailRes, listRes, catRes] = await Promise.all([
            fetchBlogBySlug(slug),
            fetchPublicBlogs({ limit: 200 }).catch(() => ({ data: { blogs: [] } })),
            fetchPublicBlogCategories().catch(() => ({ data: { categories: [] } })),
          ]);
          if (!active) return;
          setBlog(detailRes.data?.blog || null);
          setBlogs(listRes.data?.blogs || []);
          setCategories(catRes.data?.categories || []);
        } else {
          const [listRes, catRes] = await Promise.all([
            fetchPublicBlogs({ limit: 500 }),
            fetchPublicBlogCategories().catch(() => ({ data: { categories: [] } })),
          ]);
          if (!active) return;
          setBlog(null);
          setBlogs(listRes.data?.blogs || []);
          setCategories(catRes.data?.categories || []);
        }
      } catch (err) {
        if (active) setError(err.message || 'Unable to load blog content.');
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [slug]);

  // Update document title & meta description for SEO
  useEffect(() => {
    if (slug && blog) {
      document.title = blog.seoTitle || `${blog.title} | ${brandName} Blogs`;
      const desc =
        blog.metaDescription || blog.shortDescription || stripHtmlExcerpt(blog.content, 160);
      const metaEl = document.querySelector('meta[name="description"]');
      if (metaEl && desc) metaEl.setAttribute('content', desc);
    } else if (!slug) {
      document.title = `Tempo Guides & Moving Stories | ${brandName}`;
    }
  }, [slug, blog, brandName]);

  const categoriesWithCounts = useMemo(() => {
    return categories
      .map((cat) => ({
        ...cat,
        count: blogs.filter((b) => Number(b.categoryId) === Number(cat.id)).length,
      }))
      .filter((cat) => cat.count > 0);
  }, [categories, blogs]);

  const filteredBlogs = useMemo(() => {
    let list = blogs.filter((item) => {
      if (selectedCategory === 'All') return true;
      return Number(item.categoryId) === Number(selectedCategory);
    });

    if (sortBy === 'Latest') {
      list = [...list].sort(
        (a, b) =>
          Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) ||
          new Date(b.publishedAt || b.createdAt) - new Date(a.publishedAt || a.createdAt)
      );
    } else if (sortBy === 'Popular') {
      list = [...list].sort(
        (a, b) => (b.content?.length || 0) - (a.content?.length || 0)
      );
    } else if (sortBy === 'Oldest') {
      list = [...list].sort(
        (a, b) =>
          new Date(a.publishedAt || a.createdAt) - new Date(b.publishedAt || b.createdAt)
      );
    }
    return list;
  }, [blogs, selectedCategory, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredBlogs.length / BLOGS_PER_PAGE));
  const paginatedBlogs = useMemo(() => {
    const start = (currentPage - 1) * BLOGS_PER_PAGE;
    return filteredBlogs.slice(start, start + BLOGS_PER_PAGE);
  }, [filteredBlogs, currentPage]);

  const tableOfContents = useMemo(() => {
    if (!blog?.content) return [];
    const matches = [...blog.content.matchAll(/<h2[^>]*>(.*?)<\/h2>/gi)];
    return matches
      .map((m, idx) => ({
        id: `section-${idx + 1}`,
        text: m[1].replace(/<[^>]+>/g, '').trim(),
      }))
      .filter((item) => item.text.length > 0);
  }, [blog?.content]);

  const processedContent = useMemo(() => {
    if (!blog?.content) return '';
    let idx = 0;
    return blog.content.replace(/<h2([^>]*)>(.*?)<\/h2>/gi, (_, attrs, text) => {
      idx += 1;
      return `<h2 id="section-${idx}" ${attrs}>${text}</h2>`;
    });
  }, [blog?.content]);

  const trendingGuides = useMemo(() => {
    if (!blog) return blogs.slice(0, 3);
    return blogs.filter((b) => b.id !== blog.id && b.slug !== blog.slug).slice(0, 3);
  }, [blogs, blog]);

  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: blog?.title || `${brandName} Blog`, url });
        return;
      } catch {
        // User cancelled share
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareCopied(true);
      setTimeout(() => setShareCopied(false), 2500);
    } catch {
      // Ignore clipboard fallback error
    }
  };

  const handleFleetClick = (category) => {
    setFilters((prev) => ({
      ...prev,
      query: '',
      vehicleType: category,
      area: 'All Areas',
    }));
    navigate(ROUTES.NEARBY_TEMPOS);
  };

  return (
    <PageContainer title={slug && blog ? localizeDynamicText(blog.title, lang) : t('blogs.pageTitle')}>
      {loading && (slug ? <BlogDetailSkeleton /> : <BlogListingSkeleton />)}

      {!loading && error && (
        <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm font-medium text-red-700">
          <p>{error}</p>
          {slug && (
            <Link
              to={ROUTES.BLOGS}
              className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-secondary px-4 py-2 text-xs font-semibold text-white"
            >
              {t('blogs.backToAll')}
            </Link>
          )}
        </div>
      )}

      {/* ======= BLOG LISTING VIEW ======= */}
      {!loading && !error && !slug && (
        <div className="space-y-6 pb-4">
          {/* Hero Banner */}
          <section className="relative overflow-hidden rounded-3xl border border-neutral-800 bg-[#111111] px-6 py-8 text-white shadow-md sm:px-10 sm:py-11">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 h-72 w-72 rounded-full bg-[#FFB900]/20 blur-3xl"
            />
            <div className="relative max-w-2xl">
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#FFB900]/30 bg-[#FFB900]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#FFB900]">
                <BookOpen size={13} /> {t('blogs.journalBadge', { brand: brandName })}
              </span>
              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
                {t('blogs.heroTitleStart')} <span className="text-[#FFB900]">{t('blogs.heroTitleHighlight')}</span>
              </h1>
              <p className="mt-3 max-w-xl text-xs leading-relaxed text-gray-300 sm:text-sm">
                {t('blogs.heroSubtitle')}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() =>
                    document
                      .getElementById('blogs-grid-header')
                      ?.scrollIntoView({ behavior: 'smooth' })
                  }
                  className="inline-flex cursor-pointer items-center gap-2 rounded-full border-0 bg-[#FFB900] px-6 py-2.5 text-xs font-bold text-[#111111] shadow-sm transition hover:bg-[#e5a600] sm:text-sm"
                >
                  {t('blogs.exploreBlogs')} <ArrowRight size={15} />
                </button>
                <div className="flex items-center gap-5 text-xs text-gray-300">
                  <div>
                    <span className="block text-base font-extrabold text-white">
                      {blogs.length}+
                    </span>
                    {t('blogs.publishedGuides')}
                  </div>
                  <div className="h-6 w-px bg-white/15" />
                  <div>
                    <span className="block text-base font-extrabold text-white">
                      {categoriesWithCounts.length || categories.length}
                    </span>
                    {t('blogs.topics')}
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Split Body Layout (Left Sticky Categories + Right Grid/List) */}
          <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[260px_minmax(0,1fr)]">
            {/* Desktop Sticky Left Sidebar */}
            <aside className="hidden lg:sticky lg:top-[92px] lg:flex lg:flex-col lg:gap-2">
              <button
                type="button"
                onClick={() => setSelectedCategory('All')}
                className={`flex w-full cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 text-left transition ${
                  selectedCategory === 'All'
                    ? 'border-[#111111] bg-[#111111] text-white shadow-sm'
                    : 'border-border-light bg-white text-secondary hover:bg-gray-50'
                }`}
              >
                <span className="flex items-center gap-2.5 text-sm font-semibold">
                  <BookOpen size={16} /> {t('blogs.allBlogs')}
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                    selectedCategory === 'All'
                      ? 'bg-[#FFB900] text-[#111111]'
                      : 'bg-gray-100 text-muted'
                  }`}
                >
                  {blogs.length}
                </span>
              </button>

              {categoriesWithCounts.map((cat) => {
                const isActive = Number(selectedCategory) === Number(cat.id);
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`flex w-full cursor-pointer items-center justify-between rounded-xl border px-4 py-2.5 text-left text-[13.5px] font-medium transition ${
                      isActive
                        ? 'border-[#FFB900] bg-[#FFB900]/15 font-bold text-secondary'
                        : 'border-transparent bg-white text-gray-700 hover:border-border-light hover:bg-gray-50'
                    }`}
                  >
                    <span className="truncate">{localizeDynamicText(cat.name, lang)}</span>
                    <span className="text-xs font-semibold text-muted">{cat.count}</span>
                  </button>
                );
              })}
            </aside>

            {/* Main Blogs Area */}
            <div className="min-w-0">
              <div id="blogs-grid-header" className="mb-5">
                <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                  <div>
                    <h2 className="text-2xl font-extrabold tracking-tight text-secondary">
                      {t('blogs.latestBlogs')}
                    </h2>
                    <p className="mt-0.5 text-xs text-muted sm:text-sm">
                      {t('blogs.latestSubtitle')}
                    </p>
                  </div>

                  {/* Controls: Sort Dropdown & View Mode Switcher */}
                  <div className="flex items-center gap-2.5 self-end">
                    <div ref={sortDropdownRef} className="relative">
                      <button
                        type="button"
                        onClick={() => setIsSortOpen((v) => !v)}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-border-light bg-white px-3.5 py-2 text-xs font-semibold text-secondary shadow-xs transition hover:border-secondary/40"
                      >
                        <ArrowUpDown size={13} className="text-primary-hover" />
                        <span className="text-muted">{t('blogs.sortLabel')}</span>
                        <span>
                          {t(SORT_OPTIONS.find((o) => o.value === sortBy)?.labelKey || 'blogs.sortLatest')}
                        </span>
                        <ChevronDown
                          size={14}
                          className={`text-muted transition-transform ${
                            isSortOpen ? 'rotate-180' : ''
                          }`}
                        />
                      </button>

                      {isSortOpen && (
                        <div className="absolute right-0 top-full z-30 mt-1.5 w-48 rounded-2xl border border-border-light bg-white p-1.5 shadow-xl">
                          {SORT_OPTIONS.map((opt) => {
                            const selected = sortBy === opt.value;
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => {
                                  setSortBy(opt.value);
                                  setIsSortOpen(false);
                                }}
                                className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                                  selected
                                    ? 'bg-[#111111] text-white'
                                    : 'text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                <span>{t(opt.labelKey)}</span>
                                {selected && <Check size={13} />}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center rounded-xl border border-border-light bg-white p-1 shadow-xs">
                      <button
                        type="button"
                        onClick={() => setViewMode('grid')}
                        aria-label="Grid view"
                        className={`cursor-pointer rounded-lg p-1.5 transition ${
                          viewMode === 'grid'
                            ? 'bg-[#111111] text-white'
                            : 'text-gray-400 hover:text-secondary'
                        }`}
                      >
                        <LayoutGrid size={15} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('list')}
                        aria-label="List view"
                        className={`cursor-pointer rounded-lg p-1.5 transition ${
                          viewMode === 'list'
                            ? 'bg-[#111111] text-white'
                            : 'text-gray-400 hover:text-secondary'
                        }`}
                      >
                        <LayoutList size={15} />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Mobile Category Pills */}
                <div className="mt-3 flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar lg:hidden">
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('All')}
                    className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                      selectedCategory === 'All'
                        ? 'border-[#111111] bg-[#111111] text-white'
                        : 'border-border-light bg-white text-secondary'
                    }`}
                  >
                    {t('blogs.allCount', { count: blogs.length })}
                  </button>
                  {categoriesWithCounts.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`shrink-0 rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                        Number(selectedCategory) === Number(cat.id)
                          ? 'border-[#111111] bg-[#111111] text-white'
                          : 'border-border-light bg-white text-secondary'
                      }`}
                    >
                      {localizeDynamicText(cat.name, lang)}
                    </button>
                  ))}
                </div>
              </div>

              {paginatedBlogs.length === 0 ? (
                <div className="rounded-3xl border border-border-light bg-white px-6 py-14 text-center shadow-xs">
                  <BookOpen className="mx-auto mb-2.5 h-8 w-8 text-gray-300" />
                  <h3 className="text-base font-bold text-secondary">{t('blogs.noBlogsTitle')}</h3>
                  <p className="mt-1 text-xs text-muted">
                    {t('blogs.noBlogsDesc')}
                  </p>
                </div>
              ) : viewMode === 'grid' ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {paginatedBlogs.map((item) => {
                    const thumb =
                      resolveBlogMediaUrl(item.featuredImage || item.bannerImage) ||
                      getFallbackVehicleImage(item.category?.name || item.title);
                    return (
                      <Link
                        key={item.id}
                        to={`/blog/${item.slug}`}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-border-light bg-white shadow-xs transition duration-300 hover:-translate-y-1 hover:border-primary hover:shadow-lg"
                      >
                        <div className="relative h-48 w-full overflow-hidden bg-gray-100">
                          <img
                            src={thumb}
                            alt={item.featuredImageAlt || item.title}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                          {item.isFeatured && (
                            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#FFB900] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#111111] shadow-sm">
                              <Star size={10} fill="#111111" /> {t('blogs.featured')}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col p-4.5">
                          <div className="mb-2.5 flex items-center justify-between gap-2">
                            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                              {item.category?.name
                                ? localizeDynamicText(item.category.name, lang)
                                : t('blogs.defaultCategory')}
                            </span>
                            <span className="text-[11px] font-medium text-muted">
                              {new Date(item.publishedAt || item.createdAt).toLocaleDateString(
                                'en-IN',
                                { day: '2-digit', month: 'short', year: 'numeric' }
                              )}
                            </span>
                          </div>

                          <h3 className="mb-2 line-clamp-2 text-[16px] font-bold leading-snug text-secondary transition group-hover:text-primary-hover">
                            {localizeDynamicText(item.title, lang)}
                          </h3>
                          <p className="mb-4 line-clamp-2 flex-1 text-xs leading-relaxed text-gray-600">
                            {localizeDynamicText(
                              item.shortDescription || stripHtmlExcerpt(item.content),
                              lang
                            )}
                          </p>

                          <div className="mt-auto flex items-center justify-between border-t border-gray-100 pt-3">
                            <span className="text-[11.5px] font-semibold text-muted">
                              {localizeDynamicText(item.authorName, lang)} · {item.readingTime}
                            </span>
                            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-secondary transition group-hover:bg-[#FFB900]">
                              <ArrowRight size={14} />
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {paginatedBlogs.map((item) => {
                    const thumb =
                      resolveBlogMediaUrl(item.featuredImage || item.bannerImage) ||
                      getFallbackVehicleImage(item.category?.name || item.title);
                    return (
                      <Link
                        key={item.id}
                        to={`/blog/${item.slug}`}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-border-light bg-white shadow-xs transition hover:border-primary hover:shadow-md sm:h-48 sm:flex-row"
                      >
                        <div className="relative h-44 w-full shrink-0 overflow-hidden bg-gray-100 sm:h-full sm:w-64">
                          <img
                            src={thumb}
                            alt={item.featuredImageAlt || item.title}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />
                          {item.isFeatured && (
                            <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#FFB900] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#111111]">
                              <Star size={10} fill="#111111" /> {t('blogs.featured')}
                            </span>
                          )}
                        </div>

                        <div className="flex flex-1 flex-col justify-between p-4.5">
                          <div>
                            <div className="mb-1.5 flex items-center justify-between gap-2">
                              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                                {item.category?.name
                                  ? localizeDynamicText(item.category.name, lang)
                                  : t('blogs.defaultCategory')}
                              </span>
                              <span className="text-xs text-muted">
                                {new Date(item.publishedAt || item.createdAt).toLocaleDateString(
                                  'en-IN',
                                  { day: '2-digit', month: 'short', year: 'numeric' }
                                )}
                              </span>
                            </div>
                            <h3 className="line-clamp-1 text-lg font-bold text-secondary group-hover:text-primary-hover">
                              {localizeDynamicText(item.title, lang)}
                            </h3>
                            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-600">
                              {localizeDynamicText(
                                item.shortDescription || stripHtmlExcerpt(item.content),
                                lang
                              )}
                            </p>
                          </div>

                          <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2.5 text-xs">
                            <span className="font-semibold text-muted">
                              {localizeDynamicText(item.authorName, lang)} · {item.readingTime}
                            </span>
                            <span className="inline-flex items-center gap-1 font-bold text-secondary group-hover:text-primary-hover">
                              {t('blogs.readMore')} <ArrowRight size={13} />
                            </span>
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-7 flex flex-col items-center justify-between gap-3 border-t border-gray-200 pt-5 sm:flex-row">
                  <p className="text-xs text-muted">
                    {t('blogs.showingRange', {
                      from: (currentPage - 1) * BLOGS_PER_PAGE + 1,
                      to: Math.min(currentPage * BLOGS_PER_PAGE, filteredBlogs.length),
                      total: filteredBlogs.length,
                    })}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                      className="rounded-xl border border-border-light bg-white px-3 py-1.5 text-xs font-bold text-secondary disabled:opacity-40"
                    >
                      {t('blogs.prev')}
                    </button>
                    {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setCurrentPage(num)}
                        className={`flex h-8 w-8 items-center justify-center rounded-xl text-xs font-bold ${
                          currentPage === num
                            ? 'bg-[#111111] text-white'
                            : 'border border-border-light bg-white text-secondary'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                    <button
                      type="button"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
                      className="rounded-xl border border-border-light bg-white px-3 py-1.5 text-xs font-bold text-secondary disabled:opacity-40"
                    >
                      {t('blogs.next')}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ======= SINGLE BLOG POST VIEW ======= */}
      {!loading && !error && slug && blog && (
        <div className="pb-6">
          <style
            dangerouslySetInnerHTML={{
              __html: `
              .blog-article-content h2 {
                font-size: 1.32rem;
                font-weight: 700;
                line-height: 1.35;
                margin-top: 1.85rem;
                margin-bottom: 0.75rem;
                color: #111111;
                scroll-margin-top: 96px;
              }
              .blog-article-content h3 {
                font-size: 1.12rem;
                font-weight: 600;
                line-height: 1.4;
                margin-top: 1.4rem;
                margin-bottom: 0.5rem;
                color: #1f2937;
              }
              .blog-article-content p {
                font-size: 15px;
                line-height: 1.75;
                margin-bottom: 1.1rem;
                color: #374151;
              }
              .blog-article-content ul, .blog-article-content ol {
                margin: 0.5rem 0 1.2rem;
                padding-left: 1.4rem;
                font-size: 15px;
                line-height: 1.7;
                color: #374151;
                list-style: revert;
              }
              .blog-article-content li { margin-bottom: 0.35rem; }
              .blog-article-content img {
                max-width: 100%;
                height: auto;
                border-radius: 14px;
                margin: 1rem 0;
              }
              .blog-article-content a {
                color: #d99b00;
                text-decoration: underline;
                font-weight: 600;
              }
            `,
            }}
          />

          {/* Breadcrumb */}
          <nav className="mb-3 flex flex-wrap items-center gap-2 text-xs font-medium text-muted">
            <Link to={ROUTES.HOME} className="hover:text-secondary">
              {t('navigation.home')}
            </Link>
            <span>&gt;</span>
            <Link to={ROUTES.BLOGS} className="hover:text-secondary">
              {t('blogs.navLabel')}
            </Link>
            <span>&gt;</span>
            <span className="truncate font-semibold text-secondary">
              {blog.category?.name
                ? localizeDynamicText(blog.category.name, lang)
                : t('blogs.guides')}
            </span>
          </nav>

          {/* Category Pill */}
          <div className="mb-2.5">
            <span className="inline-block rounded-full border border-[#FFB900]/40 bg-amber-50 px-3 py-1 text-[10.5px] font-bold uppercase tracking-wider text-amber-800">
              {blog.category?.name
                ? localizeDynamicText(blog.category.name, lang)
                : t('blogs.defaultCategoryFull')}
            </span>
          </div>

          <h1 className="mb-2.5 text-2xl font-extrabold leading-tight tracking-tight text-secondary sm:text-3xl">
            {localizeDynamicText(blog.title, lang)}
          </h1>

          {blog.shortDescription && (
            <p className="mb-4 max-w-4xl text-sm leading-relaxed text-gray-600">
              {localizeDynamicText(blog.shortDescription, lang)}
            </p>
          )}

          {/* Meta Bar */}
          <div className="mb-6 flex items-center justify-between gap-3 border-y border-gray-200 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#111111] text-xs font-bold text-[#FFB900]">
                {(blog.authorName || 'H').charAt(0).toUpperCase()}
              </div>
              <div className="flex min-w-0 flex-wrap items-center gap-1.5 text-xs text-gray-600">
                <span className="truncate font-semibold text-secondary">
                  {t('blogs.byAuthor', {
                    author: blog.authorName
                      ? localizeDynamicText(blog.authorName, lang)
                      : t('blogs.teamName'),
                  })}
                </span>
                <span className="text-gray-300">•</span>
                <span>
                  {new Date(blog.publishedAt || blog.createdAt).toLocaleDateString('en-IN', {
                    day: '2-digit',
                    month: 'short',
                    year: 'numeric',
                  })}
                </span>
                <span className="text-gray-300">•</span>
                <span>{blog.readingTime}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border border-border-light bg-white px-3 py-1.5 text-xs font-semibold text-secondary hover:bg-gray-50"
            >
              <Share2 size={13} />
              <span>{shareCopied ? t('blogs.copied') : t('blogs.share')}</span>
            </button>
          </div>

          {/* 2-Column Content + Sticky Sidebar */}
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_330px]">
            {/* Article Column */}
            <article className="min-w-0">
              {(blog.bannerImage || blog.featuredImage) && (
                <div className="mb-6 overflow-hidden rounded-2xl border border-border-light bg-gray-100 shadow-xs">
                  <img
                    src={resolveBlogMediaUrl(blog.bannerImage || blog.featuredImage)}
                    alt={blog.featuredImageAlt || blog.title}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              )}

              <div
                className="blog-article-content mb-8 rounded-2xl border border-border-light bg-white p-5 sm:p-7"
                dangerouslySetInnerHTML={{ __html: processedContent }}
              />

              {/* Top Recommended Tempos (Matches Findora Related Businesses) */}
              {Array.isArray(blog.relatedVehicles) && blog.relatedVehicles.length > 0 && (
                <section
                  id="recommended-tempos"
                  className="my-8 border-t border-gray-200 pt-7"
                >
                  <div className="mb-4">
                    <h2 className="flex items-center gap-2 text-xl font-extrabold text-secondary">
                      <span className="h-4 w-1.5 rounded-full bg-[#FFB900]" />
                      {t('blogs.topRecommended', { brand: brandName })}
                    </h2>
                    <p className="mt-1 pl-3.5 text-xs text-muted">
                      {t('blogs.topRecommendedDesc')}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {blog.relatedVehicles.map((v) => (
                      <Link
                        key={v.id}
                        to={`/tempo/${v.id}`}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-border-light bg-white shadow-xs transition hover:-translate-y-0.5 hover:border-primary hover:shadow-md"
                      >
                        <div className="h-32 w-full overflow-hidden bg-gray-100">
                          <img
                            src={parseVehiclePhoto(v.vehicle_photos, v.vehicle_name)}
                            alt={v.vehicle_name}
                            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                          />
                        </div>
                        <div className="flex flex-1 flex-col justify-between p-3.5">
                          <div>
                            <h3 className="line-clamp-1 text-sm font-bold text-secondary group-hover:text-primary-hover">
                              {localizeDynamicText(v.owner_name, lang)}
                            </h3>
                            <p className="mt-0.5 line-clamp-1 text-[11.5px] text-muted">
                              {translateVehicleType(t, v.vehicle_name)}
                              {v.vehicle_capacity ? ` · ${v.vehicle_capacity}` : ''}
                            </p>
                            <div className="mt-1.5 flex items-center gap-1 text-[11px] text-muted">
                              <MapPin size={11} />
                              <span className="truncate">
                                {[localizeDynamicText(v.area, lang), localizeDynamicText(v.city, lang)]
                                  .filter(Boolean)
                                  .join(', ')}
                              </span>
                            </div>
                          </div>
                          <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-2 text-xs font-bold text-secondary">
                            <span className="inline-flex items-center gap-1">
                              <Star size={12} fill="#FFB900" color="#FFB900" />
                              {Number(v.avg_rating || 5).toFixed(1)}
                            </span>
                            <span className="inline-flex items-center gap-1 text-primary-hover">
                              {t('common.viewDetails')} <ArrowRight size={12} />
                            </span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              {/* In-Article CTA */}
              <div className="my-6 flex flex-col items-start justify-between gap-4 rounded-2xl bg-[#111111] p-6 text-white sm:flex-row sm:items-center">
                <div>
                  <h3 className="text-lg font-extrabold text-white">
                    {t('blogs.ctaTitle')}
                  </h3>
                  <p className="mt-1 text-xs text-gray-300">
                    {t('blogs.ctaDesc')}
                  </p>
                </div>
                <Link
                  to={ROUTES.NEARBY_TEMPOS}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#FFB900] px-5 py-2.5 text-xs font-bold text-[#111111] transition hover:bg-[#e5a600]"
                >
                  {t('blogs.findNearbyTempos')} <ArrowRight size={14} />
                </Link>
              </div>

              {/* Tags */}
              {Array.isArray(blog.tags) && blog.tags.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 border-t border-gray-200 pt-5">
                  {blog.tags.map((tag, idx) => (
                    <span
                      key={`${tag}-${idx}`}
                      className="rounded-full border border-border-light bg-white px-3 py-1 text-xs font-medium text-gray-700"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {/* Helpful Feedback */}
              <div className="my-5 flex items-center justify-between gap-4 rounded-2xl border border-border-light bg-white p-4">
                <span className="text-xs font-bold text-secondary sm:text-sm">
                  {t('blogs.wasHelpful')}
                </span>
                <div className="flex items-center gap-2">
                  {helpfulFeedback ? (
                    <span className="text-xs font-semibold text-emerald-700">
                      {t('blogs.feedbackThanks')}
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => setHelpfulFeedback('yes')}
                        className="cursor-pointer rounded-xl border border-border-light bg-gray-50 px-3 py-1.5 text-xs font-semibold text-secondary hover:bg-gray-100"
                      >
                        {t('blogs.yes')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setHelpfulFeedback('no')}
                        className="cursor-pointer rounded-xl border border-border-light bg-gray-50 px-3 py-1.5 text-xs font-semibold text-secondary hover:bg-gray-100"
                      >
                        {t('blogs.no')}
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Author Card */}
              <div className="flex items-center gap-4 rounded-2xl border border-border-light bg-white p-5 shadow-xs">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#111111] text-base font-bold text-[#FFB900]">
                  {(blog.authorName || 'H').charAt(0).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-secondary">
                    {blog.authorName
                      ? localizeDynamicText(blog.authorName, lang)
                      : t('blogs.teamName')}
                  </h4>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    {t('blogs.authorBio')}
                  </p>
                </div>
              </div>
            </article>

            {/* Right Sticky Sidebar */}
            <aside className="flex flex-col gap-5 lg:sticky lg:top-[90px]">
              {/* Table of Contents */}
              {tableOfContents.length > 0 && (
                <div className="rounded-2xl border border-border-light bg-white p-4.5 shadow-xs">
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary">
                    <span className="h-3.5 w-1 rounded-full bg-[#FFB900]" />
                    {t('blogs.inThisArticle')}
                  </h3>
                  <nav className="flex flex-col gap-1.5">
                    {tableOfContents.map((item, idx) => (
                      <a
                        key={item.id}
                        href={`#${item.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          document
                            .getElementById(item.id)
                            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }}
                        className="flex items-start gap-2 border-b border-gray-50 py-1.5 text-xs font-medium text-gray-600 transition last:border-0 hover:text-secondary"
                      >
                        <span className="font-mono font-bold text-primary-hover">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        <span className="line-clamp-1">{item.text}</span>
                      </a>
                    ))}
                  </nav>
                </div>
              )}

              {/* Trending Guides */}
              {trendingGuides.length > 0 && (
                <div className="rounded-2xl border border-border-light bg-white p-4.5 shadow-xs">
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary">
                    <span className="h-3.5 w-1 rounded-full bg-[#FFB900]" />
                    {t('blogs.trendingGuides')}
                  </h3>
                  <div className="flex flex-col gap-3">
                    {trendingGuides.map((item) => {
                      const thumb =
                        resolveBlogMediaUrl(item.featuredImage || item.bannerImage) ||
                        getFallbackVehicleImage(item.category?.name || item.title);
                      return (
                        <Link
                          key={item.id}
                          to={`/blog/${item.slug}`}
                          className="group flex items-center gap-3"
                        >
                          <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-gray-100 bg-gray-100">
                            <img
                              src={thumb}
                              alt={item.title}
                              className="h-full w-full object-cover transition group-hover:scale-105"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h4 className="line-clamp-2 text-xs font-bold leading-snug text-secondary group-hover:text-primary-hover">
                              {localizeDynamicText(item.title, lang)}
                            </h4>
                            <span className="mt-1 block text-[11px] text-muted">
                              {new Date(item.publishedAt || item.createdAt).toLocaleDateString(
                                'en-IN',
                                { day: '2-digit', month: 'short', year: 'numeric' }
                              )}
                            </span>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Fleet Types Quick Links */}
              {vehicleTypes.length > 0 && (
                <div className="rounded-2xl border border-border-light bg-white p-4.5 shadow-xs">
                  <h3 className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary">
                    <span className="h-3.5 w-1 rounded-full bg-[#FFB900]" />
                    {t('blogs.exploreFleetTypes')}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {vehicleTypes.slice(0, 8).map((vt) => (
                      <button
                        key={vt}
                        type="button"
                        onClick={() => handleFleetClick(vt)}
                        className="cursor-pointer rounded-full border border-border-light bg-gray-50 px-3 py-1 text-xs font-medium text-secondary transition hover:border-primary hover:bg-amber-50"
                      >
                        {translateVehicleType(t, vt)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* List Your Tempo CTA */}
              <div className="rounded-2xl bg-[#111111] p-5 text-white shadow-xs">
                <h4 className="text-sm font-bold text-white">{t('blogs.ownerCtaTitle')}</h4>
                <p className="mt-1 text-xs leading-relaxed text-gray-300">
                  {t('blogs.ownerCtaDesc', { brand: brandName })}
                </p>
                <Link
                  to={ROUTES.ADD_TEMPO}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FFB900] px-4 py-2.5 text-xs font-bold text-[#111111] transition hover:bg-[#e5a600]"
                >
                  {t('navigation.addYourTempo')} <ArrowRight size={13} />
                </Link>
              </div>
            </aside>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
