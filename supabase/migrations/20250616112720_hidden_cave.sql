-- Create error_reports table
CREATE TABLE IF NOT EXISTS public.error_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  user_email text NOT NULL,
  error_type text NOT NULL,
  description text NOT NULL,
  context jsonb DEFAULT '{}'::jsonb,
  status text NOT NULL DEFAULT 'new',
  resolved_at timestamptz DEFAULT NULL,
  created_at timestamptz DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.error_reports ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Public insert access"
  ON public.error_reports
  FOR INSERT
  TO public
  WITH CHECK (true);

CREATE POLICY "Admin read access"
  ON public.error_reports
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
      AND role = 'admin'
    )
  );

CREATE POLICY "Admin update access"
  ON public.error_reports
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
      AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
      AND role = 'admin'
    )
  );

-- Create function to sanitize error report inputs
CREATE OR REPLACE FUNCTION sanitize_error_report()
RETURNS TRIGGER AS $$
BEGIN
  -- Sanitize description to prevent XSS
  NEW.description = regexp_replace(NEW.description, E'[<>]', '', 'g');
  
  -- Ensure context is valid JSON and doesn't contain executable code
  IF NEW.context IS NOT NULL THEN
    -- Convert to text and back to ensure it's valid JSON
    NEW.context = NEW.context::text::jsonb;
    
    -- Remove any potentially dangerous content
    IF NEW.context::text ~* '<script|javascript:|onerror=|onclick=' THEN
      NEW.context = '{}'::jsonb;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to sanitize error reports before insert
CREATE TRIGGER sanitize_error_report_trigger
BEFORE INSERT ON public.error_reports
FOR EACH ROW
EXECUTE FUNCTION sanitize_error_report();