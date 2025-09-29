import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CreditRiskEvaluation } from '../types';
import { clientApi } from '../services/api';
import CreditRiskGauge from '../components/CreditRiskGauge';
import RiskFactors from '../components/RiskFactors';
import LoadingSpinner from '../components/LoadingSpinner';
import { ArrowLeft, Download, Share, RefreshCw, AlertCircle, User, Building2, Calendar } from 'lucide-react';
import { formatDateTime } from '../utils/helpers';

const GaugeResult: React.FC = () => {
  const { clientId } = useParams<{ clientId: string }>();
  const navigate = useNavigate();
  const [evaluation, setEvaluation] = useState<CreditRiskEvaluation | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadEvaluation = async () => {
    if (!clientId) return;

    try {
      setLoading(true);
      setError(null);
      const response = await clientApi.evaluateCreditRisk(clientId);
      if (response.success) {
        setEvaluation(response.data);
      } else {
        setError('Failed to evaluate credit risk');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during evaluation');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadEvaluation();
  }, [clientId]);

  const handleBack = () => {
    navigate('/dashboard');
  };

  const handleDownload = () => {
    // In a real app, this would generate and download a PDF report
    console.log('Downloading evaluation report...');
  };

  const handleShare = () => {
    // In a real app, this would share the evaluation results
    console.log('Sharing evaluation results...');
  };

  if (loading) {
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
              <h1 className="text-2xl font-bold text-gray-900">Credit Risk Evaluation</h1>
              <p className="text-gray-600">Analyzing client credit risk...</p>
            </div>
          </div>
        </div>

        {/* Loading State */}
        <div className="card">
          <LoadingSpinner 
            size="lg" 
            text="Evaluating Credit Risk - Please wait while we analyze the client's credit profile..."
            className="py-12"
          />
        </div>
      </div>
    );
  }

  if (error) {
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
              <h1 className="text-2xl font-bold text-gray-900">Credit Risk Evaluation</h1>
              <p className="text-gray-600">Error occurred during evaluation</p>
            </div>
          </div>
        </div>

        {/* Error State */}
        <div className="card">
          <div className="text-center py-12">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Evaluation Failed</h3>
            <p className="text-gray-600 mb-4">{error}</p>
            <button onClick={loadEvaluation} className="btn-primary flex items-center mx-auto">
              <RefreshCw className="h-4 w-4 mr-2" />
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!evaluation) {
    return null;
  }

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
            <h1 className="text-2xl font-bold text-gray-900">Credit Risk Evaluation</h1>
            <p className="text-gray-600">Detailed analysis for {evaluation.clientName}</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button onClick={handleDownload} className="btn-secondary flex items-center">
            <Download className="h-4 w-4 mr-2" />
            Download
          </button>
          <button onClick={handleShare} className="btn-secondary flex items-center">
            <Share className="h-4 w-4 mr-2" />
            Share
          </button>
        </div>
      </div>

      {/* Client Info */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Client Information</h3>
          <div className="flex items-center text-sm text-gray-500">
            <Calendar className="h-4 w-4 mr-1" />
            Evaluated on {formatDateTime(evaluation.evaluatedAt)}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex items-center space-x-3">
            <User className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-500">Client Name</p>
              <p className="font-medium text-gray-900">{evaluation.clientName}</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <Building2 className="h-5 w-5 text-gray-400" />
            <div>
              <p className="text-sm text-gray-500">Client ID</p>
              <p className="font-medium text-gray-900">{evaluation.clientId}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Gauge Visualization */}
      <div className="card">
        <div className="text-center">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Credit Risk Assessment</h3>
          <CreditRiskGauge evaluation={evaluation} size={400} />
        </div>
      </div>

      {/* Recommendation
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recommendation</h3>
        <div className={`p-4 rounded-lg border-l-4 ${
          evaluation.riskLevel === 'Low' ? 'bg-green-50 border-green-400' :
          evaluation.riskLevel === 'Medium' ? 'bg-amber-50 border-amber-400' :
          'bg-red-50 border-red-400'
        }`}>
          <p className="text-gray-700">{evaluation.recommendation}</p>
        </div>
      </div> */}

      {/* Risk Factors */}
      {/* <RiskFactors factors={evaluation.factors} /> */}
    </div>
  );
};

export default GaugeResult;
