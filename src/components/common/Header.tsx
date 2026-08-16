import React from 'react';
import { UserProfile } from '../../types';
import { AppStorage } from '../../services/storage';
import { Terminal, Shield, LogOut, User, Activity, Layers, PlayCircle, BarChart3, Lock } from 'lucide-react';

interface HeaderProps {
  currentUser: UserProfile | null;
  currentView: string;
  onNavigate: (view: string) => void;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onLogout: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  currentView,
  onNavigate,
  onOpenAuth,
  onLogout
}) => {
  return (
    <header className="bg-[#161B30] border-b border-[#2E3654] sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          onClick={() => onNavigate(currentUser ? (currentUser.role === 'lender_admin' ? 'admin' : 'business') : 'landing')} 
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="w-9 h-9 bg-[#1A2035] border border-[#C9A227] flex items-center justify-center rounded text-[#C9A227] group-hover:border-[#E4C766] transition-colors">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-heading font-bold text-lg tracking-tight text-[#EDEAE0]">CASH-FLOW</span>
              <span className="text-xs font-mono-data px-1.5 py-0.5 bg-[#C9A227] text-[#12172A] font-bold rounded">LEDGER</span>
            </div>
            <p className="text-[10px] font-mono-data text-[#9EA3C4] tracking-widest uppercase">ML CREDIT & ROUTING ENGINE</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center space-x-6 text-sm font-medium">
          {!currentUser ? (
            <>
              <button 
                onClick={() => onNavigate('landing')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded transition-colors ${currentView === 'landing' ? 'text-[#C9A227] bg-[#C9A227]/10 border border-[#C9A227]/30' : 'text-[#9EA3C4] hover:text-[#EDEAE0]'}`}
              >
                <Layers className="w-4 h-4" />
                <span>Overview</span>
              </button>
              <button 
                onClick={() => onNavigate('demo')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded transition-colors ${currentView === 'demo' ? 'text-[#C9A227] bg-[#C9A227]/10 border border-[#C9A227]/30' : 'text-[#9EA3C4] hover:text-[#EDEAE0]'}`}
              >
                <PlayCircle className="w-4 h-4 text-[#3FA796]" />
                <span className="text-[#3FA796] font-mono-data font-semibold">Interactive Sandbox</span>
              </button>
            </>
          ) : currentUser.role === 'business' ? (
            <>
              <button 
                onClick={() => onNavigate('business')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded transition-colors ${currentView === 'business' ? 'text-[#C9A227] bg-[#C9A227]/10 border border-[#C9A227]/30' : 'text-[#9EA3C4] hover:text-[#EDEAE0]'}`}
              >
                <Activity className="w-4 h-4" />
                <span>Business Hub</span>
              </button>
              <button 
                onClick={() => onNavigate('demo')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded transition-colors ${currentView === 'demo' ? 'text-[#C9A227] bg-[#C9A227]/10 border border-[#C9A227]/30' : 'text-[#9EA3C4] hover:text-[#EDEAE0]'}`}
              >
                <PlayCircle className="w-4 h-4" />
                <span>Score Simulator</span>
              </button>
            </>
          ) : (
            <>
              <button 
                onClick={() => onNavigate('admin')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded transition-colors ${currentView === 'admin' ? 'text-[#C9A227] bg-[#C9A227]/10 border border-[#C9A227]/30' : 'text-[#9EA3C4] hover:text-[#EDEAE0]'}`}
              >
                <Shield className="w-4 h-4 text-[#C9A227]" />
                <span className="font-mono-data text-[#C9A227]">Applicant Pipeline</span>
              </button>
              <button 
                onClick={() => onNavigate('analytics')}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded transition-colors ${currentView === 'analytics' ? 'text-[#C9A227] bg-[#C9A227]/10 border border-[#C9A227]/30' : 'text-[#9EA3C4] hover:text-[#EDEAE0]'}`}
              >
                <BarChart3 className="w-4 h-4" />
                <span>Analytics & Audit</span>
              </button>
            </>
          )}
        </nav>

        {/* Right Auth / Demo Actions */}
        <div className="flex items-center space-x-3">
          {!currentUser ? (
            <div className="flex items-center space-x-2">
              <button
                onClick={() => onOpenAuth('login')}
                className="px-3.5 py-1.5 text-xs font-mono-data font-semibold text-[#EDEAE0] border border-[#2E3654] hover:border-[#C9A227] rounded transition-colors"
              >
                LOG IN
              </button>
              <button
                onClick={() => onOpenAuth('signup')}
                className="px-3.5 py-1.5 text-xs font-mono-data font-bold bg-[#C9A227] text-[#12172A] hover:bg-[#E4C766] rounded transition-colors"
              >
                GET STARTED
              </button>
            </div>
          ) : (
            <div className="flex items-center space-x-3">
              {/* Profile Badge */}
              <div className="hidden sm:flex flex-col items-end border-r border-[#2E3654] pr-3">
                <span className="text-xs font-mono-data font-semibold text-[#EDEAE0] truncate max-w-[150px]">
                  {currentUser.businessName}
                </span>
                <span className={`text-[10px] font-mono-data uppercase px-1 rounded ${currentUser.role === 'lender_admin' ? 'bg-[#C9A227]/20 text-[#C9A227] border border-[#C9A227]/40' : 'bg-[#3FA796]/20 text-[#3FA796] border border-[#3FA796]/40'}`}>
                  {currentUser.role === 'lender_admin' ? 'LENDER ADMIN' : currentUser.category.replace('_', ' ')}
                </span>
              </div>

              {/* Quick Admin Toggle / Logout */}
              <button
                onClick={onLogout}
                title="Log Out"
                className="p-2 text-[#9EA3C4] hover:text-[#B23A48] hover:bg-[#B23A48]/10 rounded border border-[#2E3654] transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
