/**
 * Initial database state type definitions
 */

export const INITIAL_STATE = {
  themes: [],
  authors: [],
  books: [],
  chapters: [],
  lessons: [],
  stats: {},
  settings: {
    banner: {
      mode: 'latest',
      customLessons: []
    }
  },
  studyGroups: [],
  study_group_members: [],
  lesson_progress: [],
  lesson_stats: []
};