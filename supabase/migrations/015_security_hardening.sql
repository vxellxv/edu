-- EduSpace V40: hardening hak akses fungsi dan tabel inti.
-- Jalankan SEKALI di Supabase SQL Editor setelah seluruh migrasi V001-V014.
-- Tidak mengubah atau menghapus data pengguna.

-- Fungsi pemeriksa role hanya boleh dipanggil oleh pengguna terautentikasi.
revoke all on function public.is_eduspace_admin() from public;
revoke all on function public.is_eduspace_admin() from anon;
grant execute on function public.is_eduspace_admin() to authenticated;

-- Fungsi submit/penilaian hanya boleh dipanggil melalui sesi terautentikasi.
revoke all on function public.submit_quiz_attempt(uuid, jsonb) from public;
revoke all on function public.submit_quiz_attempt(uuid, jsonb) from anon;
grant execute on function public.submit_quiz_attempt(uuid, jsonb) to authenticated;

revoke all on function public.admin_list_quiz_attempts() from public;
revoke all on function public.admin_list_quiz_attempts() from anon;
grant execute on function public.admin_list_quiz_attempts() to authenticated;

revoke all on function public.admin_grade_quiz_attempt(uuid, jsonb, text) from public;
revoke all on function public.admin_grade_quiz_attempt(uuid, jsonb, text) from anon;
grant execute on function public.admin_grade_quiz_attempt(uuid, jsonb, text) to authenticated;

-- Pastikan anon tidak memiliki hak tabel aplikasi inti.
revoke all on table public.profiles from anon;
revoke all on table public.materials from anon;
revoke all on table public.quizzes from anon;
revoke all on table public.quiz_answer_keys from anon;
revoke all on table public.quiz_attempts from anon;
revoke all on table public.assignments from anon;
revoke all on table public.assignment_submissions from anon;
revoke all on table public.learning_objectives from anon;
revoke all on table public.video_lessons from anon;
revoke all on table public.work_reflections from anon;
revoke all on table public.lkpd_submissions from anon;
revoke all on table public.creator_profile from anon;

-- Kebijakan RLS yang sudah ada tetap menjadi pengendali akses authenticated.
-- Tidak ada grant INSERT/UPDATE tambahan untuk siswa dan tidak ada perubahan role.
