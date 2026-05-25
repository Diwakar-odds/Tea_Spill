-- ══════════════════════════════════════════════════════════════
--  Tea Spill ☕ — Fix Search RLS Policy
--  Run this in: Supabase Dashboard → SQL Editor → New Query
--  This ensures that logged-in users can search the users table.
-- ══════════════════════════════════════════════════════════════

-- Ensure RLS is enabled
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Allow any authenticated user to search/read the users table
CREATE POLICY "Allow authenticated users to read users"
ON public.users
FOR SELECT
TO authenticated
USING (true);
