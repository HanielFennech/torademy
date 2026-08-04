class API {
  constructor() {
    this.initialized = false;
  }

  async init() {
    if (this.initialized) return true;
    
    try {
      // Initialize storage if empty
      const data = localStorage.getItem('jewish-lessons-db');
      if (!data) {
        const initialData = {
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
          studyGroups: []
        };
        localStorage.setItem('jewish-lessons-db', JSON.stringify(initialData));
      }
      
      this.initialized = true;
      return true;
    } catch (error) {
      console.error('API initialization failed:', error);
      throw new Error('Impossible d\'initialiser le stockage local');
    }
  }
}

export const apiService = new API();