'use client';

import React, { useEffect, useState } from 'react';
import Button from '../ui/Button';
import CustomSelect from '@/components/ui/CustomSelect';
import {
  PARTNERSHIP_TRACKS,
  COOPERATION_LEVELS,
  PARTNER_ENTITY_TYPES,
} from '../../data/partnershipsData';
import { Send, CheckCircle2, Mail, Copy, Check, MessageCircle } from 'lucide-react';

export default function PartnershipForm({ partnershipEmail, partnershipPhone }) {
  const [form, setForm] = useState({
    orgName: '',
    contactName: '',
    contactRole: '',
    email: '',
    phone: '',
    track: PARTNERSHIP_TRACKS[0].title,
    level: COOPERATION_LEVELS[0].title,
    partnerType: PARTNER_ENTITY_TYPES[0],
    details: '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const handleSelectTrack = (event) => {
      if (event.detail) {
        setForm((prev) => ({ ...prev, track: event.detail }));
      }
    };
    window.addEventListener('molim:select-track', handleSelectTrack);
    return () => window.removeEventListener('molim:select-track', handleSelectTrack);
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(partnershipEmail);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback ignored
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await fetch('/api/partnerships', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
    } catch {
      // Non-blocking fallback
    }

    const subject = encodeURIComponent(`طلب شراكة مع مُلم — ${form.orgName} (${form.track})`);
    const body = encodeURIComponent(
      [
        `اسم الجهة / المؤسسة: ${form.orgName}`,
        `تصنيف الجهة: ${form.partnerType}`,
        `اسم المسؤول: ${form.contactName}${form.contactRole ? ` (${form.contactRole})` : ''}`,
        `البريد الإلكتروني للتواصل: ${form.email}`,
        form.phone ? `رقم التواصل / الواتساب: ${form.phone}` : null,
        `المسار الرئيسي للشراكة: ${form.track}`,
        `مستوى التعاون المقترح: ${form.level}`,
        '',
        'تفاصيل مقترح التعاون:',
        form.details,
      ]
        .filter((line) => line !== null)
        .join('\n')
    );

    window.location.href = `mailto:${partnershipEmail}?subject=${subject}&body=${body}`;
    setSubmitted(true);
  };

  const cleanPhone = partnershipPhone ? partnershipPhone.replace(/[^\d]/g, '') : '';

  return (
    <div className="p-6 md:p-8 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-sm space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-100 dark:border-white/10">
        <div>
          <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white">
            نموذج طلب شراكة وتعاون
          </h2>
          <p className="text-xs md:text-sm text-slate-600 dark:text-slate-300 mt-1">
            اختر مسار الشراكة ومستوى التعاون المناسب، وسيتم تجهيز رسالة رسمية مباشرة إلى إدارة العلاقات العامة والشراكات
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-xl px-3 py-2">
            <Mail size={15} className="text-[#ff4500] shrink-0" />
            <a
              href={`mailto:${partnershipEmail}`}
              className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 hover:text-[#ff4500] transition-colors"
              dir="ltr"
            >
              {partnershipEmail}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              aria-label="نسخ بريد الشراكات"
              className="p-1.5 rounded-lg hover:bg-slate-200/70 dark:hover:bg-white/10 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
            >
              {copied ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
            </button>
          </div>

          {cleanPhone && (
            <a
              href={`https://wa.me/${cleanPhone}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 text-xs sm:text-sm font-bold transition-colors"
            >
              <MessageCircle size={15} />
              <span>واتساب الشراكات</span>
            </a>
          )}
        </div>
      </div>

      {submitted && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-sm flex items-start gap-3">
          <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
          <div>
            <p className="font-bold">تم تجهيز طلب الشراكة بنجاح!</p>
            <p className="text-xs mt-1 opacity-90">
              إذا لم يُفتح تطبيق البريد تلقائيًا، يمكنك مراسلتنا مباشرة على{' '}
              <a href={`mailto:${partnershipEmail}`} className="underline font-bold" dir="ltr">
                {partnershipEmail}
              </a>
              {cleanPhone ? (
                <>
                  {' '}
                  أو عبر{' '}
                  <a
                    href={`https://wa.me/${cleanPhone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline font-bold"
                  >
                    واتساب الشراكات
                  </a>
                </>
              ) : null}
              .
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              اسم الجهة / المبادرة / النادي *
            </label>
            <input
              type="text"
              name="orgName"
              required
              value={form.orgName}
              onChange={handleChange}
              placeholder="مثال: اتحاد الطلبة أو مؤسسة تعليمية"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#ff4500] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              اسم الشخص المسؤول *
            </label>
            <input
              type="text"
              name="contactName"
              required
              value={form.contactName}
              onChange={handleChange}
              placeholder="الاسم الكامل"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#ff4500] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              الصفة / المسمى الوظيفي
            </label>
            <input
              type="text"
              name="contactRole"
              value={form.contactRole}
              onChange={handleChange}
              placeholder="مثال: مسؤول العلاقات العامة"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#ff4500] transition-colors"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              البريد الإلكتروني *
            </label>
            <input
              type="email"
              name="email"
              required
              value={form.email}
              onChange={handleChange}
              placeholder="name@organization.org"
              dir="ltr"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#ff4500] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              رقم الجوال / الواتساب
            </label>
            <input
              type="tel"
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="+966 5X XXX XXXX"
              dir="ltr"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#ff4500] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              تصنيف الجهة
            </label>
            <CustomSelect
              value={form.partnerType}
              onChange={(val) => setForm((prev) => ({ ...prev, partnerType: val }))}
              options={PARTNER_ENTITY_TYPES.map((type) => ({ value: type, label: type }))}
              searchable={false}
              ariaLabel="تصنيف الجهة"
              triggerClassName="bg-slate-50 dark:bg-[#0f172a]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              المسار الرئيسي للشراكة
            </label>
            <CustomSelect
              value={form.track}
              onChange={(val) => setForm((prev) => ({ ...prev, track: val }))}
              options={PARTNERSHIP_TRACKS.map((track) => ({
                value: track.title,
                label: `${track.number} — ${track.title}`,
              }))}
              searchable={false}
              ariaLabel="المسار الرئيسي للشراكة"
              triggerClassName="bg-slate-50 dark:bg-[#0f172a]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
              مستوى التعاون المقترح
            </label>
            <CustomSelect
              value={form.level}
              onChange={(val) => setForm((prev) => ({ ...prev, level: val }))}
              options={COOPERATION_LEVELS.map((level) => ({
                value: level.title,
                label: `${level.title} (${level.badge})`,
              }))}
              searchable={false}
              ariaLabel="مستوى التعاون المقترح"
              triggerClassName="bg-slate-50 dark:bg-[#0f172a]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1.5">
            تفاصيل مقترح الشراكة *
          </label>
          <textarea
            name="details"
            required
            rows={4}
            value={form.details}
            onChange={handleChange}
            placeholder="اشرح لنا فكرة التعاون، الفئة المستهدفة، القيمة المتبادلة، أو الجدول الزمني المقترح..."
            className="w-full px-4 py-3 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#ff4500] transition-colors resize-y"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <Button type="submit" variant="primary" size="lg">
            <Send size={16} />
            <span>إرسال طلب الشراكة</span>
          </Button>
          <Button href={`mailto:${partnershipEmail}`} variant="outline" size="md">
            <Mail size={16} />
            <span>مراسلة إيميل الشراكات مباشرة</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
