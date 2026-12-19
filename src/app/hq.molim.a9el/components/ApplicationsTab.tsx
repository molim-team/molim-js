'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Briefcase,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Globe,
  Layers,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Search,
  Send,
  Sparkles,
  Trash2,
  UserCheck,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { checkPermission, masterFetch } from './apiClient';
import CustomSelect from '@/components/ui/CustomSelect';

export interface AmbassadorRecord {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  nationality: string;
  country: string;
  city: string;
  institution?: string;
  major?: string;
  academic_level: string;
  representation_track: string;
  presentation_venues?: string[];
  venue_details?: string;
  skills?: string[];
  experience: string;
  previous_volunteering: string;
  reason_to_join: string;
  weekly_hours: string;
  telegram_handle: string;
  social_links?: string;
  notes?: string;
  status: string;
  admin_note?: string;
  created_at: string;
}

export interface VolunteerRecord {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  nationality: string;
  residence: string;
  department: string;
  departments?: string[];
  skills?: string[];
  experience: string;
  previous_volunteering: string;
  reason_to_volunteer: string;
  weekly_hours: string;
  telegram_handle: string;
  social_links?: string;
  notes?: string;
  status: string;
  admin_note?: string;
  created_at: string;
}

type ApplicantRecord = AmbassadorRecord | VolunteerRecord;

interface ApplicationsTabProps {
  mode: 'ambassadors' | 'volunteers';
  token: string;
  permissions: string[];
  items: ApplicantRecord[];
  tableMissing?: boolean;
  onRefresh: () => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

const VOLUNTEER_DEPARTMENTS = [
  'التصميم',
  'المونتاج',
  'تقنية المعلومات IT',
  'التسويق',
  'البحث عن المنح',
  'الكتابة والتحرير',
  'الدعم',
  'إدارة المجموعات',
  'البثوث والورش',
  'العلاقات العامة',
  'إدارة المهام',
  'الموارد البشرية HR',
];

const AMBASSADOR_TRACKS = [
  'سفير مدرسي وجامعي',
  'سفير مجتمعي ومحلي',
  'سفير فعاليات وورش',
  'سفير رقمي وإعلامي',
];

const STATUS_META: Record<string, { label: string; cls: string }> = {
  new: {
    label: 'جديد',
    cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30',
  },
  pending: {
    label: 'جديد',
    cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30',
  },
  accepted: {
    label: 'مقبول',
    cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30',
  },
  interview: {
    label: 'مقابلة',
    cls: 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30',
  },
  reviewed: {
    label: 'تمت المراجعة',
    cls: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border border-slate-500/20',
  },
  rejected: {
    label: 'مرفوض',
    cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30',
  },
};

function hasExperience(item: ApplicantRecord): boolean {
  const val = String(item.previous_volunteering || '').trim();
  return val === 'نعم' || val.startsWith('نعم');
}

function isAmbassador(item: ApplicantRecord): item is AmbassadorRecord {
  return 'representation_track' in item;
}

function getItemCategories(item: ApplicantRecord): string[] {
  if (isAmbassador(item)) {
    return item.representation_track ? [item.representation_track.trim()] : [];
  }
  if (Array.isArray(item.departments) && item.departments.length > 0) {
    return item.departments.map((d) => d.trim()).filter(Boolean);
  }
  return item.department ? [item.department.trim()] : [];
}

function cleanTelegramUsername(handle?: string): string {
  return String(handle || '').trim().replace(/^@/, '').replace(/^https?:\/\/t\.me\//i, '');
}

export default function ApplicationsTab({
  mode,
  token,
  permissions,
  items,
  tableMissing = false,
  onRefresh,
  onNotify,
}: ApplicationsTabProps) {
  const isAmb = mode === 'ambassadors';
  const permPrefix = isAmb ? 'ambassadors' : 'volunteers';
  const canReview =
    checkPermission(permissions, `${permPrefix}.review`) ||
    checkPermission(permissions, 'inbox.review');
  const canEmail =
    checkPermission(permissions, `${permPrefix}.email`) ||
    canReview;
  const canDelete =
    checkPermission(permissions, `${permPrefix}.delete`) ||
    checkPermission(permissions, 'inbox.review');

  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [expFilter, setExpFilter] = useState<'all' | 'experienced' | 'no_experience'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedItem = useMemo(
    () => (selectedId ? items.find((i) => i.id === selectedId) || null : null),
    [items, selectedId]
  );

  // Email modal state
  const [emailTarget, setEmailTarget] = useState<ApplicantRecord | null>(null);
  const [emailForm, setEmailForm] = useState({
    sender: 'hr@molim.team' as 'hr@molim.team' | 'info@molim.team',
    templateType: 'stage2' as 'stage2' | 'standard',
    referenceCode: '',
    subject: '',
    message: '',
    nextStatus: '' as string,
  });
  const [sendingEmail, setSendingEmail] = useState(false);

  // Clean predefined list of departments / tracks (no messy combined tabs)
  const allCategories = useMemo(() => {
    const base = isAmb ? [...AMBASSADOR_TRACKS] : [...VOLUNTEER_DEPARTMENTS];
    const set = new Set<string>(base);
    items.forEach((item) => {
      getItemCategories(item).forEach((cat) => set.add(cat));
    });
    return Array.from(set);
  }, [items, isAmb]);

  const baseFiltered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const st = item.status || 'pending';
      if (statusFilter !== 'all' && st !== statusFilter) return false;

      const exp = hasExperience(item);
      if (expFilter === 'experienced' && !exp) return false;
      if (expFilter === 'no_experience' && exp) return false;

      if (q) {
        const cats = getItemCategories(item).join(' ');
        const hay = [
          item.full_name,
          item.email,
          item.telegram_handle,
          item.nationality,
          cats,
          isAmbassador(item) ? `${item.country} ${item.city}` : item.residence,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });
  }, [items, statusFilter, expFilter, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    baseFiltered.forEach((item) => {
      getItemCategories(item).forEach((cat) => {
        counts[cat] = (counts[cat] || 0) + 1;
      });
    });
    return counts;
  }, [baseFiltered]);

