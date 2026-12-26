import React, { useEffect, useRef, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { Loader2 } from 'lucide-react';
import { auth, authFetch, logOut } from './lib/firebase.ts';
import { readJsonSafe } from './lib/http.ts';
import type { PageRoute, UserProfile, UserRole } from './shared/types.ts';

const DEMO_PERSPECTIVE_STORAGE_KEY = 'mediguard_demo_perspective';

function readStoredDemoPerspective(): UserRole | null {
  try {
    const raw = window.localStorage.getItem(DEMO_PERSPECTIVE_STORAGE_KEY);
    if (raw === 'patient' || raw === 'doctor' || raw === 'pharmacist') {
      return raw;
    }
  } catch {
    // Ignore storage access errors in restricted iframe environments.
  }
  return null;
}

function writeStoredDemoPerspective(value: UserRole | null): void {
  try {
    if (value) {
      window.localStorage.setItem(DEMO_PERSPECTIVE_STORAGE_KEY, value);
    } else {
      window.localStorage.removeItem(DEMO_PERSPECTIVE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors in restricted iframe environments.
  }
}

import { LandingPage } from './components/LandingPage.tsx';
import { AuthView } from './components/AuthView.tsx';
import { AppShell } from './components/AppShell.tsx';
import { PatientDashboard } from './components/PatientDashboard.tsx';
import { PrescriptionScanner } from './components/PrescriptionScanner.tsx';
import { MedicationAnalysis } from './components/MedicationAnalysis.tsx';
import { InteractionChecker } from './components/InteractionChecker.tsx';
import { MedicationExplainer } from './components/MedicationExplainer.tsx';
import { MedicationReminders } from './components/MedicationReminders.tsx';
import { ClinicianDashboard } from './components/ClinicianDashboard.tsx';
import { ReportsView } from './components/ReportsView.tsx';
import { SettingsView } from './components/SettingsView.tsx';
import { AboutDeckView } from './components/AboutDeckView.tsx';

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [demoPerspective, setDemoPerspective] = useState<UserRole | null>(() =>
    readStoredDemoPerspective(),
  );
  const [page, setPage] = useState<PageRoute>('landing');
  const [selectedPrescriptionId, setSelectedPrescriptionId] = useState<number | null>(null);
  const inFlightSync = useRef<Promise<UserProfile | null> | null>(null);

  const handleDemoPerspectiveChange = (nextRole: UserRole) => {
    setDemoPerspective(nextRole);
    writeStoredDemoPerspective(nextRole);
  };

  const syncUserProfile = async (): Promise<UserProfile | null> => {
    if (inFlightSync.current) {
      return inFlightSync.current;
    }
    const task = (async () => {
      try {
        const res = await authFetch('/api/me');
        if (!res.ok) {
          setUser(null);
          return null;
        }
        const data = await readJsonSafe<{ user?: UserProfile }>(res);
        if (data.user) {
          setUser(data.user);
          return data.user;
        }
        setUser(null);
        return null;
      } catch {
        setUser(null);
        return null;
      } finally {
        inFlightSync.current = null;
      }
    })();
    inFlightSync.current = task;
    return task;
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        await syncUserProfile();
      } else {
        setUser(null);
      }
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  const handleNavigate = (next: PageRoute) => {
    const protectedPages: PageRoute[] = [
      'dashboard',
      'scanner',
      'analysis',
      'explainer',
      'reminders',
      'clinician',
      'reports',
      'settings',
    ];
    if (protectedPages.includes(next) && !user) {
      setPage('auth');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSignOut = async () => {
    try {
      await logOut();
    } finally {
      setUser(null);
      setDemoPerspective(null);
      writeStoredDemoPerspective(null);
      setSelectedPrescriptionId(null);
      setPage('landing');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F6F8FB] text-slate-600 text-sm gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-[#2563EB]" />
        Initializing MediGuard AI...
      </div>
    );
  }

  if (page === 'landing') {
    return <LandingPage isAuthenticated={Boolean(user)} onNavigate={handleNavigate} />;
  }

  if (page === 'auth') {
    return (
      <AuthView
        onNavigate={handleNavigate}
        onSuccess={async () => {
          const profile = await syncUserProfile();
          if (profile) {
            setPage('dashboard');
          }
        }}
      />
    );
  }

  return (
    <AppShell
      currentPage={page}
      user={user}
      demoPerspective={demoPerspective ?? user?.role}
      onNavigate={handleNavigate}
      onSignOut={handleSignOut}
    >
      {page === 'dashboard' && user && (
        <PatientDashboard
          onNavigate={handleNavigate}
          onSelectPrescription={(id) => setSelectedPrescriptionId(id)}
        />
      )}
      {page === 'scanner' && user && (
        <PrescriptionScanner
          onSaved={(id) => setSelectedPrescriptionId(id)}
          onNavigate={handleNavigate}
        />
      )}
      {page === 'analysis' && user && (
        <MedicationAnalysis
          selectedId={selectedPrescriptionId}
          onSelectId={(id) => setSelectedPrescriptionId(id)}
          onNavigate={handleNavigate}
        />
      )}
      {page === 'interactions' && <InteractionChecker />}
      {page === 'explainer' && user && (
        <MedicationExplainer defaultLanguage={user.preferredLanguage} />
      )}
      {page === 'reminders' && user && <MedicationReminders />}
      {page === 'clinician' && user && (
        <ClinicianDashboard user={user} demoPerspective={demoPerspective ?? user.role} />
      )}
      {page === 'reports' && user && <ReportsView />}
      {page === 'settings' && user && (
        <SettingsView
          user={user}
          demoPerspective={demoPerspective ?? user.role}
          onDemoPerspectiveChange={handleDemoPerspectiveChange}
          onUserUpdated={(u) => setUser(u)}
        />
      )}
      {page === 'about' && <AboutDeckView onNavigate={handleNavigate} />}
    </AppShell>
  );
}
