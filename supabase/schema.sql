-- ============================================================================
-- PintarSD — Skema Database PostgreSQL (Kompatibel dengan Supabase & Neon)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Tabel Kelas (Kelas 1 - 6 SD)
CREATE TABLE IF NOT EXISTS public.classes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  "order" INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Tabel Mata Pelajaran
CREATE TABLE IF NOT EXISTS public.subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'BookOpen',
  color TEXT NOT NULL DEFAULT 'indigo',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. Tabel Paket Ujian / Latihan
CREATE TABLE IF NOT EXISTS public.exams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  class_id UUID NOT NULL REFERENCES public.classes(id) ON DELETE CASCADE,
  subject_id UUID NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT DEFAULT '',
  duration_minutes INTEGER NOT NULL DEFAULT 0, -- 0 = mode santai tanpa timer
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Tabel Bank Soal
CREATE TABLE IF NOT EXISTS public.questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN ('mcq', 'tf', 'short_answer', 'multi_mcq')),
  question_text TEXT NOT NULL,
  options_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  correct_answer TEXT NOT NULL DEFAULT '',
  explanation TEXT DEFAULT '',
  is_essay BOOLEAN NOT NULL DEFAULT FALSE,
  order_index INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Tabel Riwayat Pengerjaan Siswa
CREATE TABLE IF NOT EXISTS public.attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  exam_id UUID NOT NULL REFERENCES public.exams(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL,
  student_class TEXT DEFAULT '',
  score INTEGER NOT NULL DEFAULT 0,
  correct_count INTEGER NOT NULL DEFAULT 0,
  wrong_count INTEGER NOT NULL DEFAULT 0,
  unanswered_count INTEGER NOT NULL DEFAULT 0,
  answers_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes untuk performa query cepat
CREATE INDEX IF NOT EXISTS idx_exams_class_subject ON public.exams(class_id, subject_id);
CREATE INDEX IF NOT EXISTS idx_exams_published ON public.exams(is_published);
CREATE INDEX IF NOT EXISTS idx_questions_exam_order ON public.questions(exam_id, order_index);
CREATE INDEX IF NOT EXISTS idx_attempts_exam_created ON public.attempts(exam_id, created_at DESC);

-- ============================================================================
-- Row Level Security (Khusus Supabase — aman dilewati jika memakai Neon)
-- ============================================================================
ALTER TABLE public.classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attempts ENABLE ROW LEVEL SECURITY;

-- Publik (Siswa) boleh membaca kelas, mapel, paket ujian terbit, dan soal
DROP POLICY IF EXISTS "Public read classes" ON public.classes;
CREATE POLICY "Public read classes" ON public.classes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read subjects" ON public.subjects;
CREATE POLICY "Public read subjects" ON public.subjects FOR SELECT USING (true);

DROP POLICY IF EXISTS "Public read published exams" ON public.exams;
CREATE POLICY "Public read published exams" ON public.exams FOR SELECT USING (is_published = true OR auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Public read questions" ON public.questions;
CREATE POLICY "Public read questions" ON public.questions FOR SELECT USING (true);

-- Siswa boleh menyimpan & melihat riwayat pengerjaan
DROP POLICY IF EXISTS "Public insert attempts" ON public.attempts;
CREATE POLICY "Public insert attempts" ON public.attempts FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Public read attempts" ON public.attempts;
CREATE POLICY "Public read attempts" ON public.attempts FOR SELECT USING (true);

-- Admin (authenticated user di Supabase Auth) boleh penuh CRUD
DROP POLICY IF EXISTS "Admin manage classes" ON public.classes;
CREATE POLICY "Admin manage classes" ON public.classes FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin manage subjects" ON public.subjects;
CREATE POLICY "Admin manage subjects" ON public.subjects FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin manage exams" ON public.exams;
CREATE POLICY "Admin manage exams" ON public.exams FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin manage questions" ON public.questions;
CREATE POLICY "Admin manage questions" ON public.questions FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin manage attempts" ON public.attempts;
CREATE POLICY "Admin manage attempts" ON public.attempts FOR ALL USING (auth.role() = 'authenticated') WITH CHECK (auth.role() = 'authenticated');

-- ============================================================================
-- Seed Awal (Kelas 1 - 6 SD & Mata Pelajaran Umum)
-- ============================================================================
INSERT INTO public.classes (name, "order") VALUES
  ('Kelas 1 SD', 1),
  ('Kelas 2 SD', 2),
  ('Kelas 3 SD', 3),
  ('Kelas 4 SD', 4),
  ('Kelas 5 SD', 5),
  ('Kelas 6 SD', 6)
ON CONFLICT DO NOTHING;

INSERT INTO public.subjects (name, icon, color) VALUES
  ('Matematika', 'Calculator', 'indigo'),
  ('Bahasa Indonesia', 'BookOpen', 'rose'),
  ('IPAS', 'FlaskConical', 'emerald'),
  ('PPKn', 'ShieldCheck', 'amber'),
  ('Bahasa Inggris', 'Languages', 'sky')
ON CONFLICT DO NOTHING;
