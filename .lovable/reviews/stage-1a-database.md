# Stage 1A: database change for your approval

Approved and applied on 1 January 2027 as `0038_stage_1a_roles_selling_switches.sql`. The SQL below is exactly what ran. No public-site publish was performed.

## In plain words

- Five new staff roles are added beside "admin" and "staff": support, manager, finance, examiner, auditor.
- Staff access now needs the authenticator code. A staff member signed in without it is treated as a normal customer until they enter the code. Today there are no staff or admin accounts, so nobody is locked out.
- Support and manager roles can see and update requests by default. Other permissions are still ticked per person by an admin, as now.
- A list of the seven businesses with a selling switch. All are off. GETS Trading can never be switched on, even by the system itself. Selling can be switched on only by an admin, and only when there are at least two admins.
- Each staff member can be given the businesses they cover. Admins cover all.
- Once there are two admins, the database refuses to remove an admin if that would leave fewer than two.
- An admin can remove a staff role from a person (there is no way to do that today).
- A log table for scheduled jobs (filled from stage 1G).

## Existing data

No table, column or row is dropped, renamed or edited. Three existing functions are replaced in place with the same names and inputs: `has_role`, `has_permission`, `set_admin_permission`.

Row counts immediately before and after the change were identical: 55 requests, 7 profiles, 3,610 audit entries, 25 permission rows, 0 role rows, 8 invitations, 2 Academy payments.

## The SQL

