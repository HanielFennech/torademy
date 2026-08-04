import { format, isValid } from 'date-fns';
import { fr } from 'date-fns/locale';

export function formatDate(date, formatStr = 'Pp') {
  if (!date) return 'Date inconnue';
  const parsedDate = new Date(date);
  if (!isValid(parsedDate)) return 'Date invalide';
  return format(parsedDate, formatStr, { locale: fr });
}

export function formatDateTime(date) {
  return formatDate(date, 'Pp');
}

function formatShortDate(date) {
  return formatDate(date, 'P');
}

function formatTime(date) {
  return formatDate(date, 'p');
}