"use client";

import React, { useState, useEffect, useRef, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bell,
  CheckCircle2,
  AlertTriangle,
  Eye,
  EyeOff,
  Loader2,
  Bookmark,
  Sparkles,
  MailCheck,
  ArrowLeft,
} from 'lucide-react';
import BrandLogo from '../../components/ui/BrandLogo';
import Button from '../../components/ui/Button';
import { auth, db } from '../../lib/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import {
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  sendEmailVerification,
  signInWithPopup,
  GoogleAuthProvider,
  getAdditionalUserInfo,
} from 'firebase/auth';

const googleProvider = new GoogleAuthProvider();

const BENEFITS = [
  {
    icon: Sparkles,
    title: 'فرص ومنح محدثة باستمرار',
    desc: 'تصفح مئات المنح الدراسية والبرامج التدريبية حول العالم.',
  },
  {
    icon: Bookmark,
    title: 'حفظ المنح المفضلة',
    desc: 'احتفظ بالفرص التي تهمك وارجع إليها في أي وقت.',
  },
  {
    icon: Bell,
    title: 'تنبيهات فورية',
    desc: 'كن أول من يعلم عند فتح باب التقديم لمنحة جديدة.',
  },
];

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [notifyConsent, setNotifyConsent] = useState(false);
  const hideNotify = useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem('notifyConsentAnswered') === 'true',
    () => false
  );
  const [showResend, setShowResend] = useState(false);
  const [googleUser, setGoogleUser] = useState(null);
  const googleUserRef = useRef(false);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = auth.onAuthStateChanged((user) => {
      if (user && !googleUserRef.current) {
        router.push('/');
      }
    });
    return () => unsubscribe();
  }, [router]);

  const isBusy = loading || googleLoading || resetLoading || resendLoading;

  const checkAndPromptNotifyConsent = async (firebaseUser) => {
    const uid = firebaseUser.uid;
    let alreadyAnswered = false;
    let checkedViaApi = false;

    try {
      const idToken = await firebaseUser.getIdToken();
      const res = await fetch('/api/user/notify-consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken, action: 'get' }),
      });
      if (res.ok) {
        const data = await res.json();
        checkedViaApi = true;
        if (data.notifyConsentAnswered === true || data.hasBooleanPreference === true) {
          alreadyAnswered = true;
          if (!data.email && firebaseUser.email) {
            await fetch('/api/user/notify-consent', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                idToken,
                notifyOnNewScholarship: Boolean(data.notifyOnNewScholarship),
                notifyConsentAnswered: true,
              }),
            }).catch(() => {});
          }
        }
      }
    } catch {
      // Fallback to client Firestore read
    }

    if (!checkedViaApi) {
      if (db) {
        try {
          const snap = await getDoc(doc(db, 'users', uid));
          if (snap.exists()) {
            const data = snap.data();
            if (
              data?.notifyConsentAnswered === true ||
              typeof data?.notifyOnNewScholarship === 'boolean'
            ) {
              alreadyAnswered = true;
              if (!data?.email && firebaseUser.email) {
                await setDoc(
                  doc(db, 'users', uid),
                  { email: firebaseUser.email },
                  { merge: true }
                ).catch(() => {});
              }
            }
          }
        } catch {
          alreadyAnswered = localStorage.getItem(`notifyConsent_${uid}`) === 'true';
        }
      } else {
        alreadyAnswered = localStorage.getItem(`notifyConsent_${uid}`) === 'true';
      }
    }

    if (alreadyAnswered) {
      setLoading(false);
      setGoogleLoading(false);
      setMessage({ text: 'تم تسجيل الدخول بنجاح! جاري التحويل...', type: 'success' });
      router.push('/');
      return;
    }

    setLoading(false);
    setGoogleLoading(false);
    setGoogleUser({
      uid,
      email: firebaseUser.email || '',
      displayName: firebaseUser.displayName || '',
    });
  };

  const handleGoogleLogin = async () => {
    setMessage({ text: '', type: '' });
    setShowResend(false);
    setGoogleLoading(true);
    googleUserRef.current = true;

    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      const uid = userCredential.user.uid;
      const additionalInfo = getAdditionalUserInfo(userCredential);

      if (additionalInfo?.isNewUser && db) {
        await setDoc(
          doc(db, 'users', uid),
          {
            email: userCredential.user.email || '',
            fullname: userCredential.user.displayName || '',
            notifyOnNewScholarship: false,
            notifyConsentAnswered: false,
          },
          { merge: true }
        ).catch((e) => console.error(e));
      }

      await checkAndPromptNotifyConsent(userCredential.user);
    } catch (error) {
      googleUserRef.current = false;
      setGoogleLoading(false);
      if (
        error.code === 'auth/popup-closed-by-user' ||
        error.code === 'auth/cancelled-popup-request'
      ) {
        setMessage({ text: 'تم إغلاق نافذة تسجيل الدخول.', type: 'error' });
      } else {
        setMessage({ text: 'حدث خطأ أثناء تسجيل الدخول بـ Google.', type: 'error' });
      }
    }
  };

  const handleGoogleNotifyAnswer = async (wantsNotify) => {
    const uid = googleUser?.uid;
    if (!uid) return;

    setGoogleLoading(true);

    try {
      if (wantsNotify) {
        localStorage.setItem(`notifyConsent_${uid}`, 'true');
      } else {
        localStorage.removeItem(`notifyConsent_${uid}`);
      }

      let savedViaApi = false;
      if (auth?.currentUser) {
        try {
          const idToken = await auth.currentUser.getIdToken();
          const res = await fetch('/api/user/notify-consent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              idToken,
              notifyOnNewScholarship: wantsNotify,
              notifyConsentAnswered: true,
            }),
          });
          if (res.ok) savedViaApi = true;
        } catch {
          // Fallback to direct Firestore write below
        }
      }

      if (!savedViaApi && db) {
        await setDoc(
          doc(db, 'users', uid),
          {
            ...(googleUser.email ? { email: googleUser.email } : {}),
            ...(googleUser.displayName ? { fullname: googleUser.displayName } : {}),
            notifyOnNewScholarship: wantsNotify,
            notifyConsentAnswered: true,
          },
          { merge: true }
        );
      }
    } catch (e) {
      console.error('Firestore notify consent error:', e);
    }

    router.replace('/');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });
    setShowResend(false);

    if (!email.trim() || !password) {
      setMessage({ text: 'يرجى تعبئة البريد الإلكتروني وكلمة المرور.', type: 'error' });
      return;
    }

    setLoading(true);
    googleUserRef.current = true;

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);

      if (!userCredential.user.emailVerified) {
        googleUserRef.current = false;
        await auth.signOut();
        setLoading(false);
        setShowResend(true);
        setMessage({
          text: 'يرجى تأكيد بريدك الإلكتروني أولاً. تحقق من صندوق الوارد أو البريد المزعج.',
          type: 'error',
        });
        return;
      }

      const uid = userCredential.user.uid;

      if (!hideNotify && notifyConsent) {
        localStorage.setItem('notifyConsentAnswered', 'true');
        localStorage.setItem(`notifyConsent_${uid}`, 'true');
        let savedViaApi = false;
        try {
          const idToken = await userCredential.user.getIdToken();
          const res = await fetch('/api/user/notify-consent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              idToken,
              notifyOnNewScholarship: true,
              notifyConsentAnswered: true,
            }),
          });
          if (res.ok) savedViaApi = true;
        } catch {
          // Fallback to direct Firestore write below
        }
        if (!savedViaApi && db) {
          await setDoc(
            doc(db, 'users', uid),
            {
              email: userCredential.user.email || email.trim(),
              ...(userCredential.user.displayName
                ? { fullname: userCredential.user.displayName }
                : {}),
              notifyOnNewScholarship: true,
              notifyConsentAnswered: true,
            },
            { merge: true }
          ).catch((firestoreError) => {
            console.error('Firestore update error:', firestoreError);
          });
        }
        setMessage({ text: 'تم تسجيل الدخول بنجاح! جاري التحويل...', type: 'success' });
        setTimeout(() => {
          router.push('/');
        }, 700);
        return;
      }

      await checkAndPromptNotifyConsent(userCredential.user);
    } catch (error) {
      googleUserRef.current = false;
      setLoading(false);
      console.error(error);

      if (
        error.code === 'auth/user-not-found' ||
        error.code === 'auth/wrong-password' ||
        error.code === 'auth/invalid-credential'
      ) {
        setMessage({ text: 'البريد الإلكتروني أو كلمة المرور غير صحيحة.', type: 'error' });
      } else if (error.code === 'auth/too-many-requests') {
        setMessage({
          text: 'تم حظر المحاولات مؤقتاً بسبب كثرة الأخطاء. يرجى المحاولة لاحقاً.',
          type: 'error',
        });
      } else if (error.code === 'auth/invalid-email') {
        setMessage({ text: 'صيغة البريد الإلكتروني المدخل غير صالحة.', type: 'error' });
      } else {
        setMessage({ text: 'حدث خطأ أثناء تسجيل الدخول، يرجى المحاولة مرة أخرى.', type: 'error' });
      }
    }
  };

  const handleForgotPassword = async () => {
    setMessage({ text: '', type: '' });
    setShowResend(false);
    if (!email.trim()) {
      setMessage({ text: 'أدخل بريدك الإلكتروني أولاً لإرسال رابط استعادة كلمة المرور.', type: 'error' });
      return;
    }
    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setMessage({
        text: 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني.',
        type: 'success',
      });
    } catch {
      setMessage({
        text: 'تعذر إرسال الرابط، تأكد من صحة البريد الإلكتروني المكتوب.',
        type: 'error',
      });
    } finally {
      setResetLoading(false);
    }
  };

  const handleResendVerification = async () => {
    if (!email.trim() || !password) {
      setMessage({ text: 'تأكد من كتابة البريد الإلكتروني وكلمة المرور أعلاه أولاً.', type: 'error' });
      return;
    }
    setResendLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      await sendEmailVerification(userCredential.user);
      await auth.signOut();
      setShowResend(false);
      setMessage({
        text: 'تم إعادة إرسال رسالة التأكيد. تحقق من صندوق الوارد أو البريد المزعج.',
        type: 'success',
      });
    } catch {
      setMessage({ text: 'تعذر إرسال الرسالة، حاول مرة أخرى.', type: 'error' });
    } finally {
      setResendLoading(false);
    }
  };

  if (googleUser) {
    return (
      <section className="relative min-h-[82vh] flex items-center justify-center px-4 py-12 bg-[var(--color-bg-soft)] dark:bg-[#0b1524] overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-32 right-1/4 w-96 h-96 rounded-full bg-[#ff4500]/10 blur-3xl"
        />
        <div className="relative w-full max-w-md rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 shadow-[0_20px_50px_rgba(15,23,42,0.08)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-8 text-center">
          <div className="flex justify-center mb-6">
            <BrandLogo href="/" />
          </div>

          <div className="mx-auto mb-5 w-14 h-14 rounded-2xl bg-[#ff4500]/10 text-[#ff4500] flex items-center justify-center">
            <Bell size={28} />
          </div>

          <h2 className="text-xl font-bold text-[#1a3a6e] dark:text-slate-100 mb-2">
            إشعارات المنح الدراسية
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed mb-7">
            هل ترغب في تلقّي إشعار عبر البريد الإلكتروني فور فتح منحة دراسية جديدة تناسب اهتماماتك؟
          </p>

          <div className="flex flex-col gap-3">
            <Button
              variant="primary"
              size="lg"
              className="w-full"
              onClick={() => handleGoogleNotifyAnswer(true)}
              disabled={googleLoading}
            >
              {googleLoading ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 size={18} className="animate-spin" />
                  جاري التحويل...
                </span>
              ) : (
                'نعم، فعّل الإشعارات'
              )}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="md"
              className="w-full"
              onClick={() => handleGoogleNotifyAnswer(false)}
              disabled={googleLoading}
            >
              {googleLoading ? 'يرجى الانتظار...' : 'لا، شكراً'}
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="relative min-h-[84vh] flex items-center justify-center px-4 py-10 sm:py-14 bg-[var(--color-bg-soft)] dark:bg-[#0b1524] overflow-hidden">
      {/* Subtle ambient background accents */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 right-[-10%] w-[420px] h-[420px] rounded-full bg-[#ff4500]/8 dark:bg-[#ff4500]/12 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-40 left-[-10%] w-[420px] h-[420px] rounded-full bg-[#1a3a6e]/8 dark:bg-[#1a3a6e]/25 blur-3xl"
      />

      <div className="relative w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden bg-white dark:bg-[#0f172a] border border-slate-200/80 dark:border-slate-800 shadow-[0_20px_50px_rgba(15,23,42,0.08)] dark:shadow-[0_20px_50px_rgba(0,0,0,0.45)]">
        {/* Brand Side Panel (Desktop) */}
        <aside className="hidden lg:flex lg:col-span-5 flex-col justify-between p-9 bg-gradient-to-br from-[#1a3a6e] via-[#152f59] to-[#0f2242] text-white relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-[#ff4500]/20 blur-2xl"
          />

          <div className="relative z-10">
            <div className="mb-8 inline-block">
              <BrandLogo href="/" onDark />
            </div>

            <h2 className="text-2xl font-bold leading-snug mb-3 text-white">
              بوابتك الأذكى نحو المنح الدراسية
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-8">
              سجّل دخولك لمتابعة منحك المفضلة، واستكشاف الفرص التعليمية المتاحة لك حول العالم.
            </p>

            <ul className="space-y-5">
              {BENEFITS.map(({ icon: Icon, title, desc }) => (
                <li key={title} className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#ff6b35] border border-white/10">
                    <Icon size={18} />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-white">{title}</p>
                    <p className="text-xs text-slate-300/90 leading-relaxed mt-0.5">{desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative z-10 pt-8 mt-8 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
            <span>منصة مُلم التعليمية</span>
            <Link
              href="/scholarships"
              className="inline-flex items-center gap-1 text-white hover:text-[#ff6b35] font-medium transition-colors"
            >
              <span>تصفح المنح</span>
              <ArrowLeft size={14} />
            </Link>
          </div>
        </aside>

        {/* Login Form Panel */}
        <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
          {/* Mobile Logo */}
          <div className="flex justify-center mb-6 lg:hidden">
            <BrandLogo href="/" />
          </div>

          <div className="mb-7 text-center lg:text-right">
            <h1 className="text-2xl sm:text-[1.65rem] font-bold text-[#1a3a6e] dark:text-white mb-1.5">
              أهلاً بعودتك
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              سجّل دخولك للوصول إلى حسابك في مُلم
            </p>
          </div>

          {message.text && (
            <div
              role="alert"
              aria-live="polite"
              className={`mb-5 rounded-xl border px-4 py-3 text-sm leading-relaxed ${
                message.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950/40 dark:border-emerald-800/60 dark:text-emerald-300'
                  : 'bg-rose-50 border-rose-200 text-rose-800 dark:bg-rose-950/40 dark:border-rose-800/60 dark:text-rose-300'
              }`}
            >
              <div className="flex items-start gap-2.5">
                {message.type === 'success' ? (
                  <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle size={18} className="shrink-0 mt-0.5" />
                )}
                <span>{message.text}</span>
              </div>

              {showResend && (
                <button
                  type="button"
                  onClick={handleResendVerification}
                  disabled={resendLoading}
                  className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#ff4500] hover:text-[#e63e00] underline underline-offset-4 cursor-pointer disabled:opacity-60"
                >
                  {resendLoading ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <MailCheck size={14} />
                  )}
                  <span>
                    {resendLoading ? 'جاري إعادة الإرسال...' : 'إعادة إرسال رسالة تأكيد البريد الإلكتروني'}
                  </span>
                </button>
              )}
            </div>
          )}

          {/* Google Login */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={isBusy}
            className="w-full flex items-center justify-center gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/70 px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-100 shadow-xs hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-slate-300 dark:hover:border-slate-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4500]/40 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {googleLoading ? (
              <Loader2 size={18} className="animate-spin text-[#ff4500]" />
            ) : (
              <svg width="19" height="19" viewBox="0 0 48 48" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                />
                <path
                  fill="#4285F4"
                  d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                />
                <path
                  fill="#FBBC05"
                  d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                />
                <path
                  fill="#34A853"
                  d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                />
              </svg>
            )}
            <span>{googleLoading ? 'جاري تسجيل الدخول...' : 'المتابعة باستخدام Google'}</span>
          </button>

          {/* Divider */}
          <div className="relative my-6 flex items-center">
            <div className="flex-grow border-t border-slate-200 dark:border-slate-700/80" />
            <span className="mx-3 shrink-0 text-xs font-medium text-slate-400 dark:text-slate-500">
              أو بالبريد الإلكتروني
            </span>
            <div className="flex-grow border-t border-slate-200 dark:border-slate-700/80" />
          </div>

          <form onSubmit={handleLogin} className="space-y-4" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-sm font-semibold text-[#1a3a6e] dark:text-slate-200 mb-1.5"
              >
                البريد الإلكتروني
              </label>
              <input
                id="login-email"
                type="email"
                dir="ltr"
                autoComplete="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isBusy}
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:border-[#ff4500] focus:outline-none focus:ring-2 focus:ring-[#ff4500]/15 transition-all disabled:opacity-60"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="login-password"
                  className="block text-sm font-semibold text-[#1a3a6e] dark:text-slate-200"
                >
                  كلمة المرور
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={isBusy}
                  className="text-xs font-medium text-slate-500 dark:text-slate-400 hover:text-[#ff4500] dark:hover:text-[#ff6b35] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {resetLoading ? 'جاري الإرسال...' : 'نسيت كلمة المرور؟'}
                </button>
              </div>

              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  dir="ltr"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isBusy}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 pr-4 pl-11 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-800 focus:border-[#ff4500] focus:outline-none focus:ring-2 focus:ring-[#ff4500]/15 transition-all disabled:opacity-60"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'}
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-[#ff4500] dark:hover:text-slate-200 transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {!hideNotify && (
              <label
                htmlFor="notify-consent"
                className="flex items-start gap-2.5 rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-slate-50/80 dark:bg-slate-800/40 px-3.5 py-2.5 cursor-pointer select-none"
              >
                <input
                  type="checkbox"
                  id="notify-consent"
                  checked={notifyConsent}
                  onChange={(e) => setNotifyConsent(e.target.checked)}
                  disabled={isBusy}
                  className="mt-0.5 h-4 w-4 shrink-0 rounded accent-[#ff4500] cursor-pointer"
                />
                <span className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-300 leading-relaxed">
                  أرغب في تلقّي إشعار بالبريد الإلكتروني عند فتح منحة دراسية جديدة
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={isBusy}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-[#ff4500] hover:bg-[#e63e00] active:scale-[0.99] px-5 py-3.5 text-sm sm:text-base font-bold text-white shadow-[0_4px_14px_rgba(255,69,0,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff4500] focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {loading && <Loader2 size={18} className="animate-spin" />}
              <span>{loading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}</span>
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
