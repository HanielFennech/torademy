/*
  # Add banner settings table
  
  1. Changes
    - Create settings table for storing banner configuration
    - Add mode and custom lessons columns
    
  2. Security
    - Enable RLS
    - Allow public read access
    - Allow authenticated users to update settings
*/

CREATE TABLE IF NOT EXISTS public.settings (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    key text NOT NULL UNIQUE,
    value jsonb NOT NULL DEFAULT '{}'::jsonb,
    created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Public read access"
    ON public.settings
    FOR SELECT
    TO public
    USING (true);

CREATE POLICY "Authenticated users can update settings"
    ON public.settings
    FOR ALL
    TO authenticated
    USING (auth.uid() IS NOT NULL)
    WITH CHECK (auth.uid() IS NOT NULL);

-- Insert default banner settings
INSERT INTO public.settings (key, value)
VALUES (
    'banner',
    '{"mode": "latest", "customLessons": []}'::jsonb
)
ON CONFLICT (key) DO NOTHING;

-- Add trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_settings_updated_at
    BEFORE UPDATE ON public.settings
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();