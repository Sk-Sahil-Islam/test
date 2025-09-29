// src/api/api.ts
import axios, { AxiosError, AxiosRequestConfig } from 'axios';
import { Client, CreditRiskEvaluation, ApiResponse, NewClientFormData, RiskFactor } from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

// Realm identifiers
type Realm = 'user' | 'employee';

// Token storage keys per realm
const TOKEN_KEYS = {
  user: { access: 'accessToken', refresh: 'refreshToken' },
  employee: { access: 'empAccessToken', refresh: 'empRefreshToken' },
} as const;

// Active realm key
const ACTIVE_REALM_KEY = 'activeRealm';

// Token utils
const tokenStore = {
  getRealm(): Realm {
    const r = localStorage.getItem(ACTIVE_REALM_KEY);
    return r === 'employee' ? 'employee' : 'user';
  },
  setRealm(realm: Realm) {
    localStorage.setItem(ACTIVE_REALM_KEY, realm);
  },
  getAccess(realm: Realm) {
    return localStorage.getItem(TOKEN_KEYS[realm].access);
  },
  getRefresh(realm: Realm) {
    return localStorage.getItem(TOKEN_KEYS[realm].refresh);
  },
  setTokens(realm: Realm, accessToken: string, refreshToken: string) {
    localStorage.setItem(TOKEN_KEYS[realm].access, accessToken);
    localStorage.setItem(TOKEN_KEYS[realm].refresh, refreshToken);
  },
  clearTokens(realm?: Realm) {
    if (realm) {
      localStorage.removeItem(TOKEN_KEYS[realm].access);
      localStorage.removeItem(TOKEN_KEYS[realm].refresh);
    } else {
      (['user', 'employee'] as Realm[]).forEach((r) => {
        localStorage.removeItem(TOKEN_KEYS[r].access);
        localStorage.removeItem(TOKEN_KEYS[r].refresh);
      });
    }
  },
};

// Axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: { 'Content-Type': 'application/json' },
});

// Auth header per realm
api.interceptors.request.use((config) => {
  const realm = tokenStore.getRealm();
  const token = tokenStore.getAccess(realm);
  if (token) {
    config.headers = config.headers ?? {};
    (config.headers as any).Authorization = `Bearer ${token}`;
  }
  return config;
});

// Refresh queue
let isRefreshing = false;
let requestQueue: Array<(token: string | null) => void> = [];

const processQueue = (token: string | null) => {
  requestQueue.forEach((cb) => cb(token));
  requestQueue = [];
};

// On 401, refresh realm token pair and retry
api.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as (AxiosRequestConfig & { _retry?: boolean; _realm?: Realm }) | undefined;
    const status = error.response?.status;

    if (!original || status !== 401 || original._retry) {
      return Promise.reject(error);
    }

    original._retry = true;
    const realm: Realm = original._realm || tokenStore.getRealm();

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        requestQueue.push((newToken) => {
          if (!newToken) return reject(error);
          original.headers = original.headers ?? {};
          (original.headers as any).Authorization = `Bearer ${newToken}`;
          resolve(api(original));
        });
      });
    }

    isRefreshing = true;
    try {
      const refreshed = await refreshTokens(realm);
      api.defaults.headers.common['Authorization'] = `Bearer ${refreshed.accessToken}`;
      processQueue(refreshed.accessToken);
      original.headers = original.headers ?? {};
      (original.headers as any).Authorization = `Bearer ${refreshed.accessToken}`;
      return api(original);
    } catch (e) {
      processQueue(null);
      tokenStore.clearTokens(realm);
      return Promise.reject(e);
    } finally {
      isRefreshing = false;
    }
  }
);

// Exported helper to switch realm in UI
export const setActiveRealm = (asEmployee: boolean) => {
  tokenStore.setRealm(asEmployee ? 'employee' : 'user');
};

// ============ Auth API ============

export const authApi = {
  async login(email: string, password: string, isEmployee: boolean): Promise<ApiResponse<{ accessToken: string; refreshToken: string }>> {
    const realm: Realm = isEmployee ? 'employee' : 'user';
    tokenStore.setRealm(realm);

    const path = realm === 'employee' ? '/v1/employee-auth/login' : '/v1/auth/login';
    const res = await api.post(
      path,
      { email, password },
      {
        transformRequest: [(data, headers) => {
          (headers as any)._realm = realm;
          return JSON.stringify(data);
        }],
      } as any
    );

    const { accessToken, refreshToken } = res.data || {};
    tokenStore.setTokens(realm, accessToken, refreshToken);
    return { success: true, data: { accessToken, refreshToken }, message: 'Login successful' };
  },

  async register(email: string, password: string, isEmployee: boolean): Promise<ApiResponse<{ accessToken: string; refreshToken: string }>> {
    const realm: Realm = isEmployee ? 'employee' : 'user';
    tokenStore.setRealm(realm);

    const path = realm === 'employee' ? '/v1/employee-auth/register' : '/v1/auth/register';
    const res = await api.post(path, { email, password });
    const { accessToken, refreshToken } = res.data || {};
    tokenStore.setTokens(realm, accessToken, refreshToken);
    return { success: true, data: { accessToken, refreshToken }, message: 'Register successful' };
  },

  async whoami(): Promise<ApiResponse<any>> {
    const res = await api.get('/v1/auth/whoami');
    return { success: true, data: res.data, message: 'ok' };
  },

  async refresh(isEmployee: boolean): Promise<ApiResponse<{ accessToken: string; refreshToken: string }>> {
    const realm: Realm = isEmployee ? 'employee' : 'user';
    const refreshed = await refreshTokens(realm);
    return { success: true, data: refreshed, message: 'Refresh successful' };
  },

  async logout(): Promise<ApiResponse<null>> {
    const realm = tokenStore.getRealm();
    const refresh = tokenStore.getRefresh(realm);
    if (refresh) {
      const path = realm === 'employee' ? '/v1/employee-auth/logout' : '/v1/auth/logout';
      await api.post(path, { refreshToken: refresh });
    }
    tokenStore.clearTokens(realm);
    return { success: true, data: null, message: 'Logged out' };
  },
};

