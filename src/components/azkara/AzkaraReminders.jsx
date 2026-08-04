import { useAzkaraReminders } from '../../hooks/useAzkaraReminders';
import { formatGregorianDate } from '../../utils/azkaraUtils';
import { Link } from 'react-router-dom';

export default function AzkaraReminders() {
  const { reminders, loading } = useAzkaraReminders();

  if (loading || reminders.length === 0) {
    return null;
  }

  return (
    <div className="bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4 mb-6">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <svg
            className="w-6 h-6 text-purple-600 dark:text-purple-400"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 11.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
          </svg>
        </div>

        <div className="flex-1">
          <h3 className="text-lg font-semibold text-purple-900 dark:text-purple-100 mb-2">
            Rappels d'Azkara
          </h3>

          <div className="space-y-2">
            {reminders.map((reminder, index) => (
              <div
                key={index}
                className="flex justify-between items-center py-2 border-b border-purple-200 dark:border-purple-800 last:border-0"
              >
                <div>
                  <p className="font-medium text-purple-900 dark:text-purple-100" dir="rtl">
                    {reminder.deceasedName}
                  </p>
                  <p className="text-sm text-purple-700 dark:text-purple-300">
                    {reminder.label}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-purple-900 dark:text-purple-100">
                    {formatGregorianDate(reminder.date)}
                  </p>
                  <p className="text-sm text-purple-700 dark:text-purple-300">
                    {reminder.daysUntil === 0
                      ? "Aujourd'hui"
                      : reminder.daysUntil === 1
                      ? 'Demain'
                      : `Dans ${reminder.daysUntil} jours`}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <Link
            to="/azkara"
            className="inline-block mt-3 text-sm font-medium text-purple-700 dark:text-purple-300 hover:text-purple-900 dark:hover:text-purple-100 underline"
          >
            Voir toutes mes azkarot →
          </Link>
        </div>
      </div>
    </div>
  );
}
