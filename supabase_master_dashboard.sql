-- ============================================================
-- منصة مُلم — قاعدة بيانات Supabase الكاملة والآمنة
-- شغّل هذا الملف مرة واحدة في Supabase SQL Editor (آمن لإعادة التشغيل)
-- ملاحظة: حسابات الطلاب والمستخدمين تبقى في Firebase كما هي،
-- وهذه الجداول مخصصة للإدارة والوارد والطلبات والشهادات فقط.
-- ============================================================

-- 1. حسابات الإدارة والرتب (Admin Users & Roles)
CREATE TABLE IF NOT EXISTS admin_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'super_admin',
  permissions JSONB NOT NULL DEFAULT '["*"]'::jsonb,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  last_login_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. رموز الدعوة والتفعيل (Invite / Activation Codes)
CREATE TABLE IF NOT EXISTS admin_invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  role TEXT NOT NULL DEFAULT 'editor',
  permissions JSONB NOT NULL DEFAULT '["*"]'::jsonb,
  uses_left INTEGER NOT NULL DEFAULT 1,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  expires_at TIMESTAMPTZ,
  note TEXT,
  created_by TEXT,
  used_by_email TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. صندوق الاقتراحات والمساهمات وقصص المقبولين (/contribute و /stories)
CREATE TABLE IF NOT EXISTS contribute_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type TEXT NOT NULL,
  type_label TEXT,
  title TEXT NOT NULL,
  category TEXT,
  details TEXT NOT NULL,
  name TEXT,
  email TEXT,
  telegram TEXT,
  link TEXT,
  session_format TEXT,
  preferred_time TEXT,
  country_year TEXT,
  major_level TEXT,
  molim_helped TEXT,
  molim_help_details TEXT,
  advice TEXT,
  allow_publish BOOLEAN DEFAULT FALSE,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE contribute_submissions
  ADD COLUMN IF NOT EXISTS molim_helped TEXT,
  ADD COLUMN IF NOT EXISTS molim_help_details TEXT;

