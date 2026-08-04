import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';
import { AdminHeader } from './common/AdminHeader';
import { LoadingSpinner } from './common/LoadingSpinner';
import { ErrorMessage } from './common/ErrorMessage';
import { SuccessMessage } from './common/SuccessMessage';
import { format } from 'date-fns';

export function ErrorReportManager() {
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const queryClient = useQueryClient();

  // Fetch error reports
  const { data: reports = [], isLoading } = useQuery({
    queryKey: ['errorReports'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('error_reports')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data || [];
    }
  });

  // Update report status mutation
  const updateStatus = useMutation({
    mutationFn: async ({ id, status }) => {
      const updates = {
        status,
        resolved_at: status === 'resolved' ? new Date().toISOString() : null
      };
      
      const { error } = await supabase
        .from('error_reports')
        .update(updates)
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['errorReports']);
      setSuccessMessage('Statut mis à jour avec succès');
    },
    onError: (error) => {
      setErrorMessage(error.message || 'Erreur lors de la mise à jour du statut');
    }
  });

  // Delete report mutation
  const deleteReport = useMutation({
    mutationFn: async (id) => {
      const { error } = await supabase
        .from('error_reports')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['errorReports']);
      setSuccessMessage('Rapport supprimé avec succès');
    },
    onError: (error) => {
      setErrorMessage(error.message || 'Erreur lors de la suppression du rapport');
    }
  });

  const handleStatusChange = async (id, status) => {
    try {
      await updateStatus.mutateAsync({ id, status });
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Êtes-vous sûr de vouloir supprimer ce rapport ?')) {
      try {
        await deleteReport.mutateAsync(id);
      } catch (error) {
        console.error('Error deleting report:', error);
      }
    }
  };

  if (isLoading) return <LoadingSpinner />;

  return (
    <AdminHeader title="Gérer les rapports d'erreurs">
      <ErrorMessage error={errorMessage} />
      <SuccessMessage message={successMessage} />
      
      <div className="mt-6">
        <div className="flex flex-col">
          <div className="-my-2 overflow-x-auto sm:-mx-6 lg:-mx-8">
            <div className="py-2 align-middle inline-block min-w-full sm:px-6 lg:px-8">
              <div className="shadow overflow-hidden border-b border-gray-200 sm:rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Utilisateur
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Type
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Statut
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {reports.length === 0 ? (
                      <tr>
                        <td colSpan="6" className="px-6 py-4 text-center text-sm text-gray-500">
                          Aucun rapport d'erreur
                        </td>
                      </tr>
                    ) : (
                      reports.map((report) => (
                        <tr key={report.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {format(new Date(report.created_at), 'dd/MM/yyyy HH:mm')}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">{report.user_email}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              report.error_type === 'audio' ? 'bg-blue-100 text-blue-800' :
                              report.error_type === 'text' ? 'bg-green-100 text-green-800' :
                              report.error_type === 'pdf' ? 'bg-yellow-100 text-yellow-800' :
                              report.error_type === 'ui' ? 'bg-purple-100 text-purple-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {report.error_type}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="text-sm text-gray-900">{report.description}</div>
                            {report.context && (
                              <details className="mt-1">
                                <summary className="text-xs text-blue-600 cursor-pointer">
                                  Voir le contexte
                                </summary>
                                <div className="mt-2 text-xs text-gray-500 bg-gray-50 p-2 rounded">
                                  <p>URL: {report.context.url}</p>
                                  {report.context.lessonId && (
                                    <p>Leçon: {report.context.lessonId}</p>
                                  )}
                                </div>
                              </details>
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                              report.status === 'new' ? 'bg-red-100 text-red-800' :
                              report.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                              report.status === 'resolved' ? 'bg-green-100 text-green-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {report.status === 'new' ? 'Nouveau' :
                               report.status === 'in_progress' ? 'En cours' :
                               report.status === 'resolved' ? 'Résolu' : report.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                            <div className="flex space-x-2">
                              <select
                                value={report.status}
                                onChange={(e) => handleStatusChange(report.id, e.target.value)}
                                className="text-sm border-gray-300 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                              >
                                <option value="new">Nouveau</option>
                                <option value="in_progress">En cours</option>
                                <option value="resolved">Résolu</option>
                              </select>
                              <button
                                onClick={() => handleDelete(report.id)}
                                className="text-red-600 hover:text-red-900"
                              >
                                Supprimer
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </AdminHeader>
  );
}