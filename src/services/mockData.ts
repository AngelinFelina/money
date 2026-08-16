import { UserProfile, Transaction, ScoreRecord, RoutingDecision, DocumentRecord, AuditRecord, InternalNote, CreditBill } from '../types';

export const SEEDED_PROFILES: UserProfile[] = [
  {
    id: 'user-saas-101',
    email: 'founders@saasifycloud.com',
    role: 'business',
    businessName: 'SaaSify Cloud Inc.',
    category: 'subscription',
    createdAt: '2026-01-15T09:00:00Z',
    bankConnected: true,
    connectedBankName: 'Silicon Valley Bank (Mock)',
    accountNumberMask: '•••• 8819'
  },
  {
    id: 'user-b2b-102',
    email: 'billing@apexmetals.com',
    role: 'business',
    businessName: 'Apex Metalworks LLC',
    category: 'b2b_supplier',
    createdAt: '2026-02-01T10:30:00Z',
    bankConnected: true,
    connectedBankName: 'JPMorgan Chase (Mock)',
    accountNumberMask: '•••• 4201'
  },
  {
    id: 'user-retail-103',
    email: 'hello@artisancoffee.co',
    role: 'business',
    businessName: 'Artisan Coffee Roasters',
    category: 'retail',
    createdAt: '2026-02-20T14:15:00Z',
    bankConnected: true,
    connectedBankName: 'Wells Fargo (Mock)',
    accountNumberMask: '•••• 9104'
  },
  {
    id: 'user-gig-104',
    email: 'driver@metroexpress.io',
    role: 'business',
    businessName: 'Metro Express Logistics',
    category: 'gig_worker',
    createdAt: '2026-03-05T11:45:00Z',
    bankConnected: true,
    connectedBankName: 'Bank of America (Mock)',
    accountNumberMask: '•••• 3382'
  },
  {
    id: 'admin-100',
    email: 'capital.admin@cashflowledger.com',
    role: 'lender_admin',
    businessName: 'Cash-Flow Ledger Underwriting Team',
    category: 'b2b_supplier',
    createdAt: '2026-01-01T00:00:00Z'
  }
];

