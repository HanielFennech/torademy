import { useState } from 'react';
import { HDate, months } from '@hebcal/core';
import { calculateAzkaraDates, convertToHebrewDate, formatHebrewName } from '../../utils/azkaraUtils';

export default function AzkaraForm({ onCalculate }) {
  const [dateInputType, setDateInputType] = useState('gregorian');
  const [formData, setFormData] = useState({
    fullName: '',
    deathDate: '',
    deathTime: 'day',
    burialDate: '',
    burialTime: 'day',
    deathHebrewDay: '',
    deathHebrewMonth: '',
    deathHebrewYear: '',
    burialHebrewDay: '',
    burialHebrewMonth: '',
    burialHebrewYear: '',
    tradition: 'sephardic'
  });

  const hebrewMonths = [
    { value: months.NISAN, label: 'Nisan / ניסן' },
    { value: months.IYYAR, label: 'Iyar / אייר' },
    { value: months.SIVAN, label: 'Sivan / סיון' },
    { value: months.TAMUZ, label: 'Tamuz / תמוז' },
    { value: months.AV, label: 'Av / אב' },
    { value: months.ELUL, label: 'Elul / אלול' },
    { value: months.TISHREI, label: 'Tishrei / תשרי' },
    { value: months.CHESHVAN, label: 'Cheshvan / חשון' },
    { value: months.KISLEV, label: 'Kislev / כסלו' },
    { value: months.TEVET, label: 'Tevet / טבת' },
    { value: months.SHVAT, label: 'Shvat / שבט' },
    { value: months.ADAR_I, label: 'Adar / אדר' },
    { value: months.ADAR_II, label: 'Adar II / אדר ב׳' }
  ];

  const parseHebrewName = (fullName) => {
    const benPattern = /(.+)\s+(ben|bat)\s+(.+)/i;
    const match = fullName.trim().match(benPattern);

    if (match) {
      return {
        deceasedName: match[1].trim(),
        relation: match[2].toLowerCase(),
        motherName: match[3].trim()
      };
    }

    return {
      deceasedName: fullName.trim(),
      relation: 'ben',
      motherName: ''
    };
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const { deceasedName, relation, motherName } = parseHebrewName(formData.fullName);

    let deathDate, burialDate, deathTime, burialTime;
    let deathDateHebrew, burialDateHebrew;

   if (dateInputType === 'hebrew') {
  const deathDay = parseInt(formData.deathHebrewDay);
  const deathMonth = parseInt(formData.deathHebrewMonth);
  const deathYear = parseInt(formData.deathHebrewYear);

  const burialDay = parseInt(formData.burialHebrewDay);
  const burialMonth = parseInt(formData.burialHebrewMonth);
  const burialYear = parseInt(formData.burialHebrewYear);

  // Conversion hébreu -> grégorien (jour civil complet)
  const deathHDate = new HDate(deathDay, deathMonth, deathYear).next(); // next() pour avoir le jour complet
  const burialHDate = new HDate(burialDay, burialMonth, burialYear).next();

  deathDate = deathHDate.greg().toISOString().split('T')[0];
  burialDate = burialHDate.greg().toISOString().split('T')[0];
  deathTime = 'day';
  burialTime = 'day';

  // Conversion pour affichage en hébreu
  const deathMonthLabel = hebrewMonths.find(m => m.value === deathMonth)?.label.split(' / ')[0];
  const burialMonthLabel = hebrewMonths.find(m => m.value === burialMonth)?.label.split(' / ')[0];

  deathDateHebrew = {
    day: deathDay,
    month: deathMonthLabel,
    year: deathYear,
    formatted: `${deathDay} ${deathMonthLabel} ${deathYear}`
  };

  burialDateHebrew = {
    day: burialDay,
    month: burialMonthLabel,
    year: burialYear,
    formatted: `${burialDay} ${burialMonthLabel} ${burialYear}`
  };
}

     else {
      deathDate = formData.deathDate;
      burialDate = formData.burialDate;
      deathTime = formData.deathTime;
      burialTime = formData.burialTime;
      deathDateHebrew = convertToHebrewDate(new Date(formData.deathDate), formData.deathTime);
      burialDateHebrew = convertToHebrewDate(new Date(formData.burialDate), formData.burialTime);
    }

    const azkaraDates = calculateAzkaraDates(
      deathDate,
      burialDate,
      deathTime,
      burialTime,
      formData.tradition
    );
    const fullName = formatHebrewName(deceasedName, relation, motherName);

    onCalculate({
      deceasedName,
      relation,
      motherName,
      deathDate,
      deathTime,
      burialDate,
      burialTime,
      tradition: formData.tradition,
      deathDateHebrew,
      burialDateHebrew,
      azkaraDates,
      fullName
    });
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        Calcul des dates d'Azkara
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Nom du défunt (en hébreu)
          </label>
          <input
            type="text"
            name="fullName"
            value={formData.fullName}
            onChange={handleChange}
            required
            placeholder="יעקב בן שרה"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white text-right"
            dir="rtl"
          />
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Exemple : יעקב בן שרה (Yaakov ben Sarah) ou רחל בת לאה (Rachel bat Leah)
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Type de saisie des dates
          </label>
          <div className="flex gap-4">
            <label className="flex items-center">
              <input
                type="radio"
                value="gregorian"
                checked={dateInputType === 'gregorian'}
                onChange={(e) => setDateInputType(e.target.value)}
                className="mr-2"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Dates grégoriennes</span>
            </label>
            <label className="flex items-center">
              <input
                type="radio"
                value="hebrew"
                checked={dateInputType === 'hebrew'}
                onChange={(e) => setDateInputType(e.target.value)}
                className="mr-2"
              />
              <span className="text-sm text-gray-700 dark:text-gray-300">Dates hébraïques</span>
            </label>
          </div>
        </div>

        <div className="space-y-4">
          {dateInputType === 'gregorian' && (
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
              <p className="text-sm text-blue-800 dark:text-blue-200 mb-3">
                <strong>Important :</strong> En calendrier juif, la journée commence le soir. Si le décès/enterrement a eu lieu le soir, la date hébraïque sera celle du lendemain.
              </p>
            </div>
          )}

          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
            <p className="text-sm text-amber-800 dark:text-amber-200">
              <strong>Note :</strong> Les dates d'azkara indiquées correspondent à la journée. Traditionnellement, on fait la seouda (repas commémoratif) la veille au soir.
            </p>
          </div>

          {dateInputType === 'gregorian' ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Date de décès (grégorienne)
                  </label>
                  <input
                    type="date"
                    name="deathDate"
                    value={formData.deathDate}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Moment de la journée
                  </label>
                  <select
                    name="deathTime"
                    value={formData.deathTime}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="day">Journée (jusqu'au coucher du soleil)</option>
                    <option value="evening">Soirée (après le coucher du soleil)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Date d'enterrement (grégorienne)
                  </label>
                  <input
                    type="date"
                    name="burialDate"
                    value={formData.burialDate}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Moment de la journée
                  </label>
                  <select
                    name="burialTime"
                    value={formData.burialTime}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                  >
                    <option value="day">Journée (jusqu'au coucher du soleil)</option>
                    <option value="evening">Soirée (après le coucher du soleil)</option>
                  </select>
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Date de décès (hébraïque)
                </label>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Jour</label>
                    <input
                      type="number"
                      name="deathHebrewDay"
                      value={formData.deathHebrewDay}
                      onChange={handleChange}
                      required
                      min="1"
                      max="30"
                      placeholder="15"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Mois</label>
                    <select
                      name="deathHebrewMonth"
                      value={formData.deathHebrewMonth}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="">Sélectionner</option>
                      {hebrewMonths.map(month => (
                        <option key={month.value} value={month.value}>
                          {month.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Année</label>
                    <input
                      type="number"
                      name="deathHebrewYear"
                      value={formData.deathHebrewYear}
                      onChange={handleChange}
                      required
                      min="5700"
                      max="6000"
                      placeholder="5785"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Date d'enterrement (hébraïque)
                </label>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Jour</label>
                    <input
                      type="number"
                      name="burialHebrewDay"
                      value={formData.burialHebrewDay}
                      onChange={handleChange}
                      required
                      min="1"
                      max="30"
                      placeholder="16"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Mois</label>
                    <select
                      name="burialHebrewMonth"
                      value={formData.burialHebrewMonth}
                      onChange={handleChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    >
                      <option value="">Sélectionner</option>
                      {hebrewMonths.map(month => (
                        <option key={month.value} value={month.value}>
                          {month.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 dark:text-gray-400 mb-1">Année</label>
                    <input
                      type="number"
                      name="burialHebrewYear"
                      value={formData.burialHebrewYear}
                      onChange={handleChange}
                      required
                      min="5700"
                      max="6000"
                      placeholder="5785"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                    />
                  </div>
                </div>
              </div>
            </>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Tradition
          </label>
          <select
            name="tradition"
            value={formData.tradition}
            onChange={handleChange}
            required
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
          >
            <option value="sephardic">Séfarade</option>
            <option value="ashkenazi">Ashkénaze</option>
          </select>
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Pour un décès en Adar d'une année simple : Séfarades font l'azkara en Adar II d'une année bissextile, Ashkénazes en Adar I
          </p>
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200"
        >
          Calculer les dates d'Azkara
        </button>
      </form>
    </div>
  );
}
