'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Eye, Layers, Mail, Megaphone, Send, Sparkles, Users } from 'lucide-react';
import { checkPermission, masterFetch } from './apiClient';
import { buildBroadcastEmailHTML, BroadcastTemplateId } from '@/lib/broadcastTemplates';
import CustomSelect from '@/components/ui/CustomSelect';

export interface BroadcastPrefill {
  audience?: 'subscribers' | 'all_users' | 'custom' | 'training_program';
  programId?: string;
  templateId?: BroadcastTemplateId;
}

interface BroadcastsTabProps {
  token: string;
  permissions: string[];
  defaultTestEmail?: string;
  trainingPrograms?: { id: string; title: string }[];
  prefill?: BroadcastPrefill | null;
  onClearPrefill?: () => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

const TEMPLATES: { id: BroadcastTemplateId; label: string; desc: string }[] = [
  { id: 'announcement', label: 'نشرة / إعلان عام', desc: 'قالب مُلم البرتقالي للنشرات والإعلانات' },
  { id: 'urgent', label: 'تنبيه منحة / فرصة عاجلة', desc: 'قالب بارز للفرص القريبة من الإغلاق' },
  { id: 'official', label: 'تحديث رسمي من مُلم', desc: 'قالب كحلي هادئ للأخبار والتحديثات' },
  { id: 'training', label: 'إعلان برنامج تدريبي', desc: 'قالب مخصص لإعلانات البرامج التدريبية والورش والبثوث' },
  { id: 'custom', label: 'قالب HTML مخصص', desc: 'كتابة أو لصق كود HTML حر بالكامل' },
];

const SENDER_OPTIONS = [
  { value: 'info@molim.team', label: 'info@molim.team', sublabel: 'الدعم العام' },
  { value: 'partnerships@molim.team', label: 'partnerships@molim.team', sublabel: 'الشراكات' },
  { value: 'HR@molim.team', label: 'HR@molim.team', sublabel: 'دعم المتطوعين' },
  { value: 'noreply@molim.team', label: 'noreply@molim.team', sublabel: 'إشعارات آلية' },
];

const HEADER_SUB_PRESETS = [
  'رسالة من فريق مُلم',
  'فرصة تعليمية من منصة مُلم',
  'تطوير المهارات والانطلاق نحو المنح',
  'منصة اكتشاف المنح الدراسية والفرص',
  'فرصة تعليمية تستحق انتباهك الآن',
];

export default function BroadcastsTab({
  token,
  permissions,
  defaultTestEmail = '',
  trainingPrograms = [],
  prefill = null,
  onNotify,
}: BroadcastsTabProps) {
  const canSendTest =
    checkPermission(permissions, 'broadcasts.test') ||
    checkPermission(permissions, 'broadcasts.send_custom');
  const canSendCustom = checkPermission(permissions, 'broadcasts.send_custom');
  const canSendSubscribers = checkPermission(permissions, 'broadcasts.send_subscribers');
  const canSendAll = checkPermission(permissions, 'broadcasts.send_all');
  const canSendTraining =
    canSendSubscribers ||
    canSendAll ||
    canSendCustom ||
    checkPermission(permissions, 'training.edit');

  const initialAudience: 'subscribers' | 'all_users' | 'custom' | 'training_program' =
    prefill?.audience ??
    (canSendSubscribers
      ? 'subscribers'
      : canSendAll
      ? 'all_users'
      : canSendTraining
      ? 'training_program'
      : 'custom');

  const [audience, setAudience] = useState<'subscribers' | 'all_users' | 'custom' | 'training_program'>(initialAudience);
  const [selectedProgramId, setSelectedProgramId] = useState<string>(prefill?.programId || 'all');
  const [customEmails, setCustomEmails] = useState('');
  const [sender, setSender] = useState<string>('info@molim.team');
  const [templateId, setTemplateId] = useState<BroadcastTemplateId>(prefill?.templateId || 'announcement');
  const [subject, setSubject] = useState('');
  const [headline, setHeadline] = useState('');
  const [headerSubtitle, setHeaderSubtitle] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [ctaText, setCtaText] = useState('');
  const [ctaUrl, setCtaUrl] = useState('');
  const [customHtml, setCustomHtml] = useState('');
  const [testEmail, setTestEmail] = useState(defaultTestEmail);

  const [stats, setStats] = useState<{
    subscribersCount: number;
    allUsersCount: number;
    trainingTotalCount: number;
    trainingPrograms: { id: string; title: string; count: number }[];
  }>({
    subscribersCount: 0,
    allUsersCount: 0,
    trainingTotalCount: 0,
    trainingPrograms: [],
  });
  const [statsWarning, setStatsWarning] = useState('');
  const [loadingStats, setLoadingStats] = useState(true);
  const [sending, setSending] = useState(false);
  const [sendingTest, setSendingTest] = useState(false);

  useEffect(() => {
    let active = true;
    masterFetch('/api/master-admin/broadcast', token, { action: 'stats' })
      .then((res) => {
        if (!active) return;
        setStats({
          subscribersCount: Number(res.subscribersCount || 0),
          allUsersCount: Number(res.allUsersCount || 0),
          trainingTotalCount: Number(res.trainingTotalCount || 0),
          trainingPrograms: Array.isArray(res.trainingPrograms) ? res.trainingPrograms : [],
        });
        setStatsWarning(typeof res.warning === 'string' ? res.warning : '');
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingStats(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const previewHtml = useMemo(
    () =>
      buildBroadcastEmailHTML({
        templateId,
        headline: headline || subject || 'عنوان الإعلان سيظهر هنا',
        subtitle: headerSubtitle,
        sender,
        logoBaseUrl: '',
        body:
          messageBody ||
          'اكتب نص رسالتك هنا لتظهر مباشرة داخل القالب بالمعاينة الحية.',
        ctaText,
        ctaUrl,
        customHtml,
      }),
    [templateId, headline, headerSubtitle, sender, subject, messageBody, ctaText, ctaUrl, customHtml]
  );

  const customCount = useMemo(() => {
    return customEmails
      .split(/[\s,;،\n]+/)
      .map((s) => s.trim())
      .filter((s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)).length;
  }, [customEmails]);

  const mergedTrainingPrograms = useMemo(() => {
    const map = new Map<string, { id: string; title: string; count: number }>();
    for (const p of trainingPrograms) {
      map.set(p.id, { id: p.id, title: p.title, count: 0 });
    }
    for (const s of stats.trainingPrograms) {
      const existing = map.get(s.id);
      map.set(s.id, {
        id: s.id,
        title: existing?.title || s.title,
        count: s.count,
      });
    }
    return Array.from(map.values());
  }, [trainingPrograms, stats.trainingPrograms]);

  const trainingTargetCount = useMemo(() => {
    if (selectedProgramId === 'all') return stats.trainingTotalCount;
    return mergedTrainingPrograms.find((p) => p.id === selectedProgramId)?.count ?? 0;
  }, [selectedProgramId, stats.trainingTotalCount, mergedTrainingPrograms]);

  const targetCount =
    audience === 'subscribers'
      ? stats.subscribersCount
      : audience === 'all_users'
      ? stats.allUsersCount
      : audience === 'training_program'
      ? trainingTargetCount
      : customCount;

  const handleSendTest = async () => {
    if (!testEmail.trim()) {
      onNotify('يرجى إدخال بريد إلكتروني لإرسال التجربة', 'error');
      return;
    }
    if (!subject.trim()) {
      onNotify('يرجى إدخال عنوان الإيميل (Subject) أولاً', 'error');
      return;
    }
    setSendingTest(true);
    try {
      await masterFetch('/api/master-admin/broadcast', token, {
        action: 'send',
        isTest: true,
        audience: 'custom',
        customEmails: testEmail.trim(),
        sender,
        templateId,
        subject: `[تجربة] ${subject.trim()}`,
        headline: headline || subject,
        subtitle: headerSubtitle,
        messageBody,
        ctaText,
        ctaUrl,
        customHtml,
      });
      onNotify(`تم إرسال الإيميل التجريبي إلى ${testEmail.trim()} ✅`, 'success');
    } catch (err) {
      onNotify((err as Error).message, 'error');
    } finally {
      setSendingTest(false);
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim()) {
      onNotify('يرجى إدخال عنوان الإيميل (Subject)', 'error');
      return;
    }
    if (templateId !== 'custom' && !messageBody.trim()) {
      onNotify('يرجى كتابة نص الرسالة', 'error');
      return;
    }
    if (targetCount === 0) {
      onNotify('لا يوجد مستلمون في الفئة المختارة', 'error');
      return;
    }

    const selectedProgTitle =
      selectedProgramId === 'all'
        ? 'جميع البرامج التدريبية'
        : mergedTrainingPrograms.find((p) => p.id === selectedProgramId)?.title || selectedProgramId;

    const audienceLabel =
      audience === 'subscribers'
        ? `المشتركين في الإشعارات (${targetCount})`
        : audience === 'all_users'
        ? `جميع المسجلين في المنصة (${targetCount})`
        : audience === 'training_program'
        ? `مسجّلي «${selectedProgTitle}» (${targetCount})`
        : `القائمة المخصصة (${targetCount})`;

    if (!confirm(`هل أنت متأكد من إرسال هذا البث إلى ${audienceLabel} عبر ${sender}؟`)) {
      return;
    }

    setSending(true);
    try {
      const res = await masterFetch('/api/master-admin/broadcast', token, {
        action: 'send',
        audience,
        programId: audience === 'training_program' ? selectedProgramId : undefined,
        customEmails,
        sender,
        templateId,
        subject: subject.trim(),
        headline: headline || subject,
        subtitle: headerSubtitle,
        messageBody,
        ctaText,
        ctaUrl,
        customHtml,
      });
      onNotify(
        `تم إرسال البث بنجاح إلى ${res.sent} من أصل ${res.total} مستلم 📣`,
        'success'
      );
    } catch (err) {
      onNotify((err as Error).message, 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid xl:grid-cols-12 gap-6 items-start">
      {/* Form Column */}
      <form
        onSubmit={handleSendBroadcast}
        className="xl:col-span-7 space-y-5 bg-white dark:bg-[#0f172a] p-5 sm:p-6 rounded-2xl border border-slate-200 dark:border-white/10"
      >
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-white/10">
          <div className="flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-[#ff4500]" />
            <h3 className="font-bold text-base sm:text-lg">إرسال إعلان أو بث بريدي</h3>
          </div>
          <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/10 font-semibold">
            {loadingStats ? 'جاري العد...' : `المستلمون: ${targetCount}`}
          </span>
        </div>

        {/* Audience */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-200">
            1. المستلمون (الفئة المستهدفة)
          </label>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-2">
            <button
              type="button"
              disabled={!canSendSubscribers}
              onClick={() => canSendSubscribers && setAudience('subscribers')}
              className={`p-3 rounded-xl border text-right transition disabled:opacity-40 disabled:cursor-not-allowed ${
                audience === 'subscribers'
                  ? 'border-[#ff4500] bg-[#ff4500]/10 text-[#ff4500]'
                  : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5'
              }`}
            >
              <div className="text-xs font-bold flex items-center justify-between">
                <span>مشتركو الإشعارات</span>
                <Users className="w-3.5 h-3.5" />
              </div>
              <div className="text-[11px] opacity-75 mt-1">{stats.subscribersCount} مشترك</div>
            </button>

            <button
              type="button"
              disabled={!canSendAll}
              onClick={() => canSendAll && setAudience('all_users')}
              className={`p-3 rounded-xl border text-right transition disabled:opacity-40 disabled:cursor-not-allowed ${
                audience === 'all_users'
                  ? 'border-[#ff4500] bg-[#ff4500]/10 text-[#ff4500]'
                  : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5'
              }`}
            >
              <div className="text-xs font-bold flex items-center justify-between">
                <span>جميع المسجلين</span>
                <Mail className="w-3.5 h-3.5" />
              </div>
              <div className="text-[11px] opacity-75 mt-1">{stats.allUsersCount} حساب</div>
            </button>

            <button
              type="button"
              disabled={!canSendTraining}
              onClick={() => canSendTraining && setAudience('training_program')}
              className={`p-3 rounded-xl border text-right transition disabled:opacity-40 disabled:cursor-not-allowed ${
                audience === 'training_program'
                  ? 'border-[#ff4500] bg-[#ff4500]/10 text-[#ff4500]'
                  : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5'
              }`}
            >
              <div className="text-xs font-bold flex items-center justify-between">
                <span>مسجّلو البرامج التدريبية</span>
                <Layers className="w-3.5 h-3.5" />
              </div>
              <div className="text-[11px] opacity-75 mt-1">{stats.trainingTotalCount} مسجّل</div>
            </button>

            <button
              type="button"
              disabled={!canSendCustom}
              onClick={() => canSendCustom && setAudience('custom')}
              className={`p-3 rounded-xl border text-right transition disabled:opacity-40 disabled:cursor-not-allowed ${
                audience === 'custom'
                  ? 'border-[#ff4500] bg-[#ff4500]/10 text-[#ff4500]'
                  : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5'
              }`}
            >
              <div className="text-xs font-bold">إيميل معين / مخصص</div>
              <div className="text-[11px] opacity-75 mt-1">{customCount} إيميل</div>
            </button>
          </div>

          {statsWarning && (
            <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-800 dark:text-amber-300 text-xs leading-relaxed">
              {statsWarning}
            </div>
          )}

          {audience === 'training_program' && (
            <div className="p-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                اختر البرنامج التدريبي المستهدف
              </label>
              <CustomSelect
                value={selectedProgramId}
                onChange={setSelectedProgramId}
                searchable={false}
                ariaLabel="اختر البرنامج التدريبي"
                options={[
                  {
                    value: 'all',
                    label: `جميع البرامج التدريبية (${stats.trainingTotalCount} مسجّل)`,
                  },
                  ...mergedTrainingPrograms.map((p) => ({
                    value: p.id,
                    label: `${p.title} (${p.count} مسجّل)`,
                  })),
                ]}
              />
            </div>
          )}

          {audience === 'custom' && (
            <textarea
              rows={3}
              value={customEmails}
              onChange={(e) => setCustomEmails(e.target.value)}
              placeholder="أدخل إيميلاً واحداً أو عدة إيميلات (كل إيميل في سطر أو مفصولة بفاصلة)..."
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-xs"
              dir="ltr"
            />
          )}
        </div>

        {/* Sender & Template */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">إيميل المرسل</label>
            <CustomSelect
              value={sender}
              onChange={setSender}
              options={SENDER_OPTIONS}
              searchable={false}
              ariaLabel="إيميل المرسل"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">عنوان الإيميل (Subject)</label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="مثال: فرص ومنح جديدة مفتوحة هذا الأسبوع"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              required
            />
          </div>
        </div>

        {/* Template Selector */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#ff4500]" />
            <span>2. قالب الرسالة</span>
          </label>
          <div className="grid sm:grid-cols-2 gap-2">
            {TEMPLATES.map((tpl) => {
              const active = templateId === tpl.id;
              const activeStyle =
                tpl.id === 'urgent'
                  ? 'border-pink-500 bg-pink-500/10 text-pink-600 dark:text-pink-400'
                  : tpl.id === 'training'
                  ? 'border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-300'
                  : 'border-[#1a3a6e] bg-[#1a3a6e]/10 dark:bg-sky-500/15 dark:border-sky-400';
              return (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setTemplateId(tpl.id)}
                  className={`p-3 rounded-xl border text-right transition ${
                    active
                      ? activeStyle
                      : 'border-slate-200 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="text-xs font-bold">{tpl.label}</div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{tpl.desc}</div>
                </button>
              );
            })}
          </div>
        </div>

        {templateId === 'custom' ? (
          <div>
            <label className="block text-xs font-semibold mb-1">كود HTML المخصص</label>
            <textarea
              rows={8}
              value={customHtml}
              onChange={(e) => setCustomHtml(e.target.value)}
              placeholder='<div dir="rtl">...</div>'
              className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-xs font-mono"
              dir="ltr"
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1">
                الرسالة تحت شعار مُلم (اختياري)
              </label>
              <input
                type="text"
                value={headerSubtitle}
                onChange={(e) => setHeaderSubtitle(e.target.value)}
                placeholder="مثال: رسالة من فريق مُلم أو فرصة تعليمية من منصة مُلم"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm mb-2"
              />
              <div className="flex flex-wrap gap-1.5">
                {HEADER_SUB_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setHeaderSubtitle(preset)}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold border transition ${
                      headerSubtitle === preset
                        ? 'bg-[#ff4500] text-white border-[#ff4500]'
                        : 'bg-slate-50 dark:bg-white/5 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-white/10 hover:border-slate-300'
                    }`}
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">العنوان الرئيسي داخل الرسالة</label>
              <input
                type="text"
                value={headline}
                onChange={(e) => setHeadline(e.target.value)}
                placeholder="مثال: إعلان هام لطلاب المنح الدراسية"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">نص الرسالة</label>
              <textarea
                rows={5}
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                placeholder="اكتب محتوى الإعلان هنا..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm leading-relaxed"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">نص الزر (اختياري)</label>
                <input
                  type="text"
                  value={ctaText}
                  onChange={(e) => setCtaText(e.target.value)}
                  placeholder="مثال: تصفح المنح الآن"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">رابط الزر (اختياري)</label>
                <input
                  type="url"
                  value={ctaUrl}
                  onChange={(e) => setCtaUrl(e.target.value)}
                  placeholder="https://molim.team/scholarships"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                  dir="ltr"
                />
              </div>
            </div>
          </div>
        )}

        {/* Test send & Broadcast actions */}
        <div className="pt-4 border-t border-slate-100 dark:border-white/10 space-y-3">
          {canSendTest && (
            <div className="flex flex-col sm:flex-row gap-2">
              <input
                type="email"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                placeholder="إيميلك لتجربة القالب قبل الإرسال العام..."
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs"
                dir="ltr"
              />
              <button
                type="button"
                onClick={handleSendTest}
                disabled={sendingTest}
                className="px-4 py-2 rounded-xl bg-slate-800 dark:bg-white/10 text-white text-xs font-bold shrink-0 disabled:opacity-50"
              >
                {sendingTest ? 'يرسل تجربة...' : 'إرسال تجربة'}
              </button>
            </div>
          )}

          {(canSendCustom || canSendSubscribers || canSendAll || canSendTraining) && (
            <button
              type="submit"
              disabled={
                sending ||
                (audience === 'custom' && !canSendCustom) ||
                (audience === 'subscribers' && !canSendSubscribers) ||
                (audience === 'all_users' && !canSendAll) ||
                (audience === 'training_program' && !canSendTraining)
              }
              className={`w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-white text-sm font-bold disabled:opacity-50 transition ${
                templateId === 'urgent'
                  ? 'bg-pink-500 hover:bg-pink-600'
                  : 'bg-[#ff4500] hover:bg-[#e03d00]'
              }`}
            >
              <Send className="w-4 h-4" />
              {sending ? 'جاري إرسال البث...' : `إرسال البث الآن (${targetCount} مستلم)`}
            </button>
          )}
        </div>
      </form>

      {/* Live Preview Column */}
      <div className="xl:col-span-5 bg-white dark:bg-[#0f172a] p-4 rounded-2xl border border-slate-200 dark:border-white/10 space-y-3 xl:sticky xl:top-6">
        <div className="flex items-center justify-between text-xs font-bold text-slate-600 dark:text-slate-300">
          <span className="flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-[#ff4500]" />
            معاينة الرسالة كما ستصل للمستلم
          </span>
          <span dir="ltr" className="text-[11px] text-slate-400">
            {sender}
          </span>
        </div>
        <iframe
          title="معاينة الإيميل"
          srcDoc={previewHtml}
          className="w-full h-[540px] rounded-xl border border-slate-200 dark:border-white/10 bg-slate-100"
        />
      </div>
    </div>
  );
}
