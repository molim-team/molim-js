
import { createClient } from '@supabase/supabase-js';

/**
 * عميل Supabase للـ service role.
 * يُنشأ عند الطلب فقط (lazy) حتى لا يكسر `next build` عند غياب متغيرات البيئة.
 */
let cached = null;

export function getSupabase() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      'إعدادات Supabase ناقصة: تأكد من ضبط SUPABASE_URL و SUPABASE_SERVICE_ROLE_KEY'
    );
  }

  if (!cached) {
    cached = createClient(url, key);
  }

  return cached;
}
