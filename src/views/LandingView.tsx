import React, { useState } from 'react';
import { UserProfile, Transaction } from '../types';
import { SEEDED_PROFILES, SEEDED_TRANSACTIONS } from '../services/mockData';
import { MLEngine } from '../services/mlEngine';
import { RoutingEngine } from '../services/routingEngine';
import { ScoreGauge } from '../components/common/ScoreGauge';
import { 
  BrainCircuit, ArrowRight, Layers, ShieldCheck, CheckCircle2, 
  TrendingUp, Sparkles, Building2, Zap, FileText, Lock, ChevronRight, PlayCircle
} from 'lucide-react';

interface LandingViewProps {
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

export const LandingView: React.FC<LandingViewProps> = ({ onOpenAuth }) => {
  const [selectedProfileId, setSelectedProfileId] = useState<string>('user-saas-101');
  const demoProfiles = SEEDED_PROFILES.filter(p => p.role === 'business');
  
  const currentProfile = demoProfiles.find(p => p.id === selectedProfileId) || demoProfiles[0];
  const currentTxs = SEEDED_TRANSACTIONS[currentProfile.id] || [];
  
  const demoScore = MLEngine.calculateScore(currentProfile.id, currentProfile.category, currentTxs);
  const demoRoute = RoutingEngine.evaluateRoute(currentProfile.id, currentProfile.category, demoScore.score, currentTxs);

  return (
    <div className="space-y-16 py-8">
      
      {/* HERO SECTION */}
      <section className="relative overflow-hidden pt-6 pb-12 border-b border-[#2E3654]">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-[#C9A227]/10 border border-[#C9A227]/30 text-[#C9A227] rounded text-xs font-mono-data uppercase tracking-widest">
            <BrainCircuit className="w-3.5 h-3.5" />
            <span>FICO-FREE FINTECH CREDIT ARCHITECTURE</span>
          </div>

          <h1 className="font-heading text-4xl sm:text-6xl font-bold tracking-tight text-[#EDEAE0] leading-tight">
            Underwrite Small Business on <span className="text-[#C9A227] italic">Real Cash Flow</span>, Not Static Credit Scores.
          </h1>

          <p className="text-base sm:text-lg text-[#9EA3C4] max-w-3xl mx-auto font-sans leading-relaxed">
            Cash-Flow Ledger evaluates 6 months of banking and POS transaction streams using Machine Learning to accurately score small businesses and route them to optimal financial products in under 3 seconds.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={() => onOpenAuth('signup')}
              className="w-full sm:w-auto px-8 py-3.5 text-sm font-mono-data font-bold bg-[#C9A227] text-[#12172A] hover:bg-[#E4C766] rounded transition-all flex items-center justify-center space-x-2 shadow-lg shadow-[#C9A227]/10"
            >
              <span>CONNECT BANK & SCORE NOW</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                const el = document.getElementById('interactive-sandbox');
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }}
              className="w-full sm:w-auto px-8 py-3.5 text-sm font-mono-data font-bold bg-[#1A2035] text-[#EDEAE0] border border-[#2E3654] hover:border-[#C9A227] rounded transition-all flex items-center justify-center space-x-2"
            >
              <PlayCircle className="w-4 h-4 text-[#3FA796]" />
              <span>TEST INTERACTIVE SANDBOX</span>
            </button>
          </div>
        </div>
      </section>

      {/* 5 PRODUCT LAYERS OVERVIEW */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center mb-12 space-y-2">
          <span className="text-xs font-mono-data text-[#C9A227] uppercase tracking-widest">SYSTEM ARCHITECTURE</span>
          <h2 className="font-heading text-3xl font-bold text-[#EDEAE0]">5 Institutional Product Layers</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          
          <div className="bg-[#1A2035] border border-[#2E3654] p-5 rounded space-y-3 hover:border-[#C9A227] transition-all">
            <div className="w-10 h-10 bg-[#C9A227]/10 border border-[#C9A227]/30 flex items-center justify-center rounded text-[#C9A227]">
              <BrainCircuit className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono-data text-[#C9A227] font-bold">LAYER 1</span>
            <h3 className="font-heading text-base font-bold text-[#EDEAE0]">ML Scoring Engine</h3>
            <p className="text-xs text-[#9EA3C4] leading-relaxed">
              Random Forest model computing 4 weighted features: Revenue Consistency (30%), Trend (25%), Stability (25%), Category Signal (20%).
            </p>
          </div>

          <div className="bg-[#1A2035] border border-[#2E3654] p-5 rounded space-y-3 hover:border-[#3FA796] transition-all">
            <div className="w-10 h-10 bg-[#3FA796]/10 border border-[#3FA796]/30 flex items-center justify-center rounded text-[#3FA796]">
              <TrendingUp className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono-data text-[#3FA796] font-bold">LAYER 2</span>
            <h3 className="font-heading text-base font-bold text-[#EDEAE0]">Ledger Intelligence</h3>
            <p className="text-xs text-[#9EA3C4] leading-relaxed">
              Real-time ingestion of Plaid banking deposits, POS settlements, pending invoices, and recurring commercial bill streams.
            </p>
          </div>

          <div className="bg-[#1A2035] border border-[#2E3654] p-5 rounded space-y-3 hover:border-[#8B78C9] transition-all">
            <div className="w-10 h-10 bg-[#8B78C9]/10 border border-[#8B78C9]/30 flex items-center justify-center rounded text-[#8B78C9]">
              <Zap className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono-data text-[#8B78C9] font-bold">LAYER 3</span>
            <h3 className="font-heading text-base font-bold text-[#EDEAE0]">First-Match Routing</h3>
            <p className="text-xs text-[#9EA3C4] leading-relaxed">
              Deterministic routing chain: RBF, Invoice Factoring (90% advance), Term Loans, and Marketplace pre-matched lenders.
            </p>
          </div>

          <div className="bg-[#1A2035] border border-[#2E3654] p-5 rounded space-y-3 hover:border-[#C9A227] transition-all">
            <div className="w-10 h-10 bg-[#C9A227]/10 border border-[#C9A227]/30 flex items-center justify-center rounded text-[#C9A227]">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono-data text-[#C9A227] font-bold">LAYER 4</span>
            <h3 className="font-heading text-base font-bold text-[#EDEAE0]">Bureau Credit Builder</h3>
            <p className="text-xs text-[#9EA3C4] leading-relaxed">
              Autonomous recurring bill tracking with monthly credit reporting simulations to Experian, Equifax, and TransUnion.
            </p>
          </div>

          <div className="bg-[#1A2035] border border-[#2E3654] p-5 rounded space-y-3 hover:border-[#B23A48] transition-all">
            <div className="w-10 h-10 bg-[#B23A48]/10 border border-[#B23A48]/30 flex items-center justify-center rounded text-[#B23A48]">
              <Lock className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-mono-data text-[#B23A48] font-bold">LAYER 5</span>
            <h3 className="font-heading text-base font-bold text-[#EDEAE0]">Lender Admin Portal</h3>
            <p className="text-xs text-[#9EA3C4] leading-relaxed">
              Underwriting pipeline, manual action controls with mandatory reason logs, immutable audit trail, and portfolio analytics.
            </p>
          </div>

        </div>
      </section>

      {/* INTERACTIVE DEMO SANDBOX (NON-AUTH) */}
      <section id="interactive-sandbox" className="max-w-7xl mx-auto px-4">
        <div className="bg-[#161B30] border border-[#2E3654] rounded-lg p-6 sm:p-8 space-y-8">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b border-[#2E3654] pb-6 gap-4">
            <div>
              <div className="flex items-center space-x-2 text-xs font-mono-data text-[#3FA796] uppercase tracking-wider mb-1">
                <PlayCircle className="w-4 h-4" />
                <span>INTERACTIVE LIVE DEMO (NO LOGIN REQUIRED)</span>
              </div>
              <h2 className="font-heading text-2xl font-bold text-[#EDEAE0]">Test Sample Business Scoring & Routing</h2>
            </div>
            
            {/* Business Vertical Selector */}
            <div className="flex flex-wrap gap-2">
              {demoProfiles.map(p => (
                <button
                  key={p.id}
                  onClick={() => setSelectedProfileId(p.id)}
                  className={`px-3 py-1.5 rounded text-xs font-mono-data font-semibold transition-colors ${selectedProfileId === p.id ? 'bg-[#C9A227] text-[#12172A]' : 'bg-[#1A2035] text-[#9EA3C4] border border-[#2E3654] hover:text-[#EDEAE0]'}`}
                >
                  {p.businessName} ({p.category})
                </button>
              ))}
            </div>
          </div>

          {/* Demo Output Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Col 1: Score Gauge */}
            <div className="bg-[#1A2035] border border-[#2E3654] p-6 rounded flex flex-col items-center justify-center text-center space-y-4">
              <span className="text-xs font-mono-data uppercase tracking-wider text-[#9EA3C4]">ML CREDIT SCORE</span>
              <ScoreGauge score={demoScore.score} size="md" />
              <div className="text-xs text-[#9EA3C4] font-mono-data border-t border-[#2E3654] pt-3 w-full">
                Vertical: <span className="text-[#EDEAE0] font-semibold uppercase">{currentProfile.category}</span>
              </div>
            </div>

            {/* Col 2: Transparent Factor Decomposition */}
            <div className="bg-[#1A2035] border border-[#2E3654] p-6 rounded space-y-4">
              <h3 className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#C9A227]">
                Transparent Score Factors
              </h3>

              <div className="space-y-3 text-xs font-mono-data">
                {Object.values(demoScore.factors).map((f, i) => (
                  <div key={i} className="border-b border-[#2E3654] pb-2 last:border-0">
                    <div className="flex items-center justify-between text-[#EDEAE0] font-semibold">
                      <span>{f.title} ({f.weight}%)</span>
                      <span className="text-[#3FA796]">+{f.contribution} pts</span>
                    </div>
                    <p className="text-[11px] text-[#9EA3C4] font-sans mt-0.5">{f.explanation}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Col 3: Product Route Outcome */}
            <div className="bg-[#1A2035] border border-[#2E3654] p-6 rounded space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono-data uppercase tracking-wider text-[#8B78C9]">ROUTED FINANCIAL PRODUCT</span>
                <span className="text-[10px] font-mono-data px-2 py-0.5 bg-[#8B78C9]/20 text-[#8B78C9] border border-[#8B78C9]/40 rounded uppercase">
                  FIRST MATCH
                </span>
              </div>

              <h3 className="font-heading text-xl font-bold text-[#EDEAE0]">{demoRoute.product}</h3>
              <div className="p-3 bg-[#12172A] border border-[#2E3654] rounded text-xs text-[#9EA3C4] leading-relaxed">
                {demoRoute.reasoning}
              </div>

              {demoRoute.matched_lenders.length > 0 && (
                <div className="space-y-2">
                  <span className="text-[11px] font-mono-data uppercase text-[#9EA3C4]">Matched Pre-Qualified Lenders:</span>
                  {demoRoute.matched_lenders.map(l => (
                    <div key={l.id} className="p-2 bg-[#12172A] border border-[#2E3654] rounded flex items-center justify-between text-xs font-mono-data">
                      <span className="text-[#EDEAE0] font-semibold">{l.name}</span>
                      <span className="text-[#3FA796]">{l.estRate} • Max ${l.maxAmount.toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}

              <button
                onClick={() => onOpenAuth('signup')}
                className="w-full py-2.5 text-xs font-mono-data font-bold bg-[#C9A227] text-[#12172A] hover:bg-[#E4C766] rounded transition-colors"
              >
                APPLY WITH YOUR BUSINESS DATA
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* CALL TO ACTION */}
      <section className="max-w-4xl mx-auto px-4 text-center py-12 bg-[#1A2035] border border-[#C9A227]/40 rounded-lg space-y-4">
        <h2 className="font-heading text-2xl sm:text-3xl font-bold text-[#EDEAE0]">Ready to test instant cash-flow scoring?</h2>
        <p className="text-sm text-[#9EA3C4] max-w-xl mx-auto">
          Connect your simulated bank account in 60 seconds and view your transparent ML score and routed financing options.
        </p>
        <button
          onClick={() => onOpenAuth('signup')}
          className="px-8 py-3 text-xs font-mono-data font-bold bg-[#C9A227] text-[#12172A] hover:bg-[#E4C766] rounded transition-colors inline-flex items-center space-x-2"
        >
          <span>CREATE FREE BUSINESS ACCOUNT</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

    </div>
  );
};
