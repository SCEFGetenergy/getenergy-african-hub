CREATE TABLE public.academy_intake (
  id uuid PRIMARY KEY REFERENCES public.service_requests(id) ON DELETE CASCADE,
  reference text NOT NULL UNIQUE,
  stage text NOT NULL DEFAULT 'applied' CHECK (stage IN ('applied','complete','exam_invited','exam_paid','offered','accepted','enrolled','regretted','waitlisted','withdrawn')),
  group_assigned text CHECK (group_assigned IN ('A','B','C','D','E','F')),
  tuition_due_ngn integer CHECK (tuition_due_ngn BETWEEN 0 AND 50000),
  offer_deadline date,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid,
  CONSTRAINT academy_intake_offer_needs_group CHECK (stage NOT IN ('offered','accepted','enrolled') OR group_assigned IS NOT NULL)
);
CREATE INDEX academy_intake_stage_idx ON public.academy_intake (stage, created_at DESC);

CREATE TABLE public.academy_intake_receipts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid NOT NULL REFERENCES public.academy_intake(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('application','exam','tuition')),
  transfer_reference text NOT NULL CHECK (char_length(transfer_reference) BETWEEN 3 AND 80),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX academy_intake_receipts_request_idx ON public.academy_intake_receipts (request_id, created_at DESC);

GRANT SELECT, UPDATE ON public.academy_intake TO authenticated;
GRANT SELECT ON public.academy_intake_receipts TO authenticated;
GRANT ALL ON public.academy_intake, public.academy_intake_receipts TO service_role;

ALTER TABLE public.academy_intake ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.academy_intake_receipts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Team reads intake applications" ON public.academy_intake FOR SELECT TO authenticated
  USING ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')));
CREATE POLICY "Team updates intake applications" ON public.academy_intake FOR UPDATE TO authenticated
  USING ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')))
  WITH CHECK ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')));
CREATE POLICY "Team reads intake payment reports" ON public.academy_intake_receipts FOR SELECT TO authenticated
  USING ((SELECT public.has_permission((SELECT auth.uid()), 'view_requests')));

-- Keep identity columns fixed and stamp who changed a record.
CREATE OR REPLACE FUNCTION public.stamp_academy_intake() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  NEW.id := OLD.id; NEW.reference := OLD.reference; NEW.created_at := OLD.created_at;
  NEW.updated_at := now(); NEW.updated_by := auth.uid();
  RETURN NEW;
END $$;
CREATE TRIGGER academy_intake_stamp BEFORE UPDATE ON public.academy_intake FOR EACH ROW EXECUTE FUNCTION public.stamp_academy_intake();
CREATE TRIGGER academy_intake_audit AFTER UPDATE ON public.academy_intake FOR EACH ROW EXECUTE FUNCTION public.write_audit();

-- Every saved intake application gets a tracking record.
CREATE OR REPLACE FUNCTION public.attach_academy_intake() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NEW.request_type = 'academy-application' AND NEW.details ? 'intake_application' THEN
    INSERT INTO public.academy_intake (id, reference) VALUES (NEW.id, NEW.reference) ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
CREATE TRIGGER academy_intake_attach AFTER INSERT ON public.service_requests FOR EACH ROW EXECUTE FUNCTION public.attach_academy_intake();

INSERT INTO public.academy_intake (id, reference)
SELECT id, reference FROM public.service_requests
WHERE request_type = 'academy-application' AND details ? 'intake_application' AND deleted_at IS NULL
ON CONFLICT DO NOTHING;

-- Applicants prove ownership with the Application ID and the email they applied with.
CREATE OR REPLACE FUNCTION public.academy_intake_lookup(p_reference text, p_email text) RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT i.id FROM public.academy_intake i JOIN public.service_requests r ON r.id = i.id
  WHERE i.reference = upper(trim(coalesce(p_reference, '')))
    AND lower(r.contact_email) = lower(trim(coalesce(p_email, '')))
    AND r.deleted_at IS NULL
