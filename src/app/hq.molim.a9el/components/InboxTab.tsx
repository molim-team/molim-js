'use client';

import React, { useState } from 'react';
import { ArrowUpRight, CheckCircle2, EyeOff, RefreshCw, Sparkles } from 'lucide-react';
import { checkPermission, masterFetch } from './apiClient';
import CustomSelect from '@/components/ui/CustomSelect';

export interface ContributeItem {
  id: string;
  type: string;
  type_label: string;
  title: string;
  category?: string;
  details: string;
  name?: string;
  email?: string;
  telegram?: string;
  link?: string;
  country_year?: string;
  major_level?: string;
  advice?: string;
  allow_publish?: boolean;
  status: string;
  admin_note?: string;
  created_at: string;
}

interface InboxTabProps {
  token: string;
  permissions: string[];
  items: ContributeItem[];
  onRefresh: () => void;
  onConvertToGuide: (item: ContributeItem) => void;
  onConvertToMajor: (item: ContributeItem) => void;
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export default function InboxTab({
  token,
  permissions,
  items,
  onRefresh,
  onConvertToGuide,
  onConvertToMajor,
  onNotify,
}: InboxTabProps) {
  const canReview = checkPermission(permissions, 'inbox.review');
  const canPublishStories = checkPermission(permissions, 'inbox.publish_stories');
  const canConvert = checkPermission(permissions, 'inbox.convert');

  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filtered = items.filter((item) => {
    const okType = typeFilter === 'all' || item.type === typeFilter;
    const okStatus = statusFilter === 'all' || item.status === statusFilter;
    return okType && okStatus;
  });

  const updateStatus = async (id: string, status: string, isStoryAction = false) => {
    try {
      await masterFetch('/api/master-admin/inbox', token, {
        action: 'update-contribution',
        id,
        status,
        isStoryAction,
      });
      onNotify('تم تحديث حالة الاقتراح ✅', 'success');
      onRefresh();
    } catch (err) {
      onNotify((err as Error).message, 'error');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2 items-center">
          <CustomSelect
            value={typeFilter}
            onChange={setTypeFilter}
            size="sm"
            searchable={false}
            ariaLabel="تصفية حسب النوع"
            options={[
              { value: 'all', label: `كل الأنواع (${items.length})` },
              { value: 'guide', label: 'اقتراح دليل' },
              { value: 'major', label: 'اقتراح تخصص' },
              { value: 'workshop', label: 'بث أو ورشة' },
              { value: 'story', label: 'شارك قصتك' },
              { value: 'training_contributor', label: 'مساهم في برنامج تدريبي' },
              { value: 'general', label: 'اقتراح منحة / فكرة' },
            ]}
            className="min-w-[165px]"
          />
          <CustomSelect
            value={statusFilter}
            onChange={setStatusFilter}
            size="sm"
            searchable={false}
            ariaLabel="تصفية حسب الحالة"
            options={[
              { value: 'all', label: 'كل الحالات' },
              { value: 'pending', label: 'جديد / قيد المراجعة' },
              { value: 'reviewed', label: 'تمت المراجعة' },
              { value: 'approved', label: 'مقبول' },
              { value: 'converted', label: 'تم تحويله للموقع' },
              { value: 'rejected', label: 'مرفوض' },
            ]}
            className="min-w-[165px]"
          />
          <button
            type="button"
            onClick={() => setTypeFilter(typeFilter === 'story' ? 'all' : 'story')}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold border transition-colors ${
              typeFilter === 'story'
                ? 'bg-[#ff4500] text-white border-[#ff4500]'
                : 'bg-white dark:bg-[#0f172a] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-white/10 hover:border-[#ff4500]/50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            قصص المقبولين ({items.filter((i) => i.type === 'story').length})
          </button>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 dark:bg-white/10 text-xs font-semibold"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          تحديث
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-sm text-slate-500">
          لا توجد اقتراحات مطابقة حالياً. كل ما يُرسل من صفحة &quot;تشارك وساهم مع ملم&quot; سيظهر هنا تلقائياً.
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#ff4500]/10 text-[#ff4500] font-bold">
                      {item.type_label || item.type}
                    </span>
                    {item.category && (
                      <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10">
                        {item.category}
                      </span>
                    )}
                    <h4 className="font-bold text-sm sm:text-base">{item.title}</h4>
                  </div>
                  <p className="text-xs text-slate-500">
                    من: {item.name || 'غير مذكور'} {item.email ? `· ${item.email}` : ''} {item.telegram ? `· ${item.telegram}` : ''}
                  </p>
                </div>

                {canReview ? (
                  <CustomSelect
                    value={item.status}
                    onChange={(val) => updateStatus(item.id, val)}
                    size="sm"
                    align="left"
                    searchable={false}
                    ariaLabel="تغيير حالة الاقتراح"
                    options={[
                      { value: 'pending', label: 'جديد' },
                      { value: 'reviewed', label: 'تمت المراجعة' },
                      { value: 'approved', label: 'مقبول' },
                      { value: 'converted', label: 'تم تحويله' },
                      { value: 'rejected', label: 'مرفوض' },
                    ]}
                    className="min-w-[130px]"
                  />
                ) : (
                  <span className="text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/10 font-semibold">
                    {item.status}
                  </span>
                )}
              </div>

              {item.type === 'training_contributor' && (() => {
                const logoMatch = item.details?.match(/صورة الشعار:\s*(\/uploads\/\S+|https?:\/\/\S+)/);
                const proofMatch = item.details?.match(/إثبات المساهمة:\s*(\/uploads\/\S+|https?:\/\/\S+)/);
                if (!logoMatch && !proofMatch) return null;
                return (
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
                          alt="إثبات المساهمة"
                          className="w-16 h-12 rounded-lg object-cover border border-slate-200 dark:border-white/10"
                        />
                        <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                          لقطة شاشة الإثبات ↗
                        </span>
                      </a>
                    )}
                  </div>
                );
              })()}

              {item.type === 'story' && (
                <div className="flex flex-wrap gap-2 text-xs">
                  {item.country_year && (
                    <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-300 font-semibold">
                      الدولة والسنة: {item.country_year}
                    </span>
                  )}
                  {item.major_level && (
                    <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-white/10 text-slate-700 dark:text-slate-200 font-semibold">
                      التخصص والمرحلة: {item.major_level}
                    </span>
                  )}
                  <span
                    className={`px-2.5 py-1 rounded-lg font-semibold ${
                      item.allow_publish
                        ? 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-50 dark:bg-amber-500/10 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    {item.allow_publish ? 'موافق على النشر ✓' : 'لم يوافق على النشر'}
                  </span>
                </div>
              )}

              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-white/5 p-3 rounded-xl whitespace-pre-line">
                {item.details}
              </p>

              {item.type === 'story' && item.advice && (
                <p className="text-xs text-slate-600 dark:text-slate-300 bg-amber-50/70 dark:bg-amber-500/10 border border-amber-200/70 dark:border-amber-500/20 p-2.5 rounded-xl">
                  <span className="font-bold">نصيحة للمتقدمين: </span>
                  {item.advice}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                {item.type === 'story' && canPublishStories && (
                  item.status === 'approved' ? (
                    <>
                      <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        منشورة في صفحة قصص المقبولين
                      </span>
                      <button
                        type="button"
                        onClick={() => updateStatus(item.id, 'reviewed', true)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-200 dark:bg-white/10 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-300 dark:hover:bg-white/20 transition-colors"
                      >
                        <EyeOff className="w-3.5 h-3.5" />
                        إلغاء النشر
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => updateStatus(item.id, 'approved', true)}
                      disabled={item.allow_publish === false}
                      title={
                        item.allow_publish === false
                          ? 'المستخدم لم يوافق على النشر'
                          : 'اعتماد ونشر القصة في صفحة قصص المقبولين'
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-bold transition-colors"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      اعتماد ونشر القصة (✓)
                    </button>
                  )
                )}
                {item.type === 'guide' && canConvert && (
                  <button
                    type="button"
                    onClick={() => {
                      updateStatus(item.id, 'converted');
                      onConvertToGuide(item);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#1a3a6e] text-white text-xs font-semibold"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    تحويل إلى دليل في المكتبة
                  </button>
                )}
                {item.type === 'major' && canConvert && (
                  <button
                    type="button"
                    onClick={() => {
                      updateStatus(item.id, 'converted');
                      onConvertToMajor(item);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold"
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    تحويل إلى تخصص جديد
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
