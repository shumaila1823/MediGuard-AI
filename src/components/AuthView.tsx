import React, { useState } from 'react';
import { ArrowLeft, ShieldCheck, Loader2, Lock } from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase.ts';
import type { PageRoute } from '../shared/types.ts';

interface AuthViewProps {
  onSuccess: () => void;
  onNavigate: (page: PageRoute) => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ onSuccess, onNavigate }) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      await signInWithGoogle();
      onSuccess();
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sign-in could not be completed.';
      setError(
        msg.includes('popup-closed')
          ? 'Sign-in window was closed before completing. Please try again.'
          : msg,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 h-16 flex items-center justify-between">
        <button
          onClick={() => onNavigate('landing')}
          className="font-display text-lg font-bold tracking-tight text-[#0B1221] cursor-pointer"
        >
          MediGuard AI
        </button>
        <button
          onClick={() => onNavigate('landing')}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#0B1221] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="lg:col-span-5 bg-[#0B1221] text-white p-8 lg:p-10 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-teal-300 mb-3">Secure Workspace Access</p>
              <h1 className="font-display text-2xl font-bold leading-snug mb-4">
                Sign in to manage prescriptions, checks, and clinical reviews
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                New accounts automatically include two clearly marked synthetic demonstration
                prescriptions so you can explore duplicate ingredient alerts, interaction evidence,
                reminders, and PDF reports right away.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-white/15 space-y-3 text-xs text-slate-300">
              <div className="flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-teal-300 shrink-0 mt-0.5" />
                <span>Account-isolated records stored securely in PostgreSQL.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-teal-300 shrink-0 mt-0.5" />
                <span>Switch between Patient, Doctor, or Pharmacist roles inside Settings.</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 p-8 lg:p-12 flex flex-col justify-center">
            <h2 className="font-display text-xl font-bold text-[#0B1221] mb-2">
              Sign in or create your account
            </h2>
            <p className="text-sm text-slate-600 mb-8">
              Continue with your verified Google account for encrypted session access across
              devices.
            </p>

            {error && (
              <div className="mb-6 p-3.5 rounded-lg border border-red-200 bg-red-50 text-sm text-red-800">
                {error}
              </div>
            )}

            <button
              onClick={handleGoogleSignIn}
              disabled={loading}
              className="w-full py-3 px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                'Continue with Google'
              )}
            </button>

            <div className="mt-6 text-center">
              <button
                onClick={() => onNavigate('interactions')}
                className="text-sm font-medium text-slate-600 hover:text-[#2563EB] cursor-pointer"
              >
                Or explore the public Drug Interaction Checker without signing in
              </button>
            </div>

            <p className="mt-10 pt-6 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
              Safety notice: MediGuard AI is educational decision-support software. Always consult
              a licensed doctor or pharmacist before starting, stopping, or changing any medicine.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
};
