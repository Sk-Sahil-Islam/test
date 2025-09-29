import React, { useEffect, useState } from 'react';
import { TrendingUp, TrendingDown, Minus, AlertCircle } from 'lucide-react';
import { clientApi } from '../services/api'; // or '../api/api'

interface Props {
  clientId: string;
}

const RiskFactors: React.FC<Props> = ({ clientId }) => {
  const [factors, setFactors] = useState<Array<{ factor: string; evaluation: 'Low'|'Medium'|'High' }>>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        setErr(null);
        const f = await clientApi.getFactorEvaluations(clientId);
        if (!cancelled) setFactors(f);
      } catch (e: any) {
        if (!cancelled) setErr(e?.message || 'Failed to load factor evaluations');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [clientId]);

  const items = factors.map(f => ({ name: f.factor, evaluation: f.evaluation }));

  const getIcon = (evaluation: string) =>
    evaluation === 'Low' ? <TrendingUp className="h-4 w-4 text-green-500" /> :
    evaluation === 'High' ? <TrendingDown className="h-4 w-4 text-red-500" /> :
    <Minus className="h-4 w-4 text-gray-500" />;

  const cardColor = (evaluation: string) =>
    evaluation === 'Low' ? 'bg-green-50 border-green-200' :
    evaluation === 'High' ? 'bg-red-50 border-red-200' :
    'bg-amber-50 border-amber-200';

  const evalTextColor = (evaluation: string) =>
    evaluation === 'Low' ? 'text-green-700' :
    evaluation === 'High' ? 'text-red-700' :
    'text-amber-700';

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Risk Factors Analysis</h3>
          <p className="text-sm text-gray-500">Individual factor evaluations</p>
        </div>
        <div className="flex items-center text-sm text-gray-500">
          <AlertCircle className="h-4 w-4 mr-1" />
          {items.length} factors
        </div>
      </div>

      {loading ? (
        <div className="p-6 text-center text-sm text-gray-600">Loading factor evaluations…</div>
      ) : err ? (
        <div className="p-6 text-center text-sm text-red-600">{err}</div>
      ) : !items.length ? (
        <div className="p-6 text-center text-sm text-gray-600">No factor details available.</div>
      ) : (
        <div className="space-y-4">
          {items.map((f, idx) => (
            <div key={idx} className={`p-4 rounded-lg border ${cardColor(f.evaluation)}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  {getIcon(f.evaluation)}
                  <h4 className="font-medium text-gray-900">{f.name}</h4>
                </div>
                <span className={`text-sm font-medium ${evalTextColor(f.evaluation)}`}>{f.evaluation}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RiskFactors;
