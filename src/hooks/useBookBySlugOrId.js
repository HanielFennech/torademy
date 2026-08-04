import { useMemo } from 'react';
import { useBooks } from './api';

export function useBookBySlugOrId(slugOrId) {
  const { books = [], isLoading } = useBooks();

  const book = useMemo(() => {
    if (!slugOrId || !books.length) return null;

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slugOrId);

    if (isUuid) {
      return books.find(b => b.id === slugOrId);
    }

    return books.find(b => b.slug === slugOrId);
  }, [books, slugOrId]);

  return { book, isLoading };
}
