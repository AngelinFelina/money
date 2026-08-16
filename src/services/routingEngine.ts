import { BusinessCategory, Transaction, RoutingDecision, ProductRouteType, MatchedLender } from '../types';

export class RoutingEngine {
  public static evaluateRoute(
    businessId: string,
    category: BusinessCategory,
    score: number,
    transactions: Transaction[]
  ): RoutingDecision {
    const pendingInvoices = transactions.filter(t => t.pending && t.amount > 0);
    const largestPendingInvoice = pendingInvoices.reduce((max, t) => t.amount > max ? t.amount : max, 0);

    let product: ProductRouteType;
    let route: string;
    let reasoning: string;
    let matchedLenders: MatchedLender[] = [];

    // --- RULE 1: Subscription + Score >= 75 -> Revenue-Based Financing ---
    if (category === 'subscription' && score >= 75) {
      product = 'Revenue-Based Financing';
      route = 'Direct Institutional Funding';
      reasoning = `Matched based on verified recurring monthly subscription deposits and a strong ML credit score of ${score}/100. Offers automated repayment capped as a small percentage of monthly sales.`;
    }
    // --- RULE 2: B2B Supplier + Unpaid Invoice -> Invoice Factoring (90% largest pending invoice) ---
    else if (category === 'b2b_supplier' && pendingInvoices.length > 0) {
      product = 'Invoice Factoring';
      route = 'Accounts Receivable Acceleration';
      const advanceAmount = Math.round(largestPendingInvoice * 0.90);
      reasoning = `Matched based on ${pendingInvoices.length} active pending B2B buyer invoice(s). Eligible for immediate 90% capital advance ($${advanceAmount.toLocaleString()}) against your largest pending invoice ($${largestPendingInvoice.toLocaleString()}).`;
    }
    // --- RULE 3: Retail + Score >= 65 -> Cash-Flow Term Loan ---
    else if (category === 'retail' && score >= 65) {
      product = 'Cash-Flow Term Loan';
      route = 'Fixed Capital Term Facility';
      reasoning = `Matched based on steady POS daily deposit volume and an ML credit score of ${score}/100. Provides fixed monthly term funding for inventory expansion and store equipment.`;
    }
    // --- RULE 4: Gig Worker -> Community Marketplace ---
    else if (category === 'gig_worker') {
      product = 'Community Marketplace';
      route = 'Specialized Partner Network';
      reasoning = `Your business profile is a better fit for our specialized Community Marketplace partner network. We have matched you with community micro-lenders optimized for flexible gig economy cash flows.`;
      matchedLenders = [
        {
          id: 'lender-1',
          name: 'Apex Microfund',
          matchScore: 96,
          estRate: '8.5% APR',
          maxAmount: 15000,
          termLength: '12 Months',
          reason: 'Specializes in gig driver & platform worker working capital.'
        },
        {
          id: 'lender-2',
          name: 'Beacon Capital Partners',
          matchScore: 92,
          estRate: '9.2% APR',
          maxAmount: 25000,
          termLength: '18 Months',
          reason: 'Provides automated daily micro-repayments synced with platform payouts.'
        }
      ];
    }
    // --- RULE 5: Everything else -> Community Marketplace ---
    else {
      product = 'Community Marketplace';
      route = 'Specialized Partner Network';
      reasoning = `Your current cash-flow profile is a better fit for our pre-qualified Lender Marketplace network. We have matched your business with 2 institutional partners specializing in custom credit lines.`;
      matchedLenders = [
        {
          id: 'lender-3',
          name: 'Horizon Growth Credit',
          matchScore: 91,
          estRate: '10.5% APR',
          maxAmount: 35000,
          termLength: '24 Months',
          reason: 'Flexible underwriting based on recent revenue growth trends.'
        },
        {
          id: 'lender-4',
          name: 'Vanguard Small Business Fund',
          matchScore: 88,
          estRate: '11.2% APR',
          maxAmount: 50000,
          termLength: '36 Months',
          reason: 'Provides revenue bridge loans for developing business verticals.'
        }
      ];
    }

    return {
      id: `route-${Date.now()}`,
      business_id: businessId,
      product,
      route,
      reasoning,
      matched_lenders: matchedLenders,
      status: 'pending',
      created_at: new Date().toISOString()
    };
  }
}
