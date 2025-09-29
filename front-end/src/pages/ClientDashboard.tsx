// src/pages/ClientDashboard.tsx
import React, { useState, useEffect } from 'react';
import { Client } from '../types';
import { clientApi } from '../services/api'; // or '../api/api' depending on your alias
import ClientList from '../components/ClientList';
import { AlertCircle, RefreshCw } from 'lucide-react';

const ClientDashboard: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadClients = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await clientApi.getClients();
      if (response.success) {
        setClients(response.data);
      } else {
        setError('Failed to load clients');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleEvaluate = async (clientId: string) => {
    try {
      // Persist lastEvaluation to backend (server timestamp)
      const res = await clientApi.lastEvaluateNow(clientId);
      const updatedTime = res.data.lastEvaluation ?? new Date().toISOString();

      // Update UI state immutably
      setClients(prev =>
        prev.map(c => (c.id === clientId ? { ...c, lastEvaluation: updatedTime } : c))
      );
    } catch (err) {
      console.error('Failed to update lastEvaluation', err);
      setError('Failed to mark client as evaluated');
    }
  };

  useEffect(() => {
    loadClients();
  }, []);

  if (error) {
    return (
      <div className="card">
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Clients</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button onClick={loadClients} className="btn-primary flex items-center mx-auto">
            <RefreshCw className="h-4 w-4 mr-2" />
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Client Dashboard</h1>
          <p className="text-gray-600">Evaluate and monitor client credit risk</p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={loadClients}
            disabled={loading}
            className="btn-secondary flex items-center"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                <span className="text-blue-600 font-semibold text-sm">TC</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Clients</p>
              <p className="text-2xl font-semibold text-gray-900">{clients.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                <span className="text-green-600 font-semibold text-sm">EV</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Evaluated</p>
              <p className="text-2xl font-semibold text-gray-900">
                {clients.filter(c => c.lastEvaluation).length}
              </p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">
                <span className="text-amber-600 font-semibold text-sm">PE</span>
              </div>
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Pending</p>
              <p className="text-2xl font-semibold text-gray-900">
                {clients.filter(c => !c.lastEvaluation).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Client List */}
      <ClientList
        clients={clients}
        onEvaluate={handleEvaluate}
        loading={loading}
      />
    </div>
  );
};

export default ClientDashboard
