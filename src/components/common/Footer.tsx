import React from 'react';
import { Terminal, Cpu, Database, Lock, ShieldCheck } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#12172A] border-t border-[#2E3654] py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          {/* Col 1 */}
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <Terminal className="w-5 h-5 text-[#C9A227]" />
              <span className="font-heading font-bold text-lg text-[#EDEAE0]">CASH-FLOW LEDGER</span>
            </div>
            <p className="text-xs text-[#9EA3C4] leading-relaxed">
              Next-generation small business credit engine replacing FICO with cash flow machine learning and algorithmic product routing.
            </p>
            <div className="flex items-center space-x-2 text-[11px] font-mono-data text-[#3FA796]">
              <ShieldCheck className="w-4 h-4" />
              <span>Supabase RLS & Bank Encryption Active</span>
            </div>
          </div>

          {/* Col 2 */}
          <div>
            <h4 className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#EDEAE0] mb-3">ML Scoring Engine</h4>
            <ul className="space-y-2 text-xs text-[#9EA3C4] font-mono-data">
              <li>• Revenue Consistency (30%)</li>
              <li>• Revenue Trend (25%)</li>
              <li>• Balance Stability (25%)</li>
              <li>• Category Signals (20%)</li>
            </ul>
          </div>

          {/* Col 3 */}
          <div>
            <h4 className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#EDEAE0] mb-3">Product Routing Chain</h4>
            <ul className="space-y-2 text-xs text-[#9EA3C4] font-mono-data">
              <li>• Revenue-Based Financing</li>
              <li>• Invoice Factoring (90% Advance)</li>
              <li>• Cash-Flow Term Loans</li>
              <li>• Pre-Qualified Marketplace</li>
            </ul>
          </div>

          {/* Col 4 */}
          <div>
            <h4 className="font-mono-data text-xs font-bold uppercase tracking-wider text-[#EDEAE0] mb-3">Architecture & Stack</h4>
            <div className="space-y-2 text-xs text-[#9EA3C4]">
              <div className="flex items-center space-x-2">
                <Cpu className="w-3.5 h-3.5 text-[#C9A227]" />
                <span>Python ML Engine & Edge Functions</span>
              </div>
              <div className="flex items-center space-x-2">
                <Database className="w-3.5 h-3.5 text-[#3FA796]" />
                <span>Supabase Postgres, Storage & Auth</span>
              </div>
              <div className="flex items-center space-x-2">
                <Lock className="w-3.5 h-3.5 text-[#8B78C9]" />
                <span>Bureau Credit Reporting Simulation</span>
              </div>
            </div>
          </div>

        </div>

        <div className="border-t border-[#2E3654] pt-6 flex flex-col md:flex-row items-center justify-between text-xs text-[#636985] font-mono-data">
          <p>© {new Date().getFullYear()} Cash-Flow Ledger Inc. Built for Small Business Growth.</p>
          <p className="mt-2 md:mt-0 text-[#9EA3C4]">MOCK SIMULATION ONLY • NO REAL BANK OR BUREAU INTEGRATION REQUIRED</p>
        </div>
      </div>
    </footer>
  );
};
