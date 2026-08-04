import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useThemeBySlugOrId } from '../hooks/useThemeBySlugOrId';
import { useBookBySlugOrId } from '../hooks/useBookBySlugOrId';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export function ThemeRedirect() {
  const navigate = useNavigate();
  const { slug } = useParams();
  const { theme, isLoading: themeLoading } = useThemeBySlugOrId(slug);
  const { book, isLoading: bookLoading } = useBookBySlugOrId(slug);

  useEffect(() => {
    if (!themeLoading && !bookLoading) {
      if (theme) {
        navigate(`/booktheme/${theme.slug || theme.id}`, { replace: true });
      } else if (book) {
        navigate(`/book/${book.slug || book.id}`, { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    }
  }, [theme, book, themeLoading, bookLoading, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white flex items-center justify-center">
      <LoadingSpinner />
    </div>
  );
}
