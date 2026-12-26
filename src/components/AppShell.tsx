import React, { useState } from 'react';
import {
  LayoutDashboard,
  ScanLine,
  Microscope,
  ShieldAlert,
  Languages,
  CalendarClock,
  Stethoscope,
  FileText,
  Settings,
  Info,
  LogOut,
  Menu,
  X,
  Home,
} from 'lucide-react';
import type { PageRoute, UserProfile, UserRole } from '../shared/types.ts';

interface AppShellProps {
  currentPage: PageRoute;
  user: UserProfile | null;
  demoPerspective?: UserRole;
  onNavigate: (page: PageRoute) => void;
  onSignOut: () => void;
  children: React.ReactNode;
}

const NAV_GROUPS: Array<{
  label: string;
  items: Array<{ id: PageRoute; label: string; icon: React.ElementType; requiresAuth?: boolean }>;
}> = [
  {
    label: 'Patient Workspace',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, requiresAuth: true },
      { id: 'scanner', label: 'Prescription Scanner', icon: ScanLine, requiresAuth: true },
      { id: 'analysis', label: 'Medication Analysis', icon: Microscope, requiresAuth: true },
      { id: 'interactions', label: 'Interaction Checker', icon: ShieldAlert },
      { id: 'explainer', label: 'Medication Explainer', icon: Languages, requiresAuth: true },
      { id: 'reminders', label: 'Reminders', icon: CalendarClock, requiresAuth: true },
    ],
  },
  {
    label: 'Clinical & Governance',
    items: [
      { id: 'clinician', label: 'Clinician Review', icon: Stethoscope, requiresAuth: true },
      { id: 'reports', label: 'Safety Reports', icon: FileText, requiresAuth: true },
    ],
  },
  {
    label: 'Platform',
    items: [
      { id: 'settings', label: 'Settings & Privacy', icon: Settings, requiresAuth: true },
      { id: 'about', label: 'About & Pitch Deck', icon: Info },
    ],
  },
];

const PAGE_TITLES: Record<PageRoute, string> = {
  landing: 'Home',
  auth: 'Sign In',
  dashboard: 'Patient Dashboard',
  scanner: 'Smart Prescription Scanner',
  analysis: 'Medication Analysis',
  interactions: 'Drug Interaction Checker',
  explainer: 'Medication Explainer (EN / UR)',
  reminders: 'Medication Schedule & Reminders',
  clinician: 'Healthcare Professional Dashboard',
  reports: 'Medication Safety Reports',
  settings: 'Settings & Privacy',
  about: 'About MediGuard AI',
};

export const AppShell: React.FC<AppShellProps> = ({
  currentPage,
  user,
  demoPerspective,
  onNavigate,
  onSignOut,
  children,
}) => {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (itemId: PageRoute, requiresAuth?: boolean) => {
    setMobileOpen(false);
    if (requiresAuth && !user) {
      onNavigate('auth');
      return;
    }
    onNavigate(itemId);
  };

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#0B1221] text-slate-200">
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
        <button
          onClick={() => handleNav('landing')}
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
        >
          MediGuard AI
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden p-1.5 text-slate-400 hover:text-white cursor-pointer"
          aria-label="Close navigation"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-3 mb-2 text-xs font-medium text-slate-400">{group.label}</p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id, item.requiresAuth)}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10 space-y-2">
        <button
          onClick={() => handleNav('landing')}
          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer"
        >
          <Home className="w-4 h-4" />
          Back to Landing Page
        </button>
        {user ? (
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 px-2">
            <div className="min-w-0">
              <p className="text-xs font-semibold text-white truncate">
                {user.fullName || user.email}
              </p>
              <p className="text-[11px] text-teal-300 capitalize">{user.role}</p>
              {demoPerspective && demoPerspective !== user.role && (
                <p className="text-[10px] text-slate-400 capitalize truncate">
                  Demo view: {demoPerspective} (display only)
                </p>
              )}
            </div>
            <button
              onClick={onSignOut}
              className="p-1.5 text-slate-400 hover:text-white rounded-md hover:bg-white/10 cursor-pointer"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => handleNav('auth')}
            className="w-full py-2 px-3 rounded-lg bg-white text-[#0B1221] text-xs font-semibold hover:bg-slate-100 cursor-pointer"
          >
            Sign In with Google
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#F6F8FB]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0B1221]/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full z-10">{SidebarContent}</div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 -ml-2 text-slate-600 hover:text-[#0B1221] cursor-pointer"
              aria-label="Open navigation"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-slate-400 hidden sm:inline">MediGuard AI</span>
              <span className="text-slate-300 hidden sm:inline">/</span>
              <span className="font-display font-semibold text-[#0B1221] truncate">
                {PAGE_TITLES[currentPage]}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {user ? (
              <button
                onClick={() => onNavigate('scanner')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-lg hover:bg-[#1D4ED8] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Scan Prescription
              </button>
            ) : (
              <button
                onClick={() => onNavigate('auth')}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#0B1221] rounded-lg hover:bg-[#13203A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>

        <footer className="px-6 lg:px-8 py-4 border-t border-slate-200 bg-white text-xs text-slate-500 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <span>
            Decision-support software only — never start, stop, or alter prescribed medicines
            without clinician approval.
          </span>
          <span className="whitespace-nowrap">References: RxNorm · DailyMed / openFDA</span>
        </footer>
      </div>
    </div>
  );
};
