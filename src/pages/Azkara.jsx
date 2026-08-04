import { useState, useEffect } from 'react';
import AzkaraForm from '../components/azkara/AzkaraForm';
import AzkaraResults from '../components/azkara/AzkaraResults';
import SavedAzkarot from '../components/azkara/SavedAzkarot';
import { HomeButton } from '../components/common/HomeButton';
import { useAuth } from '../lib/auth/AuthContext';
import { supabase } from '../lib/supabase/client';
import toast from 'react-hot-toast';

export default function Azkara() {
  const { user } = useAuth();
  const [calculatedResults, setCalculatedResults] = useState(null);
  const [refreshSaved, setRefreshSaved] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [studyGroupData, setStudyGroupData] = useState(null);

  useEffect(() => {
    document.title = "Calcul des dates d'Azkara | Torademy";
  }, []);

  const handleCalculate = (results) => {
    setCalculatedResults(results);
  };

  const handleSaved = () => {
    setRefreshSaved(prev => prev + 1);
  };

  const handleCreateStudyGroup = async () => {
    if (!calculatedResults) return;
    if (!user) {
      toast.error('Vous devez être connecté pour créer un groupe');
      return;
    }

    // On ouvre le modal et on passe les données nécessaires
    setStudyGroupData({
      deceasedName: calculatedResults.deceasedName,
      userName: user.user_metadata?.full_name || user.email,
      userEmail: user.email
    });
    setModalOpen(true);
  };

  return (
    <>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="mb-6">
            <HomeButton />
          </div>

          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Calcul des dates d'Azkara
            </h1>
            <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Calculez automatiquement les dates de commémoration selon le calendrier hébraïque
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
              <AzkaraForm onCalculate={handleCalculate} />
            </div>

            <div>
              {calculatedResults ? (
                <AzkaraResults
                  results={calculatedResults}
                  onSaved={handleSaved}
                  onCreateStudyGroup={handleCreateStudyGroup} // <== Passage du callback
                />
              ) : (
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center">
                  <svg
                    className="w-24 h-24 mx-auto text-gray-300 dark:text-gray-600 mb-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  <p className="text-gray-600 dark:text-gray-400">
                    Remplissez le formulaire pour calculer les dates d'Azkara
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="mt-12" key={refreshSaved}>
            <SavedAzkarot />
          </div>

          {/* Modal du groupe d'étude */}
          {modalOpen && studyGroupData && (
            <StudyGroupModal
              open={modalOpen}
              onClose={() => setModalOpen(false)}
              deceasedName={studyGroupData.deceasedName}
              ownerName={studyGroupData.userName}
              ownerEmail={studyGroupData.userEmail}
            />
          )}
        </div>
      </div>
    </>
  );
}
