import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase/client';
import { useAllLessons } from '../../hooks/api/useAllLessons';
import { AdminHeader } from './common/AdminHeader';
import { LoadingSpinner } from './common/LoadingSpinner';
import { ErrorMessage } from './common/ErrorMessage';
import { SuccessMessage } from './common/SuccessMessage';

export function StatsManager() {
  const [sortBy, setSortBy] = useState('listens');
  const [sortOrder, setSortOrder] = useState('desc');
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const queryClient = useQueryClient();

  const { lessons = [], isLoading: lessonsLoading } = useAllLessons();

  const { data: allStats = [], isLoading: statsLoading, error } = useQuery({
    queryKey: ['allLessonStats'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lesson_stats')
        .select('lesson_id, listens, pdf_downloads')
        .limit(10000);
      if (error) throw error;
      return data || [];
    },
    staleTime: 0,
    gcTime: 0,
  });

  const { data: totals = { listens: 0, pdf_downloads: 0 }, isLoading: totalsLoading } = useQuery({
    queryKey: ['lessonStatsTotals'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_lesson_stats_totals');
      if (error) {
        // fallback: sum client-side from allStats if RPC not available
        return null;
      }
      return data?.[0] ?? null;
    },
    staleTime: 0,
    gcTime: 0,
  });

  const statsMap = React.useMemo(() => {
    const map = {};
    allStats.forEach(s => {
      map[s.lesson_id] = {
        listens: s.listens || 0,
        pdf_downloads: s.pdf_downloads || 0,
      };
    });
    return map;
  }, [allStats]);

  const resetStats = useMutation({
    mutationFn: async (lessonId) => {
      const { error } = await supabase
        .from('lesson_stats')
        .update({ listens: 0, pdf_downloads: 0 })
        .eq('lesson_id', lessonId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['allLessonStats'] });
      queryClient.invalidateQueries({ queryKey: ['lessonStatsTotals'] });
      setSuccessMessage('Statistiques réinitialisées avec succès');
    },
    onError: (e) => setErrorMessage(e.message || 'Erreur lors de la réinitialisation'),
  });

  const sortedLessons = React.useMemo(() => {
    if (!lessons?.length) return [];
    return [...lessons].sort((a, b) => {
      const sa = statsMap[a.id] || {};
      const sb = statsMap[b.id] || {};
      const diff = (sb[sortBy] || 0) - (sa[sortBy] || 0);
      return sortOrder === 'desc' ? diff : -diff;
    });
  }, [lessons, statsMap, sortBy, sortOrder]);

  const clientTotals = React.useMemo(() =>
    allStats.reduce((acc, s) => ({
      listens: acc.listens + (s.listens || 0),
      pdf_downloads: acc.pdf_downloads + (s.pdf_downloads || 0),
    }), { listens: 0, pdf_downloads: 0 }),
  [allStats]);

  const displayTotals = totals
    ? { listens: Number(totals.total_listens ?? 0), pdf_downloads: Number(totals.total_pdf_downloads ?? 0) }
    : clientTotals;

  const handleSort = (col) => {
    if (sortBy === col) setSortOrder(o => o === 'desc' ? 'asc' : 'desc');
    else { setSortBy(col); setSortOrder('desc'); }
  };

  const handleReset = async (lessonId) => {
    if (window.confirm('Réinitialiser les statistiques de ce cours ?')) {
      await resetStats.mutateAsync(lessonId);
    }
  };

  if (lessonsLoading || statsLoading) return <LoadingSpinner />;

  return (
    <AdminHeader title="Statistiques des cours">
      <ErrorMessage error={error || errorMessage} />
      <SuccessMessage message={successMessage} />

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-blue-50 p-4 rounded-lg">
          <div className="text-blue-800 text-sm font-medium">Total écoutes</div>
          <div className="text-2xl font-bold text-blue-900">{displayTotals.listens.toLocaleString('fr-FR')}</div>
        </div>
        <div className="bg-orange-50 p-4 rounded-lg">
          <div className="text-orange-800 text-sm font-medium">Total PDF ouverts</div>
          <div className="text-2xl font-bold text-orange-900">{displayTotals.pdf_downloads.toLocaleString('fr-FR')}</div>
        </div>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cours</th>
              {[
                { key: 'listens', label: 'Écoutes' },
                { key: 'pdf_downloads', label: 'PDF ouverts' },
              ].map(col => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase cursor-pointer hover:bg-gray-100"
                  onClick={() => handleSort(col.key)}
                >
                  {col.label} {sortBy === col.key && (sortOrder === 'desc' ? '↓' : '↑')}
                </th>
              ))}
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedLessons.length === 0 ? (
              <tr>
                <td colSpan="4" className="px-6 py-4 text-center text-sm text-gray-500">Aucun cours trouvé</td>
              </tr>
            ) : sortedLessons.map(lesson => {
              const s = statsMap[lesson.id] || {};
              return (
                <tr key={lesson.id} className="hover:bg-gray-50">
                  <td className="px-4 py-4">
                    <div className="text-sm font-medium text-gray-900">{lesson.name}</div>
                    <div className="text-xs text-gray-400">{lesson.id}</div>
                  </td>
                  <td className="px-4 py-4 text-sm font-medium text-gray-900">{s.listens || 0}</td>
                  <td className="px-4 py-4 text-sm font-medium text-gray-900">{s.pdf_downloads || 0}</td>
                  <td className="px-4 py-4">
                    <button
                      onClick={() => handleReset(lesson.id)}
                      disabled={resetStats.isPending}
                      className="text-red-600 hover:text-red-800 text-sm disabled:text-gray-400"
                    >
                      Réinitialiser
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-6 bg-blue-50 border border-blue-200 rounded-md p-4">
        <h4 className="text-sm font-medium text-blue-800 mb-2">Informations</h4>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>• Écoutes : premier clic Play sur le lecteur audio</li>
          <li>• PDF ouverts : premier affichage du PDF dans la page cours</li>
          <li>• {lessons.length} cours — {allStats.length} avec statistiques enregistrées</li>
        </ul>
      </div>
    </AdminHeader>
  );
}
