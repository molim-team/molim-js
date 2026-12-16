'use client';

import React from 'react';
import {
  Award,
  BookOpen,
  Building2,
  GraduationCap,
  Inbox,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

import { checkPermission, hasAnyPermission, hasSectionAccess } from './apiClient';

interface OverviewTabProps {
  counts: {
    scholarships: number;
    guides: number;
    majors: number;
    trainingPrograms: number;
    pendingInbox: number;
    pendingPartnerships: number;
    certificates: number;
  };
  permissions: string[];
  onNavigate: (tab: string) => void;
  userName: string;
  userRole: string;
}

export default function OverviewTab({
  counts,
  permissions,
  onNavigate,
  userName,
  userRole,
}: OverviewTabProps) {
  const cards = [
    {
      key: 'scholarships',
      label: 'المنح الدراسية',
      value: counts.scholarships,
      icon: GraduationCap,
      color: 'bg-orange-500/10 text-[#ff4500]',
    },
    {
      key: 'library',
      label: 'أدلة المكتبة',
      value: counts.guides,
      icon: BookOpen,
      color: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
    },
    {
      key: 'majors',
      label: 'التخصصات الجامعية',
      value: counts.majors,
      icon: Sparkles,
      color: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
    },
    {
      key: 'training',
      label: 'البرامج التدريبية',
      value: counts.trainingPrograms,
      icon: Layers,
      color: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
    },
    {
      key: 'inbox',
      label: 'اقتراحات قيد المراجعة',
      value: counts.pendingInbox,
      icon: Inbox,
      color: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    },
    {
      key: 'partnerships',
      label: 'طلبات شراكة جديدة',
      value: counts.pendingPartnerships,
      icon: Building2,
      color: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    },
    {
      key: 'certificates',
      label: 'شهادات مصدرة',
      value: counts.certificates,
      icon: Award,
      color: 'bg-rose-500/10 text-rose-600 dark:text-rose-400',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="p-6 rounded-2xl bg-gradient-to-l from-[#1a3a6e] to-[#0f2447] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs text-sky-200 font-medium mb-1">مرحباً بك في مركز التحكم الموحد</p>
          <h2 className="text-xl sm:text-2xl font-bold">{userName}</h2>
          <p className="text-xs text-white/75 mt-1">
            الرتبة الحالية: <span className="font-semibold text-white">{userRole}</span> — جميع الأقسام مفعّلة وجاهزة للإدارة من الجوال أو اللابتوب.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white/10 px-4 py-2.5 rounded-xl text-xs">
          <ShieldCheck className="w-4 h-4 text-emerald-300" />
          <span>نظام الرتب والصلاحيات جاهز للتوسع</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {cards
          .filter((c) => hasSectionAccess(permissions, c.key))
          .map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.key}
              type="button"
              onClick={() => onNavigate(c.key)}
              className="text-right p-4 sm:p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 hover:border-[#ff4500]/50 transition shadow-sm flex flex-col gap-3"
            >
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {c.value}
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{c.label}</div>
              </div>
            </button>
          );
        })}
      </div>

      <div className="p-5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 space-y-3">
        <h3 className="font-bold text-slate-800 dark:text-white text-sm">اختصارات سريعة</h3>
        <div className="flex flex-wrap gap-2">
          {checkPermission(permissions, 'scholarships.create') && (
            <button
              type="button"
              onClick={() => onNavigate('scholarships')}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-[#ff4500] hover:text-white text-xs font-semibold transition"
            >
              + إضافة منحة جديدة
            </button>
          )}
          {hasAnyPermission(permissions, ['library.create', 'library.edit']) && (
            <button
              type="button"
              onClick={() => onNavigate('library')}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-[#ff4500] hover:text-white text-xs font-semibold transition"
            >
              + إضافة أو تعديل دليل
            </button>
          )}
          {checkPermission(permissions, 'majors.create') && (
            <button
              type="button"
              onClick={() => onNavigate('majors')}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-[#ff4500] hover:text-white text-xs font-semibold transition"
            >
              + إضافة تخصص
            </button>
          )}
          {checkPermission(permissions, 'training.create') && (
            <button
              type="button"
              onClick={() => onNavigate('training')}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-[#ff4500] hover:text-white text-xs font-semibold transition"
            >
              + إنشاء برنامج تدريبي
            </button>
          )}
          {hasAnyPermission(permissions, [
            'certificates.issue_volunteer',
            'certificates.issue_experience',
            'certificates.issue_participation',
            'certificates.issue_volunteer_month',
            'certificates.issue_manager_month',
            'certificates.issue_custom',
          ]) && (
            <button
              type="button"
              onClick={() => onNavigate('certificates')}
              className="px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-[#ff4500] hover:text-white text-xs font-semibold transition"
            >
              + إصدار شهادة
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
