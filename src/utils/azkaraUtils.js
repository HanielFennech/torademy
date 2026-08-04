import { HDate, months } from '@hebcal/core';
import toast from 'react-hot-toast';

export function convertToHebrewDate(gregorianDate, timeOfDay = 'day') {
  let hDate = new HDate(gregorianDate);
  if (timeOfDay === 'evening') hDate = hDate.next();
  return {
    day: hDate.getDate(),
    month: hDate.getMonthName(),
    year: hDate.getFullYear(),
    formatted: hDate.toString()
  };
}

/**
 * Avancement mois par mois (changement d'année à Tishrei)
 */
export function addHebrewMonths(hdate, monthsToAdd) {
  let year = hdate.getFullYear();
  let month = hdate.getMonth();
  const day = hdate.getDate();

  for (let i = 0; i < monthsToAdd; i++) {
    month++;
    if (month === 7) {
      year++;
    }
    if (month > HDate.monthsInYear(year)) {
      month = 1;
    }
  }

  const daysInTargetMonth = HDate.daysInMonth(month, year);
  const adjustedDay = Math.min(day, daysInTargetMonth);

  return new HDate(adjustedDay, month, year);
}

export function calculateYahrtzeit(deathHebrew, yearsToAdd, isFirstYear = false, firstYearHad30Days = null, tradition = 'sephardic') {
  const deathDay = deathHebrew.getDate();
  const deathMonth = deathHebrew.getMonth();
  const deathYear = deathHebrew.getFullYear();
  const targetYear = deathYear + yearsToAdd;

  const deathYearIsLeap = HDate.isLeapYear(deathYear);
  const targetYearIsLeap = HDate.isLeapYear(targetYear);

  if (deathMonth === months.ADAR_I || deathMonth === months.ADAR_II) {
    let targetMonth;
    if (deathYearIsLeap) {
      if (deathMonth === months.ADAR_I) targetMonth = targetYearIsLeap ? months.ADAR_I : months.ADAR_I;
      else targetMonth = targetYearIsLeap ? months.ADAR_II : months.ADAR_I;
    } else {
      targetMonth = targetYearIsLeap ? (tradition === 'sephardic' ? months.ADAR_II : months.ADAR_I) : months.ADAR_I;
    }
    const daysInTargetMonth = HDate.daysInMonth(targetMonth, targetYear);
    return new HDate(Math.min(deathDay, daysInTargetMonth), targetMonth, targetYear);
  }

  if (deathDay === 30) {
    const daysInTargetMonth = HDate.daysInMonth(deathMonth, targetYear);
    if (daysInTargetMonth === 29) {
      if (isFirstYear) return new HDate(29, deathMonth, targetYear);
      if (firstYearHad30Days) {
        const nextMonth = deathMonth === 6 ? 7 : (deathMonth === HDate.monthsInYear(targetYear) ? 1 : deathMonth + 1);
        const nextYear = deathMonth === 6 ? targetYear + 1 : targetYear;
        return new HDate(1, nextMonth, nextYear);
      }
      return new HDate(29, deathMonth, targetYear);
    }
  }

  return new HDate(deathDay, deathMonth, targetYear);
}

function nextHebrewMonth(hdate) {
  let m = hdate.getMonth();
  let y = hdate.getFullYear();
  m++;
  if (m === 7) y++;
  if (m > HDate.monthsInYear(y)) m = 1;
  return new HDate(1, m, y);
}

function hasAdarIIBetween(deathHebrew, firstYearHebrew) {
  let current = new HDate(deathHebrew.abs());
  const endAbs = firstYearHebrew.abs();
  while (current.abs() < endAbs) {
    if (current.getMonth() === months.ADAR_II) return true;
    current = nextHebrewMonth(current);
  }
  return false;
}

