
-- 1. 项目来源
ALTER TABLE public.projects ADD COLUMN project_source text NULL DEFAULT NULL;

-- 2. 经费预算明细
ALTER TABLE public.projects ADD COLUMN budget_direct numeric NULL DEFAULT 0;
ALTER TABLE public.projects ADD COLUMN budget_indirect numeric NULL DEFAULT 0;
ALTER TABLE public.projects ADD COLUMN budget_direct_no_equipment numeric NULL DEFAULT 0;

-- 3. 合同信息
ALTER TABLE public.projects ADD COLUMN contract_no text NULL DEFAULT NULL;
ALTER TABLE public.projects ADD COLUMN contract_partner text NULL DEFAULT NULL;
ALTER TABLE public.projects ADD COLUMN contract_amount numeric NULL DEFAULT 0;
