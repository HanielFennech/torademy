import { SupabaseRepository } from './supabase';
import { StorageRepository } from './storage';

// Determine which repository to use based on environment
const USE_SUPABASE = import.meta.env.VITE_APP_MODE === 'production';

export function createRepository(name) {
  const Repository = USE_SUPABASE ? SupabaseRepository : StorageRepository;
  return new Repository(name);
}

// Export specific repositories
const themesRepository = createRepository('themes');
const booksRepository = createRepository('books');
const chaptersRepository = createRepository('chapters');
const lessonsRepository = createRepository('lessons');
const authorsRepository = createRepository('authors');
const studyGroupsRepository = createRepository('study_groups');
const statsRepository = createRepository('lesson_stats');