import React from 'react';
import { Loader2, AlertTriangle, Inbox, RefreshCw } from 'lucide-react';

export const LoadingState: React.FC<{ message?: string }> = ({ message = 'Computing ML features & updating cash-flow ledger...' }) => (
  <div className="p-8 flex flex-col items-center justify-center text-center space-y-3 bg-[#1A2035] border border-[#2E3654] rounded">
    <Loader2 className="w-8 h-8 text-[#C9A227] animate-spin" />
    <p className="text-sm font-mono-data text-[#EDEAE0]">{message}</p>
    <span className="text-[11px] font-mono-data text-[#9EA3C4] uppercase tracking-wider">Evaluating transaction signals</span>
  </div>
);

export const EmptyState: React.FC<{ 
  title?: string; 
  description?: string; 
  actionLabel?: string; 
  onAction?: () => void 
}> = ({
  title = 'No Records Found',
  description = 'There are no active entries matching your specified filter criteria.',
  actionLabel,
  onAction
}) => (
  <div className="p-8 flex flex-col items-center justify-center text-center space-y-3 bg-[#1A2035] border border-[#2E3654] rounded">
    <div className="w-12 h-12 bg-[#222942] border border-[#2E3654] flex items-center justify-center rounded text-[#9EA3C4]">
      <Inbox className="w-6 h-6" />
    </div>
    <h4 className="font-heading text-lg font-bold text-[#EDEAE0]">{title}</h4>
    <p className="text-xs text-[#9EA3C4] max-w-md leading-relaxed">{description}</p>
    {actionLabel && onAction && (
      <button
        onClick={onAction}
        className="mt-2 px-4 py-1.5 text-xs font-mono-data font-bold bg-[#C9A227] text-[#12172A] hover:bg-[#E4C766] rounded transition-colors"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export const ErrorState: React.FC<{ 
  title?: string; 
  message?: string; 
  onRetry?: () => void 
}> = ({
  title = 'Execution Error',
  message = 'An unexpected error occurred while processing transaction records.',
  onRetry
}) => (
  <div className="p-6 bg-[#B23A48]/10 border border-[#B23A48]/40 rounded flex flex-col items-center text-center space-y-3">
    <AlertTriangle className="w-7 h-7 text-[#B23A48]" />
    <div>
      <h4 className="font-mono-data text-sm font-bold text-[#B23A48] uppercase tracking-wide">{title}</h4>
      <p className="text-xs text-[#9EA3C4] mt-1">{message}</p>
    </div>
    {onRetry && (
      <button
        onClick={onRetry}
        className="inline-flex items-center space-x-1.5 px-3 py-1 text-xs font-mono-data font-semibold bg-[#B23A48] text-[#EDEAE0] hover:bg-[#CD4C5B] rounded transition-colors"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        <span>RETRY OPERATION</span>
      </button>
    )}
  </div>
);
