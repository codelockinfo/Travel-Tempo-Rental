import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  CheckCheck,
  ChevronDown,
  Globe,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquare,
  Settings,
  Shield,
  Star,
  Tags,
  Truck,
  Users,
  X,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../constants/routes';
import { APP_CONFIG } from '../../constants/appConfig';
import { useAppContext } from '../../context/AppContext';
import {
  clearAdminSession,
  fetchAdminNotifications,
  getStoredAdmin,
  markAdminNotificationRead,
  markAllAdminNotificationsRead,
} from '../../services/adminService';

const BACKEND_ORIGIN = APP_CONFIG.apiBaseUrl.replace(/\/api\/?$/, '');

const ADMIN_NAV_ITEMS = [
  { to: ROUTES.ADMIN_DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
  { to: ROUTES.ADMIN_MERCHANTS, label: 'Merchant', icon: Users },
  { to: ROUTES.ADMIN_VEHICLE_TYPES, label: 'Vehicle Types', icon: Tags },
  { to: ROUTES.ADMIN_LOCATIONS, label: 'Locations & SEO', icon: Globe },
  { to: ROUTES.ADMIN_INQUIRIES, label: 'Inquiries', icon: MessageSquare },
  { to: ROUTES.ADMIN_REVIEWS, label: 'Reviews', icon: Star },
  { to: ROUTES.ADMIN_BLOGS, label: 'Blogs', icon: BookOpen },
  { to: ROUTES.ADMIN_SETTINGS, label: 'Settings', icon: Settings },
];

function formatRelativeTime(value) {
  if (!value) return '';
  const diffSec = Math.max(Math.floor((Date.now() - new Date(value).getTime()) / 1000), 0);
  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  return `${Math.floor(diffSec / 86400)}d ago`;
}

export function AdminLayout({ title, subtitle, actions, children }) {
  const navigate = useNavigate();
  const { siteSettings } = useAppContext();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const profileRef = useRef(null);
  const notifRef = useRef(null);
  const admin = getStoredAdmin();
  const brandName = siteSettings?.site_name || APP_CONFIG.appName;
  const logoUrl = siteSettings?.site_logo
    ? siteSettings.site_logo.startsWith('/uploads/')
      ? `${BACKEND_ORIGIN}${siteSettings.site_logo}`
      : siteSettings.site_logo
    : '';

  const loadNotifications = useCallback(async () => {
    try {
      const res = await fetchAdminNotifications({ limit: 15 });
      setNotifications(res.data?.items || []);
      setUnreadCount(Number(res.data?.unreadCount || 0));
    } catch {
      // ignore transient polling errors
    }
  }, []);

  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 30000);
    return () => clearInterval(timer);
  }, [loadNotifications]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = async (item) => {
    setNotifMenuOpen(false);
    if (!item.is_read) {
      try {
        const res = await markAdminNotificationRead(item.id);
        setNotifications(res.data?.items || []);
        setUnreadCount(Number(res.data?.unreadCount || 0));
      } catch {
        // ignore error
      }
    }
    if (item.link) {
      navigate(item.link);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      const res = await markAllAdminNotificationsRead();
      setNotifications(res.data?.items || []);
      setUnreadCount(Number(res.data?.unreadCount || 0));
    } catch {
      // ignore error
    }
  };

  const handleLogout = () => {
    clearAdminSession();
    navigate(ROUTES.ADMIN_LOGIN, { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-[#111111] lg:flex lg:h-screen lg:overflow-hidden">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Fixed Dark Sidebar (Does not scroll; Profile & Logout anchored at bottom) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex h-full w-60 shrink-0 flex-col bg-[#111111] text-white transition-transform duration-200 lg:static lg:h-screen lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={brandName}
                className="h-9 max-w-[130px] rounded-lg object-contain"
              />
            ) : (
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFB900] text-[#111111]">
                <Truck className="h-5 w-5" />
              </div>
            )}
            <div>
              <p className="text-sm font-semibold leading-tight text-white">
                {brandName}
              </p>
              <p className="text-[10px] font-medium uppercase tracking-wider text-gray-400">
                Admin Panel
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1 p-3.5">
          {ADMIN_NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#FFB900] text-[#111111]'
                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        {/* Bottom Sidebar Profile & Logout */}
        <div className="border-t border-white/10 p-3.5">
          <div className="mb-2.5 flex items-center gap-2.5 rounded-xl bg-white/5 px-3 py-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#FFB900]/20 text-[#FFB900]">
              <Shield className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-white">
                {admin?.name || 'Admin'}
              </p>
              <p className="truncate text-[11px] font-normal text-gray-400">
                {admin?.email || APP_CONFIG.adminDefaultEmail}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-gray-200 transition-colors hover:border-red-400/40 hover:bg-red-500/15 hover:text-red-300"
          >
            <LogOut className="h-3.5 w-3.5" />
            Logout
          </button>
        </div>
      </aside>

      {/* Scrollable Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col lg:h-screen lg:overflow-y-auto">
        <header className="sticky top-0 z-20 border-b border-gray-200 bg-white px-5 py-3.5 sm:px-7">
          <div className="flex w-full items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <h1 className="text-lg font-semibold text-[#111111]">{title}</h1>
                {subtitle && <p className="text-xs font-normal text-gray-500">{subtitle}</p>}
              </div>
            </div>

            <div className="flex items-center gap-3">
              {actions && <div className="hidden items-center gap-2 sm:flex">{actions}</div>}

              {/* Top-Right Admin Notification Bell */}
              <div className="relative" ref={notifRef}>
                <button
                  type="button"
                  onClick={() => {
                    const next = !notifMenuOpen;
                    setNotifMenuOpen(next);
                    if (next) loadNotifications();
                  }}
                  aria-label="Notifications"
                  className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 transition-colors hover:bg-gray-50"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute -right-1 -top-1 inline-flex min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 py-0.5 text-[10px] font-semibold leading-none text-white">
                      {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                  )}
                </button>

                {notifMenuOpen && (
                  <div className="absolute right-0 mt-2 w-80 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl sm:w-96">
                    <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
                      <div>
                        <p className="text-xs font-semibold text-[#111111]">Notifications</p>
                        <p className="text-[11px] font-normal text-gray-500">
                          {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
                        </p>
                      </div>
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={handleMarkAllRead}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-[#111111] hover:bg-gray-100"
                        >
                          <CheckCheck className="h-3.5 w-3.5" />
                          Mark all read
                        </button>
                      )}
                    </div>

                    <div className="max-h-80 divide-y divide-gray-100 overflow-y-auto">
                      {notifications.length === 0 ? (
                        <div className="px-4 py-8 text-center text-xs text-gray-500">
                          No notifications yet.
                        </div>
                      ) : (
                        notifications.map((item) => {
                          const isMerchant = item.type === 'merchant_joined';
                          const isReview = item.type === 'new_review';
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => handleNotificationClick(item)}
                              className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50 ${
                                item.is_read ? 'bg-white' : 'bg-amber-50/50'
                              }`}
                            >
                              <div
                                className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                                  isMerchant
                                    ? 'bg-emerald-50 text-emerald-600'
                                    : isReview
                                    ? 'bg-amber-50 text-amber-600'
                                    : 'bg-blue-50 text-blue-600'
                                }`}
                              >
                                {isMerchant ? (
                                  <Users className="h-4 w-4" />
                                ) : isReview ? (
                                  <Star className="h-4 w-4" />
                                ) : (
                                  <MessageSquare className="h-4 w-4" />
                                )}
                              </div>
                              <div className="min-w-0 flex-1">
                                <div className="flex items-center justify-between gap-2">
                                  <p className="truncate text-xs font-semibold text-[#111111]">
                                    {item.title}
                                  </p>
                                  <span className="shrink-0 text-[10px] font-normal text-gray-400">
                                    {formatRelativeTime(item.created_at)}
                                  </span>
                                </div>
                                <p className="mt-0.5 line-clamp-2 text-[11px] font-normal text-gray-600">
                                  {item.message}
                                </p>
                              </div>
                              {!item.is_read && (
                                <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#FFB900]" />
                              )}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Top-Right Admin Profile Dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  type="button"
                  onClick={() => setProfileMenuOpen((v) => !v)}
                  className="flex items-center gap-2.5 rounded-xl border border-gray-200 bg-white px-2.5 py-1.5 text-left transition-colors hover:bg-gray-50"
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFB900]/20 text-[#111111]">
                    <Shield className="h-4 w-4" />
                  </div>
                  <div className="hidden sm:block">
                    <p className="text-xs font-medium leading-tight text-[#111111]">
                      {admin?.name || 'Admin'}
                    </p>
                    <p className="text-[11px] font-normal text-gray-500">
                      {admin?.email || APP_CONFIG.adminDefaultEmail}
                    </p>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-gray-400" />
                </button>

                {profileMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-gray-200 bg-white p-2 shadow-lg">
                    <div className="border-b border-gray-100 px-3 py-2 sm:hidden">
                      <p className="text-xs font-medium text-[#111111]">
                        {admin?.name || 'Admin'}
                      </p>
                      <p className="truncate text-[11px] text-gray-500">
                        {admin?.email || APP_CONFIG.adminDefaultEmail}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="w-full flex-1 px-5 py-5 sm:px-7">{children}</main>
      </div>
    </div>
  );
}
