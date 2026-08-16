import React, { useState } from 'react';
import { UserProfile, BusinessCategory } from '../types';
import { AppStorage } from '../services/storage';
import { X, Lock, Mail, Building, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';

interface AuthViewProps {
  initialMode?: 'login' | 'signup';
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
}

export const AuthView: React.FC<AuthViewProps> = ({ initialMode = 'login', onClose, onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'> (initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState<BusinessCategory>('subscription');
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (mode === 'login') {
      const profiles = AppStorage.getProfiles();
      const existing = profiles.find(p => p.email.toLowerCase() === email.toLowerCase());
      if (existing) {
        AppStorage.setCurrentUser(existing);
        onSuccess(existing);
      } else {
        setError('No account found with this email address. Please sign up first.');
      }
    } 
    else if (mode === 'signup') {
      if (!email || !password || !businessName) {
        setError('Please complete all required fields.');
        return;
      }

      const profiles = AppStorage.getProfiles();
      if (profiles.some(p => p.email.toLowerCase() === email.toLowerCase())) {
        setError('An account with this email already exists.');
        return;
      }

      // Business is default role. Never expose public admin signup.
      const newProfile: UserProfile = {
        id: `user-${Date.now()}`,
        email,
        role: 'business',
        businessName,
        category,
        createdAt: new Date().toISOString(),
        bankConnected: false
      };

      AppStorage.saveProfile(newProfile);
      AppStorage.setCurrentUser(newProfile);
      onSuccess(newProfile);
    } 
    else if (mode === 'forgot') {
      if (!email) {
        setError('Please enter your registered email address.');
        return;
      }
      setSuccessMsg('Password reset instructions sent to your email address.');
    }
  };

  const handleQuickDemoLogin = (email: string) => {
    const profile = AppStorage.getProfiles().find(p => p.email === email);
    if (profile) {
      AppStorage.setCurrentUser(profile);
      onSuccess(profile);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#12172A]/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#161B30] border border-[#2E3654] w-full max-w-md rounded-lg shadow-2xl overflow-hidden relative">
        
        {/* Header */}
        <div className="p-6 border-b border-[#2E3654] flex items-center justify-between">
          <div>
            <h3 className="font-heading text-xl font-bold text-[#EDEAE0]">
              {mode === 'login' ? 'Access Cash-Flow Ledger' : mode === 'signup' ? 'Create Business Account' : 'Reset Password'}
            </h3>
            <p className="text-xs text-[#9EA3C4] font-mono-data mt-0.5">
              {mode === 'signup' ? 'Default Business Role • FICO-Free Scoring' : 'Secure Terminal Authentication'}
            </p>
          </div>
          <button onClick={onClose} className="text-[#9EA3C4] hover:text-[#EDEAE0] p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switcher */}
        <div className="flex border-b border-[#2E3654] bg-[#12172A]">
          <button
            onClick={() => { setMode('login'); setError(null); setSuccessMsg(null); }}
            className={`flex-1 py-2.5 text-xs font-mono-data font-semibold text-center ${mode === 'login' ? 'text-[#C9A227] border-b-2 border-[#C9A227] bg-[#161B30]' : 'text-[#9EA3C4]'}`}
          >
            LOG IN
          </button>
          <button
            onClick={() => { setMode('signup'); setError(null); setSuccessMsg(null); }}
            className={`flex-1 py-2.5 text-xs font-mono-data font-semibold text-center ${mode === 'signup' ? 'text-[#C9A227] border-b-2 border-[#C9A227] bg-[#161B30]' : 'text-[#9EA3C4]'}`}
          >
            SIGN UP
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {error && (
            <div className="p-3 bg-[#B23A48]/10 border border-[#B23A48]/40 rounded flex items-center space-x-2 text-xs text-[#B23A48]">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-[#3FA796]/10 border border-[#3FA796]/40 rounded flex items-center space-x-2 text-xs text-[#3FA796]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'signup' && (
            <>
              <div>
                <label className="block text-xs font-mono-data text-[#EDEAE0] mb-1">BUSINESS NAME *</label>
                <div className="relative">
                  <Building className="w-4 h-4 text-[#9EA3C4] absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Vantage Software LLC"
                    value={businessName}
                    onChange={e => setBusinessName(e.target.value)}
                    className="w-full bg-[#12172A] border border-[#2E3654] focus:border-[#C9A227] text-xs font-mono-data text-[#EDEAE0] pl-9 pr-3 py-2.5 rounded outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono-data text-[#EDEAE0] mb-1">BUSINESS VERTICAL CATEGORY *</label>
                <select
                  value={category}
                  onChange={e => setCategory(e.target.value as BusinessCategory)}
                  className="w-full bg-[#12172A] border border-[#2E3654] focus:border-[#C9A227] text-xs font-mono-data text-[#EDEAE0] px-3 py-2.5 rounded outline-none"
                >
                  <option value="subscription">Subscription (SaaS / Recurring Deposits)</option>
                  <option value="b2b_supplier">B2B Supplier (Accounts Receivable / Invoices)</option>
                  <option value="retail">Retail (POS Terminal Daily Settlements)</option>
                  <option value="gig_worker">Gig Worker (Multi-Platform Courier / Driver)</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-xs font-mono-data text-[#EDEAE0] mb-1">WORK EMAIL *</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#9EA3C4] absolute left-3 top-3" />
              <input
                type="email"
                required
                placeholder="name@business.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full bg-[#12172A] border border-[#2E3654] focus:border-[#C9A227] text-xs font-mono-data text-[#EDEAE0] pl-9 pr-3 py-2.5 rounded outline-none"
              />
            </div>
          </div>

          {mode !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-mono-data text-[#EDEAE0]">PASSWORD *</label>
                {mode === 'login' && (
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-[11px] font-mono-data text-[#C9A227] hover:underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-[#9EA3C4] absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  placeholder="••••••••••••"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-[#12172A] border border-[#2E3654] focus:border-[#C9A227] text-xs font-mono-data text-[#EDEAE0] pl-9 pr-3 py-2.5 rounded outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full py-3 text-xs font-mono-data font-bold bg-[#C9A227] text-[#12172A] hover:bg-[#E4C766] rounded transition-colors uppercase tracking-wider mt-2"
          >
            {mode === 'login' ? 'Authenticate & Enter' : mode === 'signup' ? 'Complete Business Setup' : 'Send Recovery Link'}
          </button>
        </form>

        {/* Quick Demo Logins for Testing */}
        <div className="p-4 bg-[#12172A] border-t border-[#2E3654] space-y-2">
          <span className="text-[10px] font-mono-data uppercase tracking-widest text-[#9EA3C4] block text-center">
            QUICK TEST DEMO ACCOUNTS
          </span>
          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono-data">
            <button
              onClick={() => handleQuickDemoLogin('founders@saasifycloud.com')}
              className="px-2 py-1.5 bg-[#1A2035] border border-[#2E3654] hover:border-[#3FA796] rounded text-[#3FA796] truncate"
            >
              SaaS Business
            </button>
            <button
              onClick={() => handleQuickDemoLogin('billing@apexmetals.com')}
              className="px-2 py-1.5 bg-[#1A2035] border border-[#2E3654] hover:border-[#3FA796] rounded text-[#3FA796] truncate"
            >
              B2B Supplier
            </button>
            <button
              onClick={() => handleQuickDemoLogin('driver@metroexpress.io')}
              className="px-2 py-1.5 bg-[#1A2035] border border-[#2E3654] hover:border-[#8B78C9] rounded text-[#8B78C9] truncate"
            >
              Gig Worker
            </button>
            <button
              onClick={() => handleQuickDemoLogin('capital.admin@cashflowledger.com')}
              className="px-2 py-1.5 bg-[#1A2035] border border-[#C9A227]/40 hover:border-[#C9A227] rounded text-[#C9A227] font-bold truncate"
            >
              Lender Admin
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
