import React, { useState } from 'react';
import { LessonClaimItem } from './LessonClaimItem';
import { sortLessons } from '../../utils/lessonSortingUtils';
import { useBulkAssignLessons } from '../../hooks/useBulkAssignLessons';
import { useAuth } from '../../lib/auth/AuthContext';
import { ClipboardDocumentCheckIcon, XMarkIcon, CheckIcon } from '@heroicons/react/24/outline';
import { MemberAutocomplete } from './MemberAutocomplete';
import toast from 'react-hot-toast';

export function LessonClaimList({ lessons = [], group, groupId }) {
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkMemberName, setBulkMemberName] = useState('');
  const [bulkMemberPhone, setBulkMemberPhone] = useState('');
  const [bulkMemberUserId, setBulkMemberUserId] = useState(null);
  const { bulkAssign, isBulkAssigning } = useBulkAssignLessons(groupId);
  const { user } = useAuth();

  if (!lessons?.length) {
    return (
      <div className="text-center py-12">
        <div className="inline-block w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <svg className="w-8 h-8 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
          </svg>
        </div>
        <p className="text-gray-600 font-medium">Aucun cours disponible</p>
        <p className="text-gray-500 text-sm mt-1">Ce livre ne contient pas encore de cours</p>
      </div>
    );
  }

  const sortedLessons = sortLessons(lessons);

  const total = sortedLessons.length;
  let claimed = 0;
  let done = 0;

  if (group?.lesson_progress) {
    sortedLessons.forEach(lesson => {
      const progressForLesson = group.lesson_progress[lesson.id] || [];
      if (progressForLesson.length > 0) {
        claimed++;
        const hasCompleted = progressForLesson.some(progress =>
          progress.completed_at !== null && progress.completed_at !== undefined
        );
        if (hasCompleted) done++;
      }
    });
  }

  const toggleSelect = (lessonId, checked) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (checked) next.add(lessonId);
      else next.delete(lessonId);
      return next;
    });
  };

  const selectAll = () => setSelectedIds(new Set(sortedLessons.map(l => l.id)));
  const selectNone = () => setSelectedIds(new Set());

  const handleBulkAssign = async (action) => {
    if (!bulkMemberName.trim()) {
      toast.error('Veuillez choisir un membre');
      return;
    }
    if (selectedIds.size === 0) {
      toast.error('Veuillez sélectionner au moins un cours');
      return;
    }
    try {
      await bulkAssign({
        lessonIds: [...selectedIds],
        memberName: bulkMemberName.trim(),
        memberPhone: bulkMemberPhone.trim(),
        memberUserId: bulkMemberUserId,
        action,
      });
      toast.success(
        action === 'assign'
          ? `${selectedIds.size} cours assignés à ${bulkMemberName}`
          : `${selectedIds.size} cours désassignés de ${bulkMemberName}`
      );
      setSelectedIds(new Set());
      setBulkMemberName('');
      setBulkMemberPhone('');
      setBulkMemberUserId(null);
    } catch (err) {
      toast.error(err.message || 'Une erreur est survenue');
    }
  };

  const enterBulkMode = () => {
    setBulkMode(true);
    if (user?.name) setBulkMemberName(user.name);
  };

  const exitBulkMode = () => {
    setBulkMode(false);
    setSelectedIds(new Set());
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl border border-green-200/50 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-500 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-green-700">{done}</p>
              <p className="text-xs text-green-600 font-medium">Terminé{done !== 1 ? 's' : ''}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border border-blue-200/50 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-blue-700">{claimed}</p>
              <p className="text-xs text-blue-600 font-medium">Pris</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl border border-gray-200/50 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-500 rounded-lg flex items-center justify-center shadow-md">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
              </svg>
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-700">{total}</p>
              <p className="text-xs text-gray-600 font-medium">Total</p>
            </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="bg-white rounded-xl border border-gray-200/50 p-4 shadow-sm">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Progression du groupe</span>
          <span className="text-sm font-bold text-blue-600">{Math.round((done / total) * 100)}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden shadow-inner">
          <div
            className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-500 shadow-sm"
            style={{ width: `${(done / total) * 100}%` }}
          />
        </div>
      </div>

      {/* Bulk Mode Toggle */}
      <div className="flex items-center justify-between gap-3 flex-wrap">
        {!bulkMode ? (
          <button
            onClick={enterBulkMode}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 transition-colors"
          >
            <ClipboardDocumentCheckIcon className="w-5 h-5" />
            Affectation en masse
          </button>
        ) : (
          <div className="w-full space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <span className="text-sm font-semibold text-gray-700">
                  {selectedIds.size} cours sélectionné{selectedIds.size !== 1 ? 's' : ''}
                </span>
                <button onClick={selectAll} className="text-xs text-blue-600 hover:underline">
                  Tout sélectionner
                </button>
                <button onClick={selectNone} className="text-xs text-gray-500 hover:underline">
                  Tout désélectionner
                </button>
              </div>
              <button
                onClick={exitBulkMode}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                <XMarkIcon className="w-4 h-4" />
                Quitter
              </button>
            </div>

            <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Membre
                </label>
                <MemberAutocomplete
                  members={group?.members || []}
                  value={bulkMemberName}
                  onChange={setBulkMemberName}
                  onSelect={(member) => {
                    setBulkMemberName(member.name);
                    setBulkMemberPhone(member.phone || '');
                    setBulkMemberUserId(member.isRegisteredUser ? member.id : null);
                  }}
                  placeholder="Nom du membre"
                />
              </div>
              <div className="flex-1">
                <label className="block text-xs font-medium text-gray-600 mb-1">
                  Téléphone (optionnel)
                </label>
                <input
                  type="tel"
                  value={bulkMemberPhone}
                  onChange={e => setBulkMemberPhone(e.target.value)}
                  placeholder="Téléphone"
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleBulkAssign('assign')}
                  disabled={isBulkAssigning || selectedIds.size === 0 || !bulkMemberName.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <CheckIcon className="w-4 h-4" />
                  Affecter
                </button>
                <button
                  onClick={() => handleBulkAssign('unassign')}
                  disabled={isBulkAssigning || selectedIds.size === 0 || !bulkMemberName.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <XMarkIcon className="w-4 h-4" />
                  Désaffecter
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-3 transition-all duration-300 ease-in-out">
        {sortedLessons.map(lesson => (
          <LessonClaimItem
            key={lesson.id}
            lesson={lesson}
            group={group}
            groupId={groupId}
            bulkMode={bulkMode}
            selected={selectedIds.has(lesson.id)}
            onToggleSelect={toggleSelect}
          />
        ))}
      </div>
    </div>
  );
}