export function calculateAzkaraDates(deathDate, burialDate, deathTime = 'day', burialTime = 'day', tradition = 'sephardic') {
  const death = new Date(deathDate);
  const burial = new Date(burialDate);

  let deathHebrew = new HDate(death);
  if (deathTime === 'evening') deathHebrew = deathHebrew.next();

  let burialHebrew = new HDate(burial);
  if (burialTime === 'evening') burialHebrew = burialHebrew.next();

  const shiva = new Date(burial);
  shiva.setDate(shiva.getDate() + 6);

  const shloshim = new Date(burial);
  shloshim.setDate(shloshim.getDate() + 29);

  const anniversaryHebrew = calculateYahrtzeit(deathHebrew, 1, true, null, tradition);
  const anniversaryGreg = anniversaryHebrew.greg();

  const hasExtraAdar = hasAdarIIBetween(deathHebrew, anniversaryHebrew);

  // 11 MOIS : Avec .prev() pour marquer la fin du 11ème mois (le 8 pour un 9)
  const elevenMonthsHebrew = addHebrewMonths(burialHebrew, 11).prev();
  const elevenMonths = elevenMonthsHebrew.greg();

  const result = {
    shiva: {
      gregorian: shiva,
      hebrew: convertToHebrewDate(shiva, 'day'),
      label: 'Shiva (7 jours)',
      labelHebrew: 'שבעה'
    },
    shloshim: {
      gregorian: shloshim,
      hebrew: convertToHebrewDate(shloshim, 'day'),
      label: 'Shloshim (30 jours)',
      labelHebrew: 'שלושים'
    },
    elevenMonths: {
      gregorian: elevenMonths,
      hebrew: convertToHebrewDate(elevenMonths, 'day'),
      label: '11 mois (Yud-Alef Hodesh)',
      labelHebrew: 'יא חודש'
    },
    firstYear: {
      gregorian: anniversaryGreg,
      hebrew: convertToHebrewDate(anniversaryGreg, 'day'),
      label: 'Première année (Yahrtzeit)',
      labelHebrew: 'יארצייט'
    }
  };

  if (hasExtraAdar) {
    // 12 MOIS : Pas de .prev(), on garde le même jour (le 9 pour un 9)
    const twelveMonthsHebrew = addHebrewMonths(burialHebrew, 12);
    const twelveMonths = twelveMonthsHebrew.greg();

    result.firstYear = {
      gregorian: twelveMonths,
      hebrew: convertToHebrewDate(twelveMonths, 'day'),
      label: 'Première année (12 mois)',
      labelHebrew: 'י"ב חודש'
    };
    
    result.thirteenMonths = {
      gregorian: anniversaryGreg,
      hebrew: convertToHebrewDate(anniversaryGreg, 'day'),
      label: '13 mois (année bissextile)',
      labelHebrew: 'יג חודש / יארצייט',
      isOptional: true
    };
  }

  return result;
}

export function calculateFutureYahrtzeits(deathDate, deathTime = 'day', years = 10, tradition = 'sephardic') {
  let deathHebrew = new HDate(new Date(deathDate));
  if (deathTime === 'evening') deathHebrew = deathHebrew.next();

  let firstYearHad30Days = null;
  if (deathHebrew.getDate() === 30) {
    const firstYearMonth = deathHebrew.getMonth();
    const firstYearYear = deathHebrew.getFullYear() + 1;
    firstYearHad30Days = HDate.daysInMonth(firstYearMonth, firstYearYear) === 30;
  }

  const yahrtzeits = [];
  for (let i = 2; i <= years; i++) {
    const yearHebrew = calculateYahrtzeit(deathHebrew, i, false, firstYearHad30Days, tradition);
    const gregorian = yearHebrew.greg();
    yahrtzeits.push({
      year: i,
      gregorian,
      hebrew: convertToHebrewDate(gregorian, 'day'),
      label: `Année ${i}`,
      labelHebrew: `שנה ${i}`
    });
  }
  return yahrtzeits;
}

export function formatHebrewName(firstName, relation, motherName) {
  if (relation === 'ben' && motherName) return `${firstName} בן ${motherName}`;
  if (relation === 'bat' && motherName) return `${firstName} בת ${motherName}`;
  return firstName;
}

export function formatGregorianDate(date) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  }).format(new Date(date));
}

export function formatHebrewDateDisplay(hebrewDate) {
  return `${hebrewDate.day} ${hebrewDate.month} ${hebrewDate.year}`;
}

export function getUpcomingAzkarot(azkarot) {
  const today = new Date();
  const upcoming = [];

  azkarot.forEach(azkara => {
    const dates = [
      { date: new Date(azkara.shiva_date), type: 'shiva', label: 'Shiva' },
      { date: new Date(azkara.shloshim_date), type: 'shloshim', label: 'Shloshim' },
      { date: new Date(azkara.eleven_months_date), type: 'elevenMonths', label: '11 mois' },
      { date: new Date(azkara.first_year_date), type: 'firstYear', label: 'Yahrtzeit' }
    ];

    if (azkara.thirteen_months_date) {
      dates.push({
        date: new Date(azkara.thirteen_months_date),
        type: 'thirteenMonths',
        label: '13 mois'
      });
    }

    dates.forEach(({ date, type, label }) => {
      if (date >= today) {
        const daysUntil = Math.ceil((date - today) / (1000 * 60 * 60 * 24));
        upcoming.push({
          azkara,
          date,
          type,
          label,
          daysUntil,
          deceasedName: formatHebrewName(
            azkara.deceased_name_hebrew,
            azkara.deceased_name_relation,
            azkara.mother_name_hebrew
          )
        });
      }
    });
  });

  return upcoming.sort((a, b) => a.date - b.date);
}