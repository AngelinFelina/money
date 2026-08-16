import { 
  UserProfile, Transaction, ScoreRecord, RoutingDecision, 
  DocumentRecord, AuditRecord, InternalNote, CreditBill, BusinessCategory, DecisionStatus 
} from '../types';
import { SEEDED_PROFILES, SEEDED_TRANSACTIONS, SEEDED_CREDIT_BILLS, SEEDED_AUDIT_LOGS, SEEDED_NOTES } from './mockData';
import { MLEngine } from './mlEngine';
import { RoutingEngine } from './routingEngine';

const STORAGE_KEYS = {
  CURRENT_USER: 'cfl_current_user',
  PROFILES: 'cfl_profiles_v1',
  TRANSACTIONS: 'cfl_transactions_v1',
  SCORES: 'cfl_scores_v1',
  DECISIONS: 'cfl_decisions_v1',
  DOCUMENTS: 'cfl_documents_v1',
  AUDIT_LOGS: 'cfl_audit_logs_v1',
  NOTES: 'cfl_notes_v1',
  CREDIT_BILLS: 'cfl_credit_bills_v1'
};

export class AppStorage {
  // Initialize default state into LocalStorage if empty
  public static init() {
    if (!localStorage.getItem(STORAGE_KEYS.PROFILES)) {
      localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(SEEDED_PROFILES));
    }
    if (!localStorage.getItem(STORAGE_KEYS.TRANSACTIONS)) {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(SEEDED_TRANSACTIONS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS)) {
      localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(SEEDED_AUDIT_LOGS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.NOTES)) {
      localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(SEEDED_NOTES));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CREDIT_BILLS)) {
      localStorage.setItem(STORAGE_KEYS.CREDIT_BILLS, JSON.stringify(SEEDED_CREDIT_BILLS));
    }

    // Pre-calculate scores and routing for seeded profiles if missing
    const profiles = this.getProfiles();
    const scores = this.getAllScores();
    const decisions = this.getAllDecisions();

    profiles.forEach(profile => {
      if (profile.role === 'business') {
        const txs = this.getTransactions(profile.id);
        if (!scores[profile.id]) {
          const score = MLEngine.calculateScore(profile.id, profile.category, txs);
          scores[profile.id] = [score];
        }
        if (!decisions[profile.id]) {
          const latestScore = scores[profile.id][scores[profile.id].length - 1].score;
          const route = RoutingEngine.evaluateRoute(profile.id, profile.category, latestScore, txs);
          decisions[profile.id] = route;
        }
      }
    });

    localStorage.setItem(STORAGE_KEYS.SCORES, JSON.stringify(scores));
    localStorage.setItem(STORAGE_KEYS.DECISIONS, JSON.stringify(decisions));
  }

  // --- AUTH & PROFILES ---
  public static getCurrentUser(): UserProfile | null {
    const data = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    return data ? JSON.parse(data) : null;
  }

  public static setCurrentUser(user: UserProfile | null) {
    if (user) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    }
  }

  public static getProfiles(): UserProfile[] {
    const data = localStorage.getItem(STORAGE_KEYS.PROFILES);
    return data ? JSON.parse(data) : SEEDED_PROFILES;
  }

  public static getProfile(id: string): UserProfile | undefined {
    return this.getProfiles().find(p => p.id === id);
  }

  public static saveProfile(profile: UserProfile) {
    const profiles = this.getProfiles();
    const index = profiles.findIndex(p => p.id === profile.id);
    if (index >= 0) {
      profiles[index] = profile;
    } else {
      profiles.push(profile);
    }
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
    if (this.getCurrentUser()?.id === profile.id) {
      this.setCurrentUser(profile);
    }
  }

  public static deleteProfile(id: string) {
    const profiles = this.getProfiles().filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
    if (this.getCurrentUser()?.id === id) {
      this.setCurrentUser(null);
    }
  }

  // --- TRANSACTIONS ---
  public static getTransactions(businessId: string): Transaction[] {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS) || '{}');
    return all[businessId] || [];
  }

  public static addTransactions(businessId: string, newTxs: Transaction[]) {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.TRANSACTIONS) || '{}');
    const existing = all[businessId] || [];
    all[businessId] = [...newTxs, ...existing];
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(all));
  }

  // --- ML SCORING & ROUTING ---
  public static getAllScores(): Record<string, ScoreRecord[]> {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.SCORES) || '{}');
  }

  public static getScoreHistory(businessId: string): ScoreRecord[] {
    const all = this.getAllScores();
    return all[businessId] || [];
  }

  public static getLatestScore(businessId: string): ScoreRecord | undefined {
    const history = this.getScoreHistory(businessId);
    return history.length > 0 ? history[history.length - 1] : undefined;
  }

  public static computeAndSaveScore(businessId: string, category: BusinessCategory): ScoreRecord {
    const txs = this.getTransactions(businessId);
    const newScore = MLEngine.calculateScore(businessId, category, txs);
    
    const allScores = this.getAllScores();
    const history = allScores[businessId] || [];
    history.push(newScore);
    allScores[businessId] = history;
    localStorage.setItem(STORAGE_KEYS.SCORES, JSON.stringify(allScores));

    // Also re-evaluate routing decision
    const routing = RoutingEngine.evaluateRoute(businessId, category, newScore.score, txs);
    this.saveDecision(routing);

    return newScore;
  }

  // --- ROUTING DECISIONS ---
  public static getAllDecisions(): Record<string, RoutingDecision> {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.DECISIONS) || '{}');
  }

  public static getDecision(businessId: string): RoutingDecision | undefined {
    const all = this.getAllDecisions();
    return all[businessId];
  }

  public static saveDecision(decision: RoutingDecision) {
    const all = this.getAllDecisions();
    all[decision.business_id] = decision;
    localStorage.setItem(STORAGE_KEYS.DECISIONS, JSON.stringify(all));
  }

  public static updateDecisionStatus(
    businessId: string, 
    status: DecisionStatus, 
    actorUser: UserProfile, 
    reason: string
  ) {
    const decision = this.getDecision(businessId);
    if (decision) {
      decision.status = status;
      decision.overrideReason = reason;
      this.saveDecision(decision);

      // Create Audit Log
      const profile = this.getProfile(businessId);
      this.addAuditLog({
        id: `audit-${Date.now()}`,
        actor_id: actorUser.id,
        actor_email: actorUser.email,
        business_id: businessId,
        business_name: profile?.businessName || 'Business Applicant',
        action: status === 'approved' ? 'APPROVED_OFFER' : status === 'declined' ? 'DECLINED_OFFER' : 'MARKETPLACE_OVERRIDE',
        reason: reason,
        created_at: new Date().toISOString()
      });
    }
  }

  // --- DOCUMENTS ---
  public static getDocuments(businessId: string): DocumentRecord[] {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.DOCUMENTS) || '{}');
    return all[businessId] || [];
  }

  public static addDocument(businessId: string, doc: DocumentRecord) {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.DOCUMENTS) || '{}');
    const existing = all[businessId] || [];
    all[businessId] = [doc, ...existing];
    localStorage.setItem(STORAGE_KEYS.DOCUMENTS, JSON.stringify(all));
  }

  // --- CREDIT BUILDING ---
  public static getCreditBills(businessId: string): CreditBill[] {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.CREDIT_BILLS) || '{}');
    return all[businessId] || [
      { id: 'b-default-1', merchantName: 'Commercial Utility Provider', monthlyAmount: 450, paymentStreak: 6, lastPaymentDate: new Date().toISOString().substring(0, 10), reportedBureaus: ['Experian', 'Equifax'], status: 'Active Reporting' }
    ];
  }

  // --- AUDIT LOGS ---
  public static getAuditLogs(): AuditRecord[] {
    const data = localStorage.getItem(STORAGE_KEYS.AUDIT_LOGS);
    return data ? JSON.parse(data) : SEEDED_AUDIT_LOGS;
  }

  public static addAuditLog(log: AuditRecord) {
    const logs = this.getAuditLogs();
    logs.unshift(log);
    localStorage.setItem(STORAGE_KEYS.AUDIT_LOGS, JSON.stringify(logs));
  }

  // --- NOTES ---
  public static getNotes(businessId: string): InternalNote[] {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTES) || '{}');
    return all[businessId] || [];
  }

  public static addNote(businessId: string, note: InternalNote) {
    const all = JSON.parse(localStorage.getItem(STORAGE_KEYS.NOTES) || '{}');
    const existing = all[businessId] || [];
    all[businessId] = [note, ...existing];
    localStorage.setItem(STORAGE_KEYS.NOTES, JSON.stringify(all));
  }

  // --- SIMULATION ENGINE ---
  public static simulateNextMonth(businessId: string): { score: ScoreRecord; decision: RoutingDecision } {
    const profile = this.getProfile(businessId);
    if (!profile) throw new Error("Profile not found");

    const todayStr = new Date().toISOString().substring(0, 10);
    const category = profile.category;

    // Inject realistic new month transaction batch
    let newTransactions: Transaction[] = [];
    if (category === 'subscription') {
      newTransactions.push(
        { id: `sim-${Date.now()}-1`, business_id: businessId, date: todayStr, description: 'Stripe Payout - Enterprise Expansion Tier', amount: 22400, pending: false, category: 'recurring_revenue' },
        { id: `sim-${Date.now()}-2`, business_id: businessId, date: todayStr, description: 'AWS Infrastructure Scale Surge', amount: -3100, pending: false, category: 'recurring_bill' }
      );
    } else if (category === 'b2b_supplier') {
      newTransactions.push(
        { id: `sim-${Date.now()}-1`, business_id: businessId, date: todayStr, description: 'Invoice #INV-9920 - Lockheed Defense Supply Settlement', amount: 38000, pending: false, category: 'b2b_invoice' },
        { id: `sim-${Date.now()}-2`, business_id: businessId, date: todayStr, description: 'Invoice #INV-9921 - Raytheon Avionics Shipment', amount: 52000, pending: true, category: 'b2b_invoice' }
      );
    } else if (category === 'retail') {
      newTransactions.push(
        { id: `sim-${Date.now()}-1`, business_id: businessId, date: todayStr, description: 'Square POS Retail Surge Daily Settlement', amount: 3950, pending: false, category: 'pos_settlement' },
        { id: `sim-${Date.now()}-2`, business_id: businessId, date: todayStr, description: 'Commercial Lease Rent Payment', amount: -4200, pending: false, category: 'recurring_bill' }
      );
    } else {
      newTransactions.push(
        { id: `sim-${Date.now()}-1`, business_id: businessId, date: todayStr, description: 'Uber Freight Weekly Direct Settlement', amount: 1890, pending: false, category: 'platform_payout' },
        { id: `sim-${Date.now()}-2`, business_id: businessId, date: todayStr, description: 'Commercial Logistics Fuel Card', amount: -280, pending: false, category: 'recurring_bill' }
      );
    }

    this.addTransactions(businessId, newTransactions);
    const score = this.computeAndSaveScore(businessId, category);
    const decision = this.getDecision(businessId)!;

    return { score, decision };
  }
}

// Auto-run init
AppStorage.init();
