CREATE OR REPLACE FUNCTION public.submit_service_request(p_request_type text, p_service_name text, p_contact_name text, p_contact_email text, p_contact_phone text DEFAULT NULL::text, p_company_name text DEFAULT NULL::text, p_location text DEFAULT NULL::text, p_details jsonb DEFAULT '{}'::jsonb)
 RETURNS text
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_reference text;
  v_type text := lower(trim(coalesce(p_request_type, '')));
  v_name text := trim(coalesce(p_contact_name, ''));
  v_email text := lower(trim(coalesce(p_contact_email, '')));
  v_phone text := nullif(trim(coalesce(p_contact_phone, '')), '');
  v_digits int := length(regexp_replace(coalesce(p_contact_phone, ''), '[^0-9]', '', 'g'));
BEGIN
  IF NOT public.request_ip_allowed('lead', 5, 600) THEN RETURN 'RATE_LIMITED'; END IF;
  IF NOT (v_type = ANY ('{academy-application,auto-charger,auto-quote,auto-test-drive,academy-certification,academy-corporate,academy-support,academy-waitlist,bills,careers,cng-maintenance,cng-refuelling,cngbook,community,contact,diesel,eea,electricity,equipment,ev,ev-hybrid-services,fleet-transition,fuel,host-site,invest,paas,quote,sophia,trading-access,training,whatsapp}'::text[])) THEN RAISE EXCEPTION 'This form type is not recognised. Please refresh the page and try again.'; END IF;
  IF length(v_name) = 0 THEN RAISE EXCEPTION 'Please enter your name.'; END IF;
  IF length(v_name) > 200 THEN RAISE EXCEPTION 'Your name is too long.'; END IF;
  IF v_email <> '' AND (length(v_email) > 255 OR v_email !~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]{2,}$') THEN
    RAISE EXCEPTION 'Enter a valid email address.';
  END IF;
  IF v_email = '' AND (v_digits NOT BETWEEN 10 AND 15) THEN RAISE EXCEPTION 'Enter a valid email address or phone number.'; END IF;
  IF octet_length(coalesce(p_details, '{}'::jsonb)::text) > 10240 THEN
    RAISE EXCEPTION 'Your message is too long. Please shorten it and try again.';
  END IF;
  INSERT INTO public.service_requests (user_id, request_type, service_name, contact_name, contact_email,
    contact_phone, company_name, location, details)
  VALUES (auth.uid(), left(v_type, 80), left(trim(coalesce(p_service_name, v_type)), 160), v_name, v_email,
    left(v_phone, 40), left(nullif(trim(coalesce(p_company_name, '')), ''), 200),
    left(nullif(trim(coalesce(p_location, '')), ''), 200), coalesce(p_details, '{}'::jsonb))
  RETURNING reference INTO v_reference;
  RETURN v_reference;
END $function$

;
