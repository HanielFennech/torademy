import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminNav } from '../components/admin/AdminNav';
import { ThemeManager } from '../components/admin/ThemeManager';
import { BookManager } from '../components/admin/BookManager';
import { ChapterManager } from '../components/admin/ChapterManager';
import LessonManager from '../components/admin/LessonManager';
import { AuthorManager } from '../components/admin/AuthorManager';
import { UserManager } from '../components/admin/UserManager';
import { StudyGroupManager } from '../components/admin/StudyGroupManager';
import { DataImport } from '../components/admin/DataImport';
import { BannerManager } from '../components/admin/BannerManager';
import { SederYomiManager } from '../components/admin/SederYomiManager';
import { StatsManager } from '../components/admin/StatsManager';
import { TextSearchManager } from '../components/admin/TextSearchManager';
import { ErrorReportManager } from '../components/admin/ErrorReportManager';
import { AnnouncementManager } from '../components/admin/AnnouncementManager';
import { SEOManager } from '../components/admin/SEOManager';
import KLCJManager from '../components/admin/KLCJManager';
import { DedicationManager } from '../components/admin/DedicationManager';
import EmbeddingsManager from '../components/admin/EmbeddingsManager';
import { SearchSettingsManager } from '../components/admin/SearchSettingsManager';
import { testSupabaseCRUD } from '../lib/supabase/test';

export function Admin() {
  return (
    <div className="min-h-screen bg-gray-100">
      <AdminNav />
      <div className="py-10">
        <main>
          <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
            <Routes>
              <Route index element={<Navigate to="import" replace />} />
              <Route path="import" element={<DataImport />} />
              <Route path="themes" element={<ThemeManager />} />
              <Route path="books" element={<BookManager />} />
              <Route path="chapters" element={<ChapterManager />} />
              <Route path="lessons" element={<LessonManager />} />
              <Route path="authors" element={<AuthorManager />} />
              <Route path="users" element={<UserManager />} />
              <Route path="study-groups" element={<StudyGroupManager />} />
              <Route path="seder-yomi" element={<SederYomiManager />} />
              <Route path="banner" element={<BannerManager />} />
              <Route path="announcements" element={<AnnouncementManager />} />
              <Route path="stats" element={<StatsManager />} />
              <Route path="error-reports" element={<ErrorReportManager />} />
              <Route path="text-search" element={<TextSearchManager />} />
              <Route path="seo" element={<SEOManager />} />
              <Route path="klcj" element={<KLCJManager />} />
              <Route path="dedications" element={<DedicationManager />} />
              <Route path="embeddings" element={<EmbeddingsManager />} />
              <Route path="search-settings" element={<SearchSettingsManager />} />
              <Route path="*" element={<Navigate to="/admin/import" replace />} />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  );
}