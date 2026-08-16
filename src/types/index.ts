export type UserRole = 'business' | 'lender_admin';
export type BusinessCategory = 'retail' | 'subscription' | 'b2b_supplier' | 'gig_worker';
export type ProductRouteType = 
  | 'Revenue-Based Financing' 
  | 'Invoice Factoring' 
  | 'Cash-Flow Term Loan' 
  | 'Community Marketplace';

export type DecisionStatus = 'pending' | 'approved' | 'declined' | 'routed_marketplace';

export interface UserProfile {
  id: string;
  email: string;
  role: UserRole;
  businessName: string;
  category: BusinessCategory;
  createdAt: string;
  bankConnected?: boolean;
  connectedBankName?: string;
  accountNumberMask?: string;
}

export interface Transaction {
  id: string;
  business_id: string;
  date: string;
  description: string;
  amount: number; // positive = inflow, negative = outflow
  pending: boolean;
  category?: 'recurring_revenue' | 'b2b_invoice' | 'pos_settlement' | 'platform_payout' | 'recurring_bill' | 'vendor_payout' | 'general';
  created_at?: string;
}

export interface FactorDetail {
  weight: number; // e.g. 30 for 30%
  score: number; // 0-100
  contribution: number; // weight * score / 100
  title: string;
  explanation: string; // Plain-English explanation (no ML jargon)
}

export interface ScoreFactors {
  revenueConsistency: FactorDetail;
  revenueTrend: FactorDetail;
  balanceStability: FactorDetail;
  categorySignal: FactorDetail;
}

export interface ScoreRecord {
  id: string;
  business_id: string;
  score: number; // 0-100
  factors: ScoreFactors;
  computed_at: string;
}

export interface MatchedLender {
  id: string;
  name: string;
  matchScore: number;
  estRate: string;
  maxAmount: number;
  termLength: string;
  reason: string;
}

export interface RoutingDecision {
  id: string;
  business_id: string;
  product: ProductRouteType;
  route: string;
  reasoning: string;
  matched_lenders: MatchedLender[];
  status: DecisionStatus;
  overrideReason?: string;
  created_at: string;
}

export interface DocumentRecord {
  id: string;
  business_id: string;
  storage_path: string;
  label: string;
  fileSize?: string;
  uploaded_at: string;
}

export interface AuditRecord {
  id: string;
  actor_id: string;
  actor_email: string;
  business_id: string;
  business_name: string;
  action: string;
  reason: string;
  created_at: string;
}

export interface InternalNote {
  id: string;
  business_id: string;
  author_email: string;
  content: string;
  created_at: string;
}

export interface CreditBill {
  id: string;
  merchantName: string;
  monthlyAmount: number;
  paymentStreak: number;
  lastPaymentDate: string;
  reportedBureaus: ('Equifax' | 'Experian' | 'TransUnion')[];
  status: 'Active Reporting' | 'Syncing' | 'Pending Verification';
}

export interface AnalyticsSummary {
  totalApplicants: number;
  approvedCount: number;
  approvalRate: number;
  avgScore: number;
  scoreDistribution: { label: string; count: number }[];
  productMix: { product: string; count: number }[];
  categoryApprovals: { category: string; rate: number }[];
}
