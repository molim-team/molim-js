'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Mail,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  LogOut,
  Heart,
  Bookmark,
  Bell,
  ArrowLeft,
  Clock,
  GraduationCap,
  MapPin,
  Sparkles,
  ShieldCheck,
  Award,
  BookOpen,
  Compass,
  Loader2,
  Trash2,
  ExternalLink,
  MailCheck,
} from 'lucide-react';
import { signOut, sendEmailVerification } from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase';
import { useFavorites } from '@/lib/context/FavoritesContext';
import Button from '@/components/ui/Button';
import {
  getIsOpen,
  getDaysLeft,
  formatDaysLeft,
  isFullyFunded,
} from '@/lib/scholarshipUtils';

const QUICK_LINKS = [
  {
    href: '/scholarships',
    title: 'تصفح المنح الدراسية',
    desc: 'استكشف أحدث الفرص المفتوحة حول العالم',
    icon: GraduationCap,
  },
  {
    href: '/training',
    title: 'البرامج التدريبية',
    desc: 'دورات وورش عملية لتجهيز ملفك',
    icon: BookOpen,
  },
  {
    href: '/quiz',
    title: 'اكتشف تخصصك',
    desc: 'اختبار سريع لتحديد المسار الأنسب لك',
    icon: Compass,
  },
  {
    href: '/verify',
    title: 'التحقق من الشهادة',
    desc: 'تأكد من صحة شهادات مُلم بالرقم التسلسلي',
    icon: Award,
  },
];

