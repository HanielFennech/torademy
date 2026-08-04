import { useMutation } from '@tanstack/react-query';
import { supabase } from '../lib/supabase/client';

export function useSitemapGenerator() {
  return useMutation({
    mutationFn: async () => {
      const { data: seoSettings } = await supabase
        .from('seo_settings')
        .select('*')
        .eq('key', 'global_seo_enabled')
        .maybeSingle();

      if (!seoSettings?.value?.enabled) {
        return {
          success: false,
          message: 'SEO global désactivé. Activez-le d\'abord.'
        };
      }

      const { data: indexablePages } = await supabase
        .from('page_seo_metadata')
        .select('*')
        .eq('is_indexable', true);

      const baseUrl = 'https://torademy.com';

      const urls = [
        {
          loc: baseUrl + '/',
          changefreq: 'daily',
          priority: '1.0'
        }
      ];

      (indexablePages || []).forEach(page => {
        let url = '';
        switch (page.page_type) {
          case 'lesson':
            url = `${baseUrl}/lesson/${page.page_id}`;
            break;
          case 'book':
            url = `${baseUrl}/book/${page.page_id}`;
            break;
          case 'theme':
            url = `${baseUrl}/booktheme/${page.page_id}`;
            break;
          case 'tag':
            url = `${baseUrl}/tag/${page.page_id}`;
            break;
          default:
            return;
        }

        urls.push({
          loc: url,
          changefreq: 'weekly',
          priority: page.page_type === 'book' ? '0.8' : '0.6',
          lastmod: new Date(page.updated_at).toISOString().split('T')[0]
        });
      });

      const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url>
    <loc>${url.loc}</loc>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>${url.lastmod ? `
    <lastmod>${url.lastmod}</lastmod>` : ''}
  </url>`).join('\n')}
</urlset>`;

      return {
        success: true,
        sitemap,
        count: urls.length,
        message: `Sitemap généré avec ${urls.length} URLs`
      };
    }
  });
}
