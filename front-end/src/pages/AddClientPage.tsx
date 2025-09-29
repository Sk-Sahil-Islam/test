import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, User, TrendingUp, Shield } from 'lucide-react';
import { NewClientFormData } from '../types';
import { clientApi } from '../services/api';

const AddClientPage: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<NewClientFormData>({
    name: '',
    company: '',
    industry: '',
    location: '',
    ebitda_margin_pct: 0,
    ebit_margin_pct: 0,
    debt_to_equity: 0,
    interest_coverage: 0,
    dscr: 0,
    current_ratio: 0,
    quick_ratio: 0,
    revenue_usd_m: 0,
    revenue_cagr_3y_pct: 0,
    years_in_operation: 0,
    governance_score_0_100: 0,
    esg_controversies_3y: 0,
    country_risk_0_100: 0,
    fx_revenue_pct: 0,
    collateral_coverage_pct: 0,
    payment_incidents_12m: 0,
    legal_disputes_open: 0,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const handleInputChange = (field: keyof NewClientFormData, value: string | number) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Required fields validation
    if (!formData.name.trim()) newErrors.name = 'Name is required';
    if (!formData.company.trim()) newErrors.company = 'Company is required';
    if (!formData.industry.trim()) newErrors.industry = 'Industry is required';
    if (!formData.location.trim()) newErrors.location = 'Location is required';

    // Numeric validations
    if (formData.governance_score_0_100 < 0 || formData.governance_score_0_100 > 100) {
      newErrors.governance_score_0_100 = 'Governance score must be between 0-100';
    }
    if (formData.country_risk_0_100 < 0 || formData.country_risk_0_100 > 100) {
      newErrors.country_risk_0_100 = 'Country risk must be between 0-100';
    }
    if (formData.fx_revenue_pct < 0 || formData.fx_revenue_pct > 100) {
      newErrors.fx_revenue_pct = 'FX revenue percentage must be between 0-100';
    }
    if (formData.collateral_coverage_pct < 0 || formData.collateral_coverage_pct > 100) {
      newErrors.collateral_coverage_pct = 'Collateral coverage must be between 0-100';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!validateForm()) return;
  setSaving(true);
  try {
    await clientApi.createClient(formData);
    navigate('/'); // or navigate to the detail page
  } catch (err: any) {
    // Show API errors
    console.error('Create client failed', err);
    alert(err?.response?.data?.message || 'Failed to create client');
  } finally {
    setSaving(false);
  }
};

  const handleBack = () => {
    navigate('/');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={handleBack}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Client Information Form</h1>
            <p className="text-gray-600">Please fill in your company details and financial metrics for credit risk evaluation</p>
          </div>
        </div>
      </div>

      {/* Form */}
      <div className="card">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <User className="h-5 w-5 mr-2 text-blue-600" />
              Basic Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Client Name *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter client name"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Company *
                </label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => handleInputChange('company', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.company ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter company name"
                />
                {errors.company && <p className="text-red-500 text-xs mt-1">{errors.company}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Industry *
                </label>
                <select
                  value={formData.industry}
                  onChange={(e) => handleInputChange('industry', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.industry ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="">Select industry</option>
                  <option value="Technology">Technology</option>
                  <option value="Manufacturing">Manufacturing</option>
                  <option value="Retail">Retail</option>
                  <option value="Financial Services">Financial Services</option>
                  <option value="Healthcare">Healthcare</option>
                  <option value="Energy">Energy</option>
                  <option value="Real Estate">Real Estate</option>
                  <option value="Other">Other</option>
                </select>
                {errors.industry && <p className="text-red-500 text-xs mt-1">{errors.industry}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location *
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.location ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter location (e.g., New York, NY)"
                />
                {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
              </div>
            </div>
          </div>

          {/* Financial Metrics */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <TrendingUp className="h-5 w-5 mr-2 text-green-600" />
              Financial Metrics
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  EBITDA Margin (%)
                </label>
                <input
                  type="number"
                  value={formData.ebitda_margin_pct}
                  onChange={(e) => handleInputChange('ebitda_margin_pct', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.0"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  EBIT Margin (%)
                </label>
                <input
                  type="number"
                  value={formData.ebit_margin_pct}
                  onChange={(e) => handleInputChange('ebit_margin_pct', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.0"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Debt to Equity
                </label>
                <input
                  type="number"
                  value={formData.debt_to_equity}
                  onChange={(e) => handleInputChange('debt_to_equity', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.0"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Interest Coverage
                </label>
                <input
                  type="number"
                  value={formData.interest_coverage}
                  onChange={(e) => handleInputChange('interest_coverage', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.0"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  DSCR
                </label>
                <input
                  type="number"
                  value={formData.dscr}
                  onChange={(e) => handleInputChange('dscr', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.0"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Current Ratio
                </label>
                <input
                  type="number"
                  value={formData.current_ratio}
                  onChange={(e) => handleInputChange('current_ratio', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.0"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Quick Ratio
                </label>
                <input
                  type="number"
                  value={formData.quick_ratio}
                  onChange={(e) => handleInputChange('quick_ratio', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.0"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Revenue (USD Million)
                </label>
                <input
                  type="number"
                  value={formData.revenue_usd_m}
                  onChange={(e) => handleInputChange('revenue_usd_m', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.0"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Revenue CAGR 3Y (%)
                </label>
                <input
                  type="number"
                  value={formData.revenue_cagr_3y_pct}
                  onChange={(e) => handleInputChange('revenue_cagr_3y_pct', parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0.0"
                  step="0.1"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Years in Operation
                </label>
                <input
                  type="number"
                  value={formData.years_in_operation}
                  onChange={(e) => handleInputChange('years_in_operation', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Risk & Governance */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-gray-900 flex items-center">
              <Shield className="h-5 w-5 mr-2 text-purple-600" />
              Risk & Governance
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Governance Score (0-100)
                </label>
                <input
                  type="number"
                  value={formData.governance_score_0_100}
                  onChange={(e) => handleInputChange('governance_score_0_100', parseInt(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.governance_score_0_100 ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0"
                  min="0"
                  max="100"
                />
                {errors.governance_score_0_100 && <p className="text-red-500 text-xs mt-1">{errors.governance_score_0_100}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  ESG Controversies (3Y)
                </label>
                <input
                  type="number"
                  value={formData.esg_controversies_3y}
                  onChange={(e) => handleInputChange('esg_controversies_3y', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Country Risk (0-100)
                </label>
                <input
                  type="number"
                  value={formData.country_risk_0_100}
                  onChange={(e) => handleInputChange('country_risk_0_100', parseInt(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.country_risk_0_100 ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0"
                  min="0"
                  max="100"
                />
                {errors.country_risk_0_100 && <p className="text-red-500 text-xs mt-1">{errors.country_risk_0_100}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  FX Revenue (%)
                </label>
                <input
                  type="number"
                  value={formData.fx_revenue_pct}
                  onChange={(e) => handleInputChange('fx_revenue_pct', parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.fx_revenue_pct ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.0"
                  min="0"
                  max="100"
                  step="0.1"
                />
                {errors.fx_revenue_pct && <p className="text-red-500 text-xs mt-1">{errors.fx_revenue_pct}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Collateral Coverage (%)
                </label>
                <input
                  type="number"
                  value={formData.collateral_coverage_pct}
                  onChange={(e) => handleInputChange('collateral_coverage_pct', parseFloat(e.target.value) || 0)}
                  className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.collateral_coverage_pct ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="0.0"
                  min="0"
                  max="100"
                  step="0.1"
                />
                {errors.collateral_coverage_pct && <p className="text-red-500 text-xs mt-1">{errors.collateral_coverage_pct}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Payment Incidents (12M)
                </label>
                <input
                  type="number"
                  value={formData.payment_incidents_12m}
                  onChange={(e) => handleInputChange('payment_incidents_12m', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                  min="0"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Legal Disputes Open
                </label>
                <input
                  type="number"
                  value={formData.legal_disputes_open}
                  onChange={(e) => handleInputChange('legal_disputes_open', parseInt(e.target.value) || 0)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleBack}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="btn-primary flex items-center"
            >
              {saving ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Submit Information
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddClientPage;
