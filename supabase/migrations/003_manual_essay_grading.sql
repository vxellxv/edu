-- EduSpace V8: panel hasil pengerjaan dan penilaian esai manual.
-- Jalankan satu kali setelah migrasi 002_google_forms_quiz.sql.

alter table public.quiz_attempts
  add column if not exists manual_grades jsonb not null default '{}'::jsonb,
  add column if not exists feedback text,
  add column if not exists graded_by uuid references auth.users(id) on delete set null,
  add column if not exists graded_at timestamptz,
  add column if not exists final_score integer check (final_score between 0 and 100);

create or replace function public.admin_list_quiz_attempts()
returns table (
  attempt_id uuid,
  quiz_id uuid,
  quiz_title text,
  subject text,
  questions jsonb,
  student_id uuid,
  student_name text,
  auto_score integer,
  final_score integer,
  answers jsonb,
  manual_grades jsonb,
  feedback text,
  submitted_at timestamptz,
  graded_at timestamptz
)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_eduspace_admin() then
    raise exception 'Hanya admin yang dapat melihat semua hasil latihan.';
  end if;
  return query
  select a.id, a.quiz_id, q.title, q.subject, q.questions,
         a.user_id, coalesce(p.full_name, 'Siswa'), a.score, a.final_score,
         a.answers, a.manual_grades, a.feedback, a.submitted_at, a.graded_at
  from public.quiz_attempts a
  join public.quizzes q on q.id = a.quiz_id
  left join public.profiles p on p.id = a.user_id
  order by a.submitted_at desc;
end;
$$;

create or replace function public.admin_grade_quiz_attempt(
  p_attempt_id uuid,
  p_manual_grades jsonb,
  p_feedback text default null
)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_attempt public.quiz_attempts%rowtype;
  v_questions jsonb;
  v_question jsonb;
  v_index integer := 0;
  v_total numeric := 0;
  v_auto_total numeric := 0;
  v_manual_earned numeric := 0;
  v_mark numeric;
  v_points numeric;
  v_final integer;
begin
  if not public.is_eduspace_admin() then
    raise exception 'Hanya admin yang dapat memberi nilai.';
  end if;
  if jsonb_typeof(p_manual_grades) <> 'object' then
    raise exception 'Format nilai esai tidak valid.';
  end if;

  select * into v_attempt
  from public.quiz_attempts
  where id = p_attempt_id;
  if not found then raise exception 'Hasil pengerjaan tidak ditemukan.'; end if;

  select questions into v_questions from public.quizzes where id = v_attempt.quiz_id;
  for v_question in select value from jsonb_array_elements(v_questions)
  loop
    v_points := greatest(coalesce((v_question ->> 'points')::numeric, 10), 1);
    v_total := v_total + v_points;
    if coalesce(v_question ->> 'type', 'multiple_choice') = 'paragraph' then
      v_mark := coalesce((p_manual_grades ->> v_index::text)::numeric, 0);
      if v_mark < 0 or v_mark > v_points then
        raise exception 'Nilai pertanyaan % harus antara 0 dan %.', v_index + 1, v_points;
      end if;
      v_manual_earned := v_manual_earned + v_mark;
    else
      v_auto_total := v_auto_total + v_points;
    end if;
    v_index := v_index + 1;
  end loop;

  if v_total = 0 then
    v_final := 0;
  else
    v_final := round(((v_attempt.score::numeric / 100 * v_auto_total + v_manual_earned) / v_total) * 100)::integer;
  end if;

  update public.quiz_attempts
  set manual_grades = p_manual_grades,
      feedback = nullif(trim(coalesce(p_feedback, '')), ''),
      graded_by = auth.uid(),
      graded_at = now(),
      final_score = v_final
  where id = p_attempt_id;
  return v_final;
end;
$$;

revoke all on function public.admin_list_quiz_attempts() from public;
revoke all on function public.admin_grade_quiz_attempt(uuid, jsonb, text) from public;
grant execute on function public.admin_list_quiz_attempts() to authenticated;
grant execute on function public.admin_grade_quiz_attempt(uuid, jsonb, text) to authenticated;
