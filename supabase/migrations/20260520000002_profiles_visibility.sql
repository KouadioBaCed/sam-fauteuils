/*
  # Profile visibility & self-management

  New rules:
    - Admins are invisible to other admins. An admin sees their own row
      and all `user` rows, never another admin.
    - Anyone signed in can update their own row (name, etc.) — role changes
      remain gated by the existing guard trigger (only admins can change
      role, and never their own to a non-admin if they would lock themselves
      out, which is enforced in the UI).
    - Anyone signed in can delete their own profile row (self-delete) —
      this severs backoffice access since the auth.users row no longer
      maps to a profile and selectIsStaff becomes false. The auth.users
      row itself stays until cleaned by a service-role admin operation.
    - Admins can delete `user` accounts only; admin-to-admin delete is
      blocked at the policy level.
*/

-- ---------------------------------------------------------------------------
-- SELECT: self OR (admin AND target.role <> 'admin')
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "users_profiles_self_or_admin_read" ON public.users_profiles;

CREATE POLICY "users_profiles_self_or_admin_read"
  ON public.users_profiles
  FOR SELECT
  TO authenticated
  USING (
    id = auth.uid()
    OR (
      public.is_admin()
      AND role <> 'admin'
    )
  );

-- ---------------------------------------------------------------------------
-- UPDATE: self OR (admin AND target.role <> 'admin')
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "users_profiles_self_or_admin_update" ON public.users_profiles;

CREATE POLICY "users_profiles_self_or_admin_update"
  ON public.users_profiles
  FOR UPDATE
  TO authenticated
  USING (
    id = auth.uid()
    OR (
      public.is_admin()
      AND role <> 'admin'
    )
  )
  WITH CHECK (
    id = auth.uid()
    OR (
      public.is_admin()
      AND role <> 'admin'
    )
  );

-- ---------------------------------------------------------------------------
-- DELETE: self OR (admin AND target.role = 'user')
--   Admins can never delete another admin (and don't see them either).
-- ---------------------------------------------------------------------------
DROP POLICY IF EXISTS "users_profiles_admin_delete" ON public.users_profiles;
DROP POLICY IF EXISTS "users_profiles_self_or_admin_delete" ON public.users_profiles;

CREATE POLICY "users_profiles_self_or_admin_delete"
  ON public.users_profiles
  FOR DELETE
  TO authenticated
  USING (
    id = auth.uid()
    OR (
      public.is_admin()
      AND role = 'user'
    )
  );
