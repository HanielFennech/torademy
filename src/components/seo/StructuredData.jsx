import { useEffect } from 'react';

export function StructuredData({ data }) {
  useEffect(() => {
    if (!data) return;

    const scriptId = 'structured-data-' + (data['@type'] || 'default');

    let script = document.getElementById(scriptId);
    if (!script) {
      script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }

    script.textContent = JSON.stringify(data);

    return () => {
      const existingScript = document.getElementById(scriptId);
      if (existingScript) {
        existingScript.remove();
      }
    };
  }, [data]);

  return null;
}

export function createLessonStructuredData(lesson, book, author) {
  return {
    '@context': 'https://schema.org',
    '@type': 'LearningResource',
    name: lesson.title || 'Leçon',
    description: lesson.description || lesson.summary || 'Leçon de Torah',
    educationalLevel: 'All Levels',
    teaches: book?.name || 'Torah',
    inLanguage: 'fr',
    isPartOf: book ? {
      '@type': 'Book',
      name: book.name,
      author: author ? {
        '@type': 'Person',
        name: author.name
      } : undefined
    } : undefined,
    url: `https://torademy.com/lesson/${lesson.slug || lesson.id}`,
    provider: {
      '@type': 'EducationalOrganization',
      name: 'Torademy',
      url: 'https://torademy.com'
    },
    about: {
      '@type': 'Thing',
      name: 'Torah Study'
    },
    datePublished: lesson.created_at,
    dateModified: lesson.updated_at
  };
}

export function createBookStructuredData(book, author, lessons = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Book',
    name: book.name,
    description: book.description || `Livre d'étude de Torah: ${book.name}`,
    inLanguage: 'fr',
    author: author ? {
      '@type': 'Person',
      name: author.name
    } : undefined,
    numberOfPages: lessons.length || undefined,
    publisher: {
      '@type': 'Organization',
      name: 'Torademy'
    },
    url: `https://torademy.com/book/${book.id}`,
    about: {
      '@type': 'Thing',
      name: 'Torah Study'
    }
  };
}

export function createCourseStructuredData(theme, books = []) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: theme.name,
    description: theme.description || `Cours sur le thème: ${theme.name}`,
    provider: {
      '@type': 'EducationalOrganization',
      name: 'Torademy',
      url: 'https://torademy.com'
    },
    educationalLevel: 'All Levels',
    inLanguage: 'fr',
    hasCourseInstance: books.map(book => ({
      '@type': 'CourseInstance',
      name: book.name,
      courseMode: 'online',
      url: `https://torademy.com/book/${book.id}`
    }))
  };
}
