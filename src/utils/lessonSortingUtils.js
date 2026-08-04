// lessonSortingUtils.js

const days = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];

function extractDayIndex(name) {
  if (!name) return -1;
  const lower = name.toLowerCase();
  for (let i = 0; i < days.length; i++) {
    if (lower.includes(days[i])) return i;
  }
  return -1;
}

function extractBaseName(name) {
  if (!name) return '';
  const cleaned = name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  // Supprime le jour si présent
  const withoutDay = days.reduce(
    (acc, day) => acc.replace(new RegExp(`\\b${day}\\b`, 'i'), ''),
    cleaned
  );
  // Enlève la fin type "10 A" ou "101 B"
  const baseMatch = withoutDay.match(/^(.+?)\s+\d+[a-z]?\b/i);
  if (baseMatch) return baseMatch[1].trim();
  return withoutDay.trim();
}


function extractNaturalKey(str) {
  if (!str) return [];
  const normalized = str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const parts = normalized.match(/(\d+)|([^\d]+)/g)?.map(part =>
    /^\d+$/.test(part) ? parseInt(part, 10) : part.trim()
  ) || [];
  return parts;
}

export function sortLessons(lessons) {
  if (!lessons || !Array.isArray(lessons)) return [];

  const groups = {};

  for (const lesson of lessons) {
    if (!lesson) continue;
    const base = extractBaseName(lesson.name);
    if (!groups[base]) groups[base] = [];
    groups[base].push(lesson);
  }

  const sortedLessons = [];

  const sortedGroupKeys = Object.keys(groups).sort();

  for (const groupKey of sortedGroupKeys) {
    const group = groups[groupKey];

    const enriched = group.map(lesson => ({
      lesson,
      dayIndex: extractDayIndex(lesson.name),
      naturalKey: extractNaturalKey(lesson.name),
    }));

    enriched.sort((a, b) => {
      if (a.dayIndex !== -1 && b.dayIndex !== -1) return a.dayIndex - b.dayIndex;
      if (a.dayIndex !== -1) return -1;
      if (b.dayIndex !== -1) return 1;

      const aKey = a.naturalKey;
      const bKey = b.naturalKey;
      const len = Math.max(aKey.length, bKey.length);
      for (let i = 0; i < len; i++) {
        const aVal = aKey[i];
        const bVal = bKey[i];

        if (aVal === undefined) return -1;
        if (bVal === undefined) return 1;

        if (typeof aVal === "number" && typeof bVal === "number") {
          if (aVal !== bVal) return aVal - bVal;
        } else {
          const cmp = String(aVal).localeCompare(String(bVal), 'fr', { numeric: true });
          if (cmp !== 0) return cmp;
        }
      }
      return 0;
    });

    sortedLessons.push(...enriched.map(e => e.lesson));
  }

  return sortedLessons;
}