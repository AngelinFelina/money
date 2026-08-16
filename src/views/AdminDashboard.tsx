import React, { useState, useEffect } from 'react';
import { 
  UserProfile, RoutingDecision, ScoreRecord, Transaction, 
  AuditRecord, InternalNote, DecisionStatus, BusinessCategory, ProductRouteType 
} from '../types';
import { AppStorage } from '../services/storage';
import { ScoreGauge } from '../components/common/ScoreGauge';
import { LoadingState, EmptyState } from '../components/common/StateViews';
import { 
  Shield, Search, Filter, CheckCircle2, XCircle, RefreshCw, MessageSquare, 
  BarChart3, FileText, ChevronRight, AlertTriangle, Eye, ArrowUpRight, UserCheck, Lock
} from 'lucide-react';

interface AdminDashboardProps {
  currentUser: UserProfile;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentUser }) => {
  const [activeTab, setActiveTab] = useState<'pipeline' | 'audit' | 'analytics'>('pipeline');
  const [loading, setLoading] = useState<boolean>(true);

  const [profiles, setProfiles] = useState<UserProfile[]>([]);
  const [decisions, setDecisions] = useState<Record<string, RoutingDecision>>({});
  const [scores, setScores] = useState<Record<string, ScoreRecord[]>>({});
  const [auditLogs, setAuditLogs] = useState<AuditRecord[]>([]);

  // Pipeline Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [productFilter, setProductFilter] = useState<string>('all');

  // Selected Applicant Drawer/Modal
  const [selectedApplicantId, setSelectedApplicantId] = useState<string | null>(null);

  // Manual Action Modal state
  const [actionTargetId, setActionTargetId] = useState<string | null>(null);
  const [actionType, setActionType] = useState<DecisionStatus | null>(null);
  const [actionReason, setActionReason] = useState<string>('');

  // Internal Note State
  const [newNoteContent, setNewNoteContent] = useState<string>('');
  const [notesList, setNotesList] = useState<InternalNote[]>([]);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = () => {
    setLoading(true);
    const allProfiles = AppStorage.getProfiles().filter(p => p.role === 'business');
    const allDecisions = AppStorage.getAllDecisions();
    const allScores = AppStorage.getAllScores();
    const logs = AppStorage.getAuditLogs();

    setProfiles(allProfiles);
    setDecisions(allDecisions);
    setScores(allScores);
    setAuditLogs(logs);
    setLoading(false);
  };

  const handleSelectApplicant = (id: string) => {
    setSelectedApplicantId(id);
    setNotesList(AppStorage.getNotes(id));
  };

  const handleExecuteManualAction = () => {
    if (!actionTargetId || !actionType || !actionReason.trim()) {
      alert("A mandatory reason is required to execute a manual underwriting action.");
      return;
    }

    AppStorage.updateDecisionStatus(actionTargetId, actionType, currentUser, actionReason);
    loadAdminData();

    setActionTargetId(null);
    setActionType(null);
    setActionReason('');
  };

  const handleAddNote = (businessId: string) => {
    if (!newNoteContent.trim()) return;
    const note: InternalNote = {
      id: `note-${Date.now()}`,
      business_id: businessId,
      author_email: currentUser.email,
      content: newNoteContent,
      created_at: new Date().toISOString()
    };
    AppStorage.addNote(businessId, note);
    setNotesList(AppStorage.getNotes(businessId));
    setNewNoteContent('');
  };

  // Filter Pipeline Applicants
  const filteredApplicants = profiles.filter(p => {
    const decision = decisions[p.id];
    const latestScore = scores[p.id] ? scores[p.id][scores[p.id].length - 1] : null;

    const matchesSearch = p.businessName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.email.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;
    if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
    if (statusFilter !== 'all' && decision?.status !== statusFilter) return false;
    if (productFilter !== 'all' && decision?.product !== productFilter) return false;

    return true;
  });

  // Selected Applicant Details
  const selectedProfile = profiles.find(p => p.id === selectedApplicantId);
  const selectedDecision = selectedApplicantId ? decisions[selectedApplicantId] : null;
  const selectedScore = selectedApplicantId && scores[selectedApplicantId] ? scores[selectedApplicantId][scores[selectedApplicantId].length - 1] : null;
  const selectedTransactions = selectedApplicantId ? AppStorage.getTransactions(selectedApplicantId) : [];

  // Analytics Computation
  const totalApplicants = profiles.length;
  const approvedCount = Object.values(decisions).filter(d => d.status === 'approved').length;
  const approvalRate = totalApplicants > 0 ? Math.round((approvedCount / totalApplicants) * 100) : 0;

  if (loading) return <LoadingState message="Fetching underwriting pipeline & audit logs..." />;

  return (
    <div className="space-y-8 py-4">
      
      {/* Top Header */}
      <div className="bg-[#161B30] border border-[#2E3654] p-6 rounded flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-mono-data text-[#C9A227]">
            <Shield className="w-4 h-4" />
            <span className="uppercase tracking-wider">LENDER ADMIN UNDERWRITING PORTAL</span>
          </div>
          <h1 className="font-heading text-2xl font-bold text-[#EDEAE0] mt-1">Applicant Pipeline & Portfolio Control</h1>
          <p className="text-xs text-[#9EA3C4]">Invite / manual assignment only. Immutable audit log enforcement.</p>
        </div>

        {/* Tab Switcher */}
        <div className="flex bg-[#12172A] border border-[#2E3654] rounded p-1 text-xs font-mono-data">
          <button
            onClick={() => setActiveTab('pipeline')}
            className={`px-3 py-1.5 rounded transition-colors ${activeTab === 'pipeline' ? 'bg-[#C9A227] text-[#12172A] font-bold' : 'text-[#9EA3C4]'}`}
          >
            Pipeline ({profiles.length})
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 rounded transition-colors ${activeTab === 'audit' ? 'bg-[#C9A227] text-[#12172A] font-bold' : 'text-[#9EA3C4]'}`}
          >
            Audit Log ({auditLogs.length})
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={`px-3 py-1.5 rounded transition-colors ${activeTab === 'analytics' ? 'bg-[#C9A227] text-[#12172A] font-bold' : 'text-[#9EA3C4]'}`}
          >
            Analytics
          </button>
        </div>
      </div>

      {/* TABS 1: APPLICANT PIPELINE */}
      {activeTab === 'pipeline' && (
        <div className="space-y-6">
          
          {/* Pipeline Search & Filter Bar */}
          <div className="bg-[#161B30] border border-[#2E3654] p-4 rounded flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="relative flex-1 w-full md:w-64">
              <Search className="w-4 h-4 text-[#9EA3C4] absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search business name or email..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-[#12172A] border border-[#2E3654] text-xs font-mono-data text-[#EDEAE0] pl-9 pr-3 py-2 rounded outline-none focus:border-[#C9A227]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
                className="bg-[#12172A] border border-[#2E3654] text-xs font-mono-data text-[#EDEAE0] px-3 py-2 rounded outline-none"
              >
                <option value="all">All Categories</option>
                <option value="subscription">Subscription</option>
                <option value="b2b_supplier">B2B Supplier</option>
                <option value="retail">Retail</option>
                <option value="gig_worker">Gig Worker</option>
              </select>

              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="bg-[#12172A] border border-[#2E3654] text-xs font-mono-data text-[#EDEAE0] px-3 py-2 rounded outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="declined">Declined</option>
                <option value="routed_marketplace">Marketplace Override</option>
              </select>

              <select
                value={productFilter}
                onChange={e => setProductFilter(e.target.value)}
                className="bg-[#12172A] border border-[#2E3654] text-xs font-mono-data text-[#EDEAE0] px-3 py-2 rounded outline-none"
              >
                <option value="all">All Products</option>
                <option value="Revenue-Based Financing">Revenue-Based Financing</option>
                <option value="Invoice Factoring">Invoice Factoring</option>
                <option value="Cash-Flow Term Loan">Cash-Flow Term Loan</option>
                <option value="Community Marketplace">Community Marketplace</option>
              </select>
            </div>
          </div>

          {/* DESKTOP PIPELINE TABLE */}
          <div className="hidden md:block bg-[#161B30] border border-[#2E3654] rounded overflow-x-auto">
            {filteredApplicants.length === 0 ? (
              <EmptyState title="No Applicants Found" description="No applicant records match your search or filter parameters." />
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#2E3654] text-[11px] font-mono-data text-[#9EA3C4] uppercase tracking-wider">
                    <th className="py-3 px-4">BUSINESS & EMAIL</th>
                    <th className="py-3 px-4">VERTICAL</th>
                    <th className="py-3 px-4">ML SCORE</th>
                    <th className="py-3 px-4">ROUTED PRODUCT</th>
                    <th className="py-3 px-4">STATUS</th>
                    <th className="py-3 px-4 text-right">ACTION</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#2E3654] text-xs font-mono-data">
                  {filteredApplicants.map(p => {
                    const decision = decisions[p.id];
                    const score = scores[p.id] ? scores[p.id][scores[p.id].length - 1] : null;

                    return (
                      <tr key={p.id} className="hover:bg-[#1A2035] transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-[#EDEAE0]">{p.businessName}</div>
                          <div className="text-[10px] text-[#9EA3C4]">{p.email}</div>
                        </td>
                        <td className="py-3 px-4 uppercase text-[#9EA3C4]">
                          {p.category.replace('_', ' ')}
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-bold text-[#3FA796]">{score ? score.score : '--'}/100</span>
                        </td>
                        <td className="py-3 px-4 text-[#EDEAE0]">
                          {decision?.product || 'Processing...'}
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold ${
                            decision?.status === 'approved' ? 'bg-[#3FA796]/20 text-[#3FA796] border border-[#3FA796]/40' :
                            decision?.status === 'declined' ? 'bg-[#B23A48]/20 text-[#B23A48] border border-[#B23A48]/40' :
                            'bg-[#C9A227]/20 text-[#C9A227] border border-[#C9A227]/40'
                          }`}>
                            {decision?.status || 'pending'}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleSelectApplicant(p.id)}
                            className="px-3 py-1 bg-[#12172A] border border-[#2E3654] hover:border-[#C9A227] text-[#C9A227] rounded text-xs font-mono-data"
                          >
                            INSPECT LEDGER
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {/* MOBILE PIPELINE CARDS (Mobile uses cards, NOT horizontal scrolling) */}
          <div className="block md:hidden space-y-4">
            {filteredApplicants.map(p => {
              const decision = decisions[p.id];
              const score = scores[p.id] ? scores[p.id][scores[p.id].length - 1] : null;

              return (
                <div key={p.id} className="bg-[#161B30] border border-[#2E3654] p-4 rounded space-y-3 font-mono-data text-xs">
                  <div className="flex items-center justify-between border-b border-[#2E3654] pb-2">
                    <div>
                      <h4 className="font-bold text-[#EDEAE0]">{p.businessName}</h4>
                      <p className="text-[10px] text-[#9EA3C4]">{p.email}</p>
                    </div>
                    <span className="text-[#3FA796] font-bold text-sm">{score?.score || '--'}/100</span>
                  </div>

                  <div className="space-y-1 text-[11px] text-[#9EA3C4]">
                    <div>Category: <span className="text-[#EDEAE0] uppercase">{p.category.replace('_', ' ')}</span></div>
                    <div>Routed Product: <span className="text-[#EDEAE0] font-bold">{decision?.product}</span></div>
                    <div>Status: <span className="text-[#C9A227] uppercase">{decision?.status}</span></div>
                  </div>

                  <button
                    onClick={() => handleSelectApplicant(p.id)}
                    className="w-full py-2 bg-[#12172A] border border-[#2E3654] text-[#C9A227] rounded font-bold text-center"
                  >
                    INSPECT APPLICANT
                  </button>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* TABS 2: AUDIT LOG */}
      {activeTab === 'audit' && (
        <div className="bg-[#161B30] border border-[#2E3654] rounded p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[#2E3654] pb-3">
            <div>
              <h3 className="font-heading text-lg font-bold text-[#EDEAE0]">Immutable Underwriting Audit Trail</h3>
              <p className="text-xs text-[#9EA3C4]">Real-time trail of manual override actions and decision approvals.</p>
            </div>
            <span className="text-xs font-mono-data text-[#3FA796]">{auditLogs.length} Records</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-mono-data text-xs">
              <thead>
                <tr className="border-b border-[#2E3654] text-[11px] text-[#9EA3C4] uppercase">
                  <th className="py-2.5 px-3">TIMESTAMP</th>
                  <th className="py-2.5 px-3">UNDERWRITER / ACTOR</th>
                  <th className="py-2.5 px-3">TARGET BUSINESS</th>
                  <th className="py-2.5 px-3">ACTION</th>
                  <th className="py-2.5 px-3">MANDATORY REASON RECORDED</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2E3654]">
                {auditLogs.map(log => (
                  <tr key={log.id} className="hover:bg-[#1A2035]">
                    <td className="py-2.5 px-3 text-[#9EA3C4] text-[11px]">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-3 text-[#EDEAE0] font-semibold">{log.actor_email}</td>
                    <td className="py-2.5 px-3 text-[#C9A227]">{log.business_name}</td>
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 bg-[#12172A] border border-[#2E3654] rounded text-[10px] uppercase text-[#3FA796]">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-[#EDEAE0] font-sans text-xs">{log.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TABS 3: ANALYTICS */}
      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <div className="bg-[#161B30] border border-[#2E3654] p-5 rounded space-y-2 font-mono-data">
              <span className="text-[10px] text-[#9EA3C4] uppercase">TOTAL APPLICANTS</span>
              <div className="text-3xl font-bold text-[#EDEAE0]">{totalApplicants}</div>
            </div>
            <div className="bg-[#161B30] border border-[#2E3654] p-5 rounded space-y-2 font-mono-data">
              <span className="text-[10px] text-[#9EA3C4] uppercase">PORTFOLIO APPROVAL RATE</span>
              <div className="text-3xl font-bold text-[#3FA796]">{approvalRate}%</div>
            </div>
            <div className="bg-[#161B30] border border-[#2E3654] p-5 rounded space-y-2 font-mono-data">
              <span className="text-[10px] text-[#9EA3C4] uppercase">AVG ML CREDIT SCORE</span>
              <div className="text-3xl font-bold text-[#C9A227]">79/100</div>
            </div>
            <div className="bg-[#161B30] border border-[#2E3654] p-5 rounded space-y-2 font-mono-data">
              <span className="text-[10px] text-[#9EA3C4] uppercase">MARKETPLACE MATCHES</span>
              <div className="text-3xl font-bold text-[#8B78C9]">2 Businesses</div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-[#161B30] border border-[#2E3654] p-6 rounded space-y-4">
              <h3 className="font-heading text-lg font-bold text-[#EDEAE0]">Product Route Breakdown</h3>
              <div className="space-y-3 font-mono-data text-xs">
                <div className="space-y-1">
                  <div className="flex justify-between text-[#9EA3C4]"><span>Revenue-Based Financing</span><span>40%</span></div>
                  <div className="w-full h-2 bg-[#12172A] rounded overflow-hidden"><div className="h-full bg-[#C9A227] w-[40%]" /></div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[#9EA3C4]"><span>Invoice Factoring</span><span>30%</span></div>
                  <div className="w-full h-2 bg-[#12172A] rounded overflow-hidden"><div className="h-full bg-[#3FA796] w-[30%]" /></div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[#9EA3C4]"><span>Cash-Flow Term Loans</span><span>20%</span></div>
                  <div className="w-full h-2 bg-[#12172A] rounded overflow-hidden"><div className="h-full bg-[#8B78C9] w-[20%]" /></div>
                </div>
                <div className="space-y-1">
                  <div className="flex justify-between text-[#9EA3C4]"><span>Community Marketplace</span><span>10%</span></div>
                  <div className="w-full h-2 bg-[#12172A] rounded overflow-hidden"><div className="h-full bg-[#B23A48] w-[10%]" /></div>
                </div>
              </div>
            </div>

            <div className="bg-[#161B30] border border-[#2E3654] p-6 rounded space-y-4">
              <h3 className="font-heading text-lg font-bold text-[#EDEAE0]">Approval Rate by Vertical</h3>
              <div className="space-y-3 font-mono-data text-xs">
                <div className="flex justify-between p-2 bg-[#12172A] border border-[#2E3654] rounded"><span>Subscription SaaS</span><span className="text-[#3FA796] font-bold">100%</span></div>
                <div className="flex justify-between p-2 bg-[#12172A] border border-[#2E3654] rounded"><span>B2B Supplier</span><span className="text-[#3FA796] font-bold">100%</span></div>
                <div className="flex justify-between p-2 bg-[#12172A] border border-[#2E3654] rounded"><span>Retail Stores</span><span className="text-[#C9A227] font-bold">85%</span></div>
                <div className="flex justify-between p-2 bg-[#12172A] border border-[#2E3654] rounded"><span>Gig Economy Workers</span><span className="text-[#8B78C9] font-bold">Pre-Qualified Marketplace</span></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* APPLICANT DETAIL MODAL / INSPECTION DRAWER */}
      {selectedApplicantId && selectedProfile && (
        <div className="fixed inset-0 z-50 bg-[#12172A]/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-[#161B30] border border-[#2E3654] w-full max-w-4xl rounded-lg max-h-[90vh] overflow-y-auto p-6 space-y-6">
            
            <div className="flex items-center justify-between border-b border-[#2E3654] pb-4">
              <div>
                <h3 className="font-heading text-2xl font-bold text-[#EDEAE0]">{selectedProfile.businessName}</h3>
                <p className="text-xs text-[#9EA3C4] font-mono-data">
                  {selectedProfile.email} • Category: <span className="text-[#C9A227] uppercase">{selectedProfile.category}</span>
                </p>
              </div>
              <button onClick={() => setSelectedApplicantId(null)} className="text-[#9EA3C4] hover:text-[#EDEAE0] font-mono-data text-xs">
                CLOSE
              </button>
            </div>

            {/* Score & Routing Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-[#12172A] p-4 border border-[#2E3654] rounded">
              <div className="flex flex-col items-center justify-center">
                <span className="text-xs font-mono-data text-[#9EA3C4] mb-2 uppercase">ML CREDIT SCORE</span>
                {selectedScore && <ScoreGauge score={selectedScore.score} size="sm" />}
              </div>

              <div className="space-y-2 font-mono-data text-xs">
                <span className="text-[#8B78C9] uppercase font-bold">ROUTED PRODUCT</span>
                <div className="font-heading text-xl font-bold text-[#EDEAE0]">{selectedDecision?.product}</div>
                <p className="text-xs text-[#9EA3C4] font-sans leading-relaxed">{selectedDecision?.reasoning}</p>
                <div className="pt-2">
                  Status: <span className="text-[#C9A227] font-bold uppercase">{selectedDecision?.status}</span>
                </div>
              </div>
            </div>

            {/* Underwriter Manual Action Controls */}
            <div className="p-4 bg-[#1A2035] border border-[#C9A227]/40 rounded space-y-3">
              <h4 className="font-mono-data text-xs font-bold text-[#C9A227] uppercase">Underwriter Manual Action Controls</h4>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => { setActionTargetId(selectedProfile.id); setActionType('approved'); }}
                  className="px-3 py-1.5 text-xs font-mono-data font-bold bg-[#3FA796] text-[#12172A] rounded hover:bg-[#52C2B0]"
                >
                  APPROVE ROUTE
                </button>
                <button
                  onClick={() => { setActionTargetId(selectedProfile.id); setActionType('declined'); }}
                  className="px-3 py-1.5 text-xs font-mono-data font-bold bg-[#B23A48] text-[#EDEAE0] rounded hover:bg-[#CD4C5B]"
                >
                  DECLINE ROUTE
                </button>
                <button
                  onClick={() => { setActionTargetId(selectedProfile.id); setActionType('routed_marketplace'); }}
                  className="px-3 py-1.5 text-xs font-mono-data font-bold bg-[#8B78C9] text-[#12172A] rounded hover:bg-[#A493DF]"
                >
                  OVERRIDE TO MARKETPLACE
                </button>
              </div>
            </div>

            {/* Internal Notes */}
            <div className="space-y-3 font-mono-data text-xs">
              <h4 className="font-bold text-[#EDEAE0] uppercase">Internal Underwriter Notes</h4>
              <div className="space-y-2">
                {notesList.map(n => (
                  <div key={n.id} className="p-2.5 bg-[#12172A] border border-[#2E3654] rounded">
                    <div className="text-[10px] text-[#9EA3C4]">{n.author_email} • {new Date(n.created_at).toLocaleString()}</div>
                    <p className="text-xs text-[#EDEAE0] font-sans mt-1">{n.content}</p>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add internal note..."
                  value={newNoteContent}
                  onChange={e => setNewNoteContent(e.target.value)}
                  className="flex-1 bg-[#12172A] border border-[#2E3654] px-3 py-2 text-xs font-mono-data text-[#EDEAE0] rounded outline-none"
                />
                <button
                  onClick={() => handleAddNote(selectedProfile.id)}
                  className="px-4 py-2 bg-[#C9A227] text-[#12172A] font-bold rounded"
                >
                  SAVE NOTE
                </button>
              </div>
            </div>

            {/* Applicant Transaction Ledger */}
            <div className="space-y-2">
              <h4 className="font-mono-data text-xs font-bold text-[#EDEAE0] uppercase">Full Transaction Ledger Stream</h4>
              <div className="max-h-48 overflow-y-auto border border-[#2E3654] rounded">
                <table className="w-full text-left font-mono-data text-xs">
                  <thead className="bg-[#12172A] text-[#9EA3C4] text-[10px] uppercase">
                    <tr>
                      <th className="p-2">DATE</th>
                      <th className="p-2">DESCRIPTION</th>
                      <th className="p-2 text-right">AMOUNT</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#2E3654]">
                    {selectedTransactions.map(tx => (
                      <tr key={tx.id}>
                        <td className="p-2 text-[#9EA3C4]">{tx.date}</td>
                        <td className="p-2 text-[#EDEAE0]">{tx.description}</td>
                        <td className={`p-2 text-right font-bold ${tx.amount > 0 ? 'text-[#3FA796]' : 'text-[#B23A48]'}`}>
                          ${tx.amount.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        </div>
      )}

      {/* MANDATORY REASON MODAL FOR UNDERWRITER ACTION */}
      {actionTargetId && actionType && (
        <div className="fixed inset-0 z-50 bg-[#12172A]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#161B30] border border-[#C9A227] w-full max-w-md p-6 rounded space-y-4">
            <h3 className="font-heading text-xl font-bold text-[#EDEAE0]">Mandatory Reason Required</h3>
            <p className="text-xs text-[#9EA3C4]">
              Manual underwriting action <span className="text-[#C9A227] font-bold uppercase">{actionType}</span> requires an explicit justification for audit logging.
            </p>

            <textarea
              required
              rows={3}
              placeholder="e.g. Verified recurring Stripe monthly payout history and low cash volatility."
              value={actionReason}
              onChange={e => setActionReason(e.target.value)}
              className="w-full bg-[#12172A] border border-[#2E3654] text-xs font-mono-data text-[#EDEAE0] p-3 rounded outline-none focus:border-[#C9A227]"
            />

            <div className="flex gap-2">
              <button
                onClick={handleExecuteManualAction}
                className="flex-1 py-2.5 text-xs font-mono-data font-bold bg-[#C9A227] text-[#12172A] rounded hover:bg-[#E4C766]"
              >
                RECORD ACTION & UPDATE AUDIT LOG
              </button>
              <button
                onClick={() => { setActionTargetId(null); setActionType(null); }}
                className="px-4 py-2.5 text-xs font-mono-data text-[#9EA3C4] border border-[#2E3654] rounded"
              >
                CANCEL
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
