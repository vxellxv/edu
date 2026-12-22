alter table public.learning_objectives
  add column if not exists objective_type text not null default 'tujuan';

alter table public.learning_objectives
  drop constraint if exists learning_objectives_objective_type_check;

alter table public.learning_objectives
  add constraint learning_objectives_objective_type_check
  check (objective_type in ('capaian', 'tujuan'));

-- Keep existing content and place the earliest record in the Capaian column.
with ranked as (
  select id, row_number() over (partition by subject order by created_at, id) as position
  from public.learning_objectives
)
update public.learning_objectives as objective
set objective_type = case when ranked.position = 1 then 'capaian' else 'tujuan' end
from ranked
where ranked.id = objective.id;
