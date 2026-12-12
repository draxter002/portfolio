-- 003_rls_policies.sql
-- Row Level Security (RLS) policies for all portfolio tables

-- Enable RLS on every table
ALTER TABLE public.profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skill_groups ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.experience ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.education ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;

-- Helper function to check if the authenticated user is the designated owner
CREATE OR REPLACE FUNCTION public.is_owner()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (auth.jwt() ->> 'email') = 'paulagnik9@gmail.com';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1. Profile policies
CREATE POLICY "Public Read Profile"
  ON public.profile FOR SELECT
  USING (true);

CREATE POLICY "Owner Insert Profile"
  ON public.profile FOR INSERT
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Update Profile"
  ON public.profile FOR UPDATE
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Delete Profile"
  ON public.profile FOR DELETE
  USING (public.is_owner());

-- 2. Projects policies (public sees published, owner sees all)
CREATE POLICY "Public Read Published Projects"
  ON public.projects FOR SELECT
  USING (published = true OR public.is_owner());

CREATE POLICY "Owner Insert Projects"
  ON public.projects FOR INSERT
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Update Projects"
  ON public.projects FOR UPDATE
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Delete Projects"
  ON public.projects FOR DELETE
  USING (public.is_owner());

-- 3. Skill Groups policies
CREATE POLICY "Public Read Skill Groups"
  ON public.skill_groups FOR SELECT
  USING (true);

CREATE POLICY "Owner Insert Skill Groups"
  ON public.skill_groups FOR INSERT
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Update Skill Groups"
  ON public.skill_groups FOR UPDATE
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Delete Skill Groups"
  ON public.skill_groups FOR DELETE
  USING (public.is_owner());

-- 4. Skills policies
CREATE POLICY "Public Read Skills"
  ON public.skills FOR SELECT
  USING (true);

CREATE POLICY "Owner Insert Skills"
  ON public.skills FOR INSERT
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Update Skills"
  ON public.skills FOR UPDATE
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Delete Skills"
  ON public.skills FOR DELETE
  USING (public.is_owner());

-- 5. Experience policies
CREATE POLICY "Public Read Experience"
  ON public.experience FOR SELECT
  USING (true);

CREATE POLICY "Owner Insert Experience"
  ON public.experience FOR INSERT
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Update Experience"
  ON public.experience FOR UPDATE
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Delete Experience"
  ON public.experience FOR DELETE
  USING (public.is_owner());

-- 6. Education policies
CREATE POLICY "Public Read Education"
  ON public.education FOR SELECT
  USING (true);

CREATE POLICY "Owner Insert Education"
  ON public.education FOR INSERT
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Update Education"
  ON public.education FOR UPDATE
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Delete Education"
  ON public.education FOR DELETE
  USING (public.is_owner());

-- 7. Achievements policies
CREATE POLICY "Public Read Achievements"
  ON public.achievements FOR SELECT
  USING (true);

CREATE POLICY "Owner Insert Achievements"
  ON public.achievements FOR INSERT
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Update Achievements"
  ON public.achievements FOR UPDATE
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Delete Achievements"
  ON public.achievements FOR DELETE
  USING (public.is_owner());

-- 8. Resumes policies (Public sees current, owner sees all)
CREATE POLICY "Public Read Current Resumes"
  ON public.resumes FOR SELECT
  USING (is_current = true OR public.is_owner());

CREATE POLICY "Owner Insert Resumes"
  ON public.resumes FOR INSERT
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Update Resumes"
  ON public.resumes FOR UPDATE
  USING (public.is_owner())
  WITH CHECK (public.is_owner());

CREATE POLICY "Owner Delete Resumes"
  ON public.resumes FOR DELETE
  USING (public.is_owner());