// Internal: refresh per realm
async function refreshTokens(realm: Realm): Promise<{ accessToken: string; refreshToken: string }> {
  const refresh = tokenStore.getRefresh(realm);
  if (!refresh) throw new Error('No refresh token');
  const path = realm === 'employee' ? '/v1/employee-auth/token/refresh' : '/v1/auth/token/refresh';
  const res = await api.post(path, { refreshToken: refresh }, { headers: { _realm: realm } as any });
  const { accessToken, refreshToken } = res.data || {};
  tokenStore.setTokens(realm, accessToken, refreshToken);
  return { accessToken, refreshToken };
}

// ============ Clients API ============

const mapClient = (doc: any): Client => ({
  id: doc._id ?? doc.id,
  name: doc.name,
  company: doc.company,
  industry: doc.industry,
  location: doc.location,
  ebitda_margin_pct: doc.ebitda_margin_pct,
  ebit_margin_pct: doc.ebit_margin_pct,
  debt_to_equity: doc.debt_to_equity,
  interest_coverage: doc.interest_coverage,
  dscr: doc.dscr,
  current_ratio: doc.current_ratio,
  quick_ratio: doc.quick_ratio,
  revenue_usd_m: doc.revenue_usd_m,
  revenue_cagr_3y_pct: doc.revenue_cagr_3y_pct,
  years_in_operation: doc.years_in_operation,
  governance_score_0_100: doc.governance_score_0_100,
  esg_controversies_3y: doc.esg_controversies_3y,
  country_risk_0_100: doc.country_risk_0_100,
  fx_revenue_pct: doc.fx_revenue_pct,
  collateral_coverage_pct: doc.collateral_coverage_pct,
  payment_incidents_12m: doc.payment_incidents_12m,
  legal_disputes_open: doc.legal_disputes_open,
  lastEvaluation: doc.lastEvaluation,
});

export const clientApi = {
  getClients: async (): Promise<ApiResponse<Client[]>> => {
    const res = await api.get('/v1/clients');
    const data: Client[] = (res.data || []).map(mapClient);
    return { success: true, data, message: 'Clients retrieved successfully' };
  },

  createClient: async (clientData: NewClientFormData): Promise<ApiResponse<Client>> => {
    const res = await api.post('/v1/clients', clientData);
    return { success: true, data: mapClient(res.data), message: 'Client created successfully' };
  },

  updateClient: async (id: string, patch: Partial<NewClientFormData> | any): Promise<ApiResponse<Client>> => {
    const res = await api.patch(`/v1/clients/${id}`, patch);
    return { success: true, data: mapClient(res.data), message: 'Client updated successfully' };
  },

  deleteClient: async (id: string): Promise<ApiResponse<null>> => {
    await api.delete(`/v1/clients/${id}`);
    return { success: true, data: null, message: 'Client deleted successfully' };
  },

  // Set lastEvaluation to server time
  lastEvaluateNow: async (id: string): Promise<ApiResponse<Client>> => {
    const res = await api.patch(`/v1/clients/${id}/last-evaluation`);
    return { success: true, data: mapClient(res.data), message: 'Last evaluation updated' };
  },

  // Evaluate credit risk via ML service; return final_evaluation only
  evaluateCreditRisk: async (clientId: string): Promise<ApiResponse<CreditRiskEvaluation>> => {
    // 1) Fetch client for ML payload
    const clientRes = await api.get(`/v1/clients/${clientId}`);
    const client = mapClient(clientRes.data);

    // 2) Call ML backend directly
    const mlRes = await axios.post('http://localhost:5000/predict_risk', {
      ebitda_margin_pct: client.ebitda_margin_pct,
      ebit_margin_pct: client.ebit_margin_pct,
      debt_to_equity: client.debt_to_equity,
      interest_coverage: client.interest_coverage,
      dscr: client.dscr,
      current_ratio: client.current_ratio,
      quick_ratio: client.quick_ratio,
      revenue_usd_m: client.revenue_usd_m,
      revenue_cagr_3y_pct: client.revenue_cagr_3y_pct,
      years_in_operation: client.years_in_operation,
      governance_score_0_100: client.governance_score_0_100,
      esg_controversies_3y: client.esg_controversies_3y,
      country_risk_0_100: client.country_risk_0_100,
      fx_revenue_pct: client.fx_revenue_pct,
      collateral_coverage_pct: client.collateral_coverage_pct,
      payment_incidents_12m: client.payment_incidents_12m,
      legal_disputes_open: client.legal_disputes_open,
    });

    const result = mlRes.data as {
      factors?: Array<{ evaluation: string; factor: string }>;
      final_evaluation: 'Low' | 'Medium' | 'High';
      summary?: string;
    };

    // 3) Only return riskLevel from final_evaluation
    const evaluation: CreditRiskEvaluation = {
      clientId: client.id,
      clientName: client.name,
      riskLevel: result.final_evaluation,
      riskScore: 0,
      factors: [],
      evaluatedAt: new Date().toISOString(),
      recommendation: result.summary ?? '',
    };

    return { success: true, data: evaluation, message: 'Risk evaluation completed' };
  },
};

export default api;
