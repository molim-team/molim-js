'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  Award,
  Bold,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Eye,
  FileText,
  History,
  Lock,
  RefreshCw,
  RotateCcw,
  Save,
  Search,
  Send,
  Sparkles,
  Trash2,
  User,
} from 'lucide-react';
import { checkPermission, masterFetch } from './apiClient';
import CustomSelect from '@/components/ui/CustomSelect';
import CertificatePreviewModal from './CertificatePreviewModal';
import {
  ACTIVE_DEPARTMENTS,
  CERT_TYPE_MAP,
  CERT_TYPES,
  CertTypeId,
  checkHoursEligibility,
  DEPARTMENTS,
  formatIsoDateAr,
  formatIsoDateEn,
  Gender,
  getCurrentMonthIndex,
  getRawTemplate,
  getTodayIso,
  MONTHS,
  resolveCertificateTexts,
} from '@/data/certificateTemplates';

export interface CertRecord {
  id: string;
  name: string;
  email: string;
  cert_type: string;
  issue_date?: string;
  created_at: string;
}

interface CertDraft {
  id: string;
  savedAt: string;
  certTypeId: CertTypeId;
  customTitleAr: string;
  customTitleEn: string;
  name: string;
  nameEn: string;
  email: string;
  gender: Gender;
  departmentId: string;
  hours: string;
  startDate: string;
  endDate: string;
  monthIndex: number;
  boldVariables: boolean;
  certificateText: string;
  certificateTextEn: string;
  isManualAr: boolean;
  isManualEn: boolean;
}

