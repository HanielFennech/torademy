import React, { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../lib/auth/AuthContext';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { UserProfile } from '../components/user/UserProfile';
import { UserProgress } from '../components/user/UserProgress';
import { UserBookmarks } from '../components/user/UserBookmarks';
import { UserDashboard } from '../components/user/UserDashboard';
import { UserPreferences } from '../components/user/UserPreferences';
import { HazaraReminders } from '../components/hazara/HazaraReminders';
import { HazaraSettings } from '../components/hazara/HazaraSettings';
import { HazaraDashboard } from '../components/hazara/HazaraDashboard';
import { UserStudyGroups } from '../components/user/UserStudyGroups';
import { QuickJoinGroup } from '../components/studyGroup/QuickJoinGroup';
import { CreateStudyGroupModal } from '../components/studyGroup/CreateStudyGroupModal';
import { AchievementsList } from '../components/achievements/AchievementsList';
import { UserStatsWidget } from '../components/achievements/UserStatsWidget';
import { DedicationDashboard } from '../components/dedication/DedicationDashboard';

export function UserProfilePage() {
  const { isAuthenticated, isCheckingSession } = useAuth();
  const [isStudyGroupModalOpen, setIsStudyGroupModalOpen] = useState(false);

  const openCreateGroupModal = () => setIsStudyGroupModalOpen(true);
  const closeCreateGroupModal = () => setIsStudyGroupModalOpen(false);

  if (isCheckingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center text-gray-600">Chargement...</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header />

      <main className="flex-grow max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Mon profil</h1>
          <p className="text-gray-600 mt-2">Gérez votre compte et suivez votre progression d'étude</p>
        </div>

        <div className="space-y-8">
          <UserProfile />
          <UserStatsWidget />

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Mes Badges 🎖️</h2>
            <AchievementsList />
          </div>

          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6">
            <DedicationDashboard />
          </div>

          <HazaraReminders />
          <QuickJoinGroup />
          <UserStudyGroups onCreateGroup={openCreateGroupModal} />
          <UserDashboard />
          <HazaraDashboard />
          <UserProgress />
          <UserBookmarks />
          <HazaraSettings />
          <UserPreferences />
        </div>
      </main>

      <Footer />

      {/* Modal Création de groupe */}
      <CreateStudyGroupModal
        isOpen={isStudyGroupModalOpen}
        onClose={closeCreateGroupModal}
      />
    </div>
  );
}