export const SEEDED_TRANSACTIONS: Record<string, Transaction[]> = {
  'user-saas-101': [
    { id: 'tx-s1', business_id: 'user-saas-101', date: '2026-08-01', description: 'Stripe Payout - Enterprise Annual Subscription', amount: 8500, pending: false, category: 'recurring_revenue' },
    { id: 'tx-s2', business_id: 'user-saas-101', date: '2026-08-05', description: 'Stripe Payout - Pro Tier Subscriptions Batch', amount: 14200, pending: false, category: 'recurring_revenue' },
    { id: 'tx-s3', business_id: 'user-saas-101', date: '2026-08-10', description: 'AWS Infrastructure Monthly Operations', amount: -2800, pending: false, category: 'recurring_bill' },
    { id: 'tx-s4', business_id: 'user-saas-101', date: '2026-07-02', description: 'Stripe Payout - Monthly Subscription Settlement', amount: 19800, pending: false, category: 'recurring_revenue' },
    { id: 'tx-s5', business_id: 'user-saas-101', date: '2026-07-15', description: 'Google Workspace & SaaS Stack', amount: -650, pending: false, category: 'recurring_bill' },
    { id: 'tx-s6', business_id: 'user-saas-101', date: '2026-06-03', description: 'Stripe Payout - Recurring Subscriptions', amount: 17900, pending: false, category: 'recurring_revenue' },
    { id: 'tx-s7', business_id: 'user-saas-101', date: '2026-05-04', description: 'Stripe Payout - Recurring Subscriptions', amount: 16500, pending: false, category: 'recurring_revenue' },
    { id: 'tx-s8', business_id: 'user-saas-101', date: '2026-04-02', description: 'Stripe Payout - Recurring Subscriptions', amount: 15400, pending: false, category: 'recurring_revenue' },
    { id: 'tx-s9', business_id: 'user-saas-101', date: '2026-03-01', description: 'Stripe Payout - Recurring Subscriptions', amount: 14800, pending: false, category: 'recurring_revenue' },
  ],
  'user-b2b-102': [
    { id: 'tx-b1', business_id: 'user-b2b-102', date: '2026-08-10', description: 'Invoice #INV-4092 - Caterpillar Heavy Structural Parts', amount: 45000, pending: true, category: 'b2b_invoice' },
    { id: 'tx-b2', business_id: 'user-b2b-102', date: '2026-08-02', description: 'Wire Inflow - General Dynamics Contract Payout', amount: 32000, pending: false, category: 'b2b_invoice' },
    { id: 'tx-b3', business_id: 'user-b2b-102', date: '2026-07-18', description: 'Raw Steel Sheet Wholesale Order', amount: -14500, pending: false, category: 'vendor_payout' },
    { id: 'tx-b4', business_id: 'user-b2b-102', date: '2026-07-05', description: 'Wire Inflow - Boeing Component Supply', amount: 28000, pending: false, category: 'b2b_invoice' },
    { id: 'tx-b5', business_id: 'user-b2b-102', date: '2026-06-20', description: 'Industrial Fabrication Shop Facility Lease', amount: -6200, pending: false, category: 'recurring_bill' },
    { id: 'tx-b6', business_id: 'user-b2b-102', date: '2026-06-08', description: 'Wire Inflow - Lockheed Supply Contract', amount: 31500, pending: false, category: 'b2b_invoice' },
    { id: 'tx-b7', business_id: 'user-b2b-102', date: '2026-05-12', description: 'Wire Inflow - Raytheon Hardware Batch', amount: 29000, pending: false, category: 'b2b_invoice' },
  ],
  'user-retail-103': [
    { id: 'tx-r1', business_id: 'user-retail-103', date: '2026-08-11', description: 'Square POS Daily Sales Settlement', amount: 1850, pending: false, category: 'pos_settlement' },
    { id: 'tx-r2', business_id: 'user-retail-103', date: '2026-08-10', description: 'Square POS Daily Sales Settlement', amount: 2100, pending: false, category: 'pos_settlement' },
    { id: 'tx-r3', business_id: 'user-retail-103', date: '2026-08-01', description: 'Main Street Commercial Cafe Lease', amount: -4200, pending: false, category: 'recurring_bill' },
    { id: 'tx-r4', business_id: 'user-retail-103', date: '2026-07-28', description: 'Square POS Daily Sales Settlement', amount: 1950, pending: false, category: 'pos_settlement' },
    { id: 'tx-r5', business_id: 'user-retail-103', date: '2026-07-15', description: 'Organic Coffee Bean Import Shipment', amount: -3800, pending: false, category: 'vendor_payout' },
    { id: 'tx-r6', business_id: 'user-retail-103', date: '2026-07-02', description: 'Square POS Monthly Batch', amount: 34000, pending: false, category: 'pos_settlement' },
    { id: 'tx-r7', business_id: 'user-retail-103', date: '2026-06-01', description: 'Square POS Monthly Batch', amount: 31500, pending: false, category: 'pos_settlement' },
    { id: 'tx-r8', business_id: 'user-retail-103', date: '2026-05-01', description: 'Square POS Monthly Batch', amount: 29800, pending: false, category: 'pos_settlement' },
  ],
  'user-gig-104': [
    { id: 'tx-g1', business_id: 'user-gig-104', date: '2026-08-08', description: 'Uber Freight & DoorDash Direct Deposit', amount: 1450, pending: false, category: 'platform_payout' },
    { id: 'tx-g2', business_id: 'user-gig-104', date: '2026-08-01', description: 'Lyft Driver Direct Weekly Settlement', amount: 1280, pending: false, category: 'platform_payout' },
    { id: 'tx-g3', business_id: 'user-gig-104', date: '2026-08-05', description: 'Commercial Van Fleet Auto Financing', amount: -580, pending: false, category: 'recurring_bill' },
    { id: 'tx-g4', business_id: 'user-gig-104', date: '2026-07-25', description: 'Roadie & Cargo Direct Deposit', amount: 1320, pending: false, category: 'platform_payout' },
    { id: 'tx-g5', business_id: 'user-gig-104', date: '2026-07-10', description: 'Commercial Vehicle Insurance', amount: -320, pending: false, category: 'recurring_bill' },
    { id: 'tx-g6', business_id: 'user-gig-104', date: '2026-07-01', description: 'Platform Payout Total - July W1', amount: 1510, pending: false, category: 'platform_payout' },
    { id: 'tx-g7', business_id: 'user-gig-104', date: '2026-06-01', description: 'Platform Payout Total - June W1', amount: 1420, pending: false, category: 'platform_payout' },
  ]
};

