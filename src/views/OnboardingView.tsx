import React, { useState } from 'react';
import { UserProfile, BusinessCategory, ScoreRecord, RoutingDecision, Transaction } from '../types';
import { AppStorage } from '../services/storage';
import { ScoreGauge } from '../components/common/ScoreGauge';
import { Building2, Landmark, CheckCircle2, ArrowRight, ShieldCheck, Cpu, Zap, CreditCard, Sparkles, Loader2 } from 'lucide-react';

interface OnboardingViewProps {
  currentUser: UserProfile;
  onComplete: () => void;
}

export const OnboardingView: React.FC<OnboardingViewProps> = ({ currentUser, onComplete }) => {
  const [step, setStep] = useState<number>(1);
  const [isConnecting, setIsConnecting] = useState<boolean>(false);
  const [bankConnected, setBankConnected] = useState<boolean>(currentUser.bankConnected || false);
  const [selectedBank, setSelectedBank] = useState<string>('JPMorgan Chase (Simulated Plaid)');

  const [scoreResult, setScoreResult] = useState<ScoreRecord | null>(null);
  const [routeResult, setRouteResult] = useState<RoutingDecision | null>(null);

  const handleSimulateBankConnection = () => {
    setIsConnecting(true);
    setTimeout(() => {
      setIsConnecting(false);
      setBankConnected(true);

      // Update user profile in storage
      const updatedProfile = { 
        ...currentUser, 
        bankConnected: true, 
        connectedBankName: selectedBank,
        accountNumberMask: '•••• 7712'
      };
      AppStorage.saveProfile(updatedProfile);

      // Seed initial transactions if empty
      let txs = AppStorage.getTransactions(currentUser.id);
      if (txs.length === 0) {
        const seededFallback = AppStorage.getTransactions('user-saas-101'); // fallback
        AppStorage.addTransactions(currentUser.id, seededFallback);
      }

      // Execute ML scoring & routing
      const score = AppStorage.computeAndSaveScore(currentUser.id, currentUser.category);
      const decision = AppStorage.getDecision(currentUser.id)!;

      setScoreResult(score);
      setRouteResult(decision);
      setStep(3); // Advance to score & route presentation
    }, 2200);
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 space-y-8">
      
      {/* Onboarding Progress Stepper */}
      <div className="bg-[#161B30] border border-[#2E3654] p-4 rounded flex items-center justify-between text-xs font-mono-data">
        <div className={`flex items-center space-x-2 ${step >= 1 ? 'text-[#C9A227]' : 'text-[#636985]'}`}>
          <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center font-bold">1</span>
          <span>Business Profile</span>
        </div>
        <div className="h-px w-8 bg-[#2E3654]" />
        <div className={`flex items-center space-x-2 ${step >= 2 ? 'text-[#C9A227]' : 'text-[#636985]'}`}>
          <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center font-bold">2</span>
          <span>Plaid Bank Connect</span>
        </div>
        <div className="h-px w-8 bg-[#2E3654]" />
        <div className={`flex items-center space-x-2 ${step >= 3 ? 'text-[#C9A227]' : 'text-[#636985]'}`}>
          <span className="w-5 h-5 rounded-full border border-current flex items-center justify-center font-bold">3</span>
          <span>ML Credit Score & Route</span>
        </div>
      </div>

      {/* STEP 1: BUSINESS VERIFICATION */}
      {step === 1 && (
        <div className="bg-[#161B30] border border-[#2E3654] p-8 rounded space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-mono-data text-[#C9A227] uppercase tracking-wider">STEP 1 OF 3</span>
            <h2 className="font-heading text-2xl font-bold text-[#EDEAE0]">Verify Business Profile</h2>
            <p className="text-xs text-[#9EA3C4]">Confirm your operating entity details for ML cash-flow analysis.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#12172A] p-4 border border-[#2E3654] rounded font-mono-data text-xs">
            <div>
              <span className="text-[#9EA3C4]">BUSINESS NAME</span>
              <p className="text-[#EDEAE0] font-bold mt-1 text-sm">{currentUser.businessName}</p>
            </div>
            <div>
              <span className="text-[#9EA3C4]">OPERATING VERTICAL</span>
              <p className="text-[#C9A227] font-bold mt-1 text-sm uppercase">{currentUser.category.replace('_', ' ')}</p>
            </div>
          </div>

          <button
            onClick={() => setStep(2)}
            className="w-full py-3 text-xs font-mono-data font-bold bg-[#C9A227] text-[#12172A] hover:bg-[#E4C766] rounded transition-colors flex items-center justify-center space-x-2"
          >
            <span>CONTINUE TO BANK CONNECTION</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 2: SIMULATED BANK CONNECT (PLAID API MOCK) */}
      {step === 2 && (
        <div className="bg-[#161B30] border border-[#2E3654] p-8 rounded space-y-6">
          <div className="space-y-2">
            <span className="text-xs font-mono-data text-[#3FA796] uppercase tracking-wider">STEP 2 OF 3</span>
            <h2 className="font-heading text-2xl font-bold text-[#EDEAE0]">Connect Primary Business Bank / POS</h2>
            <p className="text-xs text-[#9EA3C4]">
              Simulate instant OAuth synchronization with Plaid to ingest 6 months of historical ledger deposits.
            </p>
          </div>

          <div className="space-y-3">
            <label className="block text-xs font-mono-data text-[#EDEAE0]">SELECT FINANCIAL INSTITUTION (MOCK)</label>
            <select
              value={selectedBank}
              onChange={e => setSelectedBank(e.target.value)}
              className="w-full bg-[#12172A] border border-[#2E3654] text-xs font-mono-data text-[#EDEAE0] px-3 py-3 rounded outline-none"
            >
              <option value="JPMorgan Chase (Simulated Plaid)">JPMorgan Chase Business Banking</option>
              <option value="Silicon Valley Bank (Simulated Plaid)">Silicon Valley Bank Tech Checking</option>
              <option value="Square POS Settlement Stream">Square POS Merchant Settlement Account</option>
              <option value="Stripe Connect Revenue Ledger">Stripe Direct Connect Merchant Account</option>
            </select>
          </div>

          <div className="p-4 bg-[#12172A] border border-[#2E3654] rounded space-y-2 text-xs font-mono-data text-[#9EA3C4]">
            <div className="flex items-center space-x-2 text-[#3FA796]">
              <ShieldCheck className="w-4 h-4" />
              <span className="font-bold">Encrypted Read-Only API Tunnel</span>
            </div>
            <p className="text-[11px] text-[#9EA3C4]">
              {/* MOCK ONLY: Production replacement — swap mock handler with Plaid Link SDK token flow */}
              <span className="text-[#636985] font-mono-data">[Production: Replace mock with Plaid Link SDK]</span>
            </p>
          </div>

          <button
            onClick={handleSimulateBankConnection}
            disabled={isConnecting}
            className="w-full py-3.5 text-xs font-mono-data font-bold bg-[#3FA796] text-[#12172A] hover:bg-[#52C2B0] rounded transition-colors flex items-center justify-center space-x-2"
          >
            {isConnecting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>SYNCING 6-MONTH TRANSACTION LEDGER...</span>
              </>
            ) : (
              <>
                <Landmark className="w-4 h-4" />
                <span>AUTHORIZE PLAID BANK LINK & CALCULATE SCORE</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* STEP 3: ML SCORE & ROUTED FINANCIAL OFFER */}
      {step === 3 && scoreResult && routeResult && (
        <div className="bg-[#161B30] border border-[#2E3654] p-8 rounded space-y-8">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center space-x-1.5 px-3 py-1 bg-[#3FA796]/20 text-[#3FA796] border border-[#3FA796]/40 rounded text-xs font-mono-data">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>TRANSACTION ANALYSIS COMPLETE</span>
            </div>
            <h2 className="font-heading text-3xl font-bold text-[#EDEAE0]">Your Machine Learning Credit Profile</h2>
          </div>

          {/* Gauge & Offer Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center border-y border-[#2E3654] py-8">
            <div className="flex flex-col items-center justify-center">
              <ScoreGauge score={scoreResult.score} size="lg" />
            </div>

            <div className="bg-[#12172A] border border-[#2E3654] p-6 rounded space-y-4">
              <span className="text-xs font-mono-data text-[#8B78C9] uppercase tracking-wider font-bold">ROUTED PRODUCT MATCH</span>
              <h3 className="font-heading text-2xl font-bold text-[#EDEAE0]">{routeResult.product}</h3>
              <p className="text-xs text-[#9EA3C4] leading-relaxed">{routeResult.reasoning}</p>

              <div className="p-3 bg-[#1A2035] border border-[#3FA796]/30 rounded text-xs font-mono-data text-[#3FA796] flex items-center space-x-2">
                <Sparkles className="w-4 h-4 shrink-0" />
                <span>Bureau Credit-Building Engine initialized for your account.</span>
              </div>
            </div>
          </div>

          <button
            onClick={onComplete}
            className="w-full py-3.5 text-xs font-mono-data font-bold bg-[#C9A227] text-[#12172A] hover:bg-[#E4C766] rounded transition-colors flex items-center justify-center space-x-2"
          >
            <span>ENTER BUSINESS DASHBOARD</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}

    </div>
  );
};
