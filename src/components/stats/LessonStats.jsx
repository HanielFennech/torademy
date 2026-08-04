import React from 'react';
import { useAudioStats } from '../../hooks/api';
import { useAuth } from '../../lib/auth/AuthContext';
import { Headphones, FileText } from 'lucide-react';

export function LessonStats({ lessonId }) {
  const { stats } = useAudioStats(lessonId);
  const { hasRole } = useAuth();

  if (!stats || !hasRole('admin')) return null;

  return (
    <div className="flex items-center gap-3 text-xs text-gray-400">
      <span className="flex items-center gap-1" title="Écoutes">
        <Headphones size={13} />
        {stats.listens || 0}
      </span>
      <span className="flex items-center gap-1" title="PDF ouverts">
        <FileText size={13} />
        {stats.pdf_downloads || 0}
      </span>
    </div>
  );
}
