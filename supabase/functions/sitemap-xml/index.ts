import { createClient } from 'npm:@supabase/supabase-js@2.39.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: seoSettings, error: settingsError } = await supabase
      .from('seo_settings')
      .select('*')
      .eq('key', 'global_seo_enabled')
      .maybeSingle();

    if (settingsError) {
      console.error('Error fetching SEO settings:', settingsError);
      throw settingsError;
    }

    const globalEnabled = seoSettings?.value?.enabled || false;

    if (!globalEnabled) {
      const emptySitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://torademy.com/</loc>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`;

      return new Response(emptySitemap, {
        status: 200,
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/xml',
          'Cache-Control': 'public, max-age=3600',
        },
      });
    }

    const { data: indexablePages, error: pagesError } = await supabase
      .from('page_seo_metadata')
      .select('*')
      .eq('is_indexable', true);

    if (pagesError) {
      console.error('Error fetching indexable pages:', pagesError);
      throw pagesError;
    }

    const baseUrl = 'https://torademy.com';

    const urls = [
      {
        loc: baseUrl + '/',
        changefreq: 'daily',
        priority: '1.0',
      },
    ];

    (indexablePages || []).forEach((page: any) => {
      let url = '';
      let priority = '0.6';
      let changefreq = 'weekly';

      switch (page.page_type) {
        case 'lesson':
          url = `${baseUrl}/lesson/${page.page_id}`;
          priority = '0.7';
          break;
        case 'book':
          url = `${baseUrl}/book/${page.page_id}`;
          priority = '0.8';
          changefreq = 'daily';
          break;
        case 'theme':
          url = `${baseUrl}/booktheme/${page.page_id}`;
          priority = '0.9';
          changefreq = 'weekly';
          break;
        case 'tag':
          url = `${baseUrl}/tag/${page.page_id}`;
          priority = '0.5';
          break;
        default:
          return;
      }

      const lastmod = page.updated_at
        ? new Date(page.updated_at).toISOString().split('T')[0]
        : undefined;

      urls.push({
        loc: url,
        changefreq,
        priority,
        lastmod,
      });
    });

    const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (url) => `  <url>
    <loc>${url.loc}</loc>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>${
      url.lastmod ? `
    <lastmod>${url.lastmod}</lastmod>` : ''
    }
  </url>`
  )
  .join('\n')}
</urlset>`;

    return new Response(sitemap, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/xml',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (error) {
    console.error('Error generating sitemap.xml:', error);
    const errorSitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://torademy.com/</loc>
  </url>
</urlset>`;

    return new Response(errorSitemap, {
      status: 500,
      headers: {
        ...corsHeaders,
        'Content-Type': 'application/xml',
      },
    });
  }
});
