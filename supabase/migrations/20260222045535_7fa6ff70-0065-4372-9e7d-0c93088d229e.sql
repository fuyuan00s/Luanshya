
-- 项目主表
CREATE TABLE public.projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  leader TEXT NOT NULL,
  project_type TEXT DEFAULT '科技研发',
  status TEXT NOT NULL DEFAULT '草稿',
  start_date DATE,
  end_date DATE,
  budget_total NUMERIC(12,2) DEFAULT 0,
  budget_used NUMERIC(12,2) DEFAULT 0,
  description TEXT,
  objectives TEXT,
  technical_route TEXT,
  expected_results TEXT,
  current_node TEXT DEFAULT '项目创建',
  node_status TEXT DEFAULT '待提交',
  progress INTEGER DEFAULT 0,
  expert_group TEXT,
  result_type TEXT,
  has_outsource BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 项目材料表
CREATE TABLE public.project_materials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  stage TEXT NOT NULL DEFAULT '立项',
  version TEXT DEFAULT 'V1.0',
  uploader TEXT NOT NULL,
  status TEXT DEFAULT '待审核',
  file_url TEXT,
  file_size BIGINT,
  remarks TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 资金流水表
CREATE TABLE public.finance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
  record_type TEXT NOT NULL, -- '到账' or '支出'
  category TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  description TEXT,
  record_date DATE NOT NULL DEFAULT CURRENT_DATE,
  operator TEXT,
  voucher_no TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 专家评审表
CREATE TABLE public.expert_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID REFERENCES public.projects(id) ON DELETE CASCADE NOT NULL,
  expert_name TEXT NOT NULL,
  review_type TEXT NOT NULL DEFAULT '立项评审',
  opinion TEXT,
  conclusion TEXT NOT NULL DEFAULT '待评审',
  review_date TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 启用 RLS
ALTER TABLE public.projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.project_materials ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.finance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expert_reviews ENABLE ROW LEVEL SECURITY;

-- 暂时公开访问（后续添加认证后需更新）
CREATE POLICY "Public read projects" ON public.projects FOR SELECT USING (true);
CREATE POLICY "Public insert projects" ON public.projects FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update projects" ON public.projects FOR UPDATE USING (true);
CREATE POLICY "Public delete projects" ON public.projects FOR DELETE USING (true);

CREATE POLICY "Public read materials" ON public.project_materials FOR SELECT USING (true);
CREATE POLICY "Public insert materials" ON public.project_materials FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update materials" ON public.project_materials FOR UPDATE USING (true);
CREATE POLICY "Public delete materials" ON public.project_materials FOR DELETE USING (true);

CREATE POLICY "Public read finance" ON public.finance_records FOR SELECT USING (true);
CREATE POLICY "Public insert finance" ON public.finance_records FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update finance" ON public.finance_records FOR UPDATE USING (true);
CREATE POLICY "Public delete finance" ON public.finance_records FOR DELETE USING (true);

CREATE POLICY "Public read reviews" ON public.expert_reviews FOR SELECT USING (true);
CREATE POLICY "Public insert reviews" ON public.expert_reviews FOR INSERT WITH CHECK (true);
CREATE POLICY "Public update reviews" ON public.expert_reviews FOR UPDATE USING (true);
CREATE POLICY "Public delete reviews" ON public.expert_reviews FOR DELETE USING (true);

-- updated_at 触发器
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_projects_updated_at BEFORE UPDATE ON public.projects FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_materials_updated_at BEFORE UPDATE ON public.project_materials FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
