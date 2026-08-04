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

    const { data: settings, error } = await supabase
      .from('seo_settings')
      .select('*')
      .eq('key', 'global_seo_enabled')
      .maybeSingle();

    if (error) {
      console.error('Error fetching SEO settings:', error);
      throw error;
    }

    const globalEnabled = settings?.value?.enabled || false;

    let robotsContent = '';

    if (globalEnabled) {
      robotsContent = `# Torademy - Robots.txt
# Site indexable

User-agent: *
Allow: /

# Admin areas (always private)
Disallow: /admin/
Disallow: /profile
Disallow: /study-group/

# Auth pages (always private)
Disallow: /login
Disallow: /register
Disallow: /reset-password

# Sitemap
Sitemap: https://torademy.com/sitemap.xml
`;
    } else {
      robotsContent = `# Torademy - Robots.txt
# Site privé, non indexable

User-agent: *
Disallow: /
`;
    }

    return new Response(robotsContent, {
      status: 200,
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/plain',
        'Cache-Control': 'public, max-age=3600',
      },
    });
  } catch (error) {
    console.error('Error generating robots.txt:', error);
    return new Response(`# Error generating robots.txt\nUser-agent: *\nDisallow: /`, {
      status: 500,
      headers: {
        ...corsHeaders,
        'Content-Type': 'text/plain',
      },
    });
  }
});
