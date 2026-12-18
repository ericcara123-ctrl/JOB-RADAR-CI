CREATE OR REPLACE FUNCTION public.submit_application(
  p_job_id UUID,
  p_applicant_name TEXT,
  p_applicant_email TEXT,
  p_phone TEXT,
  p_message TEXT
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_token UUID;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM public.jobs
    WHERE id = p_job_id AND status = 'published'
  ) THEN
    RAISE EXCEPTION 'Cette offre n’est pas disponible.';
  END IF;

  IF COALESCE(trim(p_applicant_name), '') = ''
     OR COALESCE(trim(p_applicant_email), '') = ''
     OR COALESCE(trim(p_phone), '') = ''
     OR COALESCE(trim(p_message), '') = '' THEN
    RAISE EXCEPTION 'Tous les champs sont obligatoires.';
  END IF;

  INSERT INTO public.applications (
    job_id,
    applicant_name,
    applicant_email,
    phone,
    message
  )
  VALUES (
    p_job_id,
    trim(p_applicant_name),
    trim(p_applicant_email),
    trim(p_phone),
    trim(p_message)
  )
  RETURNING tracking_token INTO v_token;

  RETURN v_token;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_application(UUID, TEXT, TEXT, TEXT, TEXT)
FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.submit_application(UUID, TEXT, TEXT, TEXT, TEXT)
TO anon, authenticated;
