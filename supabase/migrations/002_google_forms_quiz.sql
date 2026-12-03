-- EduSpace: pembaruan penilaian untuk format formulir (pilihan ganda, checkbox, jawaban singkat, esai)
-- Jalankan file ini di Supabase SQL Editor setelah memasang versi aplikasi ini.

create or replace function public.submit_quiz_attempt(p_quiz_id uuid, p_answers jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_keys jsonb;
  v_questions jsonb;
  v_question jsonb;
  v_given jsonb;
  v_key jsonb;
  v_total_points numeric := 0;
  v_earned_points numeric := 0;
  v_points numeric;
  v_type text;
  v_i integer := 0;
  v_score integer;
begin
  if v_user is null then
    raise exception 'Harus login untuk mengerjakan latihan.';
  end if;

  if jsonb_typeof(p_answers) <> 'object' then
    raise exception 'Format jawaban tidak valid.';
  end if;

  select q.questions, k.answers
    into v_questions, v_keys
  from public.quizzes q
  join public.quiz_answer_keys k on k.quiz_id = q.id
  where q.id = p_quiz_id and q.is_published = true;

  if v_questions is null or v_keys is null then
    raise exception 'Paket latihan tidak tersedia.';
  end if;

  for v_question in select value from jsonb_array_elements(v_questions)
  loop
    v_type := coalesce(v_question ->> 'type', 'multiple_choice');
    v_key := v_keys -> v_i;
    v_given := p_answers -> v_i::text;
    v_points := greatest(coalesce((v_question ->> 'points')::numeric, 10), 1);

    -- Esai/paragraf dikumpulkan untuk penilaian manual, tidak masuk skor otomatis.
    if v_type <> 'paragraph' then
      v_total_points := v_total_points + v_points;
      if v_type = 'short_answer' then
        if lower(trim(coalesce(v_given #>> '{}', ''))) = lower(trim(coalesce(v_key #>> '{}', ''))) then
          v_earned_points := v_earned_points + v_points;
        end if;
      elsif v_given is not null and v_given = v_key then
        -- JSONB equality menangani angka pilihan ganda dan array checkbox.
        v_earned_points := v_earned_points + v_points;
      end if;
    end if;
    v_i := v_i + 1;
  end loop;

  if v_total_points = 0 then
    v_score := 0;
  else
    v_score := round((v_earned_points / v_total_points) * 100)::integer;
  end if;

  insert into public.quiz_attempts (quiz_id, user_id, answers, score)
  values (p_quiz_id, v_user, p_answers, v_score);

  return v_score;
end;
$$;

revoke all on function public.submit_quiz_attempt(uuid, jsonb) from public;
grant execute on function public.submit_quiz_attempt(uuid, jsonb) to authenticated;