```sql
-- 1. New staff roles (existing values untouched)
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'support';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'manager';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'finance';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'examiner';
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'auditor';

-- 2. Authenticator check: true only for a session verified with an authenticator code
CREATE OR REPLACE FUNCTION public.staff_mfa_ok() RETURNS boolean
LANGUAGE sql STABLE SET search_path = public AS $$
  SELECT auth.role() = 'service_role' OR coalesce(auth.jwt()->>'aal','') = 'aal2'
$$;
REVOKE EXECUTE ON FUNCTION public.staff_mfa_ok() FROM public, anon;
GRANT EXECUTE ON FUNCTION public.staff_mfa_ok() TO authenticated, service_role;

-- 3. Existing checks, same names and inputs, now requiring the authenticator
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT (auth.role() = 'service_role' OR (_user_id = auth.uid() AND public.staff_mfa_ok()))
    AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.has_permission(_user_id uuid, _permission text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT (auth.role() = 'service_role' OR (_user_id = auth.uid() AND public.staff_mfa_ok())) AND (
    EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = _user_id AND r.role::text = 'admin')
    OR EXISTS (
      SELECT 1 FROM public.admin_permissions p
      JOIN public.user_roles r ON r.user_id = p.user_id AND r.role::text <> 'admin'
      WHERE p.user_id = _user_id AND p.permission = _permission)
    OR (_permission = 'view_requests' AND EXISTS (
      SELECT 1 FROM public.user_roles r WHERE r.user_id = _user_id AND r.role::text IN ('support','manager')))
  )
$$;

CREATE OR REPLACE FUNCTION public.set_admin_permission(p_user_id uuid, p_permission text, p_granted boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Only full administrators can change permissions'; END IF;
  IF p_permission NOT IN ('view_requests','edit_content','manage_availability','manage_team') THEN RAISE EXCEPTION 'Unknown permission'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = p_user_id AND role::text <> 'admin') THEN RAISE EXCEPTION 'Permissions can only be given to staff members'; END IF;
  IF p_granted THEN
    INSERT INTO public.admin_permissions(user_id, permission, granted_by) VALUES (p_user_id, p_permission, auth.uid()) ON CONFLICT DO NOTHING;
  ELSE
    DELETE FROM public.admin_permissions WHERE user_id = p_user_id AND permission = p_permission;
  END IF;
END $$;

-- 4. Businesses and the selling switch
CREATE TABLE public.businesses (
  code text PRIMARY KEY,
  name text NOT NULL,
  can_sell boolean NOT NULL DEFAULT true,
  selling_on boolean NOT NULL DEFAULT false,
  sort integer NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now(),
  updated_by uuid,
  CONSTRAINT businesses_selling_needs_can_sell CHECK (can_sell OR NOT selling_on),
  CONSTRAINT businesses_trading_never_sells CHECK (code <> 'trading' OR (NOT can_sell AND NOT selling_on))
);
GRANT SELECT ON public.businesses TO anon, authenticated;
GRANT ALL ON public.businesses TO service_role;
ALTER TABLE public.businesses ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read businesses" ON public.businesses FOR SELECT TO anon, authenticated USING (true);
INSERT INTO public.businesses (code, name, can_sell, sort) VALUES
  ('fuel', 'GET Fuels', true, 1),
  ('power', 'GET Power', true, 2),
  ('electricity', 'GET Electricity', true, 3),
  ('auto', 'GET AUTO', true, 4),
  ('academy', 'GET Academy', true, 5),
  ('eea54', 'EEA54.Africa', true, 6),
  ('trading', 'GETS Trading', false, 7);
CREATE TRIGGER businesses_audit AFTER INSERT OR UPDATE OR DELETE ON public.businesses
  FOR EACH ROW EXECUTE FUNCTION public.write_audit();

CREATE OR REPLACE FUNCTION public.set_business_selling(p_code text, p_on boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v public.businesses;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Only full administrators can switch selling on or off'; END IF;
  SELECT * INTO v FROM public.businesses WHERE code = p_code FOR UPDATE;
  IF v.code IS NULL THEN RAISE EXCEPTION 'Unknown business'; END IF;
  IF p_on AND NOT v.can_sell THEN RAISE EXCEPTION '% takes enquiries only and cannot be switched on', v.name; END IF;
  IF p_on AND (SELECT count(*) FROM public.user_roles WHERE role::text = 'admin') < 2 THEN
    RAISE EXCEPTION 'Selling can be switched on only when there are at least two administrators';
  END IF;
  UPDATE public.businesses SET selling_on = p_on, updated_at = now(), updated_by = auth.uid() WHERE code = p_code;
END $$;
REVOKE EXECUTE ON FUNCTION public.set_business_selling(text, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.set_business_selling(text, boolean) TO authenticated, service_role;

-- 5. Which businesses each staff member covers
CREATE TABLE public.staff_business_scope (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  business_code text NOT NULL REFERENCES public.businesses(code),
  granted_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, business_code)
);
CREATE INDEX staff_business_scope_business_idx ON public.staff_business_scope (business_code);
GRANT SELECT ON public.staff_business_scope TO authenticated;
GRANT ALL ON public.staff_business_scope TO service_role;
ALTER TABLE public.staff_business_scope ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own or team managers read business scope" ON public.staff_business_scope FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()) OR (SELECT public.has_permission((SELECT auth.uid()), 'manage_team')));
CREATE TRIGGER staff_business_scope_audit AFTER INSERT OR UPDATE OR DELETE ON public.staff_business_scope
  FOR EACH ROW EXECUTE FUNCTION public.write_audit();

CREATE OR REPLACE FUNCTION public.set_staff_business(p_user_id uuid, p_code text, p_granted boolean) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Only full administrators can change business cover'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.businesses WHERE code = p_code) THEN RAISE EXCEPTION 'Unknown business'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = p_user_id AND role::text <> 'admin') THEN RAISE EXCEPTION 'Business cover can only be given to staff members'; END IF;
  IF p_granted THEN
    INSERT INTO public.staff_business_scope(user_id, business_code, granted_by) VALUES (p_user_id, p_code, auth.uid()) ON CONFLICT DO NOTHING;
  ELSE
    DELETE FROM public.staff_business_scope WHERE user_id = p_user_id AND business_code = p_code;
  END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.set_staff_business(uuid, text, boolean) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.set_staff_business(uuid, text, boolean) TO authenticated, service_role;

CREATE OR REPLACE FUNCTION public.staff_covers_business(_user_id uuid, _code text) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT (auth.role() = 'service_role' OR (_user_id = auth.uid() AND public.staff_mfa_ok())) AND (
    EXISTS (SELECT 1 FROM public.user_roles r WHERE r.user_id = _user_id AND r.role::text = 'admin')
    OR EXISTS (SELECT 1 FROM public.staff_business_scope s WHERE s.user_id = _user_id AND s.business_code = _code)
  )
$$;
REVOKE EXECUTE ON FUNCTION public.staff_covers_business(uuid, text) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.staff_covers_business(uuid, text) TO authenticated, service_role;

-- 6. Never fewer than two administrators once there are two
CREATE OR REPLACE FUNCTION public.keep_two_admins() RETURNS trigger
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE n integer;
BEGIN
  IF OLD.role::text <> 'admin' THEN
    IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
  END IF;
  IF TG_OP = 'UPDATE' AND NEW.role::text = 'admin' AND NEW.user_id = OLD.user_id THEN RETURN NEW; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('keep_two_admins'));
  SELECT count(*) INTO n FROM public.user_roles WHERE role::text = 'admin';
  IF n = 2 THEN
    RAISE EXCEPTION 'At least two administrators are required. Add another administrator before removing this one.';
  END IF;
  IF TG_OP = 'DELETE' THEN RETURN OLD; ELSE RETURN NEW; END IF;
END $$;
CREATE TRIGGER user_roles_keep_two_admins BEFORE UPDATE OR DELETE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.keep_two_admins();

-- 7. Remove a staff role (admins only)
CREATE OR REPLACE FUNCTION public.remove_staff_role(p_user_id uuid, p_role public.app_role) RETURNS void
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Only full administrators can remove a role'; END IF;
  DELETE FROM public.user_roles WHERE user_id = p_user_id AND role = p_role;
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = p_user_id AND role::text <> 'admin') THEN
    DELETE FROM public.admin_permissions WHERE user_id = p_user_id;
    DELETE FROM public.staff_business_scope WHERE user_id = p_user_id;
  END IF;
END $$;
REVOKE EXECUTE ON FUNCTION public.remove_staff_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.remove_staff_role(uuid, public.app_role) TO authenticated, service_role;

-- 8. Scheduled job log
CREATE TABLE public.job_runs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  job text NOT NULL,
  started_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  ok boolean,
  detail text
);
CREATE INDEX job_runs_job_started_idx ON public.job_runs (job, started_at DESC);
GRANT SELECT ON public.job_runs TO authenticated;
GRANT ALL ON public.job_runs TO service_role;
ALTER TABLE public.job_runs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Team managers read job runs" ON public.job_runs FOR SELECT TO authenticated
  USING ((SELECT public.has_permission((SELECT auth.uid()), 'manage_team')));
```
