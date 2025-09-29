import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Building2, MapPin, Calendar, ArrowRight } from 'lucide-react';
import { Client } from '../types';
import { formatDate } from '../utils/helpers';

interface ClientListProps {
  clients: Client[];
  onEvaluate: (clientId: string) => void;
  loading?: boolean;
}

const ClientList: React.FC<ClientListProps> = ({ clients, onEvaluate, loading = false }) => {
  const navigate = useNavigate();

  const handleEvaluate = (client: Client) => {
    onEvaluate(client.id);
    navigate(`/evaluation/${client.id}`);
  };


  if (loading) {
    return (
      <div className="card">
        <div className="animate-pulse">
          <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-8 bg-gray-200 rounded w-20"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Client List</h3>
          <p className="text-sm text-gray-500">Click Evaluate to assess credit risk</p>
        </div>
        <div className="flex items-center text-sm text-gray-500">
          <User className="h-4 w-4 mr-1" />
          {clients.length} clients
        </div>
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="table-header px-6 py-3 text-left">Client</th>
              <th className="table-header px-6 py-3 text-left">Company</th>
              <th className="table-header px-6 py-3 text-left">Industry</th>
              <th className="table-header px-6 py-3 text-left">Last Evaluation</th>
              <th className="table-header px-6 py-3 text-left">Action</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {clients.map((client) => (
              <tr key={client.id} className="hover:bg-gray-50 transition-colors duration-150">
                <td className="table-cell">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                      <User className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{client.name}</div>
                      <div className="text-sm text-gray-500 flex items-center">
                        <MapPin className="h-3 w-3 mr-1" />
                        {client.location}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="table-cell">
                  <div className="flex items-center">
                    <Building2 className="h-4 w-4 text-gray-400 mr-2" />
                    {client.company}
                  </div>
                </td>
                <td className="table-cell">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    {client.industry}
                  </span>
                </td>
                <td className="table-cell">
                  <div className="flex items-center">
                    <Calendar className="h-4 w-4 text-gray-400 mr-2" />
                    {client.lastEvaluation ? formatDate(client.lastEvaluation) : 'Never'}
                  </div>
                </td>
                <td className="table-cell">
                  <button
                    onClick={() => handleEvaluate(client)}
                    className="btn-primary flex items-center"
                  >
                    Evaluate
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-4">
        {clients.map((client) => (
          <div key={client.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center">
                <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                  <User className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <div className="font-medium text-gray-900">{client.name}</div>
                  <div className="text-sm text-gray-500">{client.company}</div>
                </div>
              </div>
              <button
                onClick={() => handleEvaluate(client)}
                className="btn-primary flex items-center text-sm"
              >
                Evaluate
                <ArrowRight className="ml-1 h-3 w-3" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <span className="text-gray-500">Industry:</span>
                <div className="font-medium">{client.industry}</div>
              </div>
              <div>
                <span className="text-gray-500">Location:</span>
                <div className="font-medium flex items-center">
                  <MapPin className="h-3 w-3 mr-1" />
                  {client.location}
                </div>
              </div>
              <div className="col-span-2">
                <span className="text-gray-500">Last Evaluation:</span>
                <div className="font-medium flex items-center">
                  <Calendar className="h-3 w-3 mr-1" />
                  {client.lastEvaluation ? formatDate(client.lastEvaluation) : 'Never'}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ClientList;
