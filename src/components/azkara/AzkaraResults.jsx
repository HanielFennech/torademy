import { useState } from 'react';
import { supabase } from '../../lib/supabase/client';
import { useAuth } from '../../lib/auth/AuthContext';
import { formatGregorianDate, formatHebrewDateDisplay, calculateFutureYahrtzeits } from '../../utils/azkaraUtils';
import toast from 'react-hot-toast';
import { CreateStudyGroupModal } from '../studyGroup/CreateStudyGroupModal';

export default function AzkaraResults({ results, onSaved }) {
  const { user } = useAuth();
  const [saving, setSaving] = useState(false);
  const [showFutureYears, setShowFutureYears] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const futureYahrtzeits = calculateFutureYahrtzeits(results.deathDate, results.deathTime, 10, results.tradition || 'sephardic');

  const handleSave = async () => {
    if (!user) {
      toast.error('Vous devez être connecté pour sauvegarder');
      return;
    }

    setSaving(true);
    try {
      const insertData = {
        user_id: user.id,
        deceased_name_hebrew: results.deceasedName,
        deceased_name_relation: results.relation,
        mother_name_hebrew: results.motherName,
        death_date: results.deathDate,
        death_time: results.deathTime,
        burial_date: results.burialDate,
        burial_time: results.burialTime,
        death_date_hebrew: results.deathDateHebrew.formatted,
        burial_date_hebrew: results.burialDateHebrew.formatted,
        shiva_date: results.azkaraDates.shiva.gregorian,
        shloshim_date: results.azkaraDates.shloshim.gregorian,
        eleven_months_date: results.azkaraDates.elevenMonths.gregorian,
        first_year_date: results.azkaraDates.firstYear.gregorian,
        tradition: results.tradition || 'sephardic',
        notifications_enabled: false
      };

      if (results.azkaraDates.thirteenMonths) {
        insertData.thirteen_months_date = results.azkaraDates.thirteenMonths.gregorian;
        insertData.thirteen_months_date_hebrew = results.azkaraDates.thirteenMonths.hebrew.formatted;
      }

      const { error } = await supabase.from('azkarot').insert(insertData);

      if (error) throw error;

      toast.success('Azkara sauvegardée avec succès');
      if (onSaved) onSaved();
    } catch (error) {
      console.error('Error saving azkara:', error);
      toast.error('Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const handleOpenModal = () => setIsModalOpen(true);
  const handleCloseModal = () => setIsModalOpen(false);

  const DateCard = ({ commemoration }) => (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-gray-700 dark:to-gray-600 rounded-lg p-6 shadow-md">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">{commemoration.label}</h3>
          {commemoration.isOptional && (
            <span className="text-xs bg-amber-100 dark:bg-amber-900 text-amber-800 dark:text-amber-200 px-2 py-1 rounded">
              Optionnel
            </span>
          )}
        </div>
        <span className="text-2xl" dir="rtl">{commemoration.labelHebrew}</span>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-300">Date grégorienne:</span>
          <span className="font-medium text-gray-900 dark:text-white">
            {formatGregorianDate(commemoration.gregorian)}
          </span>
        </div>

        <div className="flex justify-between items-center" dir="rtl">
          <span className="font-medium text-gray-900 dark:text-white">
            {formatHebrewDateDisplay(commemoration.hebrew)}
          </span>
          <span className="text-sm text-gray-600 dark:text-gray-300">:תאריך עברי</span>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 space-y-6">
      {/* Section Dates */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Dates d'Azkara</h2>
        <p className="text-lg text-gray-700 dark:text-gray-300" dir="rtl">{results.fullName}</p>
        <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
          <p>Décès: {formatGregorianDate(results.deathDate)} ({results.deathDateHebrew.formatted})</p>
          <p>Enterrement: {formatGregorianDate(results.burialDate)} ({results.burialDateHebrew.formatted})</p>
        </div>
      </div>

      {/* Cards pour les commémorations */}
      <div className="space-y-4 mb-6">
        <DateCard commemoration={results.azkaraDates.shiva} />
        <DateCard commemoration={results.azkaraDates.shloshim} />
        <DateCard commemoration={results.azkaraDates.elevenMonths} />
        <DateCard commemoration={results.azkaraDates.firstYear} />
        {results.azkaraDates.thirteenMonths && (
          <DateCard commemoration={results.azkaraDates.thirteenMonths} />
        )}
      </div>

  
{/* PDF et ressources d’étude */}
<div className="mb-6 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 border-2 border-amber-300 dark:border-amber-700 rounded-xl p-6 shadow-lg">
  <div className="flex items-start gap-4">
    
    <div className="flex-shrink-0 w-12 h-12 bg-amber-500 rounded-full flex items-center justify-center">
      <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
      </svg>
    </div>

    <div className="flex-1">
      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-3">
        Etudes recommandées
      </h3>

      <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">
        Téléchargez <strong>Weal Hanéhamoth</strong>, le guide complet de Torademy contenant
        les lois du deuil, les prières et les textes d’étude adaptés à la visite au cimetière.
      </p>
       <a
        href="https://torademy.com/Torademy/Cours_Support/Weal_hanehamoth_Torademy_version.pdf"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center justify-center gap-2 bg-amber-600 hover:bg-amber-700 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
      >
        Télécharger le guide complet (PDF)
      </a>

      <div className="bg-white/60 dark:bg-gray-800/40 rounded-lg p-4 mb-4 border border-amber-200 dark:border-amber-800">
        <p className="text-sm text-gray-700 dark:text-gray-300">
          <strong>Coutume de Djerba :</strong> pour les Azkarot de la Chiv’a et du Chlochim,
          il est d’usage d’étudier l’histoire du décès de Rabbi dans le traité de Ketouboth
          (pages 103-104).
        </p>

        <div className="mt-3 text-sm">
          <span className="font-medium text-gray-800 dark:text-gray-200">Cours à écouter :</span>{' '}
          <a
            href="https://torademy.com/lesson/9d04af5d-287b-489a-89c6-4bf461432dcb"
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-700 hover:text-amber-900 underline font-medium"
          >
            Ketouboth 103
          </a>{' '}
          •{' '}
          <a
            href="https://torademy.com/lesson/2e6da542-55c9-4681-b85d-8f58e6fc9cf3"
            target="_blank"
            rel="noopener noreferrer"
            className="text-amber-700 hover:text-amber-900 underline font-medium"
          >
            Ketouboth 104
          </a>
        </div>
      </div>

      <div className="bg-white/60 dark:bg-gray-800/40 rounded-lg p-4 mb-5 border border-amber-200 dark:border-amber-800">
        <p className="text-sm text-gray-700 dark:text-gray-300">
          Il est également recommandé d’étudier le chapitre 7 du traité de Mikwaoth,
          <strong> « Yech Me’aliné »</strong>.
        </p>
        <a
          href="https://torademy.com/lesson/yech-mealim-kelim-chapitre-7"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block mt-2 text-amber-700 hover:text-amber-900 underline font-medium"
        >
          Lire et étudier ce chapitre
        </a>
      </div>

     
    </div>

  </div>
</div>


      {/* Bouton pour créer un groupe */}
      {user && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6 mb-6">
          <h3 className="text-xl font-semibold text-blue-900 dark:text-blue-100 mb-4">Étude en groupe pour l'élévation de l'âme du défunt</h3>
          <p className="text-sm text-blue-800 dark:text-blue-200 mb-4">
             Nos sages nous apprennent qu'il n'y a pas mieux pour l'élévation de l'âme
          d'un défunt que l'étude de la Tora. L'étude est encore plus belle
          lorsqu'elle est partagée. 
          Créez un groupe d'étude en souvenir du défunt sur Torademy et partager le lien à tous vos proches et amis.
          </p>
          <button
            onClick={handleOpenModal}
            className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
          >
            Créer un groupe d'étude
          </button>
        </div>
      )}

      {/* Modal */}
      <CreateStudyGroupModal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        defaultObjective={`Étude en mémoire de ${results.deceasedName}`}
      />

      {/* Bouton de sauvegarde */}
      {user && (
        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200"
        >
          {saving ? 'Sauvegarde...' : 'Sauvegarder cette Azkara'}
        </button>
      )}

      {!user && (
        <p className="text-center text-gray-600 dark:text-gray-400">
          Connectez-vous pour sauvegarder et recevoir des rappels
        </p>
      )}
    </div>
  );
}
