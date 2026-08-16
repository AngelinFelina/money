import React from 'react';
import { Terminal, ArrowLeft } from 'lucide-react';

interface NotFoundViewProps {
  onNavigateHome: () => void;
}

export const NotFoundView: React.FC<NotFoundViewProps> = ({ onNavigateHome }) => {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-4 px-4">
      <div className="w-16 h-16 bg-[#1A2035] border border-[#B23A48] flex items-center justify-center rounded text-[#B23A48]">
        <Terminal className="w-8 h-8" />
      </div>
      <span className="font-mono-data text-xs text-[#B23A48] uppercase tracking-widest">HTTP 404 • ROUTE UNRESOLVED</span>
      <h1 className="font-heading text-4xl font-bold text-[#EDEAE0]">Financial Ledger Endpoint Not Found</h1>
      <p className="text-xs text-[#9EA3C4] max-w-md">
        The ledger path or resource URI you requested does not exist or has been relocated within the terminal system.
      </p>
      <button
        onClick={onNavigateHome}
        className="mt-4 px-6 py-2.5 text-xs font-mono-data font-bold bg-[#C9A227] text-[#12172A] hover:bg-[#E4C766] rounded transition-colors inline-flex items-center space-x-2"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>RETURN TO TERMINAL HOME</span>
      </button>
    </div>
  );
};
