
-- Create role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'project_leader', 'expert', 'user');

-- Create profiles table
CREATE TABLE public.profiles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view all profiles" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Users can update own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER update_profiles_updated_at
BEFORE UPDATE ON public.profiles
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  UNIQUE (user_id, role)
);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function for role checks
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

-- RLS for user_roles: only admins can manage, users can read own
CREATE POLICY "Users can view own roles" ON public.user_roles FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can manage roles" ON public.user_roles FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Auto-create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.email));
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Now update existing tables RLS: drop old permissive-to-all policies and add authenticated-only

-- PROJECTS
DROP POLICY IF EXISTS "Public read projects" ON public.projects;
DROP POLICY IF EXISTS "Public insert projects" ON public.projects;
DROP POLICY IF EXISTS "Public update projects" ON public.projects;
DROP POLICY IF EXISTS "Public delete projects" ON public.projects;

CREATE POLICY "Authenticated read projects" ON public.projects FOR SELECT TO authenticated USING (true);
CREATE POLICY "Admin or leader can insert projects" ON public.projects FOR INSERT TO authenticated WITH CHECK (
  public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'project_leader')
);
CREATE POLICY "Admin or leader can update projects" ON public.projects FOR UPDATE TO authenticated USING (
  public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'project_leader')
);
CREATE POLICY "Admin can delete projects" ON public.projects FOR DELETE TO authenticated USING (
  public.has_role(auth.uid(), 'admin')
);

-- PROJECT_MATERIALS
DROP POLICY IF EXISTS "Public read materials" ON public.project_materials;
DROP POLICY IF EXISTS "Public insert materials" ON public.project_materials;
DROP POLICY IF EXISTS "Public update materials" ON public.project_materials;
DROP POLICY IF EXISTS "Public delete materials" ON public.project_materials;

CREATE POLICY "Authenticated read materials" ON public.project_materials FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth insert materials" ON public.project_materials FOR INSERT TO authenticated WITH CHECK (
  public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'project_leader')
);
CREATE POLICY "Auth update materials" ON public.project_materials FOR UPDATE TO authenticated USING (
  public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'project_leader')
);
CREATE POLICY "Admin delete materials" ON public.project_materials FOR DELETE TO authenticated USING (
  public.has_role(auth.uid(), 'admin')
);

-- FINANCE_RECORDS
DROP POLICY IF EXISTS "Public read finance" ON public.finance_records;
DROP POLICY IF EXISTS "Public insert finance" ON public.finance_records;
DROP POLICY IF EXISTS "Public update finance" ON public.finance_records;
DROP POLICY IF EXISTS "Public delete finance" ON public.finance_records;

CREATE POLICY "Authenticated read finance" ON public.finance_records FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth insert finance" ON public.finance_records FOR INSERT TO authenticated WITH CHECK (
  public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'project_leader')
);
CREATE POLICY "Auth update finance" ON public.finance_records FOR UPDATE TO authenticated USING (
  public.has_role(auth.uid(), 'admin')
);
CREATE POLICY "Admin delete finance" ON public.finance_records FOR DELETE TO authenticated USING (
  public.has_role(auth.uid(), 'admin')
);

-- EXPERT_REVIEWS
DROP POLICY IF EXISTS "Public read reviews" ON public.expert_reviews;
DROP POLICY IF EXISTS "Public insert reviews" ON public.expert_reviews;
DROP POLICY IF EXISTS "Public update reviews" ON public.expert_reviews;
DROP POLICY IF EXISTS "Public delete reviews" ON public.expert_reviews;

CREATE POLICY "Authenticated read reviews" ON public.expert_reviews FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth insert reviews" ON public.expert_reviews FOR INSERT TO authenticated WITH CHECK (
  public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'expert')
);
CREATE POLICY "Auth update reviews" ON public.expert_reviews FOR UPDATE TO authenticated USING (
  public.has_role(auth.uid(), 'admin') OR public.has_role(auth.uid(), 'expert')
);
CREATE POLICY "Admin delete reviews" ON public.expert_reviews FOR DELETE TO authenticated USING (
  public.has_role(auth.uid(), 'admin')
);
