import React, { useState, useEffect } from 'react';
import { UserProfile, Transaction, ScoreRecord, RoutingDecision, CreditBill, DocumentRecord } from '../types';
import { AppStorage } from '../services/storage';
import { ScoreGauge } from '../components/common/ScoreGauge';
import { LoadingState, EmptyState, ErrorState } from '../components/common/StateViews';
import { 
  Activity, Play, Search, Filter, Upload, FileCheck, CheckCircle2, XCircle, 
  ChevronDown, ChevronUp, ShieldCheck, Sparkles, TrendingUp, AlertCircle, Clock, DollarSign, Calendar
} from 'lucide-react';

interface BusinessDashboardProps {
  currentUser: UserProfile;
}

export const BusinessDashboard: React.FC<BusinessDashboardProps> = ({ currentUser }) => {
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [scoreHistory, setScoreHistory] = useState<ScoreRecord[]>([]);
  const [latestScore, setLatestScore] = useState<ScoreRecord | null>(null);
  const [routingDecision, setRoutingDecision] = useState<RoutingDecision | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [creditBills, setCreditBills] = useState<CreditBill[]>([]);
  const [documents, setDocuments] = useState<DocumentRecord[]>([]);

  // Ledger Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'inflow' | 'outflow' | 'pending' | 'settled'>('all');

  // UI state
  const [showWhyScore, setShowWhyScore] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [uploadingDoc, setUploadingDoc] = useState(false);
  const [offerAccepted, setOfferAccepted] = useState(false);

  useEffect(() => {
    loadDashboardData();
  }, [currentUser.id]);

  const loadDashboardData = () => {
    try {
      setLoading(true);
      setError(null);

      const history = AppStorage.getScoreHistory(currentUser.id);
      let score = AppStorage.getLatestScore(currentUser.id);
      let txs = AppStorage.getTransactions(currentUser.id);

      if (!score || txs.length === 0) {
        // Compute initial score if missing
        score = AppStorage.computeAndSaveScore(currentUser.id, currentUser.category);
        history.push(score);
        txs = AppStorage.getTransactions(currentUser.id);
      }

      const decision = AppStorage.getDecision(currentUser.id) || AppStorage.getDecision('user-saas-101');
      const bills = AppStorage.getCreditBills(currentUser.id);
      const docs = AppStorage.getDocuments(currentUser.id);

      setScoreHistory(history);
      setLatestScore(score || history[history.length - 1]);
      setRoutingDecision(decision || null);
      setTransactions(txs);
      setCreditBills(bills);
      setDocuments(docs);

      if (decision?.status === 'approved') {
        setOfferAccepted(true);
      }

    } catch (err: any) {
      setError(err.message || 'Failed to load business financial profile.');
    } finally {
      setLoading(false);
    }
  };

  // Simulate Next Month Action
  const handleSimulateNextMonth = () => {
    setSimulating(true);
    setTimeout(() => {
      try {
        const { score, decision } = AppStorage.simulateNextMonth(currentUser.id);
        setLatestScore(score);
        setRoutingDecision(decision);
        setTransactions(AppStorage.getTransactions(currentUser.id));
        setScoreHistory(AppStorage.getScoreHistory(currentUser.id));
      } catch (err: any) {
        alert("Simulation failed: " + err.message);
      } finally {
        setSimulating(false);
      }
    }, 1500);
  };

  // Handle Offer Accept / Decline
  const handleOfferAction = (action: 'approved' | 'declined') => {
    AppStorage.updateDecisionStatus(currentUser.id, action, currentUser, `User selected ${action} on dashboard.`);
    setRoutingDecision(AppStorage.getDecision(currentUser.id) || null);
    if (action === 'approved') setOfferAccepted(true);
  };

  // Handle Document Upload simulation for B2B supplier
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setUploadingDoc(true);
      setTimeout(() => {
        const newDoc: DocumentRecord = {
          id: `doc-${Date.now()}`,
          business_id: currentUser.id,
          storage_path: `invoices/${currentUser.id}/${file.name}`,
          label: file.name,
          fileSize: `${(file.size / 1024).toFixed(1)} KB`,
          uploaded_at: new Date().toISOString()
        };
        AppStorage.addDocument(currentUser.id, newDoc);
        setDocuments(AppStorage.getDocuments(currentUser.id));
        setUploadingDoc(false);
      }, 1200);
    }
  };

  // Filtered Ledger
  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          t.date.includes(searchQuery) ||
                          t.amount.toString().includes(searchQuery);

    if (!matchesSearch) return false;
    if (typeFilter === 'inflow') return t.amount > 0;
    if (typeFilter === 'outflow') return t.amount < 0;
    if (typeFilter === 'pending') return t.pending;
    if (typeFilter === 'settled') return !t.pending;
    return true;
  });

  if (loading) return <LoadingState message="Processing historical transactions & generating ML score matrix..." />;
  if (error) return <ErrorState message={error} onRetry={loadDashboardData} />;

  return (
    <div className="space-y-8 py-4">
      
      {/* Top Banner: Welcome & Quick Simulation CTA */}
      <div className="bg-[#161B30] border border-[#2E3654] p-6 rounded flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono-data text-[#C9A227]">
            <Activity className="w-4 h-4" />
            <span className="uppercase tracking-wider">BUSINESS FINANCIAL LEDGER HUB</span>
          </div>
          <h1 className="font-heading text-2xl font-bold text-[#EDEAE0] mt-1">{currentUser.businessName}</h1>
          <p className="text-xs text-[#9EA3C4] font-mono-data">
            Category: <span className="text-[#EDEAE0] uppercase font-bold">{currentUser.category.replace('_', ' ')}</span> • Connected Bank: <span className="text-[#3FA796]">{currentUser.connectedBankName || 'Plaid Mock Linked'}</span>
          </p>
        </div>

        {/* Simulate Next Month Button */}
        <button
          onClick={handleSimulateNextMonth}
          disabled={simulating}
          className="px-4 py-2.5 text-xs font-mono-data font-bold bg-[#3FA796] text-[#12172A] hover:bg-[#52C2B0] rounded transition-colors flex items-center space-x-2 shadow"
        >
          <Play className={`w-4 h-4 ${simulating ? 'animate-spin' : ''}`} />
          <span>{simulating ? 'RE-RUNNING ML MODEL...' : 'SIMULATE NEXT MONTH'}</span>
        </button>
      </div>

      {/* TOP GRID: SCORE GAUGE + ROUTED PRODUCT OFFER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left: Score Gauge (5 Cols) */}
        <div className="lg:col-span-5 bg-[#161B30] border border-[#2E3654] p-6 rounded flex flex-col items-center justify-center space-y-4 relative">
          <div className="w-full flex items-center justify-between">
            <span className="text-xs font-mono-data uppercase tracking-wider text-[#9EA3C4]">ML CREDIT SCORE</span>
            <button
              onClick={() => setShowWhyScore(!showWhyScore)}
              className="text-xs font-mono-data text-[#C9A227] hover:underline flex items-center space-x-1"
            >
              <span>Why this score?</span>
              {showWhyScore ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>
          </div>

          {latestScore && <ScoreGauge score={latestScore.score} size="md" />}

          <p className="text-xs text-[#9EA3C4] text-center font-sans">
            Computed on cash flow consistency, growth trend, and balance stability. Updated in real-time.
          </p>
        </div>

        {/* Right: Routed Product Offer (7 Cols) */}
        <div className="lg:col-span-7 bg-[#161B30] border border-[#2E3654] p-6 rounded space-y-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-[#2E3654] pb-3 mb-3">
              <span className="text-xs font-mono-data uppercase tracking-wider text-[#8B78C9] font-bold">
                ROUTED PRODUCT OFFER
              </span>
              <span className={`text-[10px] font-mono-data px-2 py-0.5 rounded uppercase border ${
                routingDecision?.status === 'approved' 
                  ? 'bg-[#3FA796]/20 text-[#3FA796] border-[#3FA796]/40' 
                  : routingDecision?.status === 'declined' 
                  ? 'bg-[#B23A48]/20 text-[#B23A48] border-[#B23A48]/40' 
                  : 'bg-[#C9A227]/20 text-[#C9A227] border-[#C9A227]/40'
              }`}>
                {routingDecision?.status || 'Active Offer'}
              </span>
            </div>

            <h2 className="font-heading text-2xl font-bold text-[#EDEAE0]">{routingDecision?.product || 'Revenue-Based Financing'}</h2>
            <p className="text-xs text-[#9EA3C4] mt-2 leading-relaxed">{routingDecision?.reasoning}</p>

            {/* Matched Lenders if Marketplace */}
            {routingDecision?.matched_lenders && routingDecision.matched_lenders.length > 0 && (
              <div className="mt-4 space-y-2">
                <span className="text-[11px] font-mono-data text-[#8B78C9] uppercase font-bold">PRE-QUALIFIED LENDER MATCHES:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {routingDecision.matched_lenders.map(l => (
                    <div key={l.id} className="p-2.5 bg-[#12172A] border border-[#2E3654] rounded text-xs font-mono-data space-y-1">
                      <div className="flex items-center justify-between text-[#EDEAE0] font-semibold">
                        <span>{l.name}</span>
                        <span className="text-[#3FA796]">{l.matchScore}% Match</span>
                      </div>
                      <p className="text-[11px] text-[#9EA3C4] font-sans">{l.reason}</p>
                      <div className="text-[10px] text-[#C9A227] pt-1">Rate: {l.estRate} • Max ${l.maxAmount.toLocaleString()}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Accept / Decline Action Buttons */}
          <div className="pt-4 border-t border-[#2E3654] flex flex-col sm:flex-row items-center gap-3">
            {routingDecision?.status === 'approved' ? (
              <div className="w-full p-3 bg-[#3FA796]/10 border border-[#3FA796]/40 rounded text-xs font-mono-data text-[#3FA796] flex items-center justify-center space-x-2">
                <CheckCircle2 className="w-4 h-4" />
                <span>OFFER ACCEPTED & CAPITAL DISBURSED</span>
              </div>
            ) : (
              <>
                <button
                  onClick={() => handleOfferAction('approved')}
                  className="w-full sm:w-1/2 py-2.5 text-xs font-mono-data font-bold bg-[#C9A227] text-[#12172A] hover:bg-[#E4C766] rounded transition-colors flex items-center justify-center space-x-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>ACCEPT PRODUCT OFFER</span>
                </button>
                <button
                  onClick={() => handleOfferAction('declined')}
                  className="w-full sm:w-1/2 py-2.5 text-xs font-mono-data font-semibold bg-[#12172A] text-[#9EA3C4] border border-[#2E3654] hover:text-[#B23A48] hover:border-[#B23A48] rounded transition-colors flex items-center justify-center space-x-1.5"
                >
                  <XCircle className="w-4 h-4" />
                  <span>DECLINE OFFER</span>
                </button>
              </>
            )}
          </div>
        </div>

      </div>

      {/* EXPANDABLE "WHY THIS SCORE" FACTOR BREAKDOWN */}
      {showWhyScore && latestScore && (
        <div className="bg-[#161B30] border border-[#C9A227]/40 p-6 rounded space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between border-b border-[#2E3654] pb-3">
            <div>
              <h3 className="font-heading text-lg font-bold text-[#EDEAE0]">ML Score Factor Decomposition</h3>
              <p className="text-xs text-[#9EA3C4]">Transparent, plain-English breakdown of every factor weight and contribution.</p>
            </div>
            <button onClick={() => setShowWhyScore(false)} className="text-xs font-mono-data text-[#9EA3C4] hover:text-[#EDEAE0]">Close</button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono-data">
            {Object.values(latestScore.factors).map((factor, idx) => (
              <div key={idx} className="bg-[#12172A] border border-[#2E3654] p-4 rounded space-y-2">
                <div className="flex items-center justify-between text-[#9EA3C4]">
                  <span>{factor.weight}% WEIGHT</span>
                  <span className="text-[#3FA796] font-bold">+{factor.contribution} PTS</span>
                </div>
                <h4 className="font-bold text-[#EDEAE0]">{factor.title}</h4>
                <p className="text-[11px] text-[#9EA3C4] font-sans leading-relaxed">{factor.explanation}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECOND GRID: CREDIT BUILDING ENGINE + B2B INVOICE UPLOADER */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Credit Building Engine (7 Cols) */}
        <div className="lg:col-span-7 bg-[#161B30] border border-[#2E3654] p-6 rounded space-y-4">
          <div className="flex items-center justify-between border-b border-[#2E3654] pb-3">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-[#3FA796]" />
              <h3 className="font-heading text-lg font-bold text-[#EDEAE0]">Bureau Credit Builder</h3>
            </div>
            <span className="text-[10px] font-mono-data px-2 py-0.5 bg-[#3FA796]/20 text-[#3FA796] border border-[#3FA796]/40 rounded uppercase">
              AUTOMATIC SYNC ACTIVE
            </span>
          </div>

          <p className="text-xs text-[#9EA3C4]">
            Detects recurring commercial bills and simulates monthly payment reporting to Experian, Equifax, and TransUnion (independent of loan outcome).
          </p>

          <div className="space-y-3">
            {creditBills.map(bill => (
              <div key={bill.id} className="p-3 bg-[#12172A] border border-[#2E3654] rounded flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs font-mono-data gap-2">
                <div>
                  <div className="flex items-center space-x-2 text-[#EDEAE0] font-bold">
                    <span>{bill.merchantName}</span>
                    <span className="text-[#3FA796] text-[11px]">({bill.paymentStreak} mo streak)</span>
                  </div>
                  <div className="text-[10px] text-[#9EA3C4] mt-0.5">
                    Monthly ${bill.monthlyAmount} • Reported to: {bill.reportedBureaus.join(', ')}
                  </div>
                </div>

                <span className="px-2 py-0.5 bg-[#3FA796]/10 text-[#3FA796] border border-[#3FA796]/30 rounded text-[10px]">
                  {bill.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Invoice PDF Upload for B2B Suppliers / Documents (5 Cols) */}
        <div className="lg:col-span-5 bg-[#161B30] border border-[#2E3654] p-6 rounded space-y-4">
          <div className="flex items-center justify-between border-b border-[#2E3654] pb-3">
            <div className="flex items-center space-x-2">
              <Upload className="w-5 h-5 text-[#C9A227]" />
              <h3 className="font-heading text-lg font-bold text-[#EDEAE0]">Supabase Storage Vault</h3>
            </div>
            <span className="text-[10px] font-mono-data text-[#9EA3C4]">B2B INVOICES & REVENUE DOCS</span>
          </div>

          <p className="text-xs text-[#9EA3C4]">
            Upload pending buyer invoices (PDF / PNG) to accelerate Invoice Factoring underwriting.
          </p>

          {/* Upload Dropzone */}
          <label className="border-2 border-dashed border-[#2E3654] hover:border-[#C9A227] p-6 rounded flex flex-col items-center justify-center text-center cursor-pointer transition-colors bg-[#12172A]">
            <Upload className="w-6 h-6 text-[#C9A227] mb-2" />
            <span className="text-xs font-mono-data font-bold text-[#EDEAE0]">
              {uploadingDoc ? 'UPLOADING TO SUPABASE STORAGE...' : 'CLICK TO UPLOAD INVOICE PDF'}
            </span>
            <span className="text-[10px] font-mono-data text-[#9EA3C4] mt-1">PDF, PNG, JPG up to 10MB</span>
            <input type="file" accept=".pdf,.png,.jpg" onChange={handleFileUpload} className="hidden" disabled={uploadingDoc} />
          </label>

          {/* Uploaded Files List */}
          <div className="space-y-2">
            {documents.length === 0 ? (
              <p className="text-[11px] text-[#636985] font-mono-data text-center pt-2">No documents uploaded yet.</p>
            ) : (
              documents.map(doc => (
                <div key={doc.id} className="p-2 bg-[#12172A] border border-[#2E3654] rounded flex items-center justify-between text-xs font-mono-data">
                  <div className="flex items-center space-x-2 truncate">
                    <FileCheck className="w-4 h-4 text-[#3FA796]" />
                    <span className="text-[#EDEAE0] truncate">{doc.label}</span>
                  </div>
                  <span className="text-[10px] text-[#9EA3C4]">{doc.fileSize || 'Verified'}</span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* SEARCHABLE & FILTERABLE TRANSACTION LEDGER TABLE */}
      <div className="bg-[#161B30] border border-[#2E3654] rounded p-6 space-y-4">
        
        {/* Table Header & Controls */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-[#2E3654] pb-4">
          <div>
            <h3 className="font-heading text-xl font-bold text-[#EDEAE0]">Searchable Ledger Stream</h3>
            <p className="text-xs text-[#9EA3C4]">Full 6-month historical transaction audit trail mapped to ML features.</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-[#9EA3C4] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search description, amount..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-[#12172A] border border-[#2E3654] text-xs font-mono-data text-[#EDEAE0] pl-9 pr-3 py-2 rounded outline-none focus:border-[#C9A227]"
              />
            </div>

            {/* Category/Type Filter dropdown */}
            <select
              value={typeFilter}
              onChange={e => setTypeFilter(e.target.value as any)}
              className="bg-[#12172A] border border-[#2E3654] text-xs font-mono-data text-[#EDEAE0] px-3 py-2 rounded outline-none focus:border-[#C9A227]"
            >
              <option value="all">All Transactions</option>
              <option value="inflow">Inflows Only (+)</option>
              <option value="outflow">Outflows Only (-)</option>
              <option value="pending">Pending Invoices</option>
              <option value="settled">Settled Ledger</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {filteredTransactions.length === 0 ? (
            <EmptyState title="No Matching Transactions" description="No financial transactions found matching your filter criteria." />
          ) : (
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#2E3654] text-[11px] font-mono-data text-[#9EA3C4] uppercase tracking-wider">
                  <th className="py-3 px-3">DATE</th>
                  <th className="py-3 px-3">DESCRIPTION</th>
                  <th className="py-3 px-3">CATEGORY SIGNAL</th>
                  <th className="py-3 px-3">STATUS</th>
                  <th className="py-3 px-3 text-right">AMOUNT ($)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2E3654] text-xs font-mono-data">
                {filteredTransactions.map(tx => (
                  <tr key={tx.id} className="hover:bg-[#1A2035] transition-colors">
                    <td className="py-3 px-3 text-[#9EA3C4]">{tx.date}</td>
                    <td className="py-3 px-3 text-[#EDEAE0] font-semibold">{tx.description}</td>
                    <td className="py-3 px-3 text-[#9EA3C4]">
                      <span className="px-2 py-0.5 bg-[#12172A] border border-[#2E3654] rounded text-[10px] uppercase">
                        {tx.category || 'general'}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {tx.pending ? (
                        <span className="px-2 py-0.5 bg-[#C9A227]/20 text-[#C9A227] border border-[#C9A227]/40 rounded text-[10px]">
                          PENDING
                        </span>
                      ) : (
                        <span className="px-2 py-0.5 bg-[#3FA796]/20 text-[#3FA796] border border-[#3FA796]/40 rounded text-[10px]">
                          SETTLED
                        </span>
                      )}
                    </td>
                    <td className={`py-3 px-3 text-right font-bold ${tx.amount > 0 ? 'text-[#3FA796]' : 'text-[#B23A48]'}`}>
                      {tx.amount > 0 ? `+$${tx.amount.toLocaleString()}` : `-$${Math.abs(tx.amount).toLocaleString()}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

      </div>

    </div>
  );
};
