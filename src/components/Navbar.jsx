import React, { useEffect, useState } from 'react';
import {
  Bell,
  Calendar,
  ChevronDown,
  FileText,
  LayoutGrid,
  BedDouble,
  Users,
  CheckCheck,
  AlertTriangle,
  Info,
  Menu,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'sessions', label: 'Sessions', icon: Calendar },
  { id: 'patients', label: 'Patients', icon: Users },
  { id: 'stations', label: 'Stations', icon: BedDouble },
  { id: 'reports', label: 'Reports', icon: FileText },
];

export const Navbar = ({
  activeTab,
  onSelectTab,
  notifications,
  onMarkAllRead,
}) => {
  const [showNotif, setShowNotif] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 shadow-[0_2px_12px_rgba(15,23,42,0.03)] pt-[env(safe-area-inset-top)]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-7 min-h-16 py-2 flex items-center justify-between gap-3 sm:gap-4">
        {/* Brand Logo — BloomLife HOSPITAL */}
        <button
          onClick={() => onSelectTab('dashboard')}
          className="flex flex-col items-start justify-center text-left group cursor-pointer focus:outline-none shrink-0"
        >
          <img
            src="/bloomlife-logo.png"
            alt="BloomLife Hospital"
            className="h-8 sm:h-9 w-auto object-contain transition-transform group-hover:scale-[1.02]"
          />
          <span className="text-[11px] sm:text-xs font-semibold tracking-wide text-slate-600 leading-tight mt-0.5">
            Dialysis Dashboard
          </span>
        </button>

        {/* Desktop & Tablet Navigation Pills — hidden on mobile; floats at bottom on tablet/desktop when scrolled */}
        <nav
          className={`hidden md:flex items-center gap-1 lg:gap-2 overflow-x-auto ${
            isScrolled
              ? 'fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-full px-2.5 py-1.5 shadow-[0_10px_30px_rgba(15,23,42,0.15)]'
              : 'py-1'
          }`}
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectTab(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all cursor-pointer whitespace-nowrap ${
                  isActive
                    ? 'bg-[#e8f1ff] text-[#1d6ae5] font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#1d6ae5]' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Actions: Notifications & Profile */}
        <div className="flex items-center gap-3 relative">
          {/* Notification Bell */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotif((prev) => !prev);
                setShowProfile(false);
                setMobileMenuOpen(false);
              }}
              aria-label="Department notifications"
              className="relative p-2 rounded-xl text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-pink-500 ring-2 ring-white" />
              )}
            </button>

            {showNotif && (
              <div className="fixed sm:absolute right-4 sm:right-0 top-16 sm:top-full mt-2 w-[calc(100vw-2rem)] sm:w-96 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-4 z-50">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-bold text-slate-900">
                    Department Alerts ({unreadCount} unread)
                  </h3>
                  {unreadCount > 0 && (
                    <button
                      onClick={onMarkAllRead}
                      className="text-xs font-medium text-[#1d6ae5] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <CheckCheck className="w-3.5 h-3.5" />
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="space-y-2 max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-3 rounded-xl border text-xs transition-colors ${
                        n.read
                          ? 'bg-slate-50/70 border-slate-100 text-slate-600'
                          : 'bg-blue-50/60 border-blue-100 text-slate-800'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        {n.severity === 'alert' ? (
                          <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                        ) : n.severity === 'warning' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                        ) : (
                          <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                        )}
                        <div className="flex-1">
                          <div className="font-semibold text-slate-900 flex items-center justify-between gap-2">
                            <span>{n.title}</span>
                            <span className="text-[10px] font-normal text-slate-400">{n.time}</span>
                          </div>
                          <p className="mt-0.5 text-slate-600 leading-relaxed">{n.detail}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* User Avatar Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfile((prev) => !prev);
                setShowNotif(false);
                setMobileMenuOpen(false);
              }}
              className="flex items-center gap-1.5 cursor-pointer focus:outline-none"
            >
              <div className="w-9 h-9 rounded-full bg-[#f97316] text-white font-bold text-sm flex items-center justify-center shadow-xs">
                VR
              </div>
              <ChevronDown className="w-4 h-4 text-slate-500" />
            </button>

            {showProfile && (
              <div className="absolute right-0 top-full mt-2 w-60 bg-white rounded-2xl shadow-xl border border-slate-200/90 p-3 z-50">
                <div className="px-2 py-2 border-b border-slate-100">
                  <p className="text-sm font-bold text-slate-900">Dr. Vikram Rao</p>
                  <p className="text-xs text-slate-500">Chief Nephrologist · Dialysis Unit</p>
                </div>
                <div className="pt-2 space-y-1">
                  <button
                    onClick={() => {
                      onSelectTab('dashboard');
                      setShowProfile(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Department Overview
                  </button>
                  <button
                    onClick={() => {
                      onSelectTab('reports');
                      setShowProfile(false);
                    }}
                    className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    Monthly Clinical Reports
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mobile Hamburger Button (Three Lines) — visible only on mobile */}
          <button
            onClick={() => {
              setMobileMenuOpen((prev) => !prev);
              setShowNotif(false);
              setShowProfile(false);
            }}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="md:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 active:bg-slate-200/70 transition-colors cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer — visible only on mobile when open */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-slate-200/80 bg-white px-4 py-3 space-y-1 shadow-lg"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#e8f1ff] text-[#1d6ae5] font-semibold'
                    : 'text-slate-700 hover:bg-slate-100/80 active:bg-slate-100'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-[#1d6ae5]' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
