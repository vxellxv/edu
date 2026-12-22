EduSpace V24 - Dashboard data & Refleksi UI polish


Perubahan V24:
- Dashboard date pill now uses current local date (no fixed demo date).
- Dashboard statistics no longer show fake student values (0/4 and 120).
- Student dashboard uses loaded content counts for materials, quizzes, and videos.
- Admin dashboard uses loaded materials/videos, quizzes, and student profile counts.
- Student reflection activity card now uses the full available panel width and improved spacing.
- Admin reflection cards are more readable and visually structured.
- Admin reflection popup has a more polished header, date display, readable content panel, and improved responsive spacing.


Testing:
- npm ci attempted, but dependency installation timed out in this environment.
- Therefore, Vite production build and live Supabase/auth flows are not verified here.
- Please run `npm install` and `npm run build` locally before deploying.
