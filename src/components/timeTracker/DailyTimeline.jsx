import React, { useMemo } from 'react';
import { format } from 'date-fns';
import { fr, he } from 'date-fns/locale';
import { useTranslation } from '../../lib/i18n/LanguageContext';

const ACTIVITY_ICONS = {
  Torah: '📖',
  Tefila: '🛐',
  Travail: '💼',
  Repas: '🍽️',
  Loisirs: '🎮',
  Dodo: '😴',
};

const CATEGORY_COLORS = {
  Kodesh: 'bg-blue-100 border-blue-300',
  Life: 'bg-emerald-100 border-emerald-300',
  Rest: 'bg-indigo-100 border-indigo-300',
};

function formatDuration(seconds) {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);

  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  return `${minutes}m`;
}

export function DailyTimeline({ timeline }) {
  const { t, language } = useTranslation();
  const locale = language === 'he' ? he : fr;
  const [now, setNow] = React.useState(new Date());

  const activityLabels = useMemo(() => ({
    Torah: t('heshbon.activities.Torah'),
    Tefila: t('heshbon.activities.Tefila'),
    Travail: t('heshbon.activities.Travail'),
    Repas: t('heshbon.activities.Repas'),
    Loisirs: t('heshbon.activities.Loisirs'),
    Dodo: t('heshbon.activities.Dodo'),
  }), [t]);

  React.useEffect(() => {
    const hasActiveSession = timeline?.some(s => !s.ended_at);
    if (hasActiveSession) {
      const interval = setInterval(() => {
        setNow(new Date());
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [timeline]);

  if (!timeline || timeline.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500">
        <div className="text-3xl sm:text-4xl mb-3">📅</div>
        <p className="text-sm sm:text-base">{t('heshbon.noActivities')}</p>
        <p className="text-xs sm:text-sm mt-2">{t('heshbon.useButton')}</p>
      </div>
    );
  }

  return (
    <div className="space-y-2 sm:space-y-3">
      {timeline.map((session) => {
        const isActive = !session.ended_at;
        const startTime = new Date(session.started_at);
        const endTime = session.ended_at ? new Date(session.ended_at) : now;

        const currentDuration = Math.floor((endTime - startTime) / 1000);

        return (
          <div
            key={session.id}
            className={`flex gap-2 sm:gap-3 p-3 sm:p-4 rounded-lg border-2 transition-all ${
              CATEGORY_COLORS[session.category]
            } ${isActive ? 'ring-2 ring-offset-2 ring-blue-500 animate-pulse' : ''}`}
          >
            <div className="flex-shrink-0 text-2xl sm:text-3xl">
              {ACTIVITY_ICONS[session.activity_type]}
            </div>

            <div className="flex-grow min-w-0">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <h4 className="font-semibold text-gray-900 text-sm sm:text-base truncate">
                    {activityLabels[session.activity_type] || session.activity_type}
                    {isActive && (
                      <span className="ml-2 text-xs font-normal text-blue-600">
                        {t('heshbon.inProgress')}
                      </span>
                    )}
                  </h4>
                  {session.lesson_name && (
                    <p className="text-xs sm:text-sm text-gray-600 mt-1 truncate">
                      {session.lesson_name}
                    </p>
                  )}
                  {session.notes && (
                    <p className="text-xs sm:text-sm text-gray-500 mt-1 italic truncate">
                      {session.notes}
                    </p>
                  )}
                </div>

                <div className="text-right flex-shrink-0">
                  <div className={`text-base sm:text-lg font-bold ${isActive ? 'text-blue-600' : 'text-gray-900'}`}>
                    {formatDuration(currentDuration)}
                  </div>
                  <div className="text-xs text-gray-500 whitespace-nowrap">
                    {format(startTime, 'HH:mm', { locale })}
                    {' - '}
                    {isActive ? '...' : format(endTime, 'HH:mm', { locale })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