$$;
REVOKE ALL ON FUNCTION public.academy_intake_lookup(text, text) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.academy_intake_status(p_reference text, p_email text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_id uuid; v_out jsonb;
BEGIN
  IF NOT public.request_ip_allowed('intake-status', 40, 600) THEN RETURN jsonb_build_object('status', 'rate_limited'); END IF;
  v_id := public.academy_intake_lookup(p_reference, p_email);
  IF v_id IS NULL THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  SELECT jsonb_build_object(
    'status', 'ok', 'reference', i.reference, 'stage', i.stage,
    'group', coalesce(i.group_assigned, left(r.details->>'group1', 1)),
    'group_confirmed', i.group_assigned IS NOT NULL,
    'deadline', i.offer_deadline, 'tuition_due', i.tuition_due_ngn,
    'reported', coalesce((SELECT jsonb_agg(DISTINCT x.kind) FROM public.academy_intake_receipts x WHERE x.request_id = i.id), '[]'::jsonb))
  INTO v_out FROM public.academy_intake i JOIN public.service_requests r ON r.id = i.id WHERE i.id = v_id;
  RETURN v_out;
END $$;

CREATE OR REPLACE FUNCTION public.academy_intake_report_payment(p_reference text, p_email text, p_transfer_reference text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_id uuid; v_kind text; v_ref text := trim(coalesce(p_transfer_reference, ''));
BEGIN
  IF NOT public.request_ip_allowed('intake-receipt', 6, 600) THEN RETURN jsonb_build_object('status', 'rate_limited'); END IF;
  v_id := public.academy_intake_lookup(p_reference, p_email);
  IF v_id IS NULL THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  IF char_length(v_ref) NOT BETWEEN 3 AND 80 THEN RETURN jsonb_build_object('status', 'invalid'); END IF;
  SELECT CASE stage WHEN 'applied' THEN 'application' WHEN 'exam_invited' THEN 'exam' WHEN 'accepted' THEN 'tuition' END
    INTO v_kind FROM public.academy_intake WHERE id = v_id;
  IF v_kind IS NULL THEN RETURN jsonb_build_object('status', 'not_due'); END IF;
  IF (SELECT count(*) FROM public.academy_intake_receipts WHERE request_id = v_id AND kind = v_kind) >= 5 THEN
    RETURN jsonb_build_object('status', 'too_many');
  END IF;
  INSERT INTO public.academy_intake_receipts (request_id, kind, transfer_reference) VALUES (v_id, v_kind, v_ref);
  RETURN jsonb_build_object('status', 'ok', 'kind', v_kind);
END $$;

CREATE OR REPLACE FUNCTION public.academy_intake_accept(p_reference text, p_email text) RETURNS jsonb
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v_id uuid; v_stage text;
BEGIN
  IF NOT public.request_ip_allowed('intake-accept', 10, 600) THEN RETURN jsonb_build_object('status', 'rate_limited'); END IF;
  v_id := public.academy_intake_lookup(p_reference, p_email);
  IF v_id IS NULL THEN RETURN jsonb_build_object('status', 'not_found'); END IF;
  UPDATE public.academy_intake
     SET stage = CASE WHEN tuition_due_ngn = 0 THEN 'enrolled' ELSE 'accepted' END
   WHERE id = v_id AND stage = 'offered' AND (offer_deadline IS NULL OR offer_deadline >= (now() AT TIME ZONE 'Africa/Lagos')::date)
   RETURNING stage INTO v_stage;
  IF v_stage IS NULL THEN RETURN jsonb_build_object('status', 'not_offered'); END IF;
  RETURN jsonb_build_object('status', 'ok', 'stage', v_stage);
END $$;

REVOKE ALL ON FUNCTION public.academy_intake_status(text, text), public.academy_intake_report_payment(text, text, text), public.academy_intake_accept(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.academy_intake_status(text, text), public.academy_intake_report_payment(text, text, text), public.academy_intake_accept(text, text) TO anon, authenticated, service_role;
REVOKE ALL ON FUNCTION public.stamp_academy_intake(), public.attach_academy_intake() FROM PUBLIC, anon, authenticated;

-- Tell the owner when an applicant reports a payment.
CREATE TRIGGER academy_intake_receipt_alert AFTER INSERT ON public.academy_intake_receipts FOR EACH ROW EXECUTE FUNCTION public.notify_new_lead();