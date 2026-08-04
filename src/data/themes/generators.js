// Theme data generators
export function generateGuemaraData(authorId) {
  return {
    themes: [{
      id: crypto.randomUUID(),
      name: 'Guemara',
      description: 'Study of Talmudic texts and commentaries',
      image_url: null,
      created_at: new Date().toISOString()
    }],
    books: [],
    lessons: []
  };
}

export function generateHalakhaData(authorId) {
  return {
    themes: [{
      id: crypto.randomUUID(),
      name: 'Halakha',
      description: 'Jewish law and legal texts',
      image_url: null,
      created_at: new Date().toISOString()
    }],
    books: [],
    lessons: []
  };
}

export function generateMoussarData(authorId) {
  return {
    themes: [{
      id: crypto.randomUUID(),
      name: 'Moussar',
      description: 'Jewish ethics and moral teachings',
      image_url: null,
      created_at: new Date().toISOString()
    }],
    books: [],
    lessons: []
  };
}

export function generateJewishCalendarData(authorId) {
  return {
    themes: [{
      id: crypto.randomUUID(),
      name: 'Jewish Calendar',
      description: 'Understanding the Jewish calendar and holidays',
      image_url: null,
      created_at: new Date().toISOString()
    }],
    books: [],
    lessons: []
  };
}