export default function ProfileClient({ scholarships = [] }) {
  const router = useRouter();
  const { favorites, toggleFav, user, authLoading } = useFavorites();

  const [activeTab, setActiveTab] = useState('favorites');
  const [favFilter, setFavFilter] = useState('all'); // all | open | closed
  const [notifyEnabled, setNotifyEnabled] = useState(false);
  const [notifyLoading, setNotifyLoading] = useState(true);
  const [notifySaving, setNotifySaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ text: '', type: '' });
  const [resendLoading, setResendLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  // تحميل إعداد الإشعارات من Firestore
  useEffect(() => {
    if (!user || !db) {
      setNotifyLoading(false);
      return;
    }

    let cancelled = false;
    setNotifyLoading(true);

    (async () => {
      try {
        const idToken = await user.getIdToken();
        const res = await fetch('/api/user/notify-consent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken, action: 'get' }),
        });
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) {
            setNotifyEnabled(Boolean(data.notifyOnNewScholarship));
            setNotifyLoading(false);
          }
          return;
        }
      } catch {
        // Fallback to client Firestore read
      }

      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (!cancelled) {
          setNotifyEnabled(snap.exists() ? Boolean(snap.data()?.notifyOnNewScholarship) : false);
        }
      } catch {
        if (!cancelled) setNotifyEnabled(false);
      } finally {
        if (!cancelled) setNotifyLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [user]);

  // مطابقة المنح المفضلة مع قاعدة البيانات
  const favoriteScholarships = useMemo(() => {
    if (!favorites || favorites.length === 0) return [];
    const favSet = new Set(favorites.map((id) => String(id).trim()));
    return scholarships.filter((s) => favSet.has(String(s.id).trim()));
  }, [favorites, scholarships]);

  const openFavoritesCount = useMemo(
    () => favoriteScholarships.filter((s) => getIsOpen(s)).length,
    [favoriteScholarships]
  );

  const filteredFavorites = useMemo(() => {
    if (favFilter === 'open') return favoriteScholarships.filter((s) => getIsOpen(s));
    if (favFilter === 'closed') return favoriteScholarships.filter((s) => !getIsOpen(s));
    return favoriteScholarships;
  }, [favoriteScholarships, favFilter]);

  const handleToggleNotify = async () => {
    if (!user || !db || notifySaving) return;
    const nextValue = !notifyEnabled;
    setNotifySaving(true);
    setStatusMessage({ text: '', type: '' });

    try {
      let savedViaApi = false;
      try {
        const idToken = await user.getIdToken();
        const res = await fetch('/api/user/notify-consent', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            idToken,
            notifyOnNewScholarship: nextValue,
            notifyConsentAnswered: true,
          }),
        });
        if (res.ok) {
          savedViaApi = true;
        }
      } catch {
        // Fallback to direct Firestore write below
      }

      if (!savedViaApi) {
        await setDoc(
          doc(db, 'users', user.uid),
          {
            ...(user.email ? { email: user.email } : {}),
            ...(user.displayName ? { fullname: user.displayName } : {}),
            notifyOnNewScholarship: nextValue,
            notifyConsentAnswered: true,
          },
          { merge: true }
        );
      }
      setNotifyEnabled(nextValue);
      try {
        if (nextValue) {
          localStorage.setItem(`notifyConsent_${user.uid}`, 'true');
        } else {
          localStorage.removeItem(`notifyConsent_${user.uid}`);
        }
      } catch {
        // تجاهل أخطاء التخزين المحلي
      }
      setStatusMessage({
        text: nextValue
          ? 'تم تفعيل إشعارات المنح الدراسية الجديدة بنجاح.'
          : 'تم إيقاف إشعارات المنح الدراسية الجديدة.',
        type: 'success',
      });
    } catch {
      setStatusMessage({
        text: 'تعذر تحديث إعدادات الإشعارات حالياً، يرجى المحاولة لاحقاً.',
        type: 'error',
      });
    } finally {
      setNotifySaving(false);
    }
  };

  const handleResendVerification = async () => {
    if (!user || resendLoading) return;
    setResendLoading(true);
    setStatusMessage({ text: '', type: '' });
    try {
      await sendEmailVerification(user);
      setStatusMessage({
        text: 'تم إرسال رسالة تأكيد البريد الإلكتروني، يرجى التحقق من صندوق الوارد.',
        type: 'success',
      });
    } catch {
      setStatusMessage({
        text: 'تعذر إرسال رسالة التأكيد حالياً، يرجى المحاولة بعد قليل.',
        type: 'error',
      });
    } finally {
      setResendLoading(false);
    }
  };

  const handleLogout = async () => {
    if (!auth || logoutLoading) return;
    setLogoutLoading(true);
    try {
      await signOut(auth);
      router.push('/');
    } catch {
      setLogoutLoading(false);
      setStatusMessage({
        text: 'حدث خطأ أثناء تسجيل الخروج، يرجى المحاولة مرة أخرى.',
        type: 'error',
      });
    }
  };

  // حالة التحميل
  if (authLoading) {
    return (
      <section className="min-h-[75vh] flex items-center justify-center px-4 py-16 bg-[var(--color-bg-soft)] dark:bg-[#0b1524]">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#ff4500]/10 text-[#ff4500] flex items-center justify-center">
            <Loader2 size={24} className="animate-spin" />
          </div>
          <p className="text-sm font-medium text-slate-600 dark:text-slate-400">
            جاري تحميل بيانات حسابك...
          </p>
        </div>
      </section>
    );
  }

  // حالة عدم تسجيل الدخول
  if (!user) {
    return (
      <section className="relative min-h-[78vh] flex items-center justify-center px-4 py-14 bg-[var(--color-bg-soft)] dark:bg-[#0b1524] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-1/4 w-96 h-96 rounded-full bg-[#ff4500]/8 blur-3xl"
        />
        <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-white/10 shadow-[0_20px_50px_rgba(15,23,42,0.08)] p-8 text-center">
          <div className="mx-auto mb-5 w-16 h-16 rounded-2xl bg-[#1a3a6e]/10 dark:bg-white/10 text-[#1a3a6e] dark:text-white flex items-center justify-center">
            <User size={30} />
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-[#1a3a6e] dark:text-white mb-2">
            حسابي في مُلم
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-7">
            سجّل دخولك للوصول إلى منحك المفضلة، وإدارة تنبيهات الفرص الجديدة، ومتابعة تفاصيل حسابك.
          </p>

          <div className="flex flex-col gap-3">
            <Button href="/login" variant="primary" size="lg" className="w-full">
              تسجيل الدخول
            </Button>
          </div>
        </div>
      </section>
    );
  }

  const displayName = user.displayName?.trim() || 'عضو مُلم';
  const avatarLetter = displayName.charAt(0).toUpperCase();
  const joinDate = user.metadata?.creationTime
    ? new Date(user.metadata.creationTime).toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'غير متوفر';
  const lastSignIn = user.metadata?.lastSignInTime
    ? new Date(user.metadata.lastSignInTime).toLocaleDateString('ar-SA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'غير متوفر';

  const providerId = user.providerData?.[0]?.providerId;
  const providerLabel =
    providerId === 'google.com' ? 'حساب Google' : 'البريد الإلكتروني وكلمة المرور';

  return (
    <div className="min-h-screen bg-[var(--color-bg-soft)] dark:bg-[#0b1524] pb-16">
      {/* Hero Header */}
      <section className="page-hero px-4 sm:px-6 pt-12 pb-20 md:pt-16 md:pb-24">
        <div className="max-w-5xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div className="flex items-center gap-4 sm:gap-5">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/15 backdrop-blur-sm border border-white/25 flex items-center justify-center text-white text-2xl sm:text-3xl font-black shrink-0 shadow-lg">
                {avatarLetter}
              </div>

              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-1.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-white text-xs font-semibold">
                    <ShieldCheck size={14} />
                    <span>{user.emailVerified ? 'حساب موثق' : 'بانتظار تأكيد البريد'}</span>
                  </span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-white leading-tight truncate">
                  {displayName}
                </h1>
                <p className="text-sm text-white/80 mt-1 truncate" dir="ltr">
                  {user.email}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/scholarships"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] text-white text-sm font-bold transition-colors no-underline shadow-sm"
              >
                <span>تصفح المنح</span>
                <ArrowLeft size={16} />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={logoutLoading}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold border border-white/20 transition-colors cursor-pointer disabled:opacity-60"
              >
                {logoutLoading ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <LogOut size={16} />
                )}
                <span>تسجيل الخروج</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 -mt-12 space-y-6">
        {/* Stats Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-white/10 p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#ff4500]/10 text-[#ff4500] flex items-center justify-center shrink-0">
              <Bookmark size={21} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                المنح المفضلة
              </p>
              <p className="text-xl font-black text-[#1a3a6e] dark:text-white mt-0.5">
                {favoriteScholarships.length}
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mr-2">
                  ({openFavoritesCount} مفتوحة)
                </span>
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-white/10 p-5 shadow-sm flex items-center gap-4">
            <div className="w-11 h-11 rounded-xl bg-[#1a3a6e]/10 dark:bg-blue-500/15 text-[#1a3a6e] dark:text-blue-300 flex items-center justify-center shrink-0">
              <Calendar size={21} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                تاريخ الانضمام
              </p>
              <p className="text-base font-bold text-[#1a3a6e] dark:text-white mt-0.5">
                {joinDate}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-white/10 p-5 shadow-sm flex items-center gap-4">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                notifyLoading
                  ? 'bg-slate-100 dark:bg-white/10 text-slate-500 dark:text-slate-400'
                  : notifyEnabled
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
              }`}
            >
              <Bell size={21} />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                إشعارات المنح الجديدة
              </p>
              <p className="text-base font-bold text-[#1a3a6e] dark:text-white mt-0.5">
                {notifyLoading ? 'جاري التحقق...' : notifyEnabled ? 'مفعّلة' : 'غير مفعّلة'}
              </p>
            </div>
          </div>
        </div>

        {/* Feedback Banner */}
        {statusMessage.text && (
          <div
            role="alert"
            aria-live="polite"
            className={`rounded-2xl border px-4 py-3.5 text-sm flex items-center gap-2.5 ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800/60 dark:text-emerald-300'
                : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-800/60 dark:text-rose-300'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <CheckCircle2 size={18} className="shrink-0" />
            ) : (
              <AlertTriangle size={18} className="shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="أقسام الحساب"
          className="inline-flex flex-wrap items-center gap-2 p-1.5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-white/10 shadow-xs"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'favorites'}
            onClick={() => setActiveTab('favorites')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'favorites'
                ? 'bg-[#1a3a6e] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            <Heart size={16} />
            <span>المنح المفضلة</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs ${
                activeTab === 'favorites'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'
              }`}
            >
              {favoriteScholarships.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'account'}
            onClick={() => setActiveTab('account')}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all cursor-pointer ${
              activeTab === 'account'
                ? 'bg-[#1a3a6e] text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
            }`}
          >
            <User size={16} />
            <span>بيانات الحساب والإعدادات</span>
          </button>
        </div>

        {/* Tab 1: Favorite Scholarships */}
        {activeTab === 'favorites' && (
          <section className="rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-white/10 shadow-sm p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 mb-6 border-b border-slate-100 dark:border-white/10">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-[#1a3a6e] dark:text-white">
                  المنح المفضلة المحفوظة
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  تابع مواعيد التقديم للمنح التي قمت بحفظها في مكان واحد.
                </p>
              </div>

              {favoriteScholarships.length > 0 && (
                <div className="inline-flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-white/5 self-start">
                  {[
                    { id: 'all', label: `الكل (${favoriteScholarships.length})` },
                    { id: 'open', label: `مفتوحة (${openFavoritesCount})` },
                    {
                      id: 'closed',
                      label: `مغلقة (${favoriteScholarships.length - openFavoritesCount})`,
                    },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFavFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                        favFilter === tab.id
                          ? 'bg-white dark:bg-[#1a3a6e] text-[#1a3a6e] dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-[#1a3a6e] dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {favoriteScholarships.length === 0 ? (
              <div className="py-12 text-center max-w-md mx-auto">
                <div className="mx-auto mb-4 w-14 h-14 rounded-2xl bg-[#ff4500]/10 text-[#ff4500] flex items-center justify-center">
                  <Bookmark size={26} />
                </div>
                <h3 className="text-base sm:text-lg font-bold text-[#1a3a6e] dark:text-white mb-2">
                  لا توجد منح محفوظة بعد
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
                  عند تصفح المنح الدراسية، اضغط على أيقونة القلب لحفظ المنحة هنا والرجوع إليها بسهولة في أي وقت.
                </p>
                <Button href="/scholarships" variant="primary" size="md">
                  استكشف المنح الدراسية
                </Button>
              </div>
            ) : filteredFavorites.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  لا توجد منح ضمن هذا التصنيف حالياً.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredFavorites.map((s) => {
                  const isOpen = getIsOpen(s);
                  const daysLeft = getDaysLeft(s.deadline);
                  const daysText = formatDaysLeft(daysLeft);
                  const funded = isFullyFunded(s);

                  return (
                    <article
                      key={s.id}
                      className="group rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/60 dark:bg-white/[0.02] hover:bg-white dark:hover:bg-white/[0.04] hover:border-[#ff4500]/40 hover:shadow-md transition-all p-5 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-3 mb-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                                isOpen
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60'
                                  : 'bg-slate-200/70 text-slate-600 dark:bg-white/10 dark:text-slate-400'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full ${
                                  isOpen ? 'bg-emerald-500' : 'bg-slate-400'
                                }`}
                              />
                              <span>{isOpen ? 'مفتوحة للتقديم' : 'مغلقة'}</span>
                            </span>

                            {funded && (
                              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-[#ff4500]/10 text-[#ff4500]">
                                <Sparkles size={12} />
                                <span>تمويل كامل</span>
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => toggleFav(s.id)}
                            aria-label={`إزالة ${s.name} من المفضلة`}
                            title="إزالة من المفضلة"
                            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer shrink-0"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>

                        <Link
                          href={`/scholarship/${s.id}`}
                          className="block text-base font-bold text-[#1a3a6e] dark:text-white group-hover:text-[#ff4500] transition-colors no-underline leading-snug mb-3"
                        >
                          {s.name}
                        </Link>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-600 dark:text-slate-400">
                          {s.country && (
                            <span className="inline-flex items-center gap-1.5">
                              <MapPin size={14} className="text-slate-400 shrink-0" />
                              <span>{s.country}</span>
                            </span>
                          )}
                          {s.degree && (
                            <span className="inline-flex items-center gap-1.5">
                              <GraduationCap size={14} className="text-slate-400 shrink-0" />
                              <span className="line-clamp-1">{s.degree}</span>
                            </span>
                          )}
                          {isOpen && daysText && (
                            <span className="inline-flex items-center gap-1.5 font-semibold text-[#ff4500]">
                              <Clock size={14} className="shrink-0" />
                              <span>{daysText}</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-200/70 dark:border-white/10 flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {s.deadline ? `آخر موعد: ${s.deadline}` : 'التقديم متاح حسب الإعلان'}
                        </span>
                        <Link
                          href={`/scholarship/${s.id}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1a3a6e] dark:text-slate-200 hover:text-[#ff4500] transition-colors no-underline"
                        >
                          <span>عرض التفاصيل</span>
                          <ExternalLink size={13} />
                        </Link>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Tab 2: Account Info & Preferences */}
        {activeTab === 'account' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Account Details Card */}
            <section className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-white/10 shadow-sm p-6 sm:p-8 space-y-6">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-[#1a3a6e] dark:text-white">
                  معلومات الحساب
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  بياناتك الأساسية وتفاصيل انضمامك إلى منصة مُلم.
                </p>
              </div>

              <div className="divide-y divide-slate-100 dark:divide-white/10">
                <div className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                    <User size={17} className="text-[#1a3a6e] dark:text-slate-300 shrink-0" />
                    <span>الاسم</span>
                  </div>
                  <span className="text-sm font-bold text-[#1a3a6e] dark:text-white">
                    {displayName}
                  </span>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                    <Mail size={17} className="text-[#1a3a6e] dark:text-slate-300 shrink-0" />
                    <span>البريد الإلكتروني</span>
                  </div>
                  <span
                    className="text-sm font-semibold text-[#1a3a6e] dark:text-white truncate"
                    dir="ltr"
                  >
                    {user.email}
                  </span>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                    <ShieldCheck
                      size={17}
                      className="text-[#1a3a6e] dark:text-slate-300 shrink-0"
                    />
                    <span>حالة تأكيد البريد</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                        user.emailVerified
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800/60'
                          : 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/40 dark:text-amber-300 dark:border-amber-800/60'
                      }`}
                    >
                      {user.emailVerified ? (
                        <CheckCircle2 size={14} />
                      ) : (
                        <AlertTriangle size={14} />
                      )}
                      <span>{user.emailVerified ? 'مؤكد' : 'غير مؤكد'}</span>
                    </span>
                  </div>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                    <Calendar size={17} className="text-[#1a3a6e] dark:text-slate-300 shrink-0" />
                    <span>تاريخ الانضمام</span>
                  </div>
                  <span className="text-sm font-bold text-[#1a3a6e] dark:text-white">
                    {joinDate}
                  </span>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                    <Clock size={17} className="text-[#1a3a6e] dark:text-slate-300 shrink-0" />
                    <span>آخر تسجيل دخول</span>
                  </div>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {lastSignIn}
                  </span>
                </div>

                <div className="py-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                    <ShieldCheck
                      size={17}
                      className="text-[#1a3a6e] dark:text-slate-300 shrink-0"
                    />
                    <span>طريقة الدخول</span>
                  </div>
                  <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    {providerLabel}
                  </span>
                </div>
              </div>

              {!user.emailVerified && (
                <div className="rounded-2xl bg-amber-50/80 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-amber-800 dark:text-amber-200 leading-relaxed">
                    بريدك الإلكتروني غير مؤكد بعد. أكّد بريدك لضمان وصول تنبيهات المنح.
                  </div>
                  <button
                    type="button"
                    onClick={handleResendVerification}
                    disabled={resendLoading}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors cursor-pointer shrink-0 disabled:opacity-60"
                  >
                    {resendLoading ? (
                      <Loader2 size={14} className="animate-spin" />
                    ) : (
                      <MailCheck size={14} />
                    )}
                    <span>إعادة إرسال رابط التأكيد</span>
                  </button>
                </div>
              )}
            </section>

            {/* Preferences & Logout Card */}
            <div className="lg:col-span-5 space-y-6">
              <section className="rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-white/10 shadow-sm p-6 sm:p-7">
                <div className="flex items-center gap-3 mb-4">
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      notifyEnabled
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    <Bell size={20} />
                  </span>
                  <div>
                    <h3 className="text-base font-black text-[#1a3a6e] dark:text-white">
                      إشعارات المنح الجديدة
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      إشعار عبر البريد عند فتح منح جديدة
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed mb-5">
                  عند تفعيل هذا الخيار، سنرسل لك تنبيهاً فورياً إلى بريدك الإلكتروني عند إضافة أو فتح منح دراسية جديدة على منصة مُلم.
                </p>

                <button
                  type="button"
                  onClick={handleToggleNotify}
                  disabled={notifyLoading || notifySaving}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm font-bold transition-all cursor-pointer disabled:opacity-60 ${
                    notifyEnabled
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800/60 dark:text-emerald-300'
                      : 'bg-slate-50 border-slate-200 text-slate-700 dark:bg-white/5 dark:border-white/10 dark:text-slate-300'
                  }`}
                >
                  <span>{notifyEnabled ? 'الإشعارات مفعّلة' : 'الإشعارات متوقفة'}</span>
                  {notifySaving ? (
                    <Loader2 size={18} className="animate-spin" />
                  ) : (
                    <span
                      className={`w-11 h-6 rounded-full p-0.5 transition-colors flex items-center ${
                        notifyEnabled ? 'bg-emerald-500 justify-start' : 'bg-slate-300 dark:bg-slate-600 justify-end'
                      }`}
                    >
                      <span className="w-5 h-5 rounded-full bg-white shadow-xs" />
                    </span>
                  )}
                </button>
              </section>

              <section className="rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-white/10 shadow-sm p-6 sm:p-7">
                <h3 className="text-base font-black text-[#1a3a6e] dark:text-white mb-2">
                  جلسة الحساب
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-5">
                  يمكنك تسجيل الخروج من هذا الجهاز في أي وقت والعودة لاحقاً ببياناتك نفسها.
                </p>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={logoutLoading}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-950/50 text-sm font-bold transition-colors cursor-pointer disabled:opacity-60"
                >
                  {logoutLoading ? (
                    <Loader2 size={17} className="animate-spin" />
                  ) : (
                    <LogOut size={17} />
                  )}
                  <span>تسجيل الخروج من الحساب</span>
                </button>
              </section>
            </div>
          </div>
        )}

        {/* Quick Links Section */}
        <section className="rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-white/10 shadow-sm p-6 sm:p-8">
          <h2 className="text-base sm:text-lg font-black text-[#1a3a6e] dark:text-white mb-4">
            روابط سريعة في مُلم
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {QUICK_LINKS.map(({ href, title, desc, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="group rounded-2xl border border-slate-200/80 dark:border-white/10 bg-slate-50/60 dark:bg-white/[0.02] hover:bg-white dark:hover:bg-white/[0.05] hover:border-[#ff4500]/40 p-4 transition-all no-underline flex flex-col gap-2.5"
              >
                <span className="w-10 h-10 rounded-xl bg-[#1a3a6e]/10 dark:bg-white/10 text-[#1a3a6e] dark:text-white group-hover:bg-[#ff4500] group-hover:text-white transition-colors flex items-center justify-center">
                  <Icon size={19} />
                </span>
                <div>
                  <p className="text-sm font-bold text-[#1a3a6e] dark:text-white group-hover:text-[#ff4500] transition-colors">
                    {title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    {desc}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
