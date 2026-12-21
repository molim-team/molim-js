'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Bell,
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  ExternalLink,
  Handshake,
  ImageIcon,
  KeyRound,
  Link2,
  Mail,
  Plus,
  Radio,
  RefreshCw,
  Save,
  Shuffle,
  Trash2,
  Upload,
  UserCheck,
  UserPlus,
  Users,
  X,
  XCircle,
} from 'lucide-react';
import { checkPermission, masterFetch } from './apiClient';
import CustomSelect from '@/components/ui/CustomSelect';
import type { ContributeItem } from './InboxTab';

export interface TrainingSection {
  heading: string;
  description: string;
  items: string[];
}

export interface TrainingModule {
  id: string;
  title: string;
  icon: string;
  sections: TrainingSection[];
}

export interface TrainingQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
}

export interface TrainingMediaItem {
  id: string;
  title: string;
  type: 'video' | 'livestream' | 'link';
  url: string;
  duration?: string;
  thumbnail?: string;
  description?: string;
  upcoming?: boolean;
  isLiveNow?: boolean;
  scheduledDate?: string;
  attendanceCode?: string;
  attendanceOpenedAt?: string;
  attendanceClosedAt?: string;
  attendanceManuallyClosed?: boolean;
}

export interface TrainingAttendanceRecord {
  id: string;
  program_id: string;
  episode_id: string;
  episode_title?: string;
  email: string;
  created_at: string;
}

export interface TrainingCreditItem {
  id: string;
  name: string;
  role?: string;
  image?: string;
  url?: string;
  showUrl?: boolean;
}

export interface TrainingProgram {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  category?: string;
  playlistUrl?: string;
  coverImage?: string;
  active: boolean;
  passScore: number;
  items?: TrainingMediaItem[];
  team?: TrainingCreditItem[];
  partnerships?: TrainingCreditItem[];
  participants?: TrainingCreditItem[];
  modules: TrainingModule[];
  questions: TrainingQuestion[];
}

export interface TrainingRegistrationRecord {
  id: string;
  program_id: string;
  program_title: string;
  full_name_ar: string;
  full_name_en: string;
  email: string;
  created_at: string;
}

export interface TrainingLivestreamItem {
  id: string;
  title: string;
  url: string;
  liveStatus?: 'live' | 'upcoming' | 'recorded';
  category?: string;
  duration?: string;
  thumbnail?: string;
  publishedAt?: string;
}

export interface TrainingData {
  programs: TrainingProgram[];
  livestreams?: TrainingLivestreamItem[];
  videos?: TrainingMediaItem[];
}

