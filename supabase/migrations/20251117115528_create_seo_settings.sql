/*
  # SEO Settings System
  
  1. New Tables
    - `seo_settings`
      - `id` (uuid, primary key)
      - `key` (text, unique) - Setting identifier
      - `value` (jsonb) - Setting value
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
    
    - `page_seo_metadata`
      - `id` (uuid, primary key)
      - `page_type` (text) - Type de page: 'lesson', 'book', 'theme', 'home', etc.
      - `page_id` (text) - ID de la ressource (lesson_id, book_id, etc.)
      - `is_indexable` (boolean) - Si la page peut être crawlée par Google
      - `meta_title` (text) - Titre SEO personnalisé
      - `meta_description` (text) - Description SEO
      - `meta_keywords` (text[]) - Mots-clés
      - `og_image` (text) - Image Open Graph
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  2. Security
    - Enable RLS on both tables
    - Public can read seo_settings for display
    - Only admins can modify
    - Public can read page_seo_metadata for indexable pages
  
  3. Default Settings
    - Global SEO disabled by default (site private)
    - Can be enabled per-page or globally
*/

-- Create seo_settings table
CREATE TABLE IF NOT EXISTS seo_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  key text UNIQUE NOT NULL,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create page_seo_metadata table
CREATE TABLE IF NOT EXISTS page_seo_metadata (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  page_type text NOT NULL,
  page_id text NOT NULL,
  is_indexable boolean DEFAULT false,
  meta_title text,
  meta_description text,
  meta_keywords text[],
  og_image text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(page_type, page_id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_page_seo_metadata_page_type ON page_seo_metadata(page_type);
CREATE INDEX IF NOT EXISTS idx_page_seo_metadata_page_id ON page_seo_metadata(page_id);
CREATE INDEX IF NOT EXISTS idx_page_seo_metadata_indexable ON page_seo_metadata(is_indexable) WHERE is_indexable = true;

-- Enable RLS
ALTER TABLE seo_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE page_seo_metadata ENABLE ROW LEVEL SECURITY;

-- Policies for seo_settings
CREATE POLICY "Anyone can read SEO settings"
  ON seo_settings FOR SELECT
  TO public
  USING (true);

CREATE POLICY "Only admins can insert SEO settings"
  ON seo_settings FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

CREATE POLICY "Only admins can update SEO settings"
  ON seo_settings FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

CREATE POLICY "Only admins can delete SEO settings"
  ON seo_settings FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Policies for page_seo_metadata
CREATE POLICY "Anyone can read indexable page metadata"
  ON page_seo_metadata FOR SELECT
  TO public
  USING (is_indexable = true OR auth.uid() IS NOT NULL);

CREATE POLICY "Only admins can insert page SEO metadata"
  ON page_seo_metadata FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

CREATE POLICY "Only admins can update page SEO metadata"
  ON page_seo_metadata FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

CREATE POLICY "Only admins can delete page SEO metadata"
  ON page_seo_metadata FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Insert default global SEO setting (DISABLED by default = site private)
INSERT INTO seo_settings (key, value)
VALUES 
  ('global_seo_enabled', '{"enabled": false, "site_name": "Torademy", "site_description": "L''académie Torah - Cours et études de Torah en ligne"}'::jsonb),
  ('default_meta', '{"title": "Torademy - L''académie Torah", "description": "Accédez à des milliers de cours de Torah en ligne", "keywords": ["torah", "étude", "juif", "cours"]}'::jsonb),
  ('robots_config', '{"allow_all": false, "crawl_delay": 1, "disallowed_paths": ["/admin", "/profile", "/study-group"]}'::jsonb)
ON CONFLICT (key) DO NOTHING;

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_seo_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_seo_settings_updated_at
  BEFORE UPDATE ON seo_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_seo_updated_at();

CREATE TRIGGER update_page_seo_metadata_updated_at
  BEFORE UPDATE ON page_seo_metadata
  FOR EACH ROW
  EXECUTE FUNCTION update_seo_updated_at();