interface CertificatesTabProps {
  token: string;
  permissions: string[];
  records: CertRecord[];
  onRefresh: () => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

const DRAFTS_STORAGE_KEY = 'molim_cert_drafts_v1';

export default function CertificatesTab({
  token,
  permissions,
  records,
  onRefresh,
  onNotify,
}: CertificatesTabProps) {
  const allowedTypes = useMemo(
    () => CERT_TYPES.filter((t) => checkPermission(permissions, t.permKey)),
    [permissions]
  );
  const canIssueAny = allowedTypes.length > 0;

  const [activeSubTab, setActiveSubTab] = useState<'issue' | 'log' | 'library'>(
    canIssueAny ? 'issue' : 'log'
  );

  // ─── Issue Form State ────────────────────────────────────────────────────────
  const defaultTypeId: CertTypeId = allowedTypes[0]?.id || 'volunteer';
  const [certTypeId, setCertTypeId] = useState<CertTypeId>(defaultTypeId);
  const [customTitleAr, setCustomTitleAr] = useState('');
  const [customTitleEn, setCustomTitleEn] = useState('');
  const [name, setName] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [email, setEmail] = useState('');
  const [gender, setGender] = useState<Gender>('male');
  const [departmentId, setDepartmentId] = useState<string>(ACTIVE_DEPARTMENTS[0].id);
  const [showArchivedDepts, setShowArchivedDepts] = useState(false);
  const [hours, setHours] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState(() => getTodayIso());
  const [monthIndex, setMonthIndex] = useState<number>(() => getCurrentMonthIndex());
  const [boldVariables, setBoldVariables] = useState(true);

  const [manualTextAr, setManualTextAr] = useState<string | null>(null);
  const [manualTextEn, setManualTextEn] = useState<string | null>(null);

  const [issuing, setIssuing] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  // Drafts (lazy-initialized from localStorage on client)
  const [drafts, setDrafts] = useState<CertDraft[]>(() => {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [];
  });

  // Refs for bold/variable insertion
  const arTextareaRef = useRef<HTMLTextAreaElement>(null);
  const enTextareaRef = useRef<HTMLTextAreaElement>(null);

  // Log search & filter
  const [logSearch, setLogSearch] = useState('');
  const [logTypeFilter, setLogTypeFilter] = useState('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Library browser state
  const [libCertType, setLibCertType] = useState<CertTypeId>('volunteer');
  const [libDeptId, setLibDeptId] = useState<string>(ACTIVE_DEPARTMENTS[0].id);
  const [libGender, setLibGender] = useState<Gender>('male');
  const [libShowArchived, setLibShowArchived] = useState(false);

  // Ensure selected certTypeId is permitted
  const effectiveTypeId: CertTypeId = allowedTypes.some((t) => t.id === certTypeId)
    ? certTypeId
    : allowedTypes[0]?.id || 'volunteer';
  const currentConfig = CERT_TYPE_MAP[effectiveTypeId];

  const persistDrafts = (next: CertDraft[]) => {
    setDrafts(next);
    try {
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  // Auto-resolve texts whenever template variables change (unless manually edited)
  const resolvedTexts = useMemo(
    () =>
      resolveCertificateTexts(effectiveTypeId, {
        nameAr: name,
        nameEn,
        departmentId,
        gender,
        startDate,
        endDate,
        hours,
        monthIndex,
        boldVariables,
      }),
    [effectiveTypeId, name, nameEn, departmentId, gender, startDate, endDate, hours, monthIndex, boldVariables]
  );

  const maxTextLength = currentConfig.maxTextLength || 1000;
  const isRecommendation = Boolean(currentConfig.isRecommendation);

  const isManualAr = manualTextAr !== null;
  const isManualEn = manualTextEn !== null;
  const certificateText = manualTextAr !== null ? manualTextAr : resolvedTexts.ar;
  const certificateTextEn = manualTextEn !== null ? manualTextEn : resolvedTexts.en;

  const eligibility = useMemo(
    () => checkHoursEligibility(effectiveTypeId, hours),
    [effectiveTypeId, hours]
  );

  const visibleDepartments = useMemo(
    () => (showArchivedDepts ? DEPARTMENTS : ACTIVE_DEPARTMENTS),
    [showArchivedDepts]
  );

  const effectiveTitleAr = currentConfig.isCustom ? customTitleAr : currentConfig.labelAr;
  const effectiveTitleEn = currentConfig.isCustom ? customTitleEn : currentConfig.labelEn;

  const handleSelectCertType = (nextId: CertTypeId) => {
    setCertTypeId(nextId);
    setManualTextAr(null);
    setManualTextEn(null);
  };

  const handleResetTexts = () => {
    setManualTextAr(null);
    setManualTextEn(null);
    onNotify('تمت إعادة النصوص إلى القالب الرسمي المعتمد', 'success');
  };

  // Insert **bold** or snippet into textarea
  const wrapSelectionBold = (lang: 'ar' | 'en') => {
    const el = lang === 'ar' ? arTextareaRef.current : enTextareaRef.current;
    const currentVal = lang === 'ar' ? certificateText : certificateTextEn;
    if (!el) return;

    const start = el.selectionStart ?? currentVal.length;
    const end = el.selectionEnd ?? currentVal.length;
    const selected = currentVal.slice(start, end) || (lang === 'ar' ? 'نص عريض' : 'bold text');
    const nextVal = `${currentVal.slice(0, start)}**${selected}**${currentVal.slice(end)}`;

    if (lang === 'ar') {
      setManualTextAr(nextVal);
    } else {
      setManualTextEn(nextVal);
    }

    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + 2, start + 2 + selected.length);
    });
  };

  const insertSnippet = (lang: 'ar' | 'en', snippet: string) => {
    const el = lang === 'ar' ? arTextareaRef.current : enTextareaRef.current;
    const currentVal = lang === 'ar' ? certificateText : certificateTextEn;
    const pos = el?.selectionStart ?? currentVal.length;
    const nextVal = `${currentVal.slice(0, pos)}${snippet}${currentVal.slice(pos)}`;

    if (lang === 'ar') {
      setManualTextAr(nextVal);
    } else {
      setManualTextEn(nextVal);
    }

    requestAnimationFrame(() => {
      if (el) {
        el.focus();
        el.setSelectionRange(pos + snippet.length, pos + snippet.length);
      }
    });
  };

  const handleSaveDraft = () => {
    const draft: CertDraft = {
      id: `draft-${Date.now()}`,
      savedAt: new Date().toISOString(),
      certTypeId: effectiveTypeId,
      customTitleAr,
      customTitleEn,
      name,
      nameEn,
      email,
      gender,
      departmentId,
      hours,
      startDate,
      endDate,
      monthIndex,
      boldVariables,
      certificateText,
      certificateTextEn,
      isManualAr,
      isManualEn,
    };
    persistDrafts([draft, ...drafts].slice(0, 10));
    onNotify('تم حفظ المسودة بنجاح ويمكنك استكمالها لاحقاً', 'success');
  };

  const handleLoadDraft = (draft: CertDraft) => {
    setCertTypeId(draft.certTypeId);
    setCustomTitleAr(draft.customTitleAr);
    setCustomTitleEn(draft.customTitleEn);
    setName(draft.name);
    setNameEn(draft.nameEn);
    setEmail(draft.email);
    setGender(draft.gender);
    setDepartmentId(draft.departmentId);
    setHours(draft.hours);
    setStartDate(draft.startDate);
    setEndDate(draft.endDate);
    setMonthIndex(draft.monthIndex);
    setBoldVariables(draft.boldVariables);
    setManualTextAr(draft.isManualAr ? draft.certificateText : null);
    setManualTextEn(draft.isManualEn ? draft.certificateTextEn : null);
    onNotify('تم استرجاع المسودة بنجاح', 'success');
  };

  const handleDeleteDraft = (id: string) => {
    persistDrafts(drafts.filter((d) => d.id !== id));
  };

  const resetFormAfterIssue = () => {
    setName('');
    setNameEn('');
    setEmail('');
    setHours('');
    setStartDate('');
    setEndDate(getTodayIso());
    setCustomTitleAr('');
    setCustomTitleEn('');
    setManualTextAr(null);
    setManualTextEn(null);
  };

  const executeIssue = async () => {
    if (!canIssueAny) return;

    // Re-verify hours eligibility at issuance time (Section 3)
    const liveEligibility = checkHoursEligibility(effectiveTypeId, hours);
    if (!liveEligibility.eligible) {
      onNotify(liveEligibility.reason || 'المتطوع غير مستوفٍ لشرط الساعات', 'error');
      return;
    }

    if (!name.trim() || !nameEn.trim() || !email.trim()) {
      onNotify('يرجى إدخال اسم المتطوع بالعربية والإنجليزية والبريد الإلكتروني', 'error');
      return;
    }
    if (!effectiveTitleAr.trim() || !effectiveTitleEn.trim()) {
      onNotify('يرجى إدخال عنوان الشهادة بالعربية والإنجليزية', 'error');
      return;
    }
    if (!certificateText.trim() || !certificateTextEn.trim()) {
      onNotify('يرجى إدخال نص الشهادة بالعربية والإنجليزية', 'error');
      return;
    }
    if (certificateText.length > maxTextLength || certificateTextEn.length > maxTextLength) {
      onNotify(`نص الوثيقة يجب ألا يتجاوز ${maxTextLength} حرف`, 'error');
      return;
    }

    setIssuing(true);
    try {
      const payload = {
        name: name.trim(),
        nameEn: nameEn.trim(),
        email: email.trim(),
        cert_type: effectiveTitleAr.trim(),
        cert_typeEn: effectiveTitleEn.trim(),
        certTypeKey: currentConfig.isCustom ? 'custom' : effectiveTypeId,
        certificateText: certificateText.trim(),
        certificateTextEn: certificateTextEn.trim(),
        hours: currentConfig.needsHours ? Number(hours) : undefined,
      };
      const res = await masterFetch('/api/master-admin/issue-certificate', token, payload);
      onNotify(`تم إصدار وإرسال الشهادة بنجاح ✅ (${res.certId})`, 'success');
      setPreviewOpen(false);
      resetFormAfterIssue();
      onRefresh();
    } catch (err) {
      onNotify((err as Error).message, 'error');
    } finally {
      setIssuing(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    executeIssue();
  };

  // Filtered log records
  const filteredRecords = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return records.filter((r) => {
      if (logTypeFilter !== 'all' && r.cert_type !== logTypeFilter) return false;
      if (!q) return true;
      return (
        r.name?.toLowerCase().includes(q) ||
        r.email?.toLowerCase().includes(q) ||
        r.id?.toLowerCase().includes(q) ||
        r.cert_type?.toLowerCase().includes(q)
      );
    });
  }, [records, logSearch, logTypeFilter]);

  const uniqueRecordTypes = useMemo(
    () => Array.from(new Set(records.map((r) => r.cert_type).filter(Boolean))),
    [records]
  );

  const handleCopyVerifyLink = (certId: string) => {
    const url = `https://molim.team/verify/${certId}`;
    navigator.clipboard?.writeText(url);
    setCopiedId(certId);
    onNotify('تم نسخ رابط التحقق الرسمي', 'success');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Current selected dept & month for quick chips
  const selectedDept = DEPARTMENTS.find((d) => d.id === departmentId) || DEPARTMENTS[0];
  const selectedMonth = MONTHS[monthIndex] || MONTHS[getCurrentMonthIndex()];

  const libTemplates = useMemo(
    () => getRawTemplate(libCertType, libDeptId, libGender),
    [libCertType, libDeptId, libGender]
  );
  const libConfig = CERT_TYPE_MAP[libCertType];

  const arMissingPlaceholders =
    certificateText.includes('(اسم المتطوع)') ||
    certificateText.includes('(تاريخ البدء)') ||
    certificateText.includes('(تاريخ الانتهاء)') ||
    certificateText.includes('(عدد الساعات)');

  return (
    <div className="space-y-5">
      {/* Sub-Tabs Navigation */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-xs">
          {canIssueAny && (
            <button
              type="button"
              onClick={() => setActiveSubTab('issue')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                activeSubTab === 'issue'
                  ? 'bg-[#ff4500] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
              }`}
            >
              <Award className="w-4 h-4" />
              <span>إصدار شهادة</span>
              {drafts.length > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                    activeSubTab === 'issue'
                      ? 'bg-white/20 text-white'
                      : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {drafts.length} مسودة
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveSubTab('log')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeSubTab === 'log'
                ? 'bg-[#ff4500] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            <History className="w-4 h-4" />
            <span>سجل الشهادات</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                activeSubTab === 'log'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'
              }`}
            >
              {records.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('library')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              activeSubTab === 'library'
                ? 'bg-[#ff4500] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>مكتبة القوالب والنصوص</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          تحديث السجل
        </button>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════════════
          SUB-TAB 1: ISSUE CERTIFICATE (إصدار شهادة)
         ═══════════════════════════════════════════════════════════════════════════ */}
      {activeSubTab === 'issue' && (
        <>
          {!canIssueAny ? (
            <div className="p-8 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 flex flex-col items-center justify-center text-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/10 text-slate-400 flex items-center justify-center">
                <Lock className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-sm">صلاحية عرض السجل فقط</h3>
              <p className="text-xs text-slate-500 max-w-xs">
                رتبتك الحالية تتيح لك استعراض سجل الشهادات المصدرة فقط، دون صلاحية إصدار شهادات جديدة.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Saved Drafts Bar */}
              {drafts.length > 0 && (
                <div className="p-4 rounded-2xl bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-800/40 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                      <FileText className="w-4 h-4" />
                      المسودات المحفوظة ({drafts.length})
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {drafts.map((d) => (
                      <div
                        key={d.id}
                        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white dark:bg-[#0f172a] border border-amber-200 dark:border-amber-800/50 text-xs"
                      >
                        <button
                          type="button"
                          onClick={() => handleLoadDraft(d)}
                          className="font-bold text-slate-800 dark:text-slate-100 hover:text-[#ff4500] cursor-pointer"
                        >
                          {d.name || 'مسودة بدون اسم'} —{' '}
                          <span className="font-normal text-slate-500">
                            {CERT_TYPE_MAP[d.certTypeId]?.labelAr}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteDraft(d.id)}
                          className="text-slate-400 hover:text-rose-500 cursor-pointer"
                          title="حذف المسودة"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <form onSubmit={handleFormSubmit} className="space-y-5">
                {/* Step 1: Certificate Type Cards */}
                <section className="p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-[#ff4500]/10 text-[#ff4500] text-xs font-extrabold flex items-center justify-center">
                        1
                      </span>
                      <h3 className="font-bold text-sm">اختر نوع الشهادة</h3>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      المتاحة حسب صلاحياتك ({allowedTypes.length})
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {allowedTypes.map((t) => {
                      const active = effectiveTypeId === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => handleSelectCertType(t.id)}
                          className={`p-3.5 rounded-xl border text-right transition cursor-pointer flex flex-col justify-between gap-2 ${
                            active
                              ? 'border-[#ff4500] bg-[#ff4500]/5 ring-2 ring-[#ff4500]/15'
                              : 'border-slate-200 dark:border-white/10 hover:border-slate-300 dark:hover:border-white/20 bg-slate-50/50 dark:bg-white/[0.02]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <span
                              className={`font-bold text-xs sm:text-sm ${
                                active ? 'text-[#ff4500]' : 'text-slate-800 dark:text-slate-100'
                              }`}
                            >
                              {t.labelAr}
                            </span>
                            <span
                              className={`shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                t.minHours > 0
                                  ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                                  : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                              }`}
                            >
                              {t.minHours > 0 ? `${t.minHours}+ ساعة` : 'بدون شرط ساعات'}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-relaxed">
                            {t.descriptionAr}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </section>

                {/* Step 2: Volunteer Info & Template Variables */}
                <section className="p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-[#ff4500]/10 text-[#ff4500] text-xs font-extrabold flex items-center justify-center">
                        2
                      </span>
                      <h3 className="font-bold text-sm">بيانات المتطوع والمتغيرات التلقائية</h3>
                    </div>

                    {/* Gender Segmented Toggle */}
                    <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-white/5 border border-slate-200 dark:border-white/10">
                      <span className="text-[11px] font-bold text-slate-500 px-2 flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        الجنس:
                      </span>
                      <button
                        type="button"
                        onClick={() => setGender('male')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                          gender === 'male'
                            ? 'bg-white dark:bg-[#1e293b] text-[#ff4500] shadow-xs'
                            : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                        }`}
                      >
                        ذكر
                      </button>
                      <button
                        type="button"
                        onClick={() => setGender('female')}
                        className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                          gender === 'female'
                            ? 'bg-white dark:bg-[#1e293b] text-[#ff4500] shadow-xs'
                            : 'text-slate-500 hover:text-slate-800 dark:hover:text-white'
                        }`}
                      >
                        أنثى
                      </button>
                    </div>
                  </div>

                  {/* Custom Title Fields */}
                  {currentConfig.isCustom && (
                    <div className="grid sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          عنوان الشهادة (عربي) *
                        </label>
                        <input
                          type="text"
                          placeholder="مثال: شهادة شكر وتقدير"
                          value={customTitleAr}
                          onChange={(e) => setCustomTitleAr(e.target.value)}
                          maxLength={100}
                          required
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold mb-1">
                          Certificate Title (EN) *
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Certificate of Appreciation"
                          value={customTitleEn}
                          onChange={(e) => setCustomTitleEn(e.target.value)}
                          maxLength={100}
                          dir="ltr"
                          required
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                        />
                      </div>
                    </div>
                  )}

                  {/* Recipient Basic Info */}
                  <div className="grid sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        الاسم الكامل (عربي) *
                      </label>
                      <input
                        type="text"
                        placeholder="الاسم الثلاثي بالعربية"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={100}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        Full Name (English) *
                      </label>
                      <input
                        type="text"
                        placeholder="Full Name in English"
                        value={nameEn}
                        onChange={(e) => setNameEn(e.target.value)}
                        maxLength={100}
                        dir="ltr"
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1">
                        البريد الإلكتروني للمتطوع *
                      </label>
                      <input
                        type="email"
                        placeholder="volunteer@email.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        dir="ltr"
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                      />
                    </div>
                  </div>

                  {/* Department + Hours + Dates */}
                  {(currentConfig.needsDepartment ||
                    currentConfig.needsHours ||
                    currentConfig.needsDates) && (
                    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                      {currentConfig.needsDepartment && (
                        <div className="sm:col-span-2 lg:col-span-1">
                          <div className="flex items-center justify-between mb-1">
                            <label className="text-xs font-semibold">القسم</label>
                            <label className="inline-flex items-center gap-1 text-[10px] text-slate-400 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={showArchivedDepts}
                                onChange={(e) => setShowArchivedDepts(e.target.checked)}
                                className="rounded accent-[#ff4500]"
                              />
                              <span>الأقسام المؤرشفة</span>
                            </label>
                          </div>
                          <CustomSelect
                            value={departmentId}
                            onChange={(val) => setDepartmentId(val)}
                            options={visibleDepartments.map((d) => ({
                              value: d.id,
                              label: d.archived ? `${d.labelAr} (مؤرشف)` : d.labelAr,
                              sublabel: d.labelEn,
                            }))}
                            ariaLabel="القسم"
                          />
                        </div>
                      )}

                      {currentConfig.needsHours && (
                        <div>
                          <label className="block text-xs font-semibold mb-1 flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>عدد الساعات التطوعية *</span>
                          </label>
                          <input
                            type="number"
                            min={0}
                            step={1}
                            placeholder={`الحد الأدنى ${currentConfig.minHours} ساعة`}
                            value={hours}
                            onChange={(e) => setHours(e.target.value)}
                            className={`w-full px-3.5 py-2.5 rounded-xl border bg-white dark:bg-white/5 text-sm ${
                              hours && !eligibility.eligible
                                ? 'border-rose-500 ring-2 ring-rose-500/15'
                                : hours && eligibility.eligible
                                ? 'border-emerald-500/70'
                                : 'border-slate-200 dark:border-white/10'
                            }`}
                          />
                        </div>
                      )}

                      {currentConfig.needsDates && (
                        <>
                          <div>
                            <label className="block text-xs font-semibold mb-1 flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              <span>تاريخ البدء / الانضمام</span>
                            </label>
                            <input
                              type="date"
                              value={startDate}
                              onChange={(e) => setStartDate(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold mb-1 flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-slate-400" />
                              <span>تاريخ الانتهاء / الإكمال</span>
                            </label>
                            <input
                              type="date"
                              value={endDate}
                              onChange={(e) => setEndDate(e.target.value)}
                              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                            />
                          </div>
                        </>
                      )}
                    </div>
                  )}

                  {/* Month Picker (Volunteer / Manager of Month) */}
                  {currentConfig.needsMonth && (
                    <div className="max-w-xs">
                      <label className="block text-xs font-semibold mb-1">
                        شهر التكريم (يُملأ تلقائياً بالشهر الحالي)
                      </label>
                      <CustomSelect
                        value={String(monthIndex)}
                        onChange={(val) => setMonthIndex(Number(val))}
                        options={MONTHS.map((m) => ({
                          value: String(m.index),
                          label: m.ar,
                          sublabel: m.en,
                        }))}
                        searchable={false}
                        ariaLabel="الشهر"
                      />
                    </div>
                  )}

                  {/* Real-time Eligibility Banner */}
                  {currentConfig.minHours > 0 && (
                    <div
                      className={`p-3 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 ${
                        eligibility.eligible
                          ? 'bg-emerald-50 dark:bg-emerald-950/25 border-emerald-200 dark:border-emerald-800/50 text-emerald-700 dark:text-emerald-300'
                          : 'bg-rose-50 dark:bg-rose-950/25 border-rose-200 dark:border-rose-800/50 text-rose-700 dark:text-rose-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {eligibility.eligible ? (
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                        )}
                        <span>
                          {eligibility.eligible
                            ? `مؤهل للإصدار: المتطوع استوفى شرط الساعات (${eligibility.currentHours} / ${eligibility.minHours} ساعة).`
                            : eligibility.reason}
                        </span>
                      </div>
                    </div>
                  )}
                </section>

                {/* Step 3: Smart Dual-Language Text Editor */}
                <section className="p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-white/10">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-[#ff4500]/10 text-[#ff4500] text-xs font-extrabold flex items-center justify-center">
                        3
                      </span>
                      <div>
                        <h3 className="font-bold text-sm">محرر نصوص الشهادة (عربي وإنجليزي)</h3>
                        <p className="text-[11px] text-slate-500">
                          {currentConfig.isCustom
                            ? 'اكتب النص المناسب يدوياً، ويمكنك استخدام **النجمتين** للخط العريض.'
                            : 'يتم تعبئة النص الرسمي تلقائياً حسب القسم والجنس والمتغيرات، ويمكنك تعديله بحرية قبل الإصدار.'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {!currentConfig.isCustom && (
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs font-semibold cursor-pointer">
                          <input
                            type="checkbox"
                            checked={boldVariables}
                            onChange={(e) => setBoldVariables(e.target.checked)}
                            className="rounded accent-[#ff4500]"
                          />
                          <span>تمييز التواريخ والساعات بالخط العريض</span>
                        </label>
                      )}

                      {!currentConfig.isCustom && (isManualAr || isManualEn) && (
                        <button
                          type="button"
                          onClick={handleResetTexts}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/10 text-amber-700 dark:text-amber-300 text-xs font-bold hover:bg-amber-500/20 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          إعادة للنص الافتراضي
                        </button>
                      )}
                    </div>
                  </div>

                  {arMissingPlaceholders && !currentConfig.isCustom && (
                    <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/30 border border-blue-200/70 dark:border-blue-800/40 text-[11px] text-blue-700 dark:text-blue-300 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 shrink-0" />
                      <span>
                        أكمل تعبئة التواريخ أو عدد الساعات أعلاه ليتم استبدال العناصر النائبة داخل النص تلقائياً.
                      </span>
                    </div>
                  )}

                  <div className="grid lg:grid-cols-2 gap-4">
                    {/* Arabic Editor */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <label className="text-xs font-bold">نص الشهادة (عربي) *</label>
                          {!currentConfig.isCustom && (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                isManualAr
                                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                  : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              }`}
                            >
                              {isManualAr ? 'معدّل يدوياً' : 'قالب رسمي متزامن'}
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-[11px] font-mono ${
                            certificateText.length > maxTextLength ? 'text-rose-500 font-bold' : 'text-slate-400'
                          }`}
                        >
                          {certificateText.length} / {maxTextLength}
                        </span>
                      </div>

                      {/* Arabic Mini Toolbar */}
                      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">
                        <button
                          type="button"
                          onClick={() => wrapSelectionBold('ar')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-[11px] font-bold hover:border-[#ff4500] cursor-pointer"
                          title="تغميق النص المحدد (**نص**)"
                        >
                          <Bold className="w-3 h-3" />
                          <span>عريض</span>
                        </button>
                        {isRecommendation && name.trim() && (
                          <button
                            type="button"
                            onClick={() => insertSnippet('ar', name.trim())}
                            className="px-2 py-1 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
                          >
                            + الاسم
                          </button>
                        )}
                        {currentConfig.needsDepartment && (
                          <button
                            type="button"
                            onClick={() => insertSnippet('ar', selectedDept.labelAr)}
                            className="px-2 py-1 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
                          >
                            + القسم
                          </button>
                        )}
                        {currentConfig.needsDates && startDate && (
                          <button
                            type="button"
                            onClick={() => insertSnippet('ar', formatIsoDateAr(startDate))}
                            className="px-2 py-1 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
                          >
                            + تاريخ البدء
                          </button>
                        )}
                        {currentConfig.needsDates && endDate && (
                          <button
                            type="button"
                            onClick={() => insertSnippet('ar', formatIsoDateAr(endDate))}
                            className="px-2 py-1 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
                          >
                            + تاريخ الانتهاء
                          </button>
                        )}
                        {currentConfig.needsHours && hours && (
                          <button
                            type="button"
                            onClick={() => insertSnippet('ar', hours)}
                            className="px-2 py-1 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
                          >
                            + الساعات
                          </button>
                        )}
                        {currentConfig.needsMonth && (
                          <button
                            type="button"
                            onClick={() => insertSnippet('ar', selectedMonth.ar)}
                            className="px-2 py-1 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
                          >
                            + الشهر
                          </button>
                        )}
                      </div>

                      <textarea
                        ref={arTextareaRef}
                        rows={isRecommendation ? 10 : 6}
                        dir="rtl"
                        maxLength={maxTextLength}
                        value={certificateText}
                        onChange={(e) => setManualTextAr(e.target.value)}
                        placeholder={isRecommendation ? 'اكتب نص خطاب التوصية بالعربية هنا...' : 'اكتب نص الشهادة بالعربية هنا...'}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm leading-relaxed"
                      />
                    </div>

                    {/* English Editor */}
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <label className="text-xs font-bold">Certificate Text (EN) *</label>
                          {!currentConfig.isCustom && (
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                isManualEn
                                  ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                                  : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                              }`}
                            >
                              {isManualEn ? 'معدّل يدوياً' : 'قالب رسمي متزامن'}
                            </span>
                          )}
                        </div>
                        <span
                          className={`text-[11px] font-mono ${
                            certificateTextEn.length > maxTextLength ? 'text-rose-500 font-bold' : 'text-slate-400'
                          }`}
                        >
                          {certificateTextEn.length} / {maxTextLength}
                        </span>
                      </div>

                      {/* English Mini Toolbar */}
                      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10">
                        <button
                          type="button"
                          onClick={() => wrapSelectionBold('en')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-[11px] font-bold hover:border-[#ff4500] cursor-pointer"
                          title="Bold selected text (**text**)"
                        >
                          <Bold className="w-3 h-3" />
                          <span>Bold</span>
                        </button>
                        {isRecommendation && nameEn.trim() && (
                          <button
                            type="button"
                            onClick={() => insertSnippet('en', nameEn.trim())}
                            className="px-2 py-1 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
                          >
                            + Name
                          </button>
                        )}
                        {currentConfig.needsDepartment && (
                          <button
                            type="button"
                            onClick={() => insertSnippet('en', selectedDept.labelEn)}
                            className="px-2 py-1 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
                          >
                            + Dept
                          </button>
                        )}
                        {currentConfig.needsDates && startDate && (
                          <button
                            type="button"
                            onClick={() => insertSnippet('en', formatIsoDateEn(startDate))}
                            className="px-2 py-1 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
                          >
                            + Start Date
                          </button>
                        )}
                        {currentConfig.needsDates && endDate && (
                          <button
                            type="button"
                            onClick={() => insertSnippet('en', formatIsoDateEn(endDate))}
                            className="px-2 py-1 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
                          >
                            + End Date
                          </button>
                        )}
                        {currentConfig.needsHours && hours && (
                          <button
                            type="button"
                            onClick={() => insertSnippet('en', hours)}
                            className="px-2 py-1 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
                          >
                            + Hours
                          </button>
                        )}
                        {currentConfig.needsMonth && (
                          <button
                            type="button"
                            onClick={() => insertSnippet('en', selectedMonth.en)}
                            className="px-2 py-1 rounded-lg text-[11px] text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-white/10 cursor-pointer"
                          >
                            + Month
                          </button>
                        )}
                      </div>

                      <textarea
                        ref={enTextareaRef}
                        rows={isRecommendation ? 10 : 6}
                        dir="ltr"
                        maxLength={maxTextLength}
                        value={certificateTextEn}
                        onChange={(e) => setManualTextEn(e.target.value)}
                        placeholder={isRecommendation ? 'Enter English recommendation letter text here...' : 'Enter English certificate text here...'}
                        required
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm leading-relaxed"
                      />
                    </div>
                  </div>
                </section>

                {/* Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10">
                  <button
                    type="button"
                    onClick={handleSaveDraft}
                    className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-white/15 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-white/5 cursor-pointer"
                  >
                    <Save className="w-4 h-4" />
                    حفظ كمسودة
                  </button>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPreviewOpen(true)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 dark:bg-white/10 text-white text-xs font-bold hover:opacity-90 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                      {isRecommendation ? 'معاينة خطاب التوصية' : 'معاينة الشهادة'}
                    </button>

                    <button
                      type="submit"
                      disabled={issuing || !eligibility.eligible}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] text-white font-bold text-xs sm:text-sm disabled:opacity-50 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      {issuing
                        ? 'جاري التوليد والإرسال...'
                        : isRecommendation
                        ? 'إصدار وإرسال خطاب التوصية'
                        : 'إصدار وإرسال الشهادة'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          )}
        </>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════════
          SUB-TAB 2: ISSUED CERTIFICATES LOG (سجل الشهادات)
         ═══════════════════════════════════════════════════════════════════════════ */}
      {activeSubTab === 'log' && (
        <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-white/10">
            <div>
              <h3 className="font-bold text-base">سجل الشهادات الصادرة ({filteredRecords.length})</h3>
              <p className="text-xs text-slate-500">
                ابحث باسم المتطوع، رقم الشهادة، أو البريد الإلكتروني، وافتح صفحة التحقق الرسمية مباشرة.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={logSearch}
                  onChange={(e) => setLogSearch(e.target.value)}
                  placeholder="بحث بالاسم أو الرقم أو البريد..."
                  className="w-full sm:w-64 pr-9 pl-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs"
                />
              </div>

              <CustomSelect
                size="sm"
                value={logTypeFilter}
                onChange={setLogTypeFilter}
                searchable={false}
                className="sm:w-48"
                options={[
                  { value: 'all', label: 'جميع أنواع الشهادات' },
                  ...uniqueRecordTypes.map((t) => ({ value: t, label: t })),
                ]}
              />
            </div>
          </div>

          <div className="space-y-2.5 max-h-[600px] overflow-y-auto">
            {filteredRecords.length === 0 ? (
              <p className="text-sm text-slate-500 text-center py-10">
                لا توجد شهادات مطابقة لنتائج البحث.
              </p>
            ) : (
              filteredRecords.map((r) => {
                const dateVal = r.issue_date || r.created_at;
                const formattedDate = dateVal
                  ? new Date(dateVal).toLocaleDateString('ar-EG', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })
                  : '';
                return (
                  <div
                    key={r.id}
                    className="p-3.5 rounded-xl bg-slate-50/80 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm">{r.name}</span>
                        <span className="px-2 py-0.5 rounded-full bg-[#ff4500]/10 text-[#ff4500] text-[10px] font-bold">
                          {r.cert_type}
                        </span>
                        {formattedDate && (
                          <span className="text-[11px] text-slate-400">{formattedDate}</span>
                        )}
                      </div>
                      <div className="text-xs text-slate-500 truncate" dir="ltr">
                        {r.email}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <code
                        className="text-[11px] px-2.5 py-1 rounded-lg bg-white dark:bg-black/30 border border-slate-200/70 dark:border-white/10 font-mono"
                        dir="ltr"
                      >
                        {r.id}
                      </code>
                      <button
                        type="button"
                        onClick={() => handleCopyVerifyLink(r.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-[11px] font-bold hover:border-[#ff4500] cursor-pointer"
                        title="نسخ رابط التحقق"
                      >
                        {copiedId === r.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-500" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>نسخ الرابط</span>
                      </button>
                      <a
                        href={`/verify/${encodeURIComponent(r.id)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1a3a6e] text-white text-[11px] font-bold hover:opacity-90 no-underline"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>صفحة التحقق</span>
                      </a>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      {/* ═══════════════════════════════════════════════════════════════════════════
          SUB-TAB 3: TEMPLATES LIBRARY (مكتبة القوالب والنصوص)
         ═══════════════════════════════════════════════════════════════════════════ */}
      {activeSubTab === 'library' && (
        <section className="p-5 sm:p-6 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-white/10">
            <div>
              <h3 className="font-bold text-base">مكتبة النصوص والقوالب المعتمدة</h3>
              <p className="text-xs text-slate-500">
                استعرض النصوص الرسمية المعتمدة لكل نوع شهادة وقسم وجنس، مع الاحتفاظ بنصوص الأقسام المؤرشفة (التصميم والمونتاج).
              </p>
            </div>

            {canIssueAny && checkPermission(permissions, libConfig.permKey) && (
              <button
                type="button"
                onClick={() => {
                  setCertTypeId(libCertType);
                  setDepartmentId(libDeptId);
                  setGender(libGender);
                  if (DEPARTMENTS.find((d) => d.id === libDeptId)?.archived) {
                    setShowArchivedDepts(true);
                  }
                  setManualTextAr(null);
                  setManualTextEn(null);
                  setActiveSubTab('issue');
                  onNotify('تم تحميل القالب مباشرة في نموذج الإصدار', 'success');
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#ff4500] text-white text-xs font-bold hover:bg-[#e63e00] cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" />
                استخدام هذا القالب في الإصدار
              </button>
            )}
          </div>

          <div className="grid sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold mb-1">نوع الشهادة</label>
              <CustomSelect
                value={libCertType}
                onChange={(val) => setLibCertType(val as CertTypeId)}
                searchable={false}
                options={CERT_TYPES.filter((t) => !t.isCustom).map((t) => ({
                  value: t.id,
                  label: t.labelAr,
                  sublabel: t.minHours > 0 ? `${t.minHours}+ ساعة` : 'بدون شرط',
                }))}
              />
            </div>

            {libConfig.needsDepartment && (
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold">القسم</label>
                  <label className="inline-flex items-center gap-1 text-[10px] text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={libShowArchived}
                      onChange={(e) => setLibShowArchived(e.target.checked)}
                      className="rounded accent-[#ff4500]"
                    />
                    <Archive className="w-3 h-3" />
                    <span>إظهار المؤرشفة</span>
                  </label>
                </div>
                <CustomSelect
                  value={libDeptId}
                  onChange={setLibDeptId}
                  options={(libShowArchived ? DEPARTMENTS : ACTIVE_DEPARTMENTS).map((d) => ({
                    value: d.id,
                    label: d.archived ? `${d.labelAr} (مؤرشف)` : d.labelAr,
                    sublabel: d.labelEn,
                  }))}
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1">صيغة النص (الجنس)</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setLibGender('male')}
                  className={`py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                    libGender === 'male'
                      ? 'border-[#ff4500] bg-[#ff4500]/10 text-[#ff4500]'
                      : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  ذكر
                </button>
                <button
                  type="button"
                  onClick={() => setLibGender('female')}
                  className={`py-2.5 rounded-xl border text-xs font-bold cursor-pointer ${
                    libGender === 'female'
                      ? 'border-[#ff4500] bg-[#ff4500]/10 text-[#ff4500]'
                      : 'border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  أنثى
                </button>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1a3a6e] dark:text-white">
                  النص العربي المعتمد
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(libTemplates.ar);
                    onNotify('تم نسخ النص العربي', 'success');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-[#ff4500] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  نسخ
                </button>
              </div>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line" dir="rtl">
                {libTemplates.ar}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1a3a6e] dark:text-white">
                  Approved English Text
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(libTemplates.en);
                    onNotify('تم نسخ النص الإنجليزي', 'success');
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-[#ff4500] cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Copy
                </button>
              </div>
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line" dir="ltr">
                {libTemplates.en}
              </p>
            </div>
          </div>

          {/* Template Background Preview Strip */}
          <div className="flex flex-wrap items-center gap-4 p-3.5 rounded-xl bg-slate-50/70 dark:bg-white/[0.02] border border-slate-200/70 dark:border-white/10">
            <div className="flex items-center gap-2.5">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={libConfig.templateBg}
                alt={libConfig.labelAr}
                className={`${
                  libConfig.isRecommendation ? 'w-20 aspect-[210/297]' : 'w-36 aspect-[10/7]'
                } object-cover rounded-lg border border-slate-200 dark:border-white/10 shadow-xs`}
              />
              {libConfig.templateBgEn && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={libConfig.templateBgEn}
                  alt={libConfig.labelEn}
                  className="w-20 aspect-[210/297] object-cover rounded-lg border border-slate-200 dark:border-white/10 shadow-xs"
                />
              )}
            </div>
            <div className="space-y-1 text-xs">
              <div className="font-bold text-slate-800 dark:text-white">
                قالب التصميم المرتبط: {libConfig.labelAr}
              </div>
              <div className="text-slate-500">
                شرط الساعات:{' '}
                <strong className="text-slate-700 dark:text-slate-200">
                  {libConfig.minHours > 0 ? `${libConfig.minHours} ساعة فأكثر` : 'بدون شرط ساعات'}
                </strong>
              </div>
              <div className="text-[11px] text-slate-400 font-mono" dir="ltr">
                {libConfig.templateBgEn
                  ? `${libConfig.templateBg} • ${libConfig.templateBgEn}`
                  : libConfig.templateBg}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Live Preview Modal */}
      <CertificatePreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        onConfirmIssue={executeIssue}
        issuing={issuing}
        canIssue={eligibility.eligible && canIssueAny}
        certTypeId={effectiveTypeId}
        certTitleAr={effectiveTitleAr}
        certTitleEn={effectiveTitleEn}
        nameAr={name}
        nameEn={nameEn}
        email={email}
        textAr={certificateText}
        textEn={certificateTextEn}
      />
    </div>
  );
}