interface TrainingTabProps {
  token: string;
  permissions: string[];
  data: TrainingData;
  sha: string;
  contributorRequests?: ContributeItem[];
  onRefreshContributors?: () => void;
  onEmailRegistrations?: (programId: string) => void;
  onUpdated: (data: TrainingData, newSha: string) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

const RANDOM_ARABIC_CODES = [
  'طموح',
  'ملمون',
  'منحة',
  'انطلاق',
  'قبول',
  'نجاح',
  'سفر',
  'إنجاز',
  'أفق',
  'مسار',
  'تحدي',
  'تميز',
];

function generateWeirdAttendanceCode(): string {
  const mode = Math.floor(Math.random() * 3);
  if (mode === 0) {
    // 4-digit random number
    return String(1000 + Math.floor(Math.random() * 9000));
  }
  if (mode === 1) {
    // Random Arabic word
    return RANDOM_ARABIC_CODES[Math.floor(Math.random() * RANDOM_ARABIC_CODES.length)];
  }
  // Mixed English + digits
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  const a = letters[Math.floor(Math.random() * letters.length)];
  const b = letters[Math.floor(Math.random() * letters.length)];
  const c = letters[Math.floor(Math.random() * letters.length)];
  const num = 10 + Math.floor(Math.random() * 89);
  return `${a}${b}${c}-${num}`;
}

export default function TrainingTab({
  token,
  permissions,
  data,
  sha,
  contributorRequests = [],
  onRefreshContributors,
  onEmailRegistrations,
  onUpdated,
  onNotify,
}: TrainingTabProps) {
  const canCreate = checkPermission(permissions, 'training.create');
  const canEditBasic = checkPermission(permissions, 'training.edit');
  const canManageMedia = checkPermission(permissions, 'training.manage_media');
  const canManageModules = checkPermission(permissions, 'training.manage_modules');
  const canManageQuestions = checkPermission(permissions, 'training.manage_questions');
  const canDelete = checkPermission(permissions, 'training.delete');
  const canOpenEditor = canEditBasic || canManageMedia || canManageModules || canManageQuestions;

  const [subTab, setSubTab] = useState<'programs' | 'livestreams' | 'registrations' | 'contributors'>('programs');
  const [editing, setEditing] = useState<TrainingProgram | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [editingStream, setEditingStream] = useState<TrainingLivestreamItem | null>(null);
  const [isNewStream, setIsNewStream] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [selectedProgramMap, setSelectedProgramMap] = useState<Record<string, string>>({});
  const [showLinkMap, setShowLinkMap] = useState<Record<string, boolean>>({});
  const [registrations, setRegistrations] = useState<TrainingRegistrationRecord[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<TrainingAttendanceRecord[]>([]);
  const [regFilterProgram, setRegFilterProgram] = useState('all');
  const [regFilterTier, setRegFilterTier] = useState<'all' | 'full' | 'eligible' | 'below'>('all');
  const [loadingRegs, setLoadingRegs] = useState(false);
  const [regTableMissing, setRegTableMissing] = useState(false);

  const loadRegistrations = async () => {
    setLoadingRegs(true);
    try {
      const res = await masterFetch('/api/master-admin/inbox', token, {
        action: 'list-training-registrations',
      });
      setRegistrations(Array.isArray(res.items) ? res.items : []);
      setAttendanceRecords(Array.isArray(res.attendance) ? res.attendance : []);
      setRegTableMissing(Boolean(res.tableMissing));
    } catch {
      // Ignore if unavailable
    } finally {
      setLoadingRegs(false);
    }
  };

  useEffect(() => {
    loadRegistrations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const programs = data?.programs || [];
  const pendingContributorsCount = contributorRequests.filter((r) => r.status === 'pending').length;

  const enrichedRegistrations = registrations.map((r) => {
    const prog = programs.find((p) => p.id === r.program_id);
    const totalEpisodes = prog?.items?.length || 0;
    const attendedSet = new Set(
      attendanceRecords
        .filter(
          (a) =>
            a.program_id === r.program_id &&
            (a.email || '').toLowerCase() === (r.email || '').toLowerCase()
        )
        .map((a) => a.episode_id)
    );
    const attendedCount = attendedSet.size;
    const percent = totalEpisodes > 0 ? Math.round((attendedCount / totalEpisodes) * 100) : 0;
    const tier: 'full' | 'eligible' | 'below' =
      totalEpisodes > 0 && attendedCount >= totalEpisodes
        ? 'full'
        : percent >= 70
          ? 'eligible'
          : 'below';
    return { ...r, totalEpisodes, attendedCount, percent, tier };
  });

  const programFilteredRegistrations =
    regFilterProgram === 'all'
      ? enrichedRegistrations
      : enrichedRegistrations.filter((r) => r.program_id === regFilterProgram);

  const filteredRegistrations =
    regFilterTier === 'all'
      ? programFilteredRegistrations
      : regFilterTier === 'eligible'
        ? programFilteredRegistrations.filter((r) => r.tier === 'eligible' || r.tier === 'full')
        : programFilteredRegistrations.filter((r) => r.tier === regFilterTier);

  const exportRegistrationsCsv = () => {
    const headers = [
      'الاسم بالعربي',
      'الاسم بالإنجليزي',
      'البريد الإلكتروني',
      'البرنامج التدريبي',
      'الحلقات المحضورة',
      'إجمالي الحلقات',
      'النسبة %',
      'الاستحقاق',
      'تاريخ التسجيل',
    ];
    const escapeCell = (v: string | number) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const tierLabel = (t: 'full' | 'eligible' | 'below') =>
      t === 'full'
        ? 'حضور كامل 100% (شهادة إتمام + شكر/تميز)'
        : t === 'eligible'
          ? 'مؤهل للشهادة (70%+)'
          : 'أقل من 70%';
    const rows = filteredRegistrations.map((r) =>
      [
        r.full_name_ar,
        r.full_name_en,
        r.email,
        r.program_title,
        r.attendedCount,
        r.totalEpisodes,
        `${r.percent}%`,
        tierLabel(r.tier),
        new Date(r.created_at).toLocaleString('ar-SA'),
      ]
        .map(escapeCell)
        .join(',')
    );
    const csv = '\uFEFF' + [headers.map(escapeCell).join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `training-registrations-${regFilterProgram}-${regFilterTier}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const approveContributorRequest = async (reqItem: ContributeItem) => {
    const matchedProgram =
      programs.find((p) => p.id === selectedProgramMap[reqItem.id]) ||
      programs.find((p) => p.title.trim() === (reqItem.category || '').trim()) ||
      programs[0];

    if (!matchedProgram) {
      onNotify('لا يوجد برنامج تدريبي لإضافة المساهم إليه', 'error');
      return;
    }

    const logoMatch = reqItem.details?.match(/صورة الشعار:\s*(\/uploads\/\S+|https?:\/\/\S+)/);
    const shouldShowLink = showLinkMap[reqItem.id] ?? true;
    const newContributor: TrainingCreditItem = {
      id: `contrib-${Date.now()}`,
      name: (reqItem.name || 'مساهم').trim(),
      role: 'مساهم في النشر',
      image: logoMatch?.[1] || '',
      url: (reqItem.link || '').trim(),
      showUrl: shouldShowLink,
    };

    const nextPrograms = programs.map((p) =>
      p.id === matchedProgram.id
        ? { ...p, participants: [...(p.participants || []), newContributor] }
        : p
    );

    const ok = await persist(
      nextPrograms,
      `Approve contributor ${newContributor.name} for ${matchedProgram.title}`,
      'edit'
    );
    if (ok) {
      try {
        await masterFetch('/api/master-admin/inbox', token, {
          action: 'update-contribution',
          id: reqItem.id,
          status: 'converted',
        });
        onRefreshContributors?.();
      } catch {
        // Ignore inbox status update failure if user lacks inbox permission
      }
      onNotify(`تم اعتماد وإضافة «${newContributor.name}» إلى برنامج «${matchedProgram.title}» ✅`, 'success');
    }
  };

  const rejectContributorRequest = async (reqItem: ContributeItem) => {
    try {
      await masterFetch('/api/master-admin/inbox', token, {
        action: 'update-contribution',
        id: reqItem.id,
        status: 'rejected',
      });
      onRefreshContributors?.();
      onNotify('تم تحديث حالة الطلب إلى مرفوض', 'success');
    } catch (err) {
      onNotify((err as Error).message, 'error');
    }
  };

  const deleteContributorRequest = async (reqItem: ContributeItem) => {
    const wasApproved = reqItem.status === 'converted' || reqItem.status === 'approved';
    const msg = wasApproved
      ? `هل تريد حذف المساهم «${reqItem.name || 'مساهم'}» نهائياً وإزالته أيضاً من قائمة المساهمين في البرنامج التدريبي؟`
      : `هل تريد حذف طلب المساهم «${reqItem.name || 'مساهم'}» نهائياً؟`;
    if (!confirm(msg)) return;

    try {
      // If already added to a program, also remove from the program's participants list
      if (wasApproved && canEditBasic) {
        const targetName = (reqItem.name || '').trim().toLowerCase();
        const targetLink = (reqItem.link || '').trim().toLowerCase();
        let removedFromProgram = false;
        const nextPrograms = programs.map((p) => {
          const before = p.participants || [];
          const after = before.filter((c) => {
            const sameName = targetName && (c.name || '').trim().toLowerCase() === targetName;
            const sameLink = targetLink && (c.url || '').trim().toLowerCase() === targetLink;
            return !(sameName || sameLink);
          });
          if (after.length !== before.length) removedFromProgram = true;
          return after.length !== before.length ? { ...p, participants: after } : p;
        });
        if (removedFromProgram) {
          await persist(nextPrograms, `Remove contributor: ${reqItem.name || reqItem.id}`, 'edit');
        }
      }

      await masterFetch('/api/master-admin/inbox', token, {
        action: 'delete-contribution',
        id: reqItem.id,
      });
      onRefreshContributors?.();
      onNotify('تم حذف المساهم وطلبه بنجاح ✅', 'success');
    } catch (err) {
      onNotify((err as Error).message, 'error');
    }
  };

  const deleteRegistrationRecord = async (r: TrainingRegistrationRecord) => {
    if (!confirm(`هل تريد حذف تسجيل «${r.full_name_ar}» (${r.email}) وسجل حضوره نهائياً؟`)) return;
    try {
      await masterFetch('/api/master-admin/inbox', token, {
        action: 'delete-training-registration',
        id: r.id,
        programId: r.program_id,
        email: r.email,
      });
      setRegistrations((prev) => prev.filter((item) => item.id !== r.id));
      setAttendanceRecords((prev) =>
        prev.filter(
          (a) => !(a.program_id === r.program_id && a.email.toLowerCase() === r.email.toLowerCase())
        )
      );
      onNotify('تم حذف المسجّل بنجاح ✅', 'success');
    } catch (err) {
      onNotify((err as Error).message, 'error');
    }
  };

  const uploadTrainingImage = async (file: File, key: string): Promise<string | null> => {
    if (!file.type.startsWith('image/')) {
      onNotify('يرجى اختيار ملف صورة صالح (PNG, JPG, WEBP)', 'error');
      return null;
    }
    if (file.size > 3.2 * 1024 * 1024) {
      onNotify('حجم الصورة أكبر من 3.2 ميجابايت — يرجى ضغطها أو اختيار صورة أصغر', 'error');
      return null;
    }

    setUploadingKey(key);
    try {
      const contentBase64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('تعذر قراءة الصورة'));
        reader.readAsDataURL(file);
      });

      const res = await masterFetch('/api/master-admin/github', token, {
        action: 'upload-training-image',
        fileName: file.name,
        contentBase64,
      });

      onNotify('تم رفع الصورة بنجاح ✅', 'success');
      return res.filePath || null;
    } catch (err) {
      onNotify((err as Error).message, 'error');
      return null;
    } finally {
      setUploadingKey(null);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editing) return;
    const uploadedPath = await uploadTrainingImage(file, 'cover');
    if (uploadedPath) {
      setEditing((prev) => (prev ? { ...prev, coverImage: uploadedPath } : prev));
    }
  };

  const handleCreditImageUpload = async (
    section: 'team' | 'partnerships' | 'participants',
    idx: number,
    itemId: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !editing) return;
    const uploadedPath = await uploadTrainingImage(file, `${section}-${itemId}`);
    if (uploadedPath) {
      setEditing((prev) => {
        if (!prev) return prev;
        const list = [...(prev[section] || [])];
        if (!list[idx]) return prev;
        list[idx] = { ...list[idx], image: uploadedPath };
        return { ...prev, [section]: list };
      });
    }
  };

  const persist = async (
    nextPrograms: TrainingProgram[],
    commitMsg: string,
    operation: 'create' | 'edit' | 'delete'
  ) => {
    setSaving(true);
    try {
      const nextData: TrainingData = {
        ...data,
        programs: nextPrograms,
      };
      const res = await masterFetch('/api/master-admin/github', token, {
        action: 'save',
        fileKey: 'training',
        operation,
        sha,
        data: nextData,
        commitMessage: commitMsg,
      });
      onUpdated(nextData, res.newSha || sha);
      onNotify('تم حفظ البرامج التدريبية بنجاح ✅', 'success');
      return true;
    } catch (err) {
      onNotify((err as Error).message, 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.id.trim() || !editing.title.trim()) {
      onNotify('يرجى إدخال معرف البرنامج وعنوانه', 'error');
      return;
    }
    const cleanedEditing: TrainingProgram = {
      ...editing,
      team: (editing.team || []).filter((c) => c.name.trim() || c.image || c.url?.trim()),
      partnerships: (editing.partnerships || []).filter((c) => c.name.trim() || c.image || c.url?.trim()),
      participants: (editing.participants || []).filter((c) => c.name.trim() || c.image || c.url?.trim()),
    };
    const nextPrograms = isNew
      ? [...programs, cleanedEditing]
      : programs.map((p) => (p.id === cleanedEditing.id ? cleanedEditing : p));
    const ok = await persist(
      nextPrograms,
      `${isNew ? 'Add' : 'Update'} training program: ${editing.title}`,
      isNew ? 'create' : 'edit'
    );
    if (ok) {
      setEditing(null);
      setIsNew(false);
    }
  };

  const handleDeleteProgram = async (id: string) => {
    if (!canDelete) return;
    if (!confirm('هل تريد حذف هذا البرنامج التدريبي؟')) return;
    await persist(programs.filter((p) => p.id !== id), `Delete training program: ${id}`, 'delete');
  };

  const livestreams: TrainingLivestreamItem[] = Array.isArray(data.livestreams) ? data.livestreams : [];
  const canManageStreams = canCreate || canEditBasic || canManageMedia;

  const persistLivestreams = async (
    nextLivestreams: TrainingLivestreamItem[],
    commitMsg: string,
    operation: 'create' | 'edit' | 'delete'
  ) => {
    setSaving(true);
    try {
      const nextData: TrainingData = {
        ...data,
        livestreams: nextLivestreams,
      };
      const res = await masterFetch('/api/master-admin/github', token, {
        action: 'save',
        fileKey: 'training',
        operation,
        sha,
        data: nextData,
        commitMessage: commitMsg,
      });
      onUpdated(nextData, res.newSha || sha);
      onNotify('تم حفظ البثوث المباشرة بنجاح ✅', 'success');
      return true;
    } catch (err) {
      onNotify((err as Error).message, 'error');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleSaveStream = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStream) return;
    if (!editingStream.title.trim() || !editingStream.url.trim()) {
      onNotify('يرجى إدخال عنوان البث ورابطه', 'error');
      return;
    }
    const cleanedStream: TrainingLivestreamItem = {
      ...editingStream,
      title: editingStream.title.trim(),
      url: editingStream.url.trim(),
      category: editingStream.category?.trim() || '',
      duration: editingStream.duration?.trim() || '',
      thumbnail: editingStream.thumbnail?.trim() || '',
      liveStatus: editingStream.liveStatus || 'live',
      publishedAt: editingStream.publishedAt || new Date().toISOString(),
    };
    const nextLivestreams = isNewStream
      ? [cleanedStream, ...livestreams]
      : livestreams.map((s) => (s.id === cleanedStream.id ? cleanedStream : s));

    const ok = await persistLivestreams(
      nextLivestreams,
      `${isNewStream ? 'Add' : 'Update'} livestream: ${cleanedStream.title}`,
      isNewStream ? 'create' : 'edit'
    );
    if (ok) {
      setEditingStream(null);
      setIsNewStream(false);
    }
  };

  const handleDeleteStream = async (id: string) => {
    if (!canDelete && !canManageStreams) return;
    if (!confirm('هل تريد حذف هذا البث المباشر؟')) return;
    await persistLivestreams(
      livestreams.filter((s) => s.id !== id),
      `Delete livestream: ${id}`,
      'delete'
    );
  };

  if (editing) {
    return (
      <form onSubmit={handleSaveProgram} className="space-y-6 bg-white dark:bg-[#0f172a] p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-white/10">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
          <h3 className="font-bold text-lg">{isNew ? 'إنشاء برنامج تدريبي جديد' : `تعديل: ${editing.title}`}</h3>
          <button
            type="button"
            onClick={() => { setEditing(null); setIsNew(false); }}
            className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/10"
          >
            إلغاء
          </button>
        </div>

        {/* Basic info (shown when creating or when user has training.edit) */}
        {(isNew || canEditBasic) && (
        <>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">معرف البرنامج (Slug بالإنجليزية للرابط)</label>
            <input
              type="text"
              value={editing.id}
              disabled={!isNew}
              onChange={(e) => setEditing({ ...editing, id: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm disabled:opacity-60"
              dir="ltr"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">اسم البرنامج التدريبي</label>
            <input
              type="text"
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">العنوان الفرعي</label>
            <input
              type="text"
              value={editing.subtitle || ''}
              onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">درجة النجاح (%)</label>
              <input
                type="number"
                min={1}
                max={100}
                value={editing.passScore}
                onChange={(e) => setEditing({ ...editing, passScore: Number(e.target.value || 80) })}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              />
            </div>
            <div className="flex items-center gap-2 pt-5">
              <input
                id="tr-active"
                type="checkbox"
                checked={editing.active}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
                className="w-4 h-4 accent-[#ff4500]"
              />
              <label htmlFor="tr-active" className="text-xs font-semibold">البرنامج مفعّل</label>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold mb-1">وصف البرنامج</label>
          <textarea
            rows={2}
            value={editing.description || ''}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">التصنيف (مثل: منح أوروبا)</label>
            <input
              type="text"
              value={editing.category || ''}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              placeholder="منح أوروبا"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">رابط قائمة التشغيل في يوتيوب (اختياري)</label>
            <input
              type="url"
              value={editing.playlistUrl || ''}
              onChange={(e) => setEditing({ ...editing, playlistUrl: e.target.value })}
              placeholder="https://youtube.com/playlist?list=..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              dir="ltr"
            />
          </div>
        </div>

        {/* Cover Image Upload */}
        <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <label className="block text-xs font-bold text-slate-800 dark:text-slate-100">
                صورة غلاف البرنامج (اختياري)
              </label>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                ارفع صورة غلاف للبرنامج (PNG / JPG / WEBP حتى 3.2 ميجابايت)، أو تُجلب تلقائياً من أول فيديو إن تُركت فارغة.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1a3a6e] hover:bg-[#142d57] text-white text-xs font-bold cursor-pointer transition">
                <Upload className="w-3.5 h-3.5" />
                <span>
                  {uploadingKey === 'cover'
                    ? 'جاري الرفع...'
                    : editing.coverImage
                      ? 'تغيير صورة الغلاف'
                      : 'رفع صورة الغلاف'}
                </span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                  onChange={handleCoverUpload}
                  disabled={uploadingKey === 'cover'}
                  className="hidden"
                />
              </label>
              {editing.coverImage && (
                <button
                  type="button"
                  onClick={() => setEditing({ ...editing, coverImage: '' })}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold hover:bg-rose-500/20 transition"
                >
                  <X className="w-3.5 h-3.5" />
                  إزالة
                </button>
              )}
            </div>
          </div>

          {editing.coverImage ? (
            <div className="flex items-center gap-3">
              <div className="w-40 aspect-video rounded-xl overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-900 shrink-0">
                <img
                  src={editing.coverImage}
                  alt="معاينة صورة الغلاف"
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 break-all" dir="ltr">
                {editing.coverImage}
              </p>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <ImageIcon className="w-4 h-4" />
              <span>لا توجد صورة غلاف مرفوعة حالياً</span>
            </div>
          )}
        </div>
        </>
        )}

        {/* Playlist media items */}
        {(isNew || canManageMedia) && (
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-white/10">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm">فيديوهات وبثوث وروابط البرنامج ({(editing.items || []).length})</h4>
            <button
              type="button"
              onClick={() =>
                setEditing({
                  ...editing,
                  items: [
                    ...(editing.items || []),
                    {
                      id: `item-${Date.now()}`,
                      title: '',
                      type: 'video',
                      url: '',
                      duration: '',
                    },
                  ],
                })
              }
              className="px-3 py-1.5 rounded-lg bg-[#ff4500] text-white text-xs font-semibold"
            >
              + إضافة فيديو / بث / رابط
            </button>
          </div>

          {(editing.items || []).map((item, idx) => (
            <div
              key={item.id || idx}
              className="p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2.5"
            >
              <div className="grid sm:grid-cols-12 gap-2 items-center">
                <input
                  type="text"
                  value={item.title}
                  placeholder="عنوان الفيديو أو البث"
                  onChange={(e) => {
                    const next = [...(editing.items || [])];
                    next[idx] = { ...item, title: e.target.value };
                    setEditing({ ...editing, items: next });
                  }}
                  className="sm:col-span-5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-sm font-semibold"
                />
                <CustomSelect
                  value={item.type || 'video'}
                  onChange={(val) => {
                    const next = [...(editing.items || [])];
                    next[idx] = { ...item, type: val as TrainingMediaItem['type'] };
                    setEditing({ ...editing, items: next });
                  }}
                  size="sm"
                  searchable={false}
                  ariaLabel="نوع المحتوى"
                  options={[
                    { value: 'video', label: 'فيديو يوتيوب' },
                    { value: 'livestream', label: 'بث يوتيوب' },
                    { value: 'link', label: 'رابط خارجي' },
                  ]}
                  className="sm:col-span-2"
                />
                <input
                  type="text"
                  value={item.duration || ''}
                  placeholder="المدة (12:30)"
                  onChange={(e) => {
                    const next = [...(editing.items || [])];
                    next[idx] = { ...item, duration: e.target.value };
                    setEditing({ ...editing, items: next });
                  }}
                  className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-xs"
                  dir="ltr"
                />
                <input
                  type="url"
                  value={item.url}
                  placeholder={item.upcoming ? 'رابط البث في يوتيوب (يجلب الثمنيل تلقائياً)' : 'https://youtube.com/watch?v=...'}
                  onChange={(e) => {
                    const next = [...(editing.items || [])];
                    next[idx] = { ...item, url: e.target.value };
                    setEditing({ ...editing, items: next });
                  }}
                  className="sm:col-span-2 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-xs"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      items: (editing.items || []).filter((_, i) => i !== idx),
                    })
                  }
                  className="sm:col-span-1 p-1.5 text-rose-500 justify-self-end"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1 border-t border-slate-200/60 dark:border-white/5">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#1a3a6e] dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(item.upcoming)}
                    onChange={(e) => {
                      const next = [...(editing.items || [])];
                      next[idx] = {
                        ...item,
                        upcoming: e.target.checked,
                        ...(e.target.checked ? { isLiveNow: false } : {}),
                      };
                      setEditing({ ...editing, items: next });
                    }}
                    className="w-4 h-4 accent-[#ff4500]"
                  />
                  <span>قريباً (لم ينزل بعد)</span>
                </label>

                <label className="inline-flex items-center gap-2 text-xs font-bold text-[#ff4500] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(item.isLiveNow)}
                    onChange={(e) => {
                      const next = [...(editing.items || [])];
                      next[idx] = {
                        ...item,
                        isLiveNow: e.target.checked,
                        ...(e.target.checked ? { upcoming: false } : {}),
                      };
                      setEditing({ ...editing, items: next });
                    }}
                    className="w-4 h-4 accent-[#ff4500]"
                  />
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-[#ff4500] animate-pulse" />
                    <span>مباشر الآن</span>
                  </span>
                </label>

                {item.upcoming && (
                  <input
                    type="text"
                    value={item.scheduledDate || ''}
                    placeholder="موعد النزول (اختياري، مثال: بعد شهر أو 15 يناير)"
                    onChange={(e) => {
                      const next = [...(editing.items || [])];
                      next[idx] = { ...item, scheduledDate: e.target.value };
                      setEditing({ ...editing, items: next });
                    }}
                    className="flex-1 min-w-[200px] px-2.5 py-1 rounded-lg border border-[#1a3a6e]/25 dark:border-white/15 bg-white dark:bg-[#0f172a] text-xs"
                  />
                )}
              </div>

              {/* 24h Attendance Code & Open/Close Controls */}
              {(() => {
                const openedMs = item.attendanceOpenedAt ? new Date(item.attendanceOpenedAt).getTime() : 0;
                const closedMs = item.attendanceClosedAt
                  ? new Date(item.attendanceClosedAt).getTime()
                  : openedMs
                    ? openedMs + 24 * 60 * 60 * 1000
                    : 0;
                const isOpenNow = openedMs > 0 && !item.attendanceManuallyClosed && Date.now() <= closedMs;
                const isExpiredNow = openedMs > 0 && (Boolean(item.attendanceManuallyClosed) || Date.now() > closedMs);

                return (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/60 dark:border-white/5">
                    <div className="flex items-center gap-1.5 flex-1 min-w-[220px]">
                      <KeyRound className="w-3.5 h-3.5 text-[#ff4500] shrink-0" />
                      <input
                        type="text"
                        value={item.attendanceCode || ''}
                        placeholder="كود حضور الحلقة (أرقام أو كلمة عربية/إنجليزية)"
                        onChange={(e) => {
                          const next = [...(editing.items || [])];
                          next[idx] = { ...item, attendanceCode: e.target.value };
                          setEditing({ ...editing, items: next });
                        }}
                        className="flex-1 px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-[#0f172a] text-xs font-bold"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const next = [...(editing.items || [])];
                          next[idx] = { ...item, attendanceCode: generateWeirdAttendanceCode() };
                          setEditing({ ...editing, items: next });
                        }}
                        title="توليد كود عشوائي (رقم أو كلمة)"
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#1a3a6e]/10 dark:bg-white/10 text-[#1a3a6e] dark:text-white hover:bg-[#1a3a6e] hover:text-white text-[11px] font-bold shrink-0 transition"
                      >
                        <Shuffle className="w-3 h-3" />
                        <span>عشوائي</span>
                      </button>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      {isOpenNow ? (
                        <>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#ff4500]/15 text-[#ff4500] text-[11px] font-bold">
                            <Clock className="w-3 h-3" />
                            مفتوح حتى {new Date(closedMs).toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const next = [...(editing.items || [])];
                              next[idx] = { ...item, attendanceManuallyClosed: true };
                              setEditing({ ...editing, items: next });
                            }}
                            className="px-2.5 py-1 rounded-lg bg-rose-500/15 text-rose-600 dark:text-rose-400 text-[11px] font-bold"
                          >
                            إغلاق الآن
                          </button>
                        </>
                      ) : (
                        <>
                          {isExpiredNow && (
                            <span className="px-2.5 py-1 rounded-lg bg-slate-200/80 dark:bg-white/10 text-[#1a3a6e] dark:text-slate-300 text-[11px] font-bold">
                              انتهت الـ 24 ساعة
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              const now = new Date();
                              const closed = new Date(now.getTime() + 24 * 60 * 60 * 1000);
                              const next = [...(editing.items || [])];
                              next[idx] = {
                                ...item,
                                attendanceCode: item.attendanceCode?.trim() || generateWeirdAttendanceCode(),
                                attendanceOpenedAt: now.toISOString(),
                                attendanceClosedAt: closed.toISOString(),
                                attendanceManuallyClosed: false,
                              };
                              setEditing({ ...editing, items: next });
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#1a3a6e] hover:bg-[#ff4500] text-white text-[11px] font-bold transition"
                          >
                            <Clock className="w-3 h-3" />
                            <span>{isExpiredNow ? 'إعادة فتح (24 ساعة)' : 'فتح الحضور (24 ساعة)'}</span>
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          ))}
        </div>
        )}

        {/* Training-only Credits: Team, Partnerships, Participants */}
        {(isNew || canEditBasic) && (
          <div className="space-y-5 pt-2 border-t border-slate-100 dark:border-white/10">
            {(
              [
                {
                  key: 'team' as const,
                  title: 'فريق العمل',
                  subtitle: 'أضف أعضاء فريق العمل مع صورهم وروابط قنواتهم أو حساباتهم (اختياري).',
                  addLabel: '+ إضافة عضو',
                  namePlaceholder: 'اسم العضو',
                  rolePlaceholder: 'الدور / المهمة (اختياري)',
                  urlPlaceholder: 'رابط القناة أو الحساب (اختياري) https://...',
                  btnClass: 'bg-[#1a3a6e] text-white',
                  Icon: Users,
                },
                {
                  key: 'partnerships' as const,
                  title: 'الشراكات',
                  subtitle: 'أضف الشركاء أو الاتحادات أو الجهات مع شعاراتهم وروابط قنواتهم أو مواقعهم (اختياري).',
                  addLabel: '+ إضافة شريك / اتحاد',
                  namePlaceholder: 'اسم الشريك أو الاتحاد أو الجهة',
                  rolePlaceholder: 'نوع الشراكة (اختياري)',
                  urlPlaceholder: 'رابط قناة أو موقع الشريك (اختياري) https://...',
                  btnClass: 'bg-[#ff4500] text-white',
                  Icon: Handshake,
                },
                {
                  key: 'participants' as const,
                  title: 'المساهمون',
                  subtitle: 'أضف المساهمين في نشر ودعم البرنامج التدريبي (قنوات، مبادرات، أفراد) مع صورهم وروابط قنواتهم أو حساباتهم (اختياري).',
                  addLabel: '+ إضافة مساهم',
                  namePlaceholder: 'اسم المساهم أو القناة / المبادرة',
                  rolePlaceholder: 'نوع المساهمة (اختياري، مثال: مساهم في النشر)',
                  urlPlaceholder: 'رابط القناة أو الحساب (اختياري) https://...',
                  btnClass: 'bg-[#1a3a6e] hover:bg-[#ff4500] text-white transition',
                  Icon: UserCheck,
                },
              ]
            ).map((section) => {
              const SectionIcon = section.Icon;
              const list = editing[section.key] || [];
              return (
                <div
                  key={section.key}
                  className="p-4 rounded-2xl bg-slate-50/70 dark:bg-white/[0.03] border border-slate-200/80 dark:border-white/10 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-sm flex items-center gap-2 text-slate-900 dark:text-white">
                        <SectionIcon className="w-4 h-4 text-[#ff4500]" />
                        <span>
                          {section.title} ({list.length})
                        </span>
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {section.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setEditing({
                          ...editing,
                          [section.key]: [
                            ...list,
                            {
                              id: `${section.key}-${Date.now()}`,
                              name: '',
                              role: '',
                              image: '',
                              url: '',
                            },
                          ],
                        })
                      }
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${section.btnClass}`}
                    >
                      {section.addLabel}
                    </button>
                  </div>

                  {list.length === 0 ? (
                    <p className="text-xs text-slate-400 py-1">
                      لا توجد عناصر مضافة في قسم {section.title} بعد.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {list.map((entry, idx) => {
                        const uploadId = `${section.key}-${entry.id}`;
                        const isUploadingThis = uploadingKey === uploadId;
                        return (
                          <div
                            key={entry.id || idx}
                            className="p-3 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center gap-3"
                          >
                            {/* Image preview & upload */}
                            <div className="flex items-center gap-2.5 shrink-0">
                              <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10 flex items-center justify-center shrink-0">
                                {entry.image ? (
                                  <img
                                    src={entry.image}
                                    alt={entry.name || section.title}
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <ImageIcon className="w-5 h-5 text-slate-400" />
                                )}
                              </div>
                              <div className="flex flex-col gap-1">
                                <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-[11px] font-semibold cursor-pointer transition">
                                  <Upload className="w-3 h-3" />
                                  <span>
                                    {isUploadingThis
                                      ? 'جاري الرفع...'
                                      : entry.image
                                        ? 'تغيير الصورة'
                                        : 'رفع صورة'}
                                  </span>
                                  <input
                                    type="file"
                                    accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
                                    onChange={(e) =>
                                      handleCreditImageUpload(section.key, idx, entry.id, e)
                                    }
                                    disabled={isUploadingThis}
                                    className="hidden"
                                  />
                                </label>
                                {entry.image && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const next = [...list];
                                      next[idx] = { ...entry, image: '' };
                                      setEditing({ ...editing, [section.key]: next });
                                    }}
                                    className="text-[11px] text-rose-500 hover:underline text-right"
                                  >
                                    حذف الصورة
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Text fields */}
                            <div className="flex-1 grid sm:grid-cols-3 gap-2">
                              <input
                                type="text"
                                value={entry.name}
                                placeholder={section.namePlaceholder}
                                onChange={(e) => {
                                  const next = [...list];
                                  next[idx] = { ...entry, name: e.target.value };
                                  setEditing({ ...editing, [section.key]: next });
                                }}
                                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                              />
                              <input
                                type="text"
                                value={entry.role || ''}
                                placeholder={section.rolePlaceholder}
                                onChange={(e) => {
                                  const next = [...list];
                                  next[idx] = { ...entry, role: e.target.value };
                                  setEditing({ ...editing, [section.key]: next });
                                }}
                                className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs"
                              />
                              <div className="space-y-1">
                                <div className="relative">
                                  <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                  <input
                                    type="url"
                                    value={entry.url || ''}
                                    placeholder={section.urlPlaceholder}
                                    onChange={(e) => {
                                      const next = [...list];
                                      next[idx] = { ...entry, url: e.target.value };
                                      setEditing({ ...editing, [section.key]: next });
                                    }}
                                    className="w-full pl-8 pr-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs"
                                    dir="ltr"
                                  />
                                </div>
                                {(entry.url || '').trim() && (
                                  <label className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
                                    <input
                                      type="checkbox"
                                      checked={entry.showUrl !== false}
                                      onChange={(e) => {
                                        const next = [...list];
                                        next[idx] = { ...entry, showUrl: e.target.checked };
                                        setEditing({ ...editing, [section.key]: next });
                                      }}
                                      className="w-3.5 h-3.5 accent-[#ff4500]"
                                    />
                                    <span>إظهار الرابط للزوار</span>
                                  </label>
                                )}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setEditing({
                                  ...editing,
                                  [section.key]: list.filter((_, i) => i !== idx),
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-rose-600 dark:text-rose-400 bg-rose-500/10 hover:bg-rose-500/20 rounded-lg self-end sm:self-center shrink-0 transition"
                              title="حذف"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>حذف</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Modules inside program */}
        {(isNew || canManageModules) && (
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-white/10">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm">الوحدات والمحتوى الداخلي ({editing.modules.length})</h4>
            <button
              type="button"
              onClick={() =>
                setEditing({
                  ...editing,
                  modules: [
                    ...editing.modules,
                    {
                      id: `mod-${Date.now()}`,
                      title: 'وحدة جديدة',
                      icon: '📘',
                      sections: [{ heading: '', description: '', items: [] }],
                    },
                  ],
                })
              }
              className="px-3 py-1.5 rounded-lg bg-[#1a3a6e] text-white text-xs font-semibold"
            >
              + إضافة وحدة
            </button>
          </div>

          {editing.modules.map((mod, mIdx) => (
            <div key={mod.id} className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-3">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={mod.icon}
                  onChange={(e) => {
                    const next = [...editing.modules];
                    next[mIdx] = { ...mod, icon: e.target.value };
                    setEditing({ ...editing, modules: next });
                  }}
                  className="w-12 px-2 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-center text-sm"
                />
                <input
                  type="text"
                  value={mod.title}
                  placeholder="عنوان الوحدة"
                  onChange={(e) => {
                    const next = [...editing.modules];
                    next[mIdx] = { ...mod, title: e.target.value };
                    setEditing({ ...editing, modules: next });
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-sm font-bold"
                />
                <button
                  type="button"
                  onClick={() => {
                    setEditing({
                      ...editing,
                      modules: editing.modules.filter((_, i) => i !== mIdx),
                    });
                  }}
                  className="p-1.5 text-rose-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              {mod.sections.map((sec, sIdx) => (
                <div key={sIdx} className="p-3 rounded-lg bg-white dark:bg-[#0f172a] border border-slate-200/70 dark:border-white/10 space-y-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      placeholder="عنوان فرعي داخل الوحدة"
                      value={sec.heading}
                      onChange={(e) => {
                        const nextMods = [...editing.modules];
                        const nextSecs = [...mod.sections];
                        nextSecs[sIdx] = { ...sec, heading: e.target.value };
                        nextMods[mIdx] = { ...mod, sections: nextSecs };
                        setEditing({ ...editing, modules: nextMods });
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold bg-transparent"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const nextMods = [...editing.modules];
                        nextMods[mIdx] = {
                          ...mod,
                          sections: mod.sections.filter((_, i) => i !== sIdx),
                        };
                        setEditing({ ...editing, modules: nextMods });
                      }}
                      className="text-xs text-rose-500 px-2"
                    >
                      حذف القسم
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="نص أو شرح..."
                    value={sec.description}
                    onChange={(e) => {
                      const nextMods = [...editing.modules];
                      const nextSecs = [...mod.sections];
                      nextSecs[sIdx] = { ...sec, description: e.target.value };
                      nextMods[mIdx] = { ...mod, sections: nextSecs };
                      setEditing({ ...editing, modules: nextMods });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs bg-transparent"
                  />
                  <textarea
                    rows={3}
                    placeholder="نقاط القائمة (سطر لكل نقطة)"
                    value={(sec.items || []).join('\n')}
                    onChange={(e) => {
                      const nextMods = [...editing.modules];
                      const nextSecs = [...mod.sections];
                      nextSecs[sIdx] = {
                        ...sec,
                        items: e.target.value.split('\n').map((x) => x.trim()).filter(Boolean),
                      };
                      nextMods[mIdx] = { ...mod, sections: nextSecs };
                      setEditing({ ...editing, modules: nextMods });
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 text-xs bg-transparent"
                  />
                </div>
              ))}

              <button
                type="button"
                onClick={() => {
                  const nextMods = [...editing.modules];
                  nextMods[mIdx] = {
                    ...mod,
                    sections: [...mod.sections, { heading: '', description: '', items: [] }],
                  };
                  setEditing({ ...editing, modules: nextMods });
                }}
                className="text-xs font-semibold text-[#1a3a6e] dark:text-sky-300"
              >
                + إضافة قسم داخل الوحدة
              </button>
            </div>
          ))}
        </div>
        )}

        {/* Quiz Questions */}
        {(isNew || canManageQuestions) && (
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-white/10">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-sm">أسئلة الاختبار ({editing.questions.length})</h4>
            <button
              type="button"
              onClick={() =>
                setEditing({
                  ...editing,
                  questions: [
                    ...editing.questions,
                    {
                      id: `q-${Date.now()}`,
                      question: '',
                      options: ['', '', '', ''],
                      correctIndex: 0,
                    },
                  ],
                })
              }
              className="px-3 py-1.5 rounded-lg bg-[#1a3a6e] hover:bg-[#ff4500] text-white text-xs font-semibold transition"
            >
              + إضافة سؤال
            </button>
          </div>

          {editing.questions.map((q, qIdx) => (
            <div key={q.id} className="p-4 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-2">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder={`السؤال ${qIdx + 1}`}
                  value={q.question}
                  onChange={(e) => {
                    const next = [...editing.questions];
                    next[qIdx] = { ...q, question: e.target.value };
                    setEditing({ ...editing, questions: next });
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-xs font-bold"
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      questions: editing.questions.filter((_, i) => i !== qIdx),
                    })
                  }
                  className="p-1.5 text-rose-500"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="grid sm:grid-cols-2 gap-2">
                {q.options.map((opt, oIdx) => (
                  <div key={oIdx} className="flex items-center gap-1.5">
                    <input
                      type="radio"
                      name={`correct-${q.id}`}
                      checked={q.correctIndex === oIdx}
                      onChange={() => {
                        const next = [...editing.questions];
                        next[qIdx] = { ...q, correctIndex: oIdx };
                        setEditing({ ...editing, questions: next });
                      }}
                      className="accent-[#ff4500]"
                    />
                    <input
                      type="text"
                      placeholder={`خيار ${oIdx + 1}`}
                      value={opt}
                      onChange={(e) => {
                        const next = [...editing.questions];
                        const nextOpts = [...q.options];
                        nextOpts[oIdx] = e.target.value;
                        next[qIdx] = { ...q, options: nextOpts };
                        setEditing({ ...editing, questions: next });
                      }}
                      className="flex-1 px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0f172a] text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        )}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff4500] text-white text-sm font-bold disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'جاري الحفظ...' : 'حفظ البرنامج التدريبي'}
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSubTab('programs')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === 'programs'
                ? 'bg-[#1a3a6e] text-white shadow-sm'
                : 'bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200'
            }`}
          >
            البرامج التدريبية ({programs.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab('livestreams')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === 'livestreams'
                ? 'bg-[#1a3a6e] text-white shadow-sm'
                : 'bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#ff4500]/50'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            <span>البثوث المباشرة ({livestreams.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('registrations')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === 'registrations'
                ? 'bg-[#1a3a6e] text-white shadow-sm'
                : 'bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#ff4500]/50'
            }`}
          >
            <UserPlus className="w-3.5 h-3.5" />
            <span>المسجّلون في البرامج ({registrations.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('contributors')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              subTab === 'contributors'
                ? 'bg-[#1a3a6e] text-white shadow-sm'
                : 'bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-slate-700 dark:text-slate-200 hover:border-[#ff4500]/50'
            }`}
          >
            <Bell className="w-3.5 h-3.5" />
            <span>طلبات المساهمين ({contributorRequests.length})</span>
            {pendingContributorsCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#ff4500] text-white text-[10px] font-black">
                {pendingContributorsCount} جديد
              </span>
            )}
          </button>
        </div>

        {subTab === 'programs' && canCreate && (
          <button
            type="button"
            onClick={() => {
              setEditing({
                id: `program-${Date.now()}`,
                title: '',
                subtitle: '',
                description: '',
                active: true,
                passScore: 80,
                category: '',
                playlistUrl: '',
                coverImage: '',
                items: [],
                team: [],
                partnerships: [],
                participants: [],
                modules: [],
                questions: [],
              });
              setIsNew(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ff4500] text-white text-sm font-bold shrink-0"
          >
            <Plus className="w-4 h-4" />
            برنامج تدريبي جديد
          </button>
        )}

        {subTab === 'livestreams' && canManageStreams && !editingStream && (
          <button
            type="button"
            onClick={() => {
              setEditingStream({
                id: `stream-${Date.now()}`,
                title: '',
                url: '',
                liveStatus: 'live',
                category: '',
                duration: '',
                thumbnail: '',
              });
              setIsNewStream(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ff4500] text-white text-sm font-bold shrink-0"
          >
            <Plus className="w-4 h-4" />
            بث مباشر جديد
          </button>
        )}

        {subTab === 'registrations' && (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadRegistrations}
              disabled={loadingRegs}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-semibold"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingRegs ? 'animate-spin' : ''}`} />
              تحديث
            </button>
            {filteredRegistrations.length > 0 && (
              <>
                {onEmailRegistrations && (
                  <button
                    type="button"
                    onClick={() => onEmailRegistrations(regFilterProgram)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#1a3a6e] hover:bg-[#142d57] text-white text-xs font-bold transition"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    إرسال بريد للمسجّلين ({filteredRegistrations.length})
                  </button>
                )}
                <button
                  type="button"
                  onClick={exportRegistrationsCsv}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] text-white text-xs font-bold transition"
                >
                  <Download className="w-3.5 h-3.5" />
                  تصدير CSV ({filteredRegistrations.length})
                </button>
              </>
            )}
          </div>
        )}

        {subTab === 'contributors' && onRefreshContributors && (
          <button
            type="button"
            onClick={onRefreshContributors}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            تحديث الطلبات
          </button>
        )}
      </div>

      {subTab === 'livestreams' ? (
        <div className="space-y-4">
          {editingStream && (
            <form
              onSubmit={handleSaveStream}
              className="space-y-4 bg-white dark:bg-[#0f172a] p-5 rounded-2xl border border-slate-200 dark:border-white/10"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
                <h3 className="font-bold text-base">
                  {isNewStream ? 'إضافة بث مباشر جديد' : `تعديل البث: ${editingStream.title}`}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setEditingStream(null);
                    setIsNewStream(false);
                  }}
                  className="text-xs px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/10"
                >
                  إلغاء
                </button>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">عنوان البث</label>
                  <input
                    type="text"
                    value={editingStream.title}
                    onChange={(e) => setEditingStream({ ...editingStream, title: e.target.value })}
                    placeholder="مثال: لقاء تعريفي عن منحة الحكومة المجرية"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">رابط البث في يوتيوب</label>
                  <input
                    type="url"
                    value={editingStream.url}
                    onChange={(e) => setEditingStream({ ...editingStream, url: e.target.value })}
                    placeholder="https://www.youtube.com/live/..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
                    dir="ltr"
                    required
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold mb-1">حالة البث</label>
                  <CustomSelect
                    value={editingStream.liveStatus || 'live'}
                    onChange={(val) =>
                      setEditingStream({
                        ...editingStream,
                        liveStatus: val as 'live' | 'upcoming' | 'recorded',
                      })
                    }
                    options={[
                      { value: 'live', label: 'مباشر الآن' },
                      { value: 'upcoming', label: 'بث قادم' },
                      { value: 'recorded', label: 'بث مسجّل' },
                    ]}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">التصنيف (اختياري)</label>
                  <input
                    type="text"
                    value={editingStream.category || ''}
                    onChange={(e) => setEditingStream({ ...editingStream, category: e.target.value })}
                    placeholder="مثال: لقاء تعريفي"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">المدة (اختياري)</label>
                  <input
                    type="text"
                    value={editingStream.duration || ''}
                    onChange={(e) => setEditingStream({ ...editingStream, duration: e.target.value })}
                    placeholder="1:15:00"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
                    dir="ltr"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  رابط الصورة المصغرة (اختياري — تُجلب تلقائياً من يوتيوب عند تركه فارغاً)
                </label>
                <input
                  type="url"
                  value={editingStream.thumbnail || ''}
                  onChange={(e) => setEditingStream({ ...editingStream, thumbnail: e.target.value })}
                  placeholder="https://..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-sm"
                  dir="ltr"
                />
              </div>

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#ff4500] text-white text-sm font-bold disabled:opacity-50"
                >
                  <Save className="w-4 h-4" />
                  {saving ? 'جاري الحفظ...' : 'حفظ البث المباشر'}
                </button>
              </div>
            </form>
          )}

          {livestreams.length === 0 ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-[#0f172a] border border-dashed border-slate-300 dark:border-white/15 text-center space-y-2">
              <Radio className="w-8 h-8 text-rose-500 mx-auto" />
              <p className="font-bold text-sm text-slate-900 dark:text-white">
                لا توجد بثوث مضافة حالياً
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                قسم البثوث مخفي تلقائياً من صفحة البرامج التدريبية طالما لا يوجد أي بث مضاف هنا.
              </p>
            </div>
          ) : (
            <div className="grid gap-3">
              {livestreams.map((stream) => (
                <div
                  key={stream.id}
                  className="p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-slate-900 dark:text-white">{stream.title}</h4>
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                          stream.liveStatus === 'live'
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                            : stream.liveStatus === 'upcoming'
                              ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                              : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {stream.liveStatus === 'live'
                          ? 'مباشر الآن'
                          : stream.liveStatus === 'upcoming'
                            ? 'بث قادم'
                            : 'بث مسجّل'}
                      </span>
                      {stream.category && (
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#1a3a6e]/10 dark:bg-white/10 text-[#1a3a6e] dark:text-slate-200 font-semibold">
                          {stream.category}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate" dir="ltr">
                      {stream.url}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <a
                      href={stream.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-xs font-semibold flex items-center gap-1"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      فتح
                    </a>
                    {canManageStreams && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingStream({ ...stream });
                          setIsNewStream(false);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#1a3a6e]/10 dark:bg-white/10 text-[#1a3a6e] dark:text-white hover:bg-[#1a3a6e] hover:text-white text-xs font-semibold flex items-center gap-1 transition"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        تعديل
                      </button>
                    )}
                    {(canDelete || canManageStreams) && (
                      <button
                        type="button"
                        onClick={() => handleDeleteStream(stream.id)}
                        disabled={saving}
                        className="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        حذف
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : subTab === 'registrations' ? (
        <div className="space-y-3">
          {regTableMissing && (
            <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-700/50 text-xs text-amber-900 dark:text-amber-200">
              جدول <code className="font-mono font-bold">training_registrations</code> غير منشأ بعد في Supabase. شغّل كود SQL الخاص به في Supabase SQL Editor لتفعيل حفظ وعرض المسجّلين.
            </div>
          )}

          {programs.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setRegFilterProgram('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                  regFilterProgram === 'all'
                    ? 'bg-[#1a3a6e] text-white'
                    : 'bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10'
                }`}
              >
                كل البرامج ({registrations.length})
              </button>
              {programs.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setRegFilterProgram(p.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold ${
                    regFilterProgram === p.id
                      ? 'bg-[#1a3a6e] text-white'
                      : 'bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10'
                  }`}
                >
                  {p.title} ({registrations.filter((r) => r.program_id === p.id).length})
                </button>
              ))}
            </div>
          )}

          {/* Eligibility Tier Filters */}
          <div className="flex flex-wrap items-center gap-2">
            {[
              { id: 'all' as const, label: `الكل (${programFilteredRegistrations.length})` },
              {
                id: 'full' as const,
                label: `🏆 حضور كامل 100% (${programFilteredRegistrations.filter((r) => r.tier === 'full').length})`,
              },
              {
                id: 'eligible' as const,
                label: `✅ مؤهل للشهادة 70%+ (${programFilteredRegistrations.filter((r) => r.tier === 'eligible' || r.tier === 'full').length})`,
              },
              {
                id: 'below' as const,
                label: `⏳ أقل من 70% (${programFilteredRegistrations.filter((r) => r.tier === 'below').length})`,
              },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setRegFilterTier(t.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                  regFilterTier === t.id
                    ? 'bg-[#ff4500] text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 hover:bg-[#1a3a6e]/10'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {filteredRegistrations.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-sm text-slate-500">
              لا يوجد مسجّلون مطابقون لهذه الفلترة حتى الآن.
            </div>
          ) : (
            <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead className="bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-b border-slate-200 dark:border-white/10">
                  <tr>
                    <th className="py-3 px-4 font-bold">#</th>
                    <th className="py-3 px-4 font-bold">الاسم بالعربي</th>
                    <th className="py-3 px-4 font-bold">الاسم بالإنجليزي</th>
                    <th className="py-3 px-4 font-bold">البريد الإلكتروني</th>
                    <th className="py-3 px-4 font-bold">الحضور</th>
                    <th className="py-3 px-4 font-bold">الاستحقاق</th>
                    <th className="py-3 px-4 font-bold">البرنامج</th>
                    <th className="py-3 px-4 font-bold text-center">إجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-white/5">
                  {filteredRegistrations.map((r, i) => (
                    <tr key={r.id} className="hover:bg-slate-50/70 dark:hover:bg-white/[0.02]">
                      <td className="py-2.5 px-4 text-slate-400">{i + 1}</td>
                      <td className="py-2.5 px-4 font-bold text-slate-900 dark:text-white">{r.full_name_ar}</td>
                      <td className="py-2.5 px-4 font-semibold" dir="ltr">{r.full_name_en}</td>
                      <td className="py-2.5 px-4 text-sky-600 dark:text-sky-400" dir="ltr">{r.email}</td>
                      <td className="py-2.5 px-4 font-bold whitespace-nowrap">
                        {r.attendedCount} / {r.totalEpisodes} ({r.percent}%)
                      </td>
                      <td className="py-2.5 px-4 whitespace-nowrap">
                        {r.tier === 'full' ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#ff4500]/15 text-[#ff4500] font-bold">
                            🏆 حضور كامل 100%
                          </span>
                        ) : r.tier === 'eligible' ? (
                          <span className="px-2.5 py-0.5 rounded-full bg-[#1a3a6e]/12 dark:bg-white/15 text-[#1a3a6e] dark:text-white font-bold">
                            ✅ مؤهل للشهادة
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-slate-500 font-semibold">
                            ⏳ أقل من 70%
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-4">{r.program_title}</td>
                      <td className="py-2.5 px-4 text-center">
                        {(canEditBasic || canDelete) && (
                          <button
                            type="button"
                            onClick={() => deleteRegistrationRecord(r)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 hover:bg-rose-500/20 font-bold transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>حذف</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : subTab === 'contributors' ? (
        <div className="space-y-3">
          {contributorRequests.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-sm text-slate-500">
              لا توجد طلبات مساهمين واردة حالياً. أي شخص يرسل عبر زر «أصبح مساهم» داخل أي برنامج تدريبي سيظهر هنا فوراً.
            </div>
          ) : (
            contributorRequests.map((reqItem) => {
              const logoMatch = reqItem.details?.match(/صورة الشعار:\s*(\/uploads\/\S+|https?:\/\/\S+)/);
              const proofMatch = reqItem.details?.match(/إثبات المساهمة:\s*(\/uploads\/\S+|https?:\/\/\S+)/);
              const cleanDesc = (reqItem.details || '')
                .replace(/صورة الشعار:\s*[^\n]+/g, '')
                .replace(/إثبات المساهمة:\s*[^\n]+/g, '')
                .trim();
              const defaultProgramId =
                selectedProgramMap[reqItem.id] ||
                programs.find((p) => p.title.trim() === (reqItem.category || '').trim())?.id ||
                programs[0]?.id ||
                '';

              return (
                <div
                  key={reqItem.id}
                  className="p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-slate-900 dark:text-white">
                          {reqItem.name || 'مساهم'}
                        </span>
                        {reqItem.category && (
                          <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#1a3a6e]/10 dark:bg-white/10 text-[#1a3a6e] dark:text-slate-200 font-semibold">
                            البرنامج: {reqItem.category}
                          </span>
                        )}
                        <span
                          className={`text-[11px] px-2.5 py-0.5 rounded-full font-bold ${
                            reqItem.status === 'pending'
                              ? 'bg-[#ff4500]/15 text-[#ff4500]'
                              : reqItem.status === 'converted' || reqItem.status === 'approved'
                                ? 'bg-[#1a3a6e]/12 dark:bg-white/15 text-[#1a3a6e] dark:text-white'
                                : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {reqItem.status === 'pending'
                            ? 'جديد — بانتظار المراجعة'
                            : reqItem.status === 'converted'
                              ? 'تمت إضافته للبرنامج ✓'
                              : reqItem.status === 'rejected'
                                ? 'مرفوض'
                                : reqItem.status}
                        </span>
                      </div>
                      {reqItem.link && (
                        <a
                          href={reqItem.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-sky-600 dark:text-sky-400 hover:underline"
                          dir="ltr"
                        >
                          <span>{reqItem.link}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>

                  {cleanDesc && (
                    <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-white/5 p-3 rounded-xl whitespace-pre-line">
                      {cleanDesc}
                    </p>
                  )}

                  {(logoMatch?.[1] || proofMatch?.[1]) && (
                    <div className="flex flex-wrap gap-3">
                      {logoMatch?.[1] && (
                        <a
                          href={logoMatch[1]}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-[#ff4500] transition"
                        >
                          <img
                            src={logoMatch[1]}
                            alt="شعار المساهم"
                            className="w-12 h-12 rounded-full object-cover border border-slate-200 dark:border-white/10"
                          />
                          <span className="text-xs font-bold text-[#1a3a6e] dark:text-sky-300">
                            صورة الشعار ↗
                          </span>
                        </a>
                      )}
                      {proofMatch?.[1] && (
                        <a
                          href={proofMatch[1]}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 p-2 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 hover:border-[#ff4500] transition"
                        >
                          <img
                            src={proofMatch[1]}
                            alt="لقطة شاشة الإثبات"
                            className="w-16 h-12 rounded-lg object-cover border border-slate-200 dark:border-white/10"
                          />
                          <span className="text-xs font-bold text-[#ff4500]">
                            لقطة شاشة الإثبات ↗
                          </span>
                        </a>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/10">
                    {reqItem.status !== 'converted' && canEditBasic && programs.length > 0 ? (
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500">إضافة إلى:</span>
                          <select
                            value={defaultProgramId}
                            onChange={(e) =>
                              setSelectedProgramMap((prev) => ({
                                ...prev,
                                [reqItem.id]: e.target.value,
                              }))
                            }
                            className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-semibold"
                          >
                            {programs.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.title}
                              </option>
                            ))}
                          </select>
                        </div>
                        {reqItem.link && (
                          <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={showLinkMap[reqItem.id] ?? true}
                              onChange={(e) =>
                                setShowLinkMap((prev) => ({
                                  ...prev,
                                  [reqItem.id]: e.target.checked,
                                }))
                              }
                              className="w-4 h-4 accent-[#ff4500]"
                            />
                            <span>إظهار الرابط للزوار</span>
                          </label>
                        )}
                      </div>
                    ) : (
                      <div />
                    )}

                    <div className="flex items-center gap-2 flex-wrap">
                      {reqItem.status !== 'converted' && canEditBasic && programs.length > 0 && (
                        <>
                          <button
                            type="button"
                            disabled={saving}
                            onClick={() => approveContributorRequest(reqItem)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#1a3a6e] hover:bg-[#ff4500] text-white text-xs font-bold disabled:opacity-50 transition"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            اعتماد وإضافة للبرنامج
                          </button>
                          <button
                            type="button"
                            onClick={() => rejectContributorRequest(reqItem)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-bold hover:bg-slate-200 dark:hover:bg-white/15 transition"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            رفض
                          </button>
                        </>
                      )}
                      {(canEditBasic || canDelete) && (
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => deleteContributorRequest(reqItem)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-bold hover:bg-rose-500/20 disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          حذف
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : (
      <div className="grid gap-3">
        {programs.map((p) => (
          <div
            key={p.id}
            className="p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="font-bold text-slate-900 dark:text-white">{p.title}</h4>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#1a3a6e]/10 dark:bg-white/10 text-[#1a3a6e] dark:text-slate-200 font-semibold">
                  {p.items?.length || 0} حلقات · {p.team?.length || 0} فريق · {p.partnerships?.length || 0} شراكات · {p.participants?.length || 0} مساهمون
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{p.subtitle || p.description}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Link
                href={p.id === 'support-training' ? '/support-training' : `/training/${p.id}`}
                target="_blank"
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-white/10 text-xs font-semibold flex items-center gap-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                معاينة
              </Link>
              {canOpenEditor && (
                <button
                  type="button"
                  onClick={() => { setEditing(JSON.parse(JSON.stringify(p))); setIsNew(false); }}
                  className="px-3 py-1.5 rounded-lg bg-[#1a3a6e]/10 dark:bg-white/10 text-[#1a3a6e] dark:text-white hover:bg-[#1a3a6e] hover:text-white text-xs font-semibold flex items-center gap-1 transition"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  تعديل
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  onClick={() => handleDeleteProgram(p.id)}
                  disabled={saving}
                  className="px-3 py-1.5 rounded-lg bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  حذف
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
}
