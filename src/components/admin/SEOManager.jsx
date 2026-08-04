import React, { useState, useEffect } from 'react';
import {
  useSEOSettings,
  useUpdateSEOSettings,
  useBulkUpdatePageSEO
} from '../../hooks/useSEOSettings';
import { useAllLessons, useBooks } from '../../hooks/api';
import { supabase } from '../../lib/supabase/client';
import toast from 'react-hot-toast';

export function SEOManager() {
  const { data: seoSettings, isLoading } = useSEOSettings();
  const { lessons: allLessons } = useAllLessons();
  const { books: allBooks } = useBooks();
  const updateSettings = useUpdateSEOSettings();
  const bulkUpdate = useBulkUpdatePageSEO();

  const [selectedBooks, setSelectedBooks] = useState([]);
  const [selectedLessons, setSelectedLessons] = useState([]);
  const [indexablePages, setIndexablePages] = useState([]);
  const [loadingIndexable, setLoadingIndexable] = useState(false);

  const globalEnabled = seoSettings?.global_seo_enabled?.enabled || false;

  const robotsUrl = `https://torademy.com/robots.txt`;
  const sitemapUrl = `https://torademy.com/sitemap.xml`;

  useEffect(() => {
    loadIndexablePages();
  }, []);

  const loadIndexablePages = async () => {
    setLoadingIndexable(true);
    try {
      const { data, error } = await supabase
        .from('page_seo_metadata')
        .select('*')
        .eq('is_indexable', true);

      if (error) throw error;
      setIndexablePages(data || []);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoadingIndexable(false);
    }
  };

  const handleToggleGlobalSEO = async () => {
    try {
      await updateSettings.mutateAsync({
        key: 'global_seo_enabled',
        value: {
          ...seoSettings.global_seo_enabled,
          enabled: !globalEnabled
        }
      });

      toast.success(
        !globalEnabled
          ? 'SEO activé'
          : 'SEO désactivé'
      );
    } catch (error) {
      toast.error(error.message);
    }
  };

  const handleIndexAllContent = async () => {
    if (!globalEnabled) {
      toast.error("Active d'abord le SEO global");
      return;
    }

    if (!confirm('Indexer tout le contenu ?')) return;

    try {
      toast.loading('Préparation des URLs...', { id: 'sitemap' });

      const pagesMap = new Map();

      (allBooks || []).forEach(book => {
        pagesMap.set(`book_${book.id}`, {
          page_type: 'book',
          page_id: book.id,
          is_indexable: true
        });
      });

      const { data: themes } = await supabase.from('themes').select('id');
      (themes || []).forEach(theme => {
        pagesMap.set(`theme_${theme.id}`, {
          page_type: 'theme',
          page_id: theme.id,
          is_indexable: true
        });
      });

      (allLessons || []).forEach(lesson => {
        pagesMap.set(`lesson_${lesson.id}`, {
          page_type: 'lesson',
          page_id: lesson.id,
          is_indexable: true
        });
      });

      const pages = Array.from(pagesMap.values());

      await supabase
        .from('page_seo_metadata')
        .upsert(pages, {
          onConflict: 'page_type,page_id'
        });

      await generateFullSitemap();

      toast.success(`✅ ${pages.length} pages indexées`, { id: 'sitemap' });

      loadIndexablePages();
    } catch (error) {
      toast.error(error.message, { id: 'sitemap' });
    }
  };

  const generateFullSitemap = async () => {
  try {
    toast.loading('Génération du sitemap...', { id: 'sitemap' });

    const { data: indexable, error } = await supabase
      .from('page_seo_metadata')
      .select('*')
      .eq('is_indexable', true);

    if (error) throw error;

    if (!indexable || indexable.length === 0) {
      toast.error("Aucune page indexable trouvée", { id: 'sitemap' });
      return;
    }

    // ✅ On charge TOUT une seule fois (pas de .in())
    const [
      { data: lessonsData },
      { data: booksData },
      { data: themesData }
    ] = await Promise.all([
      supabase.from('lessons').select('id, slug, created_at'),
      supabase.from('books').select('id, slug, created_at'),
      supabase.from('themes').select('id, slug, created_at')
    ]);

    const lessonsMap = new Map((lessonsData || []).map(l => [l.id, l]));
    const booksMap = new Map((booksData || []).map(b => [b.id, b]));
    const themesMap = new Map((themesData || []).map(t => [t.id, t]));

    const urls = [];

    for (const page of indexable) {
      let url = null;
      let lastmod = null;

      if (page.page_type === 'lesson') {
        const lesson = lessonsMap.get(page.page_id);
        if (lesson) {
          url = `https://torademy.com/lesson/${lesson.slug || lesson.id}`;
          lastmod = lesson.created_at;
        }
      }

      if (page.page_type === 'book') {
        const book = booksMap.get(page.page_id);
        if (book) {
          url = `https://torademy.com/book/${book.slug || book.id}`;
          lastmod = book.created_at;
        }
      }

      if (page.page_type === 'theme') {
        const theme = themesMap.get(page.page_id);
        if (theme) {
          url = `https://torademy.com/booktheme/${theme.slug || theme.id}`;
          lastmod = theme.created_at;
        }
      }

      if (url) {
        urls.push({
          loc: url,
          changefreq: 'weekly',
          priority: page.page_type === 'book' ? '0.8' : '0.6',
          lastmod: lastmod
            ? new Date(lastmod).toISOString().split('T')[0]
            : null
        });
      }
    }

    if (urls.length === 0) {
      toast.error("Aucune URL valide générée", { id: 'sitemap' });
      return;
    }

    await fetch('https://torademy.com/generate-sitemap.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token: "TORAD2626!",
        urls
      })
    });

    toast.success(`✅ Sitemap publié (${urls.length} URLs)`, { id: 'sitemap' });

  } catch (error) {
    toast.error(error.message, { id: 'sitemap' });
    console.error(error);
  }
};


  if (isLoading) {
    return <div className="p-8">Chargement...</div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Gestion SEO Automatique</h1>

      <div className="bg-white shadow rounded-lg p-6 mb-8">
        <h2 className="text-xl font-semibold mb-4">SEO Global</h2>

        <div className="flex justify-between items-center">
          <div>
            <p>
              {globalEnabled
                ? "Le site est indexable"
                : "Le site est privé"}
            </p>
          </div>

          <button
            onClick={handleToggleGlobalSEO}
            className={`px-6 py-2 rounded text-white ${
              globalEnabled
                ? 'bg-red-600'
                : 'bg-green-600'
            }`}
          >
            {globalEnabled ? 'Désactiver' : 'Activer'}
          </button>
        </div>

        <div className="mt-4 text-sm">
          <div>
            <strong>robots.txt :</strong> {robotsUrl}
          </div>
          <div>
            <strong>sitemap.xml :</strong> {sitemapUrl}
          </div>
        </div>
      </div>

      <div className="bg-yellow-100 p-6 rounded-lg">
        <h2 className="text-xl font-bold mb-4">
          Indexation complète
        </h2>

        <button
          onClick={handleIndexAllContent}
          className="px-6 py-3 bg-green-600 text-white rounded"
        >
          Tout indexer automatiquement
        </button>
      </div>
    </div>
  );
}