  const stats = useMemo(() => {
    const total = items.length;
    const pending = items.filter((i) => !i.status || i.status === 'pending').length;
    const experienced = items.filter((i) => hasExperience(i)).length;
    const noExperience = total - experienced;
    const accepted = items.filter((i) => i.status === 'accepted').length;
    return { total, pending, experienced, noExperience, accepted };
  }, [items]);

  const filtered = useMemo(() => {
    if (categoryFilter === 'all') return baseFiltered;
    return baseFiltered.filter((item) => getItemCategories(item).includes(categoryFilter));
  }, [baseFiltered, categoryFilter]);

  const updateApplicant = async (id: string, status: string, adminNote?: string) => {
    setBusyId(id);
    try {
      await masterFetch('/api/master-admin/inbox', token, {
        action: isAmb ? 'update-ambassador' : 'update-volunteer',
        id,
        status,
        ...(adminNote !== undefined ? { admin_note: adminNote } : {}),
      });
      onNotify('تم تحديث حالة الطلب بنجاح ✅', 'success');
      onRefresh();
    } catch (err) {
      onNotify((err as Error).message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const deleteApplicant = async (item: ApplicantRecord) => {
    if (!confirm(`هل تريد حذف طلب "${item.full_name}" نهائياً؟`)) return;
    setBusyId(item.id);
    try {
      await masterFetch('/api/master-admin/inbox', token, {
        action: isAmb ? 'delete-ambassador' : 'delete-volunteer',
        id: item.id,
      });
      onNotify('تم حذف الطلب بنجاح', 'success');
      if (selectedId === item.id) setSelectedId(null);
      onRefresh();
    } catch (err) {
      onNotify((err as Error).message, 'error');
    } finally {
      setBusyId(null);
    }
  };

  const openEmailModal = (
    item: ApplicantRecord,
    preset: 'accept' | 'interview' | 'reject' | 'custom' = 'accept'
  ) => {
    const fullName = item.full_name.trim();
    const roleLabel = isAmb ? 'برنامج سفراء مُلِم' : 'فريق مُلِم التطوعي';
    const trackOrDept = isAmbassador(item) ? item.representation_track : item.department;
    const generatedCode = String(10000 + Math.floor(Math.random() * 90000));

    let subject = '';
    let message = '';
    let nextStatus = '';
    let templateType: 'stage2' | 'standard' = 'standard';

    if (preset === 'accept') {
      templateType = 'stage2';
      subject = `تهانينا! تم تأهيلك للمرحلة الثانية — ${roleLabel}`;
      message = isAmb
        ? `يسرّنا إبلاغك بأنه تم تأهيلك للانتقال إلى المرحلة الثانية من عملية الانضمام إلى ${roleLabel} (${trackOrDept}).\nنُقدّر اهتمامك ورغبتك الصادقة في الانضمام إلينا، ونتطلع باهتمام إلى التعرف عليك بصورة أكبر في المرحلة القادمة.`
        : `يسرّنا إبلاغك بأنه تم تأهيلك للانتقال إلى المرحلة الثانية من عملية الانضمام إلى فريق مُلِم كمتطوع في قسم (${trackOrDept}).\nنُقدّر اهتمامك ورغبتك الصادقة في الانضمام إلينا، ونتطلع باهتمام إلى التعرف عليك بصورة أكبر في المرحلة القادمة.`;
      nextStatus = 'accepted';
    } else if (preset === 'interview') {
      subject = `دعوة لمقابلة تعريفية — ${roleLabel}`;
      message = `عزيزي/عزيزتي ${fullName}،\n\nاطلعنا باهتمام على طلبك للانضمام إلى ${roleLabel} (${trackOrDept})، ونود دعوتك لمقابلة تعريفية قصيرة للتعرف عليك أكثر.\n\nيرجى الرد على هذا البريد أو متابعة رسائلنا على تليجرام (${item.telegram_handle}) لتحديد الموعد المناسب.\n\nمع خالص التحية،\nفريق مُلِم`;
      nextStatus = 'interview';
    } else if (preset === 'reject') {
      subject = `تحديث بخصوص طلبك في ${roleLabel}`;
      message = `عزيزي/عزيزتي ${fullName}،\n\nنشكرك جزيل الشكر على اهتمامك ورغبتك في الانضمام إلى ${roleLabel}.\n\nنعتذر لعدم التمكن من قبول طلبك في هذه المرحلة نظراً لاكتمال المقاعد المتاحة، ويسعدنا إبقاؤك على تواصل لفرص قادمة بإذن الله.\n\nنتمنى لك كل التوفيق،\nفريق مُلِم`;
      nextStatus = 'rejected';
    } else {
      subject = `رسالة من فريق مُلِم — ${roleLabel}`;
      message = `عزيزي/عزيزتي ${fullName}،\n\n`;
      nextStatus = '';
    }

    setEmailTarget(item);
    setEmailForm({
      sender: 'hr@molim.team',
      templateType,
      referenceCode: generatedCode,
      subject,
      message,
      nextStatus,
    });
  };

  const applyTemplate = (preset: 'accept' | 'interview' | 'reject') => {
    if (!emailTarget) return;
    openEmailModal(emailTarget, preset);
  };

  const handleSendEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailTarget) return;
    const trackOrDept = isAmbassador(emailTarget)
      ? emailTarget.representation_track
      : emailTarget.department;
    setSendingEmail(true);
    try {
      await masterFetch('/api/master-admin/inbox', token, {
        action: 'send-application-email',
        targetType: isAmb ? 'ambassador' : 'volunteer',
        id: emailTarget.id,
        to: emailTarget.email,
        fullName: emailTarget.full_name.trim(),
        department: trackOrDept,
        templateType: emailForm.templateType,
        referenceCode: emailForm.referenceCode.trim(),
        sender: emailForm.sender,
        subject: emailForm.subject,
        message: emailForm.message,
        nextStatus: emailForm.nextStatus || undefined,
      });
      onNotify(`تم إرسال الإيميل إلى ${emailTarget.full_name} بنجاح ✅`, 'success');
      setEmailTarget(null);
      onRefresh();
    } catch (err) {
      onNotify((err as Error).message, 'error');
    } finally {
      setSendingEmail(false);
    }
  };

  const exportCsv = () => {
    const headers = isAmb
      ? [
          'الاسم',
          'البريد',
          'الهاتف',
          'تليجرام',
          'الدولة',
          'المدينة',
          'المسار',
          'خبرة سابقة',
          'تفاصيل الخبرة',
          'الساعات الأسبوعية',
          'الحالة',
          'تاريخ التقديم',
        ]
      : [
          'الاسم',
          'البريد',
          'الهاتف',
          'تليجرام',
          'الإقامة',
          'القسم',
          'خبرة سابقة',
          'تفاصيل الخبرة',
          'الساعات الأسبوعية',
          'الحالة',
          'تاريخ التقديم',
        ];

    const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const rows = filtered.map((item) => {
      const expLabel = hasExperience(item) ? 'عنده خبرة' : 'بدون خبرة';
      const stLabel = STATUS_META[item.status || 'pending']?.label || item.status;
      if (isAmbassador(item)) {
        return [
          item.full_name,
          item.email,
          item.phone,
          item.telegram_handle,
          item.country,
          item.city,
          item.representation_track,
          expLabel,
          item.experience,
          item.weekly_hours,
          stLabel,
          new Date(item.created_at).toLocaleDateString('ar-SA'),
        ]
          .map(esc)
          .join(',');
      }
      return [
        item.full_name,
        item.email,
        item.phone,
        item.telegram_handle,
        item.residence,
        item.department,
        expLabel,
        item.experience,
        item.weekly_hours,
        stLabel,
        new Date(item.created_at).toLocaleDateString('ar-SA'),
      ]
        .map(esc)
        .join(',');
    });

    const csv = '\uFEFF' + [headers.map(esc).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${mode}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {tableMissing && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-700/50 text-xs text-amber-900 dark:text-amber-200">
          جدول{' '}
          <code className="font-mono font-bold">
            {isAmb ? 'ambassador_applications' : 'volunteer_applications'}
          </code>{' '}
          غير موجود بعد في Supabase. شغّل الكود الموجود في{' '}
          <code className="font-mono font-bold">supabase_master_dashboard.sql</code> لتفعيل حفظ وعرض الطلبات.
        </div>
      )}

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">إجمالي الطلبات</p>
          <p className="text-2xl font-black text-[#1a3a6e] dark:text-white mt-1">{stats.total}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10">
          <p className="text-xs font-semibold text-amber-600 dark:text-amber-400">طلبات جديدة</p>
          <p className="text-2xl font-black text-amber-600 dark:text-amber-400 mt-1">{stats.pending}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10">
          <p className="text-xs font-semibold text-sky-600 dark:text-sky-400">عنده خبرة</p>
          <p className="text-2xl font-black text-sky-600 dark:text-sky-400 mt-1">{stats.experienced}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">بدون خبرة</p>
          <p className="text-2xl font-black text-slate-700 dark:text-slate-200 mt-1">{stats.noExperience}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10">
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">مقبولون</p>
          <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">{stats.accepted}</p>
        </div>
      </div>

      {/* Filters & Classifications */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-4">
        {/* Row 1: Status + Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'all', label: `الكل (${items.length})` },
              { id: 'pending', label: `جديد (${stats.pending})` },
              { id: 'accepted', label: `مقبول (${stats.accepted})` },
              { id: 'interview', label: 'مقابلة' },
              { id: 'reviewed', label: 'تمت المراجعة' },
              { id: 'rejected', label: 'مرفوض' },
            ].map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setStatusFilter(s.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  statusFilter === s.id
                    ? 'bg-[#1a3a6e] text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onRefresh}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-white/15 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              تحديث
            </button>
            {filtered.length > 0 && (
              <button
                type="button"
                onClick={exportCsv}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] text-white text-xs font-bold transition"
              >
                <Download className="w-3.5 h-3.5" />
                تصدير CSV ({filtered.length})
              </button>
            )}
          </div>
        </div>

        {/* Row 2: Experience + Search */}
        <div className="grid sm:grid-cols-2 gap-3">
          <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-white/5 p-1 rounded-xl border border-slate-200 dark:border-white/10">
            {[
              { id: 'all' as const, label: 'كل الخبرات' },
              { id: 'experienced' as const, label: `عنده خبرة (${stats.experienced})` },
              { id: 'no_experience' as const, label: `بدون خبرة (${stats.noExperience})` },
            ].map((e) => (
              <button
                key={e.id}
                type="button"
                onClick={() => setExpFilter(e.id)}
                className={`flex-1 py-2 px-2 rounded-lg text-xs font-bold transition ${
                  expFilter === e.id
                    ? 'bg-[#ff4500] text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white/60 dark:hover:bg-white/10'
                }`}
              >
                {e.label}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="بحث بالاسم، البريد، التليجرام، الدولة..."
              className="w-full pr-9 pl-3 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs"
            />
          </div>
        </div>

        {/* Row 3: ALL Departments / Tracks as Clear Clickable Tabs */}
        <div className="pt-2 border-t border-slate-100 dark:border-white/10 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600 dark:text-slate-300">
            <Layers className="w-3.5 h-3.5 text-[#ff4500]" />
            <span>{isAmb ? 'تقسيم مسارات السفراء:' : 'تقسيم أقسام التطوع:'}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setCategoryFilter('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                categoryFilter === 'all'
                  ? 'bg-[#1a3a6e] text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-white/10'
              }`}
            >
              الكل ({baseFiltered.length})
            </button>
            {allCategories.map((cat) => {
              const count = categoryCounts[cat] || 0;
              const active = categoryFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                    active
                      ? 'bg-[#ff4500] text-white shadow-sm'
                      : count > 0
                        ? 'bg-slate-100 dark:bg-white/10 text-slate-800 dark:text-slate-100 hover:bg-slate-200 dark:hover:bg-white/15'
                        : 'bg-slate-50 dark:bg-white/5 text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-white/10'
                  }`}
                >
                  {cat} ({count})
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Applicants Compact Cards Grid */}
      {filtered.length === 0 ? (
        <div className="p-10 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-center space-y-2">
          <Users className="w-8 h-8 text-slate-400 mx-auto" />
          <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
            لا توجد طلبات مطابقة للتصنيف المحدد
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            جرّب اختيار «الكل» في الأقسام أو تغيير فلتر الحالة أو الخبرة.
          </p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filtered.map((item) => {
            const st = item.status || 'pending';
            const stMeta = STATUS_META[st] || STATUS_META.pending;
            const exp = hasExperience(item);
            const trackOrDept = isAmbassador(item) ? item.representation_track : item.department;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className="group text-right p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 hover:border-[#ff4500] hover:shadow-md transition-all flex flex-col justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-2.5 w-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${stMeta.cls}`}>
                      {stMeta.label}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                        exp
                          ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/25'
                          : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Briefcase className="w-3 h-3" />
                      {exp ? 'عنده خبرة' : 'بدون خبرة'}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-black text-base text-[#1a3a6e] dark:text-white group-hover:text-[#ff4500] transition-colors line-clamp-1">
                      {item.full_name}
                    </h4>
                    <span className="inline-block mt-1 text-[11px] px-2.5 py-0.5 rounded-lg bg-[#1a3a6e]/10 dark:bg-white/10 text-[#1a3a6e] dark:text-slate-200 font-bold">
                      {trackOrDept}
                    </span>
                  </div>

                  <div className="text-xs text-slate-500 dark:text-slate-400 space-y-1">
                    <p className="flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">
                        {isAmbassador(item)
                          ? `${item.country} (${item.city})`
                          : item.residence
                            ? `${item.nationality} — ${item.residence}`
                            : item.nationality}
                      </span>
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span>{item.weekly_hours}</span>
                    </p>
                  </div>
                </div>

                <div className="pt-2.5 border-t border-slate-100 dark:border-white/10 flex items-center justify-between text-[11px]">
                  <span className="text-slate-400">
                    {new Date(item.created_at).toLocaleDateString('ar-SA')}
                  </span>
                  <span className="inline-flex items-center gap-1 font-bold text-[#ff4500]">
                    عرض التفاصيل
                    <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Full Applicant Details Modal */}
      {selectedItem && (() => {
        const item = selectedItem;
        const st = item.status || 'pending';
        const stMeta = STATUS_META[st] || STATUS_META.pending;
        const exp = hasExperience(item);
        const tgUser = cleanTelegramUsername(item.telegram_handle);
        const noteVal =
          noteDrafts[item.id] !== undefined ? noteDrafts[item.id] : item.admin_note || '';
        const trackOrDept = isAmbassador(item) ? item.representation_track : item.department;

        return (
          <div
            className="fixed inset-0 z-40 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setSelectedId(null)}
          >
            <div
              className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div className="sticky top-0 z-10 px-5 py-4 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-sm border-b border-slate-100 dark:border-white/10 flex items-start justify-between gap-3">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-black text-lg sm:text-xl text-[#1a3a6e] dark:text-white">
                      {item.full_name}
                    </h3>
                    <span className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${stMeta.cls}`}>
                      {stMeta.label}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                        exp
                          ? 'bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/25'
                          : 'bg-slate-200/70 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Briefcase className="w-3 h-3" />
                      {exp ? 'عنده خبرة' : 'بدون خبرة'}
                    </span>
                    <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#1a3a6e] text-white font-bold">
                      {trackOrDept}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    تاريخ التقديم: {new Date(item.created_at).toLocaleString('ar-SA')}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="p-2 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 shrink-0"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 space-y-4">
                {/* Quick Info Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                    <span className="text-[11px] font-bold text-slate-400 block mb-0.5">البريد الإلكتروني</span>
                    <span className="text-xs font-semibold text-slate-800 dark:text-slate-100 break-all" dir="ltr">
                      {item.email}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                    <span className="text-[11px] font-bold text-slate-400 block mb-0.5">الهاتف والتليجرام</span>
                    <div className="flex items-center gap-2.5 flex-wrap text-xs font-semibold text-slate-800 dark:text-slate-100">
                      <span className="inline-flex items-center gap-1" dir="ltr">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {item.phone}
                      </span>
                      {tgUser && (
                        <a
                          href={`https://t.me/${tgUser}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-sky-600 dark:text-sky-400 hover:underline"
                          dir="ltr"
                        >
                          @{tgUser}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                    <span className="text-[11px] font-bold text-slate-400 block mb-0.5">الجنسية والإقامة</span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 dark:text-slate-100">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      {isAmbassador(item)
                        ? `${item.nationality} — ${item.country} (${item.city})`
                        : item.residence
                          ? `${item.nationality} — ${item.residence}`
                          : item.nationality}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                    <span className="text-[11px] font-bold text-slate-400 block mb-0.5">
                      {isAmbassador(item) ? 'مسار السفارة المختار' : 'القسم المختار'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1a3a6e] dark:text-white">
                      <Layers className="w-3 h-3 text-[#ff4500] shrink-0" />
                      {trackOrDept}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                    <span className="text-[11px] font-bold text-slate-400 block mb-0.5">التفرغ الأسبوعي</span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 dark:text-slate-100">
                      <Clock className="w-3 h-3 text-slate-400 shrink-0" />
                      {item.weekly_hours}
                    </span>
                  </div>
                </div>

                {/* Ambassador Extra Academic/Venues Info */}
                {isAmbassador(item) && (
                  <div className="grid sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                      <span className="text-xs font-bold text-[#1a3a6e] dark:text-white block mb-1">
                        الجهة التعليمية والمرحلة
                      </span>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                        {item.institution || '—'} • {item.academic_level}
                        {item.major ? ` • ${item.major}` : ''}
                      </p>
                    </div>
                    {Array.isArray(item.presentation_venues) && item.presentation_venues.length > 0 && (
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                        <span className="text-xs font-bold text-[#1a3a6e] dark:text-white block mb-1">
                          أماكن التقديم المتاحة
                        </span>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                          {item.presentation_venues.join('، ')}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Skills (Separate from Department) */}
                {Array.isArray(item.skills) && item.skills.length > 0 && (
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                    <span className="text-xs font-black text-[#1a3a6e] dark:text-white block mb-2">
                      المهارات الشخصية والتقنية (منفصلة عن القسم)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {item.skills.map((sk) => (
                        <span
                          key={sk}
                          className="px-2.5 py-1 rounded-lg bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-xs font-semibold text-slate-700 dark:text-slate-200"
                        >
                          {sk}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Experience & Reason */}
                <div className="space-y-3">
                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 space-y-1.5">
                    <h5 className="text-xs font-black text-[#1a3a6e] dark:text-white">
                      الخبرات والمشاريع السابقة
                    </h5>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {item.experience || 'لا توجد تفاصيل إضافية'}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/70 dark:border-white/10 space-y-1.5">
                    <h5 className="text-xs font-black text-[#1a3a6e] dark:text-white">
                      {isAmbassador(item) ? 'الدافع وخطة السفير' : 'سبب الرغبة في التطوع'}
                    </h5>
                    <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                      {isAmbassador(item) ? item.reason_to_join : item.reason_to_volunteer}
                    </p>
                  </div>
                </div>

                {/* Optional Social Links / Applicant Notes */}
                {(item.social_links || item.notes) && (
                  <div className="grid sm:grid-cols-2 gap-3 text-xs">
                    {item.social_links && (
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                        <span className="font-bold text-slate-500 dark:text-slate-400 inline-flex items-center gap-1 mb-1">
                          <Globe className="w-3 h-3" />
                          حسابات التواصل الاجتماعي
                        </span>
                        <p className="text-slate-700 dark:text-slate-300 break-all" dir="ltr">
                          {item.social_links}
                        </p>
                      </div>
                    )}
                    {item.notes && (
                      <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-100 dark:border-white/5">
                        <span className="font-bold text-slate-500 dark:text-slate-400 block mb-1">
                          ملاحظات المتقدم
                        </span>
                        <p className="text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                          {item.notes}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* Admin Note */}
                {canReview && (
                  <div className="pt-2 border-t border-slate-100 dark:border-white/10">
                    <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 mb-1.5">
                      ملاحظة إدارية داخلية
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={noteVal}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
                        placeholder="أضف ملاحظة إدارية داخلية..."
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs"
                      />
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => updateApplicant(item.id, st, noteVal)}
                        className="px-4 py-2 rounded-xl bg-slate-200/80 dark:bg-white/10 hover:bg-slate-300/80 text-xs font-bold transition"
                      >
                        حفظ الملاحظة
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer Actions */}
              <div className="sticky bottom-0 px-5 py-3.5 bg-slate-50/95 dark:bg-[#0b1220]/95 backdrop-blur-sm border-t border-slate-100 dark:border-white/10 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  {canReview && (
                    <>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => updateApplicant(item.id, 'accepted', noteVal)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 text-xs font-bold disabled:opacity-50 transition"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        قبول
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => updateApplicant(item.id, 'interview', noteVal)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500/15 text-sky-700 dark:text-sky-300 hover:bg-sky-500/25 text-xs font-bold disabled:opacity-50 transition"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        مقابلة
                      </button>
                      <button
                        type="button"
                        disabled={busyId === item.id}
                        onClick={() => updateApplicant(item.id, 'rejected', noteVal)}
                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-200/70 dark:bg-white/10 text-slate-700 dark:text-slate-300 hover:bg-rose-500/15 hover:text-rose-600 text-xs font-bold disabled:opacity-50 transition"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        رفض
                      </button>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {tgUser && (
                    <a
                      href={`https://t.me/${tgUser}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500/10 text-sky-600 dark:text-sky-400 hover:bg-sky-500/20 text-xs font-bold transition"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      تليجرام
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  )}

                  {canEmail && (
                    <button
                      type="button"
                      onClick={() => openEmailModal(item, 'accept')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] text-white text-xs font-bold transition"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      إرسال إيميل
                    </button>
                  )}

                  {canDelete && (
                    <button
                      type="button"
                      disabled={busyId === item.id}
                      onClick={() => deleteApplicant(item)}
                      className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 text-xs font-bold disabled:opacity-50 transition"
                      title="حذف الطلب"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Email Modal (Scrollable) */}
      {emailTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setEmailTarget(null)}
        >
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 z-10 flex items-center justify-between px-5 py-4 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur-sm border-b border-slate-100 dark:border-white/10">
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#ff4500]" />
                  <h3 className="font-bold text-sm sm:text-base">
                    إرسال إيميل إلى {emailTarget.full_name}
                  </h3>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {isAmbassador(emailTarget) ? 'المسار: ' : 'القسم: '}
                  <span className="font-bold text-[#1a3a6e] dark:text-slate-200">
                    {isAmbassador(emailTarget) ? emailTarget.representation_track : emailTarget.department}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEmailTarget(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendEmail} className="p-5 space-y-4">
              {/* Quick Templates */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-500">قوالب جاهزة:</span>
                <button
                  type="button"
                  onClick={() => applyTemplate('accept')}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                    emailForm.templateType === 'stage2'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  <Award className="w-3 h-3 inline ml-1" />
                  تأهيل المرحلة الثانية (القالب الرسمي)
                </button>
                <button
                  type="button"
                  onClick={() => applyTemplate('interview')}
                  className="px-2.5 py-1 rounded-lg bg-sky-500/15 text-sky-700 dark:text-sky-300 text-xs font-bold"
                >
                  دعوة لمقابلة
                </button>
                <button
                  type="button"
                  onClick={() => applyTemplate('reject')}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-300 text-xs font-bold"
                >
                  اعتذار لطيف
                </button>
              </div>

              {emailForm.templateType === 'stage2' && (
                <div className="p-3 rounded-xl bg-orange-50/70 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-800/40 grid sm:grid-cols-2 gap-3 items-center">
                  <div>
                    <label className="block text-xs font-bold text-[#1a3a6e] dark:text-white mb-1">
                      رقم التعريف الخاص (5 أرقام)
                    </label>
                    <input
                      type="text"
                      value={emailForm.referenceCode}
                      onChange={(e) => setEmailForm((p) => ({ ...p, referenceCode: e.target.value }))}
                      className="w-full px-3 py-2 rounded-xl border border-orange-200 dark:border-white/10 bg-white dark:bg-[#0f172a] font-mono text-sm font-bold text-[#ff4500]"
                      dir="ltr"
                      required
                    />
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                    سيُرسل القالب الرسمي لـ مُلِم متضمناً الاسم الكامل ({emailTarget.full_name}) ورقم التعريف ورابط @Molim_Admin.
                  </p>
                </div>
              )}

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">المستلم</label>
                  <input
                    type="text"
                    value={emailTarget.email}
                    disabled
                    dir="ltr"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 text-xs opacity-75"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">البريد المرسل</label>
                  <CustomSelect
                    value={emailForm.sender}
                    onChange={(val) =>
                      setEmailForm((p) => ({ ...p, sender: val as 'hr@molim.team' | 'info@molim.team' }))
                    }
                    options={[
                      { value: 'hr@molim.team', label: 'hr@molim.team (الموارد البشرية)' },
                      { value: 'info@molim.team', label: 'info@molim.team (فريق مُلِم)' },
                    ]}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">عنوان الرسالة (Subject)</label>
                <input
                  type="text"
                  value={emailForm.subject}
                  onChange={(e) => setEmailForm((p) => ({ ...p, subject: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">نص الرسالة</label>
                <textarea
                  rows={5}
                  value={emailForm.message}
                  onChange={(e) => setEmailForm((p) => ({ ...p, message: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm leading-relaxed"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">تحديث حالة الطلب تلقائياً بعد الإرسال</label>
                <CustomSelect
                  value={emailForm.nextStatus}
                  onChange={(val) => setEmailForm((p) => ({ ...p, nextStatus: val }))}
                  options={[
                    { value: '', label: 'بدون تغيير الحالة' },
                    { value: 'accepted', label: 'تعيين الحالة: مقبول' },
                    { value: 'interview', label: 'تعيين الحالة: مقابلة' },
                    { value: 'reviewed', label: 'تعيين الحالة: تمت المراجعة' },
                    { value: 'rejected', label: 'تعيين الحالة: مرفوض' },
                  ]}
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 pb-1">
                <button
                  type="button"
                  onClick={() => setEmailTarget(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-bold"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  disabled={sendingEmail}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] text-white text-xs font-bold disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {sendingEmail ? 'جاري الإرسال...' : 'إرسال الإيميل'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