export const SEEDED_CREDIT_BILLS: Record<string, CreditBill[]> = {
  'user-saas-101': [
    { id: 'bill-1', merchantName: 'AWS Cloud Hosting', monthlyAmount: 2800, paymentStreak: 18, lastPaymentDate: '2026-08-10', reportedBureaus: ['Experian', 'Equifax', 'TransUnion'], status: 'Active Reporting' },
    { id: 'bill-2', merchantName: 'Google Workspace Enterprise', monthlyAmount: 650, paymentStreak: 14, lastPaymentDate: '2026-07-15', reportedBureaus: ['Experian', 'TransUnion'], status: 'Active Reporting' }
  ],
  'user-b2b-102': [
    { id: 'bill-3', merchantName: 'Industrial Shop Facility Lease', monthlyAmount: 6200, paymentStreak: 24, lastPaymentDate: '2026-06-20', reportedBureaus: ['Experian', 'Equifax', 'TransUnion'], status: 'Active Reporting' }
  ],
  'user-retail-103': [
    { id: 'bill-4', merchantName: 'Main Street Commercial Rent', monthlyAmount: 4200, paymentStreak: 12, lastPaymentDate: '2026-08-01', reportedBureaus: ['Equifax', 'TransUnion'], status: 'Active Reporting' },
    { id: 'bill-5', merchantName: 'City Power & Utilities', monthlyAmount: 890, paymentStreak: 9, lastPaymentDate: '2026-07-28', reportedBureaus: ['Experian'], status: 'Active Reporting' }
  ],
  'user-gig-104': [
    { id: 'bill-6', merchantName: 'Commercial Van Financing', monthlyAmount: 580, paymentStreak: 11, lastPaymentDate: '2026-08-05', reportedBureaus: ['Experian', 'Equifax', 'TransUnion'], status: 'Active Reporting' },
    { id: 'bill-7', merchantName: 'Commercial Vehicle Insurance', monthlyAmount: 320, paymentStreak: 8, lastPaymentDate: '2026-07-10', reportedBureaus: ['TransUnion'], status: 'Active Reporting' }
  ]
};

export const SEEDED_AUDIT_LOGS: AuditRecord[] = [
  {
    id: 'audit-001',
    actor_id: 'admin-100',
    actor_email: 'capital.admin@cashflowledger.com',
    business_id: 'user-saas-101',
    business_name: 'SaaSify Cloud Inc.',
    action: 'APPROVED_ROUTE',
    reason: 'Verified 6-month Stripe recurring cash flow with zero overdrafts.',
    created_at: '2026-08-11T14:20:00Z'
  },
  {
    id: 'audit-002',
    actor_id: 'admin-100',
    actor_email: 'capital.admin@cashflowledger.com',
    business_id: 'user-b2b-102',
    business_name: 'Apex Metalworks LLC',
    action: 'APPROVED_ROUTE',
    reason: 'Verified $45,000 Caterpillar invoice documentation uploaded to storage.',
    created_at: '2026-08-10T16:45:00Z'
  }
];

export const SEEDED_NOTES: Record<string, InternalNote[]> = {
  'user-saas-101': [
    { id: 'note-1', business_id: 'user-saas-101', author_email: 'capital.admin@cashflowledger.com', content: 'Customer has solid sub MRR growth. Approved for Revenue-Based Financing facility up to $150,000.', created_at: '2026-08-11T14:21:00Z' }
  ],
  'user-b2b-102': [
    { id: 'note-2', business_id: 'user-b2b-102', author_email: 'capital.admin@cashflowledger.com', content: 'Invoice #INV-4092 buyer (Caterpillar) is rated AAA credit risk. Advance approved.', created_at: '2026-08-10T16:46:00Z' }
  ]
};