CREATE INDEX IF NOT EXISTS idx_contribute_status
  ON contribute_submissions (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_contribute_published_stories
  ON contribute_submissions (type, status, allow_publish, created_at DESC);

-- 4. طلبات الشراكة الواردة من صفحة (/partnerships)
CREATE TABLE IF NOT EXISTS partnership_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_name TEXT NOT NULL,
  partner_type TEXT,
  contact_name TEXT NOT NULL,
  contact_role TEXT,
  email TEXT NOT NULL,
  phone TEXT,
  track TEXT,
  cooperation_level TEXT,
  details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_partnerships_status
  ON partnership_requests (status, created_at DESC);

-- 5. طلبات برنامج سفراء مُلم الواردة من صفحة (/ambassadors)
CREATE TABLE IF NOT EXISTS ambassador_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  nationality TEXT NOT NULL,
  country TEXT NOT NULL,
  city TEXT NOT NULL,
  institution TEXT,
  major TEXT,
  academic_level TEXT NOT NULL,
  representation_track TEXT NOT NULL,
  presentation_venues JSONB NOT NULL DEFAULT '[]'::jsonb,
  venue_details TEXT,
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  experience TEXT NOT NULL,
  previous_volunteering TEXT NOT NULL,
  reason_to_join TEXT NOT NULL,
  weekly_hours TEXT NOT NULL,
  telegram_handle TEXT NOT NULL,
  social_links TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ambassadors_status
  ON ambassador_applications (status, created_at DESC);

-- 5b. طلبات التطوع الواردة من صفحة (/molim-apply)
CREATE TABLE IF NOT EXISTS volunteer_applications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  nationality TEXT NOT NULL,
  residence TEXT NOT NULL,
  department TEXT NOT NULL,
  skills JSONB NOT NULL DEFAULT '[]'::jsonb,
  experience TEXT NOT NULL,
  previous_volunteering TEXT NOT NULL,
  reason_to_volunteer TEXT NOT NULL,
  weekly_hours TEXT NOT NULL,
  telegram_handle TEXT NOT NULL,
  social_links TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  admin_note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_volunteers_status
  ON volunteer_applications (status, created_at DESC);

-- 6. التأكد من توافق جدول الشهادات (certificates) وجداول النظام القائمة
CREATE TABLE IF NOT EXISTS certificates (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT,
  cert_type TEXT NOT NULL,
  certificate_text TEXT,
  issue_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE certificates
  ADD COLUMN IF NOT EXISTS email TEXT,
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_certificates_created_at
  ON certificates (created_at DESC);

CREATE TABLE IF NOT EXISTS rate_limits (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ip TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rate_limits_ip_created
  ON rate_limits (ip, created_at DESC);

CREATE TABLE IF NOT EXISTS support_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  speed_rating TEXT,
  clarity_rating TEXT,
  behavior_rating TEXT,
  overall_stars INTEGER,
  suggestions TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ============================================================
-- الحماية: تفعيل Row Level Security (RLS) على جميع الجداول
-- السيرفر يستخدم SUPABASE_SERVICE_ROLE_KEY (يتجاوز RLS تلقائياً)،
-- بينما المفتاح العام (ANON_KEY) يُمنع من الوصول للجداول الحساسة.
-- ============================================================

ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE contribute_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE partnership_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE ambassador_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE volunteer_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE certificates ENABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limits ENABLE ROW LEVEL SECURITY;
ALTER TABLE support_feedback ENABLE ROW LEVEL SECURITY;

-- 1) الجداول الإدارية والخاصة: لا توجد سياسات للـ anon => مقفلة تماماً من المتصفح
-- (admin_users, admin_invites, partnership_requests, ambassador_applications, rate_limits)

-- 2) القصص المعتمدة فقط مسموح بقراءتها للعامة (صفحة /stories)
DROP POLICY IF EXISTS "Public read approved stories" ON contribute_submissions;
CREATE POLICY "Public read approved stories"
  ON contribute_submissions
  FOR SELECT
  TO anon, authenticated
  USING (type = 'story' AND status = 'approved' AND allow_publish = TRUE);

-- 3) التحقق من الشهادات (صفحة /verify/[id]): قراءة فقط
DROP POLICY IF EXISTS "Public verify certificates" ON certificates;
CREATE POLICY "Public verify certificates"
  ON certificates
  FOR SELECT
  TO anon, authenticated
  USING (TRUE);

-- 4) تقييم الدعم الفني (صفحة /support-feedback): إدخال فقط بدون قراءة
DROP POLICY IF EXISTS "Public insert support feedback" ON support_feedback;
CREATE POLICY "Public insert support feedback"
  ON support_feedback
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (TRUE);

-- 9. أرشيف منشورات قنوات مُلم الرسمية لتدريب لمام تلقائياً
CREATE TABLE IF NOT EXISTS llamam_channel_posts (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  channel_id TEXT NOT NULL,
  channel_username TEXT NOT NULL,
  message_id BIGINT NOT NULL,
  text TEXT NOT NULL,
  url TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (channel_username, message_id)
);

CREATE INDEX IF NOT EXISTS idx_llamam_channel_posts_published
  ON llamam_channel_posts (published_at DESC);

ALTER TABLE llamam_channel_posts ENABLE ROW LEVEL SECURITY;


-- ============================================================
-- 7. تسجيلات المتدربين في البرامج التدريبية (/training/[id])
-- ============================================================
CREATE TABLE IF NOT EXISTS training_registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id TEXT NOT NULL,
  program_title TEXT NOT NULL,
  full_name_ar TEXT NOT NULL,
  full_name_en TEXT NOT NULL,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_training_registration_program_email UNIQUE (program_id, email)
);

CREATE INDEX IF NOT EXISTS idx_training_registrations_program
  ON training_registrations (program_id, created_at DESC);


-- ============================================================
-- 8. تسجيل حضور حلقات البرامج التدريبية (24 ساعة + كود الحلقة)
-- ============================================================
CREATE TABLE IF NOT EXISTS training_attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  program_id TEXT NOT NULL,
  episode_id TEXT NOT NULL,
  episode_title TEXT,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT uq_training_attendance_entry UNIQUE (program_id, episode_id, email)
);

CREATE INDEX IF NOT EXISTS idx_training_attendance_program_email
  ON training_attendance (program_id, email);
