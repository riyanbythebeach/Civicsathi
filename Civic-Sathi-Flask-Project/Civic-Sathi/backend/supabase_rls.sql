-- Recommended Row Level Security (RLS) policies and indexes for Civic Sathi
-- Note: The Flask backend connects using SUPABASE_SERVICE_ROLE_KEY, which
-- bypasses RLS. These policies protect direct PostgREST / anon / authenticated
-- access while keeping RLS enabled on all public tables.

-- 1. Helpful indexes for foreign keys and frequent filters
CREATE INDEX IF NOT EXISTS idx_complaints_citizen_id ON public.complaints (citizen_id);
CREATE INDEX IF NOT EXISTS idx_complaints_department_id ON public.complaints (department_id);
CREATE INDEX IF NOT EXISTS idx_complaints_status ON public.complaints (status);
CREATE INDEX IF NOT EXISTS idx_complaints_created_at ON public.complaints (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_complaint_history_complaint_id ON public.complaint_history (complaint_id);

-- 2. Departments: public read-only catalog
DROP POLICY IF EXISTS "departments_select_public" ON public.departments;
CREATE POLICY "departments_select_public"
ON public.departments
FOR SELECT
TO anon, authenticated
USING (true);

-- 3. Profiles: users can read/update only their own profile (if using Supabase Auth)
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own"
ON public.profiles
FOR SELECT
TO authenticated
USING ((SELECT auth.uid()) = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
ON public.profiles
FOR UPDATE
TO authenticated
USING ((SELECT auth.uid()) = id)
WITH CHECK ((SELECT auth.uid()) = id);

-- 4. Complaints: citizens see/create only their own; authorities see/update all
DROP POLICY IF EXISTS "complaints_select_role_scoped" ON public.complaints;
CREATE POLICY "complaints_select_role_scoped"
ON public.complaints
FOR SELECT
TO authenticated
USING (
  citizen_id = (SELECT auth.uid())
  OR EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid()) AND p.role = 'authority'
  )
);

DROP POLICY IF EXISTS "complaints_insert_citizen_own" ON public.complaints;
CREATE POLICY "complaints_insert_citizen_own"
ON public.complaints
FOR INSERT
TO authenticated
WITH CHECK (citizen_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS "complaints_update_authority_only" ON public.complaints;
CREATE POLICY "complaints_update_authority_only"
ON public.complaints
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid()) AND p.role = 'authority'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = (SELECT auth.uid()) AND p.role = 'authority'
  )
);

-- 5. Complaint history: visible to complaint owner or authority
DROP POLICY IF EXISTS "complaint_history_select_role_scoped" ON public.complaint_history;
CREATE POLICY "complaint_history_select_role_scoped"
ON public.complaint_history
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.complaints c
    WHERE c.id = complaint_id AND (
      c.citizen_id = (SELECT auth.uid())
      OR EXISTS (
        SELECT 1 FROM public.profiles p
        WHERE p.id = (SELECT auth.uid()) AND p.role = 'authority'
      )
    )
  )
);
