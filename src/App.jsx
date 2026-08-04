import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import { ErrorBoundary } from './components/ErrorBoundary';
import Portal from './pages/Portal';
import { Admin } from './pages/Admin';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ResetPassword } from './pages/ResetPassword';
import { StudyGroupPage } from './components/studyGroup/StudyGroupPage';
import { ThemeBooks } from './pages/ThemeBooks';
import TestLesson from './pages/TestLesson';
import { BookLessons } from './pages/BookLessons';
import LessonPage from './pages/LessonPage';
import BookCompletion from './pages/BookCompletion';
import { TermsOfService } from './pages/TermsOfService';
import { TagLessons } from './pages/TagLessons';
import { WeeklyLessons } from './pages/WeeklyLessons';
import Tutorials from './pages/Tutorials';
import { KLCJ } from './pages/KLCJ';
import Azkara from './pages/Azkara';
import Donations from './pages/Donations';
import { Toaster } from 'react-hot-toast';
import { UserProfilePage } from './pages/UserProfile';
import { AnnouncementPopup } from './components/announcements/AnnouncementPopup';
import { GlobalAudioPlayer } from './components/lesson/GlobalAudioPlayer';
import { DafYomi } from './pages/DafYomi';
import { ThemeRedirect } from './pages/ThemeRedirect';
import { SpiritualReminders } from './components/SpiritualReminders';
import { OfflineManager } from './components/offline/OfflineManager';
import MaJournee from './pages/MaJournee';
import { TimeTrackerFAB } from './components/timeTracker/TimeTrackerFAB';
import { OfflineBanner } from './components/common/OfflineBanner';
import { BottomNav } from './components/layout/BottomNav';


export default function App() {
  return (

      <GlobalAudioPlayer>
    <ErrorBoundary>
      <OfflineBanner />
      <AnnouncementPopup />
      <SpiritualReminders />
      <TimeTrackerFAB />
      <Routes>
        <Route path="/" element={<Portal />} />
        <Route path="/booktheme/:themeId" element={<ThemeBooks />} />
        <Route path="/book/:bookId" element={<BookLessons />} />
        <Route path="/book-completion" element={<BookCompletion />} />
        <Route path="/lesson/:slugOrId" element={<LessonPage />} />
        <Route path="/lesson" element={<LessonPage />} />
        <Route path="/tag/:tagName" element={<TagLessons />} />
        <Route path="/weekly-lessons" element={<WeeklyLessons />} />
        <Route path="/profile" element={<UserProfilePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/test-lesson" element={<TestLesson />} />
        <Route path="/terms" element={<TermsOfService />} />
        <Route path="/tutoriels" element={<Tutorials />} />
        <Route path="/klcj" element={<KLCJ />} />
        <Route path="/azkara" element={<Azkara />} />
        <Route path="/daf-yomi" element={<DafYomi />} />
        <Route path="/dafyomi" element={<DafYomi />} />
        <Route path="/donations" element={<Donations />} />
        <Route path="/dons" element={<Donations />} />
        <Route path="/offline" element={<OfflineManager />} />
        <Route
          path="/jewishTimer"
          element={
            <ProtectedRoute>
              <MaJournee />
            </ProtectedRoute>
          }
        />
        <Route path="/ma-journee" element={<Navigate to="/jewishTimer" replace />} />
        <Route path="/heshbon" element={<Navigate to="/jewishTimer" replace />} />
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute requiredRole="admin">
              <Admin />
            </ProtectedRoute>
          }
        />
        <Route path="/study-group/:groupId" element={<StudyGroupPage />} />
        <Route path="/:slug" element={<ThemeRedirect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster position="bottom-center" toastOptions={{ style: { marginBottom: '70px' } }} />
      <BottomNav />
    </ErrorBoundary>
        </GlobalAudioPlayer>
  );
}