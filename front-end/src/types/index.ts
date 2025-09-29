export interface Client {
  id: string;
  name: string;
  company: string;
  industry: string;
  location: string;
  lastEvaluation?: string;
  // Financial metrics
  ebitda_margin_pct?: number;
  ebit_margin_pct?: number;
  debt_to_equity?: number;
  interest_coverage?: number;
  dscr?: number;
  current_ratio?: number;
  quick_ratio?: number;
  revenue_usd_m?: number;
  revenue_cagr_3y_pct?: number;
  years_in_operation?: number;
  governance_score_0_100?: number;
  esg_controversies_3y?: number;
  country_risk_0_100?: number;
  fx_revenue_pct?: number;
  collateral_coverage_pct?: number;
  payment_incidents_12m?: number;
  legal_disputes_open?: number;
}

export interface CreditRiskEvaluation {
  clientId: string;
  clientName: string;
  riskLevel: 'Low' | 'Medium' | 'High';
  riskScore: number; // 0-100
  factors: RiskFactor[];
  evaluatedAt: string;
  recommendation: string;
}

export interface RiskFactor {
  name: string;
  impact: 'Positive' | 'Negative' | 'Neutral';
  weight: number;
  description: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface NewClientFormData {
  name: string;
  company: string;
  industry: string;
  location: string;
  ebitda_margin_pct: number;
  ebit_margin_pct: number;
  debt_to_equity: number;
  interest_coverage: number;
  dscr: number;
  current_ratio: number;
  quick_ratio: number;
  revenue_usd_m: number;
  revenue_cagr_3y_pct: number;
  years_in_operation: number;
  governance_score_0_100: number;
  esg_controversies_3y: number;
  country_risk_0_100: number;
  fx_revenue_pct: number;
  collateral_coverage_pct: number;
  payment_incidents_12m: number;
  legal_disputes_open: number;
}
