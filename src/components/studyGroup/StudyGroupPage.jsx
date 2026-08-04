import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStudyGroup } from '../../hooks/useStudyGroup';
import { useLessons } from '../../hooks/api';
import { Header } from '../layout/Header';
import { Footer } from '../layout/Footer';
import { LessonClaimList } from './LessonClaimList';
import { StudyGroupCountdown } from './StudyGroupCountdown';
import { ExportGroupButton } from './ExportGroupButton';
import { HomeIcon, ShareIcon } from '@heroicons/react/24/outline';
import Confetti from 'react-confetti';
import { motion, AnimatePresence } from 'framer-motion';

export function StudyGroupPage() {
  const { groupId } = useParams();
  const navigate = useNavigate();
  const { group, isLoading, error, isAllCompleted } = useStudyGroup(groupId);
  const { lessons = [] } = useLessons(group?.book_id);

  const [memberId, setMemberId] = useState(null);
  const [windowSize, setWindowSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  // Adapter la taille des confettis
  useEffect(() => {
    const handleResize = () => setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Identifier le membre courant
  useEffect(() => {
    if (!group) return;
    let storedMemberId = localStorage.getItem(`group_${groupId}_member_id`);
    if (!storedMemberId) {
      storedMemberId = group.members?.[0]?.id || null;
      if (storedMemberId) localStorage.setItem(`group_${groupId}_member_id`, storedMemberId);
    }
    setMemberId(storedMemberId);
  }, [group, groupId]);

  const handleShare = async () => {
    const shareUrl = `${window.location.origin}/study-group/${group?.slug || groupId}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Groupe d'étude : ${group.book?.name}`,
          text: group.objective,
          url: shareUrl
        });
      } catch (err) {
        if (err.name !== 'AbortError') console.error('Error sharing:', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareUrl);
        alert('Lien copié dans le presse-papier !');
      } catch (err) {
        console.error('Error copying to clipboard:', err);
        window.prompt('Copiez ce lien pour partager le groupe :', shareUrl);
      }
    }
  };

  if (isLoading) return <div className="text-center py-12">Chargement...</div>;

  if (error || !group) {
    return (
      <div className="text-center py-12">
        <p className="text-red-600 mb-4">Groupe non trouvé</p>
        <button onClick={() => navigate('/')} className="text-blue-600 hover:text-blue-800">
          Retour à l'accueil
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col relative">
      {/* Confettis seulement si tout est complété */}
      {isAllCompleted && (
        <Confetti width={windowSize.width} height={windowSize.height} recycle={false} />
      )}

      <Header />

      <main className="flex-grow max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Navigation */}
        <div className="flex justify-between items-center mb-6">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
          >
            <HomeIcon className="w-5 h-5 mr-2" />
            Retour à l'accueil
          </button>

          <div className="flex items-center gap-2">
            <ExportGroupButton lessons={lessons} group={group} />
            <button
              onClick={handleShare}
              className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              <ShareIcon className="w-5 h-5 mr-2" />
              Partager
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow overflow-hidden">
          {/* Infos du groupe */}
          <div className="p-6 border-b">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Groupe d'étude : {group.book?.name}
            </h1>
            <p className="text-gray-600 mb-4">{group.objective}</p>
            <div className="text-sm text-gray-500">
              Créé par {group.owner_name} ({group.owner_email})
            </div>

           {/* Message animé quand tout est complété */}
<AnimatePresence>
  {isAllCompleted && (
    <motion.div
      className="mt-4 p-4 bg-green-100 border border-green-300 rounded-md text-green-800 font-medium text-center"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6, type: "spring" }}
    >
      🎉 Félicitations ! Toutes les leçons de ce groupe ont été complétées !  
      <br />
      <a
        href="https://torademy.com/Torademy/Images/Siyoum.avif"
        target="_blank"
        rel="noopener noreferrer"
        className="underline font-semibold hover:text-green-900"
      >
        Retrouvez le texte du Siyoum ici
      </a>
      🎉
    </motion.div>
  )}
</AnimatePresence>
          </div>

          {/* Liste des leçons */}
          <div className="p-6">
            <StudyGroupCountdown endDate={group.end_date} />
            <h2 className="text-lg font-medium text-gray-900 mb-6">
              Liste des cours à étudier
            </h2>
            <LessonClaimList lessons={lessons} group={group} groupId={groupId} />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
