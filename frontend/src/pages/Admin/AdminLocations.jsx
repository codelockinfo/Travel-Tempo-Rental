import { useCallback, useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Globe,
  Layers,
  MapPin,
  Plus,
  RefreshCw,
  Sliders,
  Trash2,
} from 'lucide-react';
import { AdminLayout } from '../../components/admin/AdminLayout';
import { AdminModal } from '../../components/admin/AdminModal';
import { Button } from '../../components/common/Button';
import { Loader } from '../../components/common/Loader';
import {
  deleteAdminLocationArea,
  deleteAdminLocationCity,
  deleteAdminLocationState,
  fetchAdminLocationDashboard,
  saveAdminFooterAndSeoTemplates,
  saveAdminLocationArea,
  saveAdminLocationCity,
  saveAdminLocationState,
  syncAdminLocationSeo,
} from '../../services/adminService';

function slugify(text = '') {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/&/g, 'and')
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function AdminLocations() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState('hierarchy');
  const [busyKey, setBusyKey] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);

  const [expandedStates, setExpandedStates] = useState({});
  const [expandedCities, setExpandedCities] = useState({});

  const [newState, setNewState] = useState({ name: '', slug: '' });
  const [newCityByState, setNewCityByState] = useState({});
  const [newAreaByCity, setNewAreaByCity] = useState({});

  const [templates, setTemplates] = useState({});
  const [footerConfig, setFooterConfig] = useState({});
  const [patternDrafts, setPatternDrafts] = useState({
    homeKeywordTemplates: '',
    keywordTemplates: '',
  });

  const [toast, setToast] = useState(null);
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  const loadDashboard = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const res = await fetchAdminLocationDashboard();
        const data = res?.data || null;
        setDashboard(data);
        if (data?.templates) setTemplates(data.templates);
        if (data?.footerSeoConfig) setFooterConfig(data.footerSeoConfig);
        if (!silent && data?.states?.length) {
          setExpandedStates((prev) =>
            Object.keys(prev).length ? prev : { [data.states[0].id]: true }
          );
        }
      } catch (err) {
        showToast(err?.message || 'Could not load location SEO hierarchy.', 'error');
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [showToast]
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const runAction = async (key, fn, successMessage) => {
    setBusyKey(key);
    try {
      await fn();
      if (successMessage) showToast(successMessage);
      await loadDashboard({ silent: true });
    } catch (err) {
      showToast(err?.message || 'Operation failed.', 'error');
    } finally {
      setBusyKey('');
    }
  };

  const handleSync = async () => {
    setSyncing(true);
    try {
      const res = await syncAdminLocationSeo();
      showToast(res?.message || 'Synced vehicle location links & sitemap counts!');
      await loadDashboard({ silent: true });
    } catch (err) {
      showToast(err?.message || 'Could not sync location links.', 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleAddState = (e) => {
    e.preventDefault();
    if (!newState.name.trim()) {
      showToast('State name is required.', 'error');
      return;
    }
    runAction(
      'add-state',
      async () => {
        const res = await saveAdminLocationState({
          name: newState.name.trim(),
          slug: slugify(newState.slug || newState.name),
          isActive: true,
          isIndexable: true,
        });
        const createdId = res?.data?.state?.id;
        if (createdId) {
          setExpandedStates((prev) => ({ ...prev, [createdId]: true }));
        }
        setNewState({ name: '', slug: '' });
      },
      'State added to SEO Hierarchy.'
    );
  };

  const handleAddCity = (stateId) => {
    const draft = newCityByState[stateId] || {};
    if (!draft.name?.trim()) {
      showToast('City name is required.', 'error');
      return;
    }
    runAction(
      `add-city-${stateId}`,
      async () => {
        const res = await saveAdminLocationCity({
          stateId,
          name: draft.name.trim(),
          slug: slugify(draft.slug || draft.name),
          isPopular: Boolean(draft.isPopular),
          isActive: true,
          isIndexable: true,
        });
        const createdCityId = res?.data?.city?.id;
        if (createdCityId) {
          setExpandedCities((prev) => ({ ...prev, [createdCityId]: true }));
        }
        setExpandedStates((prev) => ({ ...prev, [stateId]: true }));
        setNewCityByState((prev) => ({
          ...prev,
          [stateId]: { name: '', slug: '', isPopular: true },
        }));
      },
      'City added.'
    );
  };

  const handleAddArea = (cityId) => {
    const draft = newAreaByCity[cityId] || {};
    if (!draft.name?.trim()) {
      showToast('Area name is required.', 'error');
      return;
    }
    runAction(
      `add-area-${cityId}`,
      async () => {
        await saveAdminLocationArea({
          cityId,
          name: draft.name.trim(),
          slug: slugify(draft.slug || draft.name),
          isActive: true,
          isIndexable: true,
        });
        setNewAreaByCity((prev) => ({ ...prev, [cityId]: { name: '', slug: '' } }));
      },
      'Area added.'
    );
  };

  const handleSaveConfig = () => {
    runAction(
      'save-config',
      () => saveAdminFooterAndSeoTemplates({ templates, footerSeoConfig: footerConfig }),
      'SEO metadata templates & dynamic footer rules saved!'
    );
  };

  const handleToggleSeoGoogleFallback = () => {
    const nextEnabled = !Boolean(footerConfig.enableGoogleFallbackOnSeoPages);
    const nextFooterConfig = {
      ...footerConfig,
      enableGoogleFallbackOnSeoPages: nextEnabled,
    };
    setFooterConfig(nextFooterConfig);
    runAction(
      'toggle-google-seo',
      () => saveAdminFooterAndSeoTemplates({ templates, footerSeoConfig: nextFooterConfig }),
      nextEnabled
        ? 'Google Places data enabled on Footer / SEO pages (when DB < 5).'
        : 'Google Places data disabled on Footer / SEO pages.'
    );
  };

  const toggleKeywordPattern = (field, idx) => {
    const list = Array.isArray(footerConfig[field]) ? [...footerConfig[field]] : [];
    if (!list[idx]) return;
    list[idx] = { ...list[idx], enabled: list[idx].enabled === false };
    setFooterConfig((prev) => ({ ...prev, [field]: list }));
  };

  const removeKeywordPattern = (field, idx) => {
    const list = Array.isArray(footerConfig[field])
      ? footerConfig[field].filter((_, i) => i !== idx)
      : [];
    setFooterConfig((prev) => ({ ...prev, [field]: list }));
  };

  const addKeywordPattern = (field) => {
    const pattern = (patternDrafts[field] || '').trim();
    if (!pattern) return;
    const list = Array.isArray(footerConfig[field]) ? [...footerConfig[field]] : [];
    const baseId = `kw-${slugify(pattern) || 'custom'}`;
    const id = list.some((item) => item?.id === baseId)
      ? `${baseId}-${list.length + 1}`
      : baseId;
    list.push({ id, pattern, enabled: true });
    setFooterConfig((prev) => ({ ...prev, [field]: list }));
    setPatternDrafts((prev) => ({ ...prev, [field]: '' }));
  };

  const stats = dashboard?.stats?.adminManaged || {
    states: 0,
    cities: 0,
    areas: 0,
  };
  const sitemapEligibleUrls = dashboard?.stats?.sitemapEligibleLocationUrls || 0;
  const states = dashboard?.states || [];

  return (
    <AdminLayout>
      <div className="space-y-6">
        {toast && (
          <div
            className={`fixed bottom-5 right-5 z-50 rounded-xl px-4 py-3 text-sm font-semibold shadow-lg ${
              toast.type === 'error'
                ? 'bg-red-600 text-white'
                : 'bg-[#111111] text-[#FFB900] border border-[#FFB900]/40'
            }`}
          >
            {toast.message}
          </div>
        )}

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#111111]">
              Location, Programmatic SEO &amp; Dynamic Footer
            </h1>
            <p className="text-sm text-[#64748B] mt-1">
              Manage State → City → Area hierarchy, indexability rules, metadata templates, and footer discovery.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleToggleSeoGoogleFallback}
              disabled={loading || busyKey === 'toggle-google-seo'}
              aria-pressed={Boolean(footerConfig.enableGoogleFallbackOnSeoPages)}
              className={`inline-flex cursor-pointer items-center gap-2.5 rounded-xl border px-3.5 py-2 text-xs font-extrabold transition ${
                footerConfig.enableGoogleFallbackOnSeoPages
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
              title="When ON, footer/SEO pages show Google Places fallback when local DB has fewer than 5 vehicles"
            >
              <span>Google Data on SEO Pages</span>
              <span
                className={`inline-flex h-5 w-9 items-center rounded-full p-0.5 transition-colors ${
                  footerConfig.enableGoogleFallbackOnSeoPages ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    footerConfig.enableGoogleFallbackOnSeoPages ? 'translate-x-4' : 'translate-x-0'
                  }`}
                />
              </span>
              <span className="text-[11px] uppercase tracking-wide">
                {footerConfig.enableGoogleFallbackOnSeoPages ? 'ON' : 'OFF'}
              </span>
            </button>

            <Button
              onClick={handleSync}
              disabled={syncing || loading}
              className="gap-2"
            >
              <RefreshCw className={`h-4 w-4 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Syncing...' : 'Sync Vehicle Links & Sitemap'}
            </Button>
          </div>
        </div>

        {/* Main Card */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
          {loading ? (
            <div className="flex min-h-[260px] items-center justify-center">
              <Loader label="Loading location hierarchy & SEO settings..." />
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {/* 4 KPI Stats (State -> City -> Area + Sitemap URLs) */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-center">
                  <span className="text-2xl font-black text-[#111111]">{stats.states}</span>
                  <p className="mt-1 text-[11px] font-black uppercase text-slate-500">
                    Admin States
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-center">
                  <span className="text-2xl font-black text-[#111111]">{stats.cities}</span>
                  <p className="mt-1 text-[11px] font-black uppercase text-slate-500">
                    Admin Cities
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 text-center">
                  <span className="text-2xl font-black text-[#111111]">{stats.areas}</span>
                  <p className="mt-1 text-[11px] font-black uppercase text-slate-500">
                    Admin Areas
                  </p>
                </div>
                <div className="rounded-2xl border border-[#FFB900]/40 bg-amber-50 p-4 text-center">
                  <span className="text-2xl font-black text-[#111111]">
                    {sitemapEligibleUrls}
                  </span>
                  <p className="mt-1 text-[11px] font-black uppercase text-[#92400E]">
                    Sitemap Eligible URLs
                  </p>
                </div>
              </div>

              <p className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-600">
                Note: Admin location counts reflect only records you add here. All State, City, Area &amp; Vehicle Type combinations resolve programmatically, and Sitemap Eligible URLs include only active, indexable pages backed by active vehicles.
              </p>

              {/* Section Tabs */}
              <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
                {[
                  {
                    key: 'hierarchy',
                    label: 'Location Hierarchy (State → City → Area)',
                    icon: Globe,
                  },
                  { key: 'templates', label: 'SEO Metadata Templates', icon: Layers },
                  { key: 'footer', label: 'Footer Keyword Rules', icon: Sliders },
                ].map(({ key, label, icon: Icon }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setActiveTab(key)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-xs font-black transition ${
                      activeTab === key
                        ? 'border-[#111111] bg-[#111111] text-[#FFB900]'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {label}
                  </button>
                ))}
              </div>

              {/* TAB 1: LOCATION HIERARCHY */}
              {activeTab === 'hierarchy' && (
                <div className="flex flex-col gap-5">
                  {/* Add New State */}
                  <form
                    onSubmit={handleAddState}
                    className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:grid-cols-3"
                  >
                    <input
                      type="text"
                      placeholder="State Name (e.g. Gujarat, Maharashtra)"
                      value={newState.name}
                      onChange={(e) =>
                        setNewState({
                          name: e.target.value,
                          slug: slugify(e.target.value),
                        })
                      }
                      className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-[#111111]"
                    />
                    <input
                      type="text"
                      placeholder="URL Slug (e.g. gujarat)"
                      value={newState.slug}
                      onChange={(e) =>
                        setNewState((p) => ({ ...p, slug: slugify(e.target.value) }))
                      }
                      className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-bold text-[#111111]"
                    />
                    <Button
                      type="submit"
                      disabled={busyKey === 'add-state'}
                      className="h-10 gap-1.5 text-xs"
                    >
                      <Plus className="h-4 w-4" /> Add State
                    </Button>
                  </form>

                  {/* State Accordion Cards */}
                  <div className="flex flex-col gap-4">
                    {states.map((state) => {
                      const isExpanded = Boolean(expandedStates[state.id]);
                      const cityDraft = newCityByState[state.id] || {};

                      return (
                        <div
                          key={state.id}
                          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 px-4 py-3">
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedStates((p) => ({
                                  ...p,
                                  [state.id]: !isExpanded,
                                }))
                              }
                              className="flex flex-1 items-center gap-2.5 text-left"
                            >
                              {isExpanded ? (
                                <ChevronDown className="h-4 w-4 text-[#111111]" />
                              ) : (
                                <ChevronRight className="h-4 w-4 text-[#111111]" />
                              )}
                              <span className="text-sm font-black text-[#111111]">
                                {state.name}
                              </span>
                              <span className="rounded-md bg-white px-2 py-0.5 text-[11px] font-bold text-[#111111] border border-slate-200">
                                /{state.slug}
                              </span>
                              <span className="text-[11px] font-bold text-slate-500">
                                ({state.cities?.length || 0} cities • {state._count?.vehicles || 0} vehicles)
                              </span>
                            </button>

                            <div className="flex items-center gap-3">
                              <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                                <input
                                  type="checkbox"
                                  checked={state.isActive}
                                  onChange={(e) =>
                                    runAction(`toggle-s-${state.id}`, () =>
                                      saveAdminLocationState({
                                        ...state,
                                        isActive: e.target.checked,
                                      })
                                    )
                                  }
                                  className="accent-[#111111]"
                                />
                                Active
                              </label>
                              <label className="flex items-center gap-1.5 text-[11px] font-bold text-slate-700">
                                <input
                                  type="checkbox"
                                  checked={state.isIndexable}
                                  onChange={(e) =>
                                    runAction(`idx-s-${state.id}`, () =>
                                      saveAdminLocationState({
                                        ...state,
                                        isIndexable: e.target.checked,
                                      })
                                    )
                                  }
                                  className="accent-[#111111]"
                                />
                                Indexable
                              </label>
                              <a
                                href={`/${state.slug}`}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-lg border border-slate-200 bg-white p-1.5 text-[#111111] hover:bg-amber-50"
                                title={`Open /${state.slug}`}
                              >
                                <ExternalLink className="h-3.5 w-3.5" />
                              </a>
                              <button
                                type="button"
                                onClick={() =>
                                  setPendingDelete({
                                    key: `del-s-${state.id}`,
                                    title: `Delete ${state.name}?`,
                                    message: `Are you sure you want to delete state "${state.name}" and all nested cities and areas?`,
                                    confirmLabel: 'Delete State',
                                    action: () => deleteAdminLocationState(state.id),
                                    successMessage: 'State deleted.',
                                  })
                                }
                                className="rounded-lg border border-red-200 bg-red-50 p-1.5 text-red-600 hover:bg-red-100"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="grid gap-4 border-t border-slate-200 p-4">
                              {/* CITIES */}
                              <div>
                                <h5 className="mb-2 text-xs font-black uppercase text-[#111111]">
                                  Cities in {state.name}
                                </h5>
                                <div className="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-4">
                                  <input
                                    type="text"
                                    placeholder="City Name (e.g. Surat)"
                                    value={cityDraft.name || ''}
                                    onChange={(e) =>
                                      setNewCityByState((p) => ({
                                        ...p,
                                        [state.id]: {
                                          ...cityDraft,
                                          name: e.target.value,
                                          slug: slugify(e.target.value),
                                        },
                                      }))
                                    }
                                    className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold"
                                  />
                                  <input
                                    type="text"
                                    placeholder="City Slug"
                                    value={cityDraft.slug || ''}
                                    onChange={(e) =>
                                      setNewCityByState((p) => ({
                                        ...p,
                                        [state.id]: {
                                          ...cityDraft,
                                          slug: slugify(e.target.value),
                                        },
                                      }))
                                    }
                                    className="h-9 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold"
                                  />
                                  <label className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-2.5 text-xs font-bold text-slate-700">
                                    <input
                                      type="checkbox"
                                      checked={Boolean(cityDraft.isPopular)}
                                      onChange={(e) =>
                                        setNewCityByState((p) => ({
                                          ...p,
                                          [state.id]: {
                                            ...cityDraft,
                                            isPopular: e.target.checked,
                                          },
                                        }))
                                      }
                                      className="accent-[#111111]"
                                    />
                                    Popular City
                                  </label>
                                  <button
                                    type="button"
                                    onClick={() => handleAddCity(state.id)}
                                    className="inline-flex h-9 items-center justify-center gap-1 rounded-lg bg-[#111111] px-3 text-xs font-black text-white hover:bg-neutral-800"
                                  >
                                    <Plus className="h-3.5 w-3.5" /> Add City
                                  </button>
                                </div>

                                <div className="grid gap-2.5">
                                  {(state.cities || []).map((city) => {
                                    const cityOpen = Boolean(expandedCities[city.id]);
                                    const areaDraft = newAreaByCity[city.id] || {};
                                    const cityPath = `/${state.slug}/${city.slug}`;

                                    return (
                                      <div
                                        key={city.id}
                                        className="rounded-xl border border-slate-200 bg-slate-50/40"
                                      >
                                        <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5">
                                          <button
                                            type="button"
                                            onClick={() =>
                                              setExpandedCities((p) => ({
                                                ...p,
                                                [city.id]: !cityOpen,
                                              }))
                                            }
                                            className="flex items-center gap-2 text-left text-xs font-black text-[#111111]"
                                          >
                                            {cityOpen ? (
                                              <ChevronDown className="h-3.5 w-3.5" />
                                            ) : (
                                              <ChevronRight className="h-3.5 w-3.5" />
                                            )}
                                            <MapPin className="h-3.5 w-3.5 text-[#D97706]" />
                                            <span>{city.name}</span>
                                            <span className="rounded bg-amber-50 border border-amber-200 px-1.5 py-0.5 text-[10px] font-bold text-[#92400E]">
                                              {cityPath}
                                            </span>
                                            <span className="text-[11px] font-semibold text-slate-500">
                                              ({city.areas?.length || 0} areas • {city._count?.vehicles || 0} vehicles)
                                            </span>
                                          </button>

                                          <div className="flex items-center gap-3">
                                            <label className="flex items-center gap-1 text-[11px] font-bold text-slate-700">
                                              <input
                                                type="checkbox"
                                                checked={city.isIndexable}
                                                onChange={(e) =>
                                                  runAction(`idx-ct-${city.id}`, () =>
                                                    saveAdminLocationCity({
                                                      ...city,
                                                      stateId: state.id,
                                                      isIndexable: e.target.checked,
                                                    })
                                                  )
                                                }
                                                className="accent-[#111111]"
                                              />
                                              Indexable
                                            </label>
                                            <a
                                              href={cityPath}
                                              target="_blank"
                                              rel="noreferrer"
                                              className="text-[#111111] hover:text-[#D97706]"
                                            >
                                              <ExternalLink className="h-3.5 w-3.5" />
                                            </a>
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setPendingDelete({
                                                  key: `del-ct-${city.id}`,
                                                  title: `Delete City "${city.name}"?`,
                                                  message: `Are you sure you want to delete city "${city.name}" and its areas?`,
                                                  confirmLabel: 'Delete City',
                                                  action: () => deleteAdminLocationCity(city.id),
                                                  successMessage: 'City deleted.',
                                                })
                                              }
                                              className="text-red-500 hover:text-red-700"
                                            >
                                              <Trash2 className="h-3.5 w-3.5" />
                                            </button>
                                          </div>
                                        </div>

                                        {cityOpen && (
                                          <div className="border-t border-slate-200 bg-white px-4 py-3">
                                            <p className="mb-2 text-[11px] font-black uppercase text-slate-500">
                                              Areas in {city.name}
                                            </p>
                                            <div className="mb-3 flex flex-wrap gap-2">
                                              {(city.areas || []).map((area) => (
                                                <span
                                                  key={area.id}
                                                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-bold text-[#111111]"
                                                >
                                                  {area.name}{' '}
                                                  <small className="text-slate-400">
                                                    /{area.slug}
                                                  </small>
                                                  <a
                                                    href={`${cityPath}/${area.slug}`}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="text-[#D97706]"
                                                  >
                                                    <ExternalLink className="h-3 w-3" />
                                                  </a>
                                                  <button
                                                    type="button"
                                                    onClick={() =>
                                                      setPendingDelete({
                                                        key: `del-ar-${area.id}`,
                                                        title: `Delete Area "${area.name}"?`,
                                                        message: `Remove area "${area.name}" from ${city.name}?`,
                                                        confirmLabel: 'Delete Area',
                                                        action: () =>
                                                          deleteAdminLocationArea(area.id),
                                                        successMessage: 'Area deleted.',
                                                      })
                                                    }
                                                    className="text-red-500 hover:text-red-700"
                                                  >
                                                    <Trash2 className="h-3 w-3" />
                                                  </button>
                                                </span>
                                              ))}
                                              {!city.areas?.length && (
                                                <span className="text-xs font-semibold text-slate-400">
                                                  No areas added yet.
                                                </span>
                                              )}
                                            </div>
                                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                                              <input
                                                type="text"
                                                placeholder="Area Name (e.g. Vesu, Adajan)"
                                                value={areaDraft.name || ''}
                                                onChange={(e) =>
                                                  setNewAreaByCity((p) => ({
                                                    ...p,
                                                    [city.id]: {
                                                      ...areaDraft,
                                                      name: e.target.value,
                                                      slug: slugify(e.target.value),
                                                    },
                                                  }))
                                                }
                                                className="h-8 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold"
                                              />
                                              <input
                                                type="text"
                                                placeholder="Area Slug"
                                                value={areaDraft.slug || ''}
                                                onChange={(e) =>
                                                  setNewAreaByCity((p) => ({
                                                    ...p,
                                                    [city.id]: {
                                                      ...areaDraft,
                                                      slug: slugify(e.target.value),
                                                    },
                                                  }))
                                                }
                                                className="h-8 rounded-lg border border-slate-200 px-2.5 text-xs font-semibold"
                                              />
                                              <button
                                                type="button"
                                                onClick={() => handleAddArea(city.id)}
                                                className="inline-flex h-8 items-center justify-center gap-1 rounded-lg bg-[#111111] px-3 text-xs font-black text-[#FFB900] hover:bg-neutral-800"
                                              >
                                                <Plus className="h-3.5 w-3.5" /> Add Area
                                              </button>
                                            </div>
                                          </div>
                                        )}
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}

                    {!states.length && (
                      <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm font-bold text-slate-500">
                        Add your first State above (e.g., Gujarat) to generate dynamic SEO URLs &amp; footer discovery.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: GLOBAL SEO METADATA TEMPLATES */}
              {activeTab === 'templates' && (
                <div className="flex flex-col gap-5">
                  <p className="text-xs font-bold text-slate-600">
                    Variables:{' '}
                    <code>{'{state}'}</code>, <code>{'{city}'}</code>,{' '}
                    <code>{'{area}'}</code>, <code>{'{location}'}</code>,{' '}
                    <code>{'{category}'}</code> (vehicle type), <code>{'{count}'}</code>,{' '}
                    <code>{'{siteName}'}</code>
                  </p>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {[
                      {
                        title: 'State Pages (/gujarat)',
                        titleKey: 'stateTitleTemplate',
                        descKey: 'stateDescTemplate',
                      },
                      {
                        title: 'City Pages (/gujarat/surat)',
                        titleKey: 'cityTitleTemplate',
                        descKey: 'cityDescTemplate',
                      },
                      {
                        title: 'Area Pages (/gujarat/surat/vesu)',
                        titleKey: 'areaTitleTemplate',
                        descKey: 'areaDescTemplate',
                      },
                      {
                        title: 'Vehicle Type + Location (/pickup/gujarat/surat)',
                        titleKey: 'categoryTitleTemplate',
                        descKey: 'categoryDescTemplate',
                      },
                    ].map((block) => (
                      <div
                        key={block.titleKey}
                        className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                      >
                        <h5 className="mb-2 text-xs font-black uppercase text-[#111111]">
                          {block.title}
                        </h5>
                        <label className="block text-[11px] font-bold text-slate-700">
                          Title Template
                        </label>
                        <input
                          type="text"
                          value={templates[block.titleKey] || ''}
                          onChange={(e) =>
                            setTemplates((p) => ({
                              ...p,
                              [block.titleKey]: e.target.value,
                            }))
                          }
                          className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold"
                        />
                        <label className="mt-2.5 block text-[11px] font-bold text-slate-700">
                          Description Template
                        </label>
                        <textarea
                          rows={2}
                          value={templates[block.descKey] || ''}
                          onChange={(e) =>
                            setTemplates((p) => ({
                              ...p,
                              [block.descKey]: e.target.value,
                            }))
                          }
                          className="mt-1 w-full rounded-lg border border-slate-200 bg-white p-2.5 text-xs font-medium"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="flex justify-end">
                    <Button
                      type="button"
                      onClick={handleSaveConfig}
                      disabled={busyKey === 'save-config'}
                    >
                      Save Templates &amp; Footer Config
                    </Button>
                  </div>
                </div>
              )}

              {/* TAB 3: FOOTER KEYWORD RULES */}
              {activeTab === 'footer' && (
                <div className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 md:grid-cols-2">
                    <label className="flex items-center gap-3 text-xs font-extrabold text-[#111111]">
                      <input
                        type="checkbox"
                        checked={footerConfig.enabled !== false}
                        onChange={(e) =>
                          setFooterConfig((p) => ({ ...p, enabled: e.target.checked }))
                        }
                        className="accent-[#111111]"
                      />
                      Enable Dynamic &ldquo;Explore Options Near Me&rdquo; Footer
                    </label>
                    <label className="flex items-center gap-3 text-xs font-extrabold text-[#111111]">
                      <input
                        type="checkbox"
                        checked={footerConfig.hideEmptyLinks !== false}
                        onChange={(e) =>
                          setFooterConfig((p) => ({
                            ...p,
                            hideEmptyLinks: e.target.checked,
                          }))
                        }
                        className="accent-[#111111]"
                      />
                      Automatically Hide Empty / Zero-Listing Links (SEO Safe)
                    </label>
                    <label className="flex items-center gap-3 text-xs font-extrabold text-[#111111] md:col-span-2">
                      <input
                        type="checkbox"
                        checked={Boolean(footerConfig.enableGoogleFallbackOnSeoPages)}
                        onChange={(e) =>
                          setFooterConfig((p) => ({
                            ...p,
                            enableGoogleFallbackOnSeoPages: e.target.checked,
                          }))
                        }
                        className="accent-[#111111]"
                      />
                      Show Google Places Fallback Data on Footer / SEO Pages (only when DB has &lt; 5 vehicles)
                    </label>
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Footer Section Heading
                      </label>
                      <input
                        type="text"
                        value={footerConfig.heading || ''}
                        onChange={(e) =>
                          setFooterConfig((p) => ({ ...p, heading: e.target.value }))
                        }
                        placeholder="Explore Options Near Me"
                        className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700">
                        Default Fallback State
                      </label>
                      <select
                        value={footerConfig.defaultStateSlug || ''}
                        onChange={(e) =>
                          setFooterConfig((p) => ({
                            ...p,
                            defaultStateSlug: e.target.value,
                          }))
                        }
                        className="mt-1 h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs font-bold"
                      >
                        <option value="">Auto (First Active State)</option>
                        {states.map((s) => (
                          <option key={s.id} value={s.slug}>
                            {s.name} (/{s.slug})
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                    {[
                      {
                        toggle: 'showVehicleTypesSection',
                        limit: 'maxVehicleTypeLinks',
                        label: 'Vehicle Types',
                      },
                      {
                        toggle: 'showStatesSection',
                        limit: 'maxStateLinks',
                        label: 'Explore States',
                      },
                      {
                        toggle: 'showCitiesSection',
                        limit: 'maxCityLinks',
                        label: 'Explore Cities',
                      },
                      {
                        toggle: 'showAreasSection',
                        limit: 'maxAreaLinks',
                        label: 'Explore Areas',
                      },
                      {
                        toggle: 'showPopularSearchesSection',
                        limit: 'maxPopularSearchLinks',
                        label: 'Popular Searches',
                      },
                    ].map((item) => (
                      <div
                        key={item.toggle}
                        className="rounded-xl border border-slate-200 bg-white p-3.5"
                      >
                        <label className="flex items-center gap-2 text-xs font-black text-[#111111]">
                          <input
                            type="checkbox"
                            checked={footerConfig[item.toggle] !== false}
                            onChange={(e) =>
                              setFooterConfig((p) => ({
                                ...p,
                                [item.toggle]: e.target.checked,
                              }))
                            }
                            className="accent-[#111111]"
                          />
                          {item.label}
                        </label>
                        <label className="mt-2.5 block text-[11px] font-bold text-slate-500">
                          Max Links
                          <input
                            type="number"
                            min={1}
                            max={50}
                            value={footerConfig[item.limit] ?? 15}
                            onChange={(e) =>
                              setFooterConfig((p) => ({
                                ...p,
                                [item.limit]: Number(e.target.value) || 15,
                              }))
                            }
                            className="mt-1 h-8 w-full rounded-lg border border-slate-200 px-2 text-xs font-bold text-[#111111]"
                          />
                        </label>
                      </div>
                    ))}
                  </div>

                  {[
                    {
                      field: 'homeKeywordTemplates',
                      title: 'Homepage & General Near-Me Keyword Patterns',
                      description:
                        'Applied dynamically on the Homepage (supports {category} — e.g. Best {category} near me, {category} on rent nearby). Links point to clean indexable state/vehicle URLs.',
                      placeholder: 'e.g. Best {category} near me',
                    },
                    {
                      field: 'keywordTemplates',
                      title: 'Location Page Local Search Keyword Patterns',
                      description:
                        'Applied dynamically inside State, City & Area pages using {category}, {location}, {city}, and {area} pointing ONLY to non-empty canonical URLs.',
                      placeholder: 'e.g. {category} Rental in {location}',
                    },
                  ].map((group) => (
                    <div
                      key={group.field}
                      className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4"
                    >
                      <h5 className="mb-1 text-xs font-black uppercase text-[#111111]">
                        {group.title}
                      </h5>
                      <p className="mb-3 text-[11px] font-semibold text-slate-500">
                        {group.description}
                      </p>
                      <div className="mb-3 flex flex-wrap gap-2">
                        {(footerConfig[group.field] || []).map((tpl, idx) => (
                          <div
                            key={tpl.id || idx}
                            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold"
                          >
                            <input
                              type="checkbox"
                              checked={tpl.enabled !== false}
                              onChange={() => toggleKeywordPattern(group.field, idx)}
                              className="accent-[#111111]"
                            />
                            <span>{tpl.pattern}</span>
                            <button
                              type="button"
                              onClick={() => removeKeywordPattern(group.field, idx)}
                              className="text-red-500 hover:text-red-700"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder={group.placeholder}
                          value={patternDrafts[group.field] || ''}
                          onChange={(e) =>
                            setPatternDrafts((prev) => ({
                              ...prev,
                              [group.field]: e.target.value,
                            }))
                          }
                          className="h-9 flex-1 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() => addKeywordPattern(group.field)}
                          className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#111111] px-4 text-xs font-black text-[#FFB900] hover:bg-neutral-800"
                        >
                          <Plus className="h-3.5 w-3.5" /> Add Pattern
                        </button>
                      </div>
                    </div>
                  ))}

                  <div className="flex justify-end">
                    <Button
                      type="button"
                      onClick={handleSaveConfig}
                      disabled={busyKey === 'save-config'}
                    >
                      Save Footer &amp; Keyword Rules
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <AdminModal
        isOpen={Boolean(pendingDelete)}
        onClose={() => busyKey !== pendingDelete?.key && setPendingDelete(null)}
        title={pendingDelete?.title || 'Confirm Delete'}
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">{pendingDelete?.message}</p>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPendingDelete(null)}
              disabled={busyKey === pendingDelete?.key}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={async () => {
                const target = pendingDelete;
                await runAction(target.key, target.action, target.successMessage);
                setPendingDelete(null);
              }}
              disabled={busyKey === pendingDelete?.key}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {busyKey === pendingDelete?.key
                ? 'Deleting...'
                : pendingDelete?.confirmLabel || 'Delete'}
            </Button>
          </div>
        </div>
      </AdminModal>
    </AdminLayout>
  );
}
