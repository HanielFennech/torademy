import { useMemo } from 'react';
import { useThemes } from './api';

export function useThemeBySlugOrId(slugOrId) {
  const { themes = [], isLoading } = useThemes();

  const theme = useMemo(() => {
    if (!slugOrId || !themes.length) return null;

    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(slugOrId);

    if (isUuid) {
      return themes.find(t => t.id === slugOrId);
    }

    return themes.find(t => t.slug === slugOrId);
  }, [themes, slugOrId]);

  return { theme, isLoading };
}
