'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Award,
  BookOpen,
  Building2,
  ExternalLink,
  Globe2,
  GraduationCap,
  HandHeart,
  Inbox,
  KeyRound,
  LayoutDashboard,
  Layers,
  LogOut,
  Megaphone,
  Menu,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { hasSectionAccess, masterFetch, MasterUser, SECTION_LABELS } from './components/apiClient';
import OverviewTab from './components/OverviewTab';
import ScholarshipsTab, { ScholarshipItem } from './components/ScholarshipsTab';
import LibraryTab, { LibraryData, LibraryGuide } from './components/LibraryTab';
import MajorsTab, { MajorEntry } from './components/MajorsTab';
import TrainingTab, { TrainingData } from './components/TrainingTab';
import PartnershipsTab, { PartnershipRequest } from './components/PartnershipsTab';
import ApplicationsTab, { AmbassadorRecord, VolunteerRecord } from './components/ApplicationsTab';
import InboxTab, { ContributeItem } from './components/InboxTab';
import BroadcastsTab, { BroadcastPrefill } from './components/BroadcastsTab';
import CertificatesTab, { CertRecord } from './components/CertificatesTab';
import AccessTab from './components/AccessTab';

const TOKEN_KEY = 'molim_master_hq_token';
const USER_KEY = 'molim_master_hq_user';

const NAV_ITEMS = [
  { key: 'overview', label: SECTION_LABELS.overview, icon: LayoutDashboard, group: 'المحتوى الرئيسي' },
  { key: 'scholarships', label: SECTION_LABELS.scholarships, icon: GraduationCap, group: 'المحتوى الرئيسي' },
  { key: 'library', label: SECTION_LABELS.library, icon: BookOpen, group: 'المحتوى الرئيسي' },
  { key: 'majors', label: SECTION_LABELS.majors, icon: Sparkles, group: 'المحتوى الرئيسي' },
  { key: 'training', label: SECTION_LABELS.training, icon: Layers, group: 'المحتوى الرئيسي' },
  { key: 'partnerships', label: SECTION_LABELS.partnerships, icon: Building2, group: 'التفاعل والعمليات' },
  { key: 'ambassadors', label: SECTION_LABELS.ambassadors, icon: Globe2, group: 'التفاعل والعمليات' },
  { key: 'volunteers', label: SECTION_LABELS.volunteers, icon: HandHeart, group: 'التفاعل والعمليات' },
  { key: 'inbox', label: SECTION_LABELS.inbox, icon: Inbox, group: 'التفاعل والعمليات' },
  { key: 'broadcasts', label: SECTION_LABELS.broadcasts, icon: Megaphone, group: 'التفاعل والعمليات' },
  { key: 'certificates', label: SECTION_LABELS.certificates, icon: Award, group: 'التفاعل والعمليات' },
  { key: 'access', label: SECTION_LABELS.access, icon: KeyRound, group: 'الإدارة والصلاحيات' },
];

export default function MasterHQPage() {
  const [token, setToken] = useState<string>('');
  const [user, setUser] = useState<MasterUser | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Auth form state
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authForm, setAuthForm] = useState({
    name: '',
    email: '',
    password: '',
    accessCode: '',
    inviteCode: '',
  });
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Shell state
  const [activeTab, setActiveTab] = useState('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null);
  const [loadingAll, setLoadingAll] = useState(false);

  // Data stores
  const [scholarships, setScholarships] = useState<{ items: ScholarshipItem[]; sha: string }>({
    items: [],
    sha: '',
  });
  const [library, setLibrary] = useState<{ data: LibraryData; sha: string }>({
    data: { categories: [], guides: [] },
    sha: '',
  });
  const [majors, setMajors] = useState<{ data: Record<string, MajorEntry>; sha: string }>({
    data: {},
    sha: '',
  });
  const [training, setTraining] = useState<{ data: TrainingData; sha: string }>({
    data: { programs: [] },
    sha: '',
  });
  const [partnerships, setPartnerships] = useState<{ data: Record<string, unknown>; sha: string }>({
    data: {},
    sha: '',
  });

  const [contributions, setContributions] = useState<ContributeItem[]>([]);
  const [ambassadors, setAmbassadors] = useState<{ items: AmbassadorRecord[]; tableMissing: boolean }>({
    items: [],
    tableMissing: false,
  });
  const [volunteers, setVolunteers] = useState<{ items: VolunteerRecord[]; tableMissing: boolean }>({
    items: [],
    tableMissing: false,
  });
  const [partnershipRequests, setPartnershipRequests] = useState<PartnershipRequest[]>([]);
  const [certificates, setCertificates] = useState<CertRecord[]>([]);

  // Prefills from Inbox conversions
  const [guidePrefill, setGuidePrefill] = useState<Partial<LibraryGuide> | null>(null);
  const [majorPrefill, setMajorPrefill] = useState<{ id?: string; name?: string; overview?: string } | null>(null);
  const [broadcastPrefill, setBroadcastPrefill] = useState<BroadcastPrefill | null>(null);

  const showToast = useCallback((msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4500);
  }, []);

  const canView = useCallback(
    (sectionKey: string) => {
      if (!user) return false;
      if (sectionKey === 'ambassadors' || sectionKey === 'volunteers') {
        return hasSectionAccess(user.permissions, sectionKey) || hasSectionAccess(user.permissions, 'inbox');
      }
      return hasSectionAccess(user.permissions, sectionKey);
    },
    [user]
  );

  const loadAllData = useCallback(
    async (activeToken: string, currentUser: MasterUser) => {
      setLoadingAll(true);
      const has = (k: string) => hasSectionAccess(currentUser.permissions, k);

      try {
        const jobs: Promise<void>[] = [];

        if (has('scholarships')) {
          jobs.push(
            masterFetch('/api/master-admin/github', activeToken, {
              action: 'fetch',
              fileKey: 'scholarships',
            })
              .then((res) => setScholarships({ items: res.data || [], sha: res.sha || '' }))
              .catch(() => {})
          );
        }

        if (has('library')) {
          jobs.push(
            masterFetch('/api/master-admin/github', activeToken, {
              action: 'fetch',
              fileKey: 'library',
            })
              .then((res) =>
                setLibrary({ data: res.data || { categories: [], guides: [] }, sha: res.sha || '' })
              )
              .catch(() => {})
          );
        }

        if (has('majors')) {
          jobs.push(
            masterFetch('/api/master-admin/github', activeToken, {
              action: 'fetch',
              fileKey: 'majors',
            })
              .then((res) => setMajors({ data: res.data || {}, sha: res.sha || '' }))
              .catch(() => {})
          );
        }

        if (has('training') || has('broadcasts')) {
          jobs.push(
            masterFetch('/api/master-admin/github', activeToken, {
              action: 'fetch',
              fileKey: 'training',
            })
              .then((res) => setTraining({ data: res.data || { programs: [] }, sha: res.sha || '' }))
              .catch(() => {})
          );
        }

        if (has('partnerships')) {
          jobs.push(
            masterFetch('/api/master-admin/github', activeToken, {
              action: 'fetch',
              fileKey: 'partnerships',
            })
              .then((res) => setPartnerships({ data: res.data || {}, sha: res.sha || '' }))
              .catch(() => {})
          );
          jobs.push(
            masterFetch('/api/master-admin/inbox', activeToken, {
              action: 'list-partnerships',
            })
              .then((res) => setPartnershipRequests(res.items || []))
              .catch(() => {})
          );
        }

        if (has('ambassadors') || has('inbox')) {
          jobs.push(
            masterFetch('/api/master-admin/inbox', activeToken, {
              action: 'list-ambassadors',
            })
              .then((res) =>
                setAmbassadors({
                  items: res.items || [],
                  tableMissing: Boolean(res.tableMissing),
                })
              )
              .catch(() => {})
          );
        }

        if (has('volunteers') || has('inbox')) {
          jobs.push(
            masterFetch('/api/master-admin/inbox', activeToken, {
              action: 'list-volunteers',
            })
              .then((res) =>
                setVolunteers({
                  items: res.items || [],
                  tableMissing: Boolean(res.tableMissing),
                })
              )
              .catch(() => {})
          );
        }

        if (has('inbox')) {
          jobs.push(
            masterFetch('/api/master-admin/inbox', activeToken, {
              action: 'list-contributions',
            })
              .then((res) => setContributions(res.items || []))
              .catch(() => {})
          );
        }

        if (has('certificates')) {
          jobs.push(
            masterFetch('/api/master-admin/inbox', activeToken, {
              action: 'list-certificates',
            })
              .then((res) => setCertificates(res.items || []))
              .catch(() => {})
          );
        }

        await Promise.all(jobs);
      } finally {
        setLoadingAll(false);
      }
    },
    []
  );

  const navigateTab = useCallback((nextTab: string) => {
    setActiveTab((prev) => {
      if (prev === nextTab) return prev;
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        if (nextTab === 'overview') {
          url.searchParams.delete('tab');
        } else {
          url.searchParams.set('tab', nextTab);
        }
        window.history.pushState({ tab: nextTab }, '', url.toString());
      }
      return nextTab;
    });
  }, []);

  // Sync activeTab with URL ?tab= and browser Back/Forward buttons
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const readTabFromUrl = () => {
      const param = new URLSearchParams(window.location.search).get('tab');
      return param && SECTION_LABELS[param] ? param : 'overview';
    };

    const initialTab = readTabFromUrl();
    setActiveTab(initialTab);
    window.history.replaceState({ tab: initialTab }, '', window.location.href);

    const onPopState = (e: PopStateEvent) => {
      const next = (e.state && typeof e.state.tab === 'string' && SECTION_LABELS[e.state.tab])
        ? e.state.tab
        : readTabFromUrl();
      setActiveTab(next);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Restore saved session (instant from cache, verified in background)
  useEffect(() => {
    const saved = typeof window !== 'undefined' ? localStorage.getItem(TOKEN_KEY) : null;
    if (!saved) {
      setCheckingSession(false);
      return;
    }

    let hadCachedUser = false;
    try {
      const rawUser = localStorage.getItem(USER_KEY);
      if (rawUser) {
        const parsedUser = JSON.parse(rawUser) as MasterUser;
        if (parsedUser && parsedUser.email) {
          hadCachedUser = true;
          setToken(saved);
          setUser(parsedUser);
          setCheckingSession(false);
          loadAllData(saved, parsedUser);
        }
      }
    } catch {
      localStorage.removeItem(USER_KEY);
    }

    masterFetch('/api/master-admin/auth', saved, { action: 'me' })
      .then((res) => {
        localStorage.setItem(USER_KEY, JSON.stringify(res.user));
        setToken(saved);
        setUser(res.user);
        if (!hadCachedUser) {
          loadAllData(saved, res.user);
        }
      })
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        localStorage.removeItem(USER_KEY);
        setToken('');
        setUser(null);
      })
      .finally(() => setCheckingSession(false));
  }, [loadAllData]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);
    try {
      const payload =
        authMode === 'login'
          ? {
              action: 'login',
              email: authForm.email,
              password: authForm.password,
              accessCode: authForm.accessCode,
            }
          : {
              action: 'register',
              name: authForm.name,
              email: authForm.email,
              password: authForm.password,
              inviteCode: authForm.inviteCode,
            };

      const res = await masterFetch('/api/master-admin/auth', '', payload);
      localStorage.setItem(TOKEN_KEY, res.token);
      localStorage.setItem(USER_KEY, JSON.stringify(res.user));
      setToken(res.token);
      setUser(res.user);
      loadAllData(res.token, res.user);
    } catch (err) {
      setAuthError((err as Error).message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    setToken('');
    setUser(null);
    setAuthForm({ name: '', email: '', password: '', accessCode: '', inviteCode: '' });
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#070b14] text-sm font-semibold" dir="rtl">
        جاري التحقق من الجلسة...
      </div>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-[#070b14] p-4" dir="rtl">
        <div className="w-full max-w-md rounded-3xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 shadow-xl p-6 sm:p-8 space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#ff4500]/10 text-[#ff4500] flex items-center justify-center mx-auto">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
              بوابة الإدارة المركزية — مُلم
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              دخول مخصص ومشفّر للمسؤولين لإدارة كل أقسام المنصة
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-white/5">
            <button
              type="button"
              onClick={() => { setAuthMode('login'); setAuthError(''); }}
              className={`py-2 rounded-lg text-xs font-bold transition ${
                authMode === 'login' ? 'bg-white dark:bg-[#1e293b] shadow-sm text-[#ff4500]' : 'text-slate-500'
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => { setAuthMode('register'); setAuthError(''); }}
              className={`py-2 rounded-lg text-xs font-bold transition ${
                authMode === 'register' ? 'bg-white dark:bg-[#1e293b] shadow-sm text-[#ff4500]' : 'text-slate-500'
              }`}
            >
              تفعيل حساب برمز
            </button>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            {authMode === 'register' && (
              <div>
                <label className="block text-xs font-semibold mb-1">الاسم الكامل</label>
                <input
                  type="text"
                  required
                  value={authForm.name}
                  onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1">البريد الإلكتروني</label>
              <input
                type="email"
                required
                dir="ltr"
                value={authForm.email}
                onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">كلمة المرور</label>
              <input
                type="password"
                required
                dir="ltr"
                value={authForm.password}
                onChange={(e) => setAuthForm({ ...authForm, password: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
              />
            </div>

            {authMode === 'login' ? (
              <div>
                <label className="block text-xs font-semibold mb-1">رمز الدخول السري (إن وُجد)</label>
                <input
                  type="password"
                  dir="ltr"
                  placeholder="اختياري ما لم يُفرض في الإعدادات"
                  value={authForm.accessCode}
                  onChange={(e) => setAuthForm({ ...authForm, accessCode: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                />
              </div>
            ) : (
              <div>
                <label className="block text-xs font-semibold mb-1">رمز الدعوة / التفعيل</label>
                <input
                  type="text"
                  required
                  dir="ltr"
                  placeholder="MOLIM-XXXXXX-XXXX"
                  value={authForm.inviteCode}
                  onChange={(e) => setAuthForm({ ...authForm, inviteCode: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 text-sm"
                />
              </div>
            )}

            {authError && (
              <div className="p-3 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 text-xs font-semibold">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full py-3 rounded-xl bg-[#ff4500] text-white font-bold text-sm disabled:opacity-50"
            >
              {authLoading
                ? 'جاري التحقق...'
                : authMode === 'login'
                ? 'دخول إلى لوحة التحكم'
                : 'إنشاء الحساب والدخول'}
            </button>
          </form>
        </div>
      </main>
    );
  }

  const visibleNav = NAV_ITEMS.filter((item) => canView(item.key));
  const currentTab = canView(activeTab) ? activeTab : (visibleNav[0]?.key || activeTab);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070b14] text-slate-900 dark:text-slate-100 flex flex-col lg:flex-row" dir="rtl">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed bottom-4 left-4 z-50 px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-bold text-white ${
            toast.type === 'error' ? 'bg-rose-600' : 'bg-emerald-600'
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col lg:sticky lg:top-0 lg:h-screen overflow-y-auto bg-white dark:bg-[#0f172a] border-l border-slate-200 dark:border-white/10 p-4 justify-between">
        <div className="space-y-5">
          <div className="px-2 pt-1 pb-3 border-b border-slate-100 dark:border-white/10">
            <h1 className="font-extrabold text-lg text-[#1a3a6e] dark:text-white">مركز تحكم مُلم</h1>
            <p className="text-[11px] text-slate-500 mt-0.5">{user.name} · {user.role}</p>
          </div>

          <nav className="space-y-4">
            {['المحتوى الرئيسي', 'التفاعل والعمليات', 'الإدارة والصلاحيات'].map((groupName) => {
              const groupItems = visibleNav.filter((item) => item.group === groupName);
              if (groupItems.length === 0) return null;
              return (
                <div key={groupName} className="space-y-1">
                  <div className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    {groupName}
                  </div>
                  {groupItems.map((item) => {
                    const Icon = item.icon;
                    const active = currentTab === item.key;
                    return (
                      <button
                        key={item.key}
                        type="button"
                        onClick={() => navigateTab(item.key)}
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition ${
                          active
                            ? 'bg-[#ff4500] text-white shadow-sm'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-100 dark:border-white/10 space-y-1">
          <Link
            href="/"
            className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-white/5 transition"
          >
            <ExternalLink className="w-4 h-4" />
            العودة للموقع الرئيسي
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold text-rose-600 hover:bg-rose-500/10 transition"
          >
            <LogOut className="w-4 h-4" />
            تسجيل الخروج
          </button>
        </div>
      </aside>

      {/* Mobile Header + Drawer */}
      <header className="lg:hidden sticky top-0 z-30 bg-white/95 dark:bg-[#0f172a]/95 backdrop-blur border-b border-slate-200 dark:border-white/10 px-4 py-3 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="p-2 rounded-xl bg-slate-100 dark:bg-white/10"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="font-bold text-sm">{SECTION_LABELS[currentTab] || 'مركز تحكم مُلم'}</div>
        <button
          type="button"
          onClick={() => loadAllData(token, user)}
          className="p-2 rounded-xl bg-slate-100 dark:bg-white/10"
        >
          <RefreshCw className={`w-4 h-4 ${loadingAll ? 'animate-spin' : ''}`} />
        </button>
      </header>

      {/* Mobile Quick Scroll Tabs */}
      <div className="lg:hidden flex gap-2 overflow-x-auto px-4 py-2.5 bg-white dark:bg-[#0f172a] border-b border-slate-200 dark:border-white/10">
        {visibleNav.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => navigateTab(item.key)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 ${
              currentTab === item.key
                ? 'bg-[#ff4500] text-white'
                : 'bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-300'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/50 flex">
          <div className="w-72 bg-white dark:bg-[#0f172a] h-full p-4 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/10">
                <div>
                  <div className="font-bold text-sm">{user.name}</div>
                  <div className="text-[11px] text-slate-500">{user.role}</div>
                </div>
                <button type="button" onClick={() => setMobileMenuOpen(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="space-y-1">
                {visibleNav.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        navigateTab(item.key);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold ${
                        currentTab === item.key
                          ? 'bg-[#ff4500] text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-bold text-rose-600"
            >
              <LogOut className="w-4 h-4" />
              تسجيل الخروج
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto space-y-6">
        <div className="hidden lg:flex items-center justify-between">
          <h2 className="text-2xl font-extrabold">{SECTION_LABELS[currentTab]}</h2>
          <button
            type="button"
            onClick={() => loadAllData(token, user)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 text-xs font-semibold"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingAll ? 'animate-spin' : ''}`} />
            تحديث البيانات
          </button>
        </div>

        {currentTab === 'overview' && (
          <OverviewTab
            counts={{
              scholarships: scholarships.items.length,
              guides: library.data.guides?.length || 0,
              majors: Object.keys(majors.data || {}).length,
              trainingPrograms: training.data.programs?.length || 0,
              pendingInbox: contributions.filter((c) => c.status === 'pending').length,
              pendingPartnerships: partnershipRequests.filter((p) => p.status === 'pending').length,
              certificates: certificates.length,
            }}
            permissions={user.permissions}
            onNavigate={(tab) => navigateTab(tab)}
            userName={user.name}
            userRole={user.role}
          />
        )}

        {currentTab === 'scholarships' && (
          <ScholarshipsTab
            token={token}
            permissions={user.permissions}
            items={scholarships.items}
            sha={scholarships.sha}
            onUpdated={(items, newSha) => setScholarships({ items, sha: newSha })}
            onNotify={showToast}
          />
        )}

        {currentTab === 'library' && (
          <LibraryTab
            token={token}
            permissions={user.permissions}
            data={library.data}
            sha={library.sha}
            prefill={guidePrefill}
            onClearPrefill={() => setGuidePrefill(null)}
            onUpdated={(data, newSha) => setLibrary({ data, sha: newSha })}
            onNotify={showToast}
          />
        )}

        {currentTab === 'majors' && (
          <MajorsTab
            token={token}
            permissions={user.permissions}
            data={majors.data}
            sha={majors.sha}
            prefill={majorPrefill}
            onClearPrefill={() => setMajorPrefill(null)}
            onUpdated={(data, newSha) => setMajors({ data, sha: newSha })}
            onNotify={showToast}
          />
        )}

        {currentTab === 'training' && (
          <TrainingTab
            token={token}
            permissions={user.permissions}
            data={training.data}
            sha={training.sha}
            contributorRequests={contributions.filter((c) => c.type === 'training_contributor')}
            onRefreshContributors={() =>
              masterFetch('/api/master-admin/inbox', token, { action: 'list-contributions' })
                .then((r) => setContributions(r.items || []))
                .catch(() => {})
            }
            onEmailRegistrations={
              canView('broadcasts')
                ? (programId) => {
                    setBroadcastPrefill({
                      audience: 'training_program',
                      programId: programId || 'all',
                      templateId: 'training',
                    });
                    navigateTab('broadcasts');
                  }
                : undefined
            }
            onUpdated={(data, newSha) => setTraining({ data, sha: newSha })}
            onNotify={showToast}
          />
        )}

        {currentTab === 'partnerships' && (
          <PartnershipsTab
            token={token}
            permissions={user.permissions}
            data={partnerships.data}
            sha={partnerships.sha}
            requests={partnershipRequests}
            onUpdated={(data, newSha) => setPartnerships({ data, sha: newSha })}
            onRefreshRequests={() =>
              masterFetch('/api/master-admin/inbox', token, { action: 'list-partnerships' })
                .then((r) => setPartnershipRequests(r.items || []))
                .catch(() => {})
            }
            onNotify={showToast}
          />
        )}

        {currentTab === 'ambassadors' && (
          <ApplicationsTab
            mode="ambassadors"
            token={token}
            permissions={user.permissions}
            items={ambassadors.items}
            tableMissing={ambassadors.tableMissing}
            onRefresh={() =>
              masterFetch('/api/master-admin/inbox', token, { action: 'list-ambassadors' })
                .then((r) =>
                  setAmbassadors({ items: r.items || [], tableMissing: Boolean(r.tableMissing) })
                )
                .catch(() => {})
            }
            onNotify={showToast}
          />
        )}

        {currentTab === 'volunteers' && (
          <ApplicationsTab
            mode="volunteers"
            token={token}
            permissions={user.permissions}
            items={volunteers.items}
            tableMissing={volunteers.tableMissing}
            onRefresh={() =>
              masterFetch('/api/master-admin/inbox', token, { action: 'list-volunteers' })
                .then((r) =>
                  setVolunteers({ items: r.items || [], tableMissing: Boolean(r.tableMissing) })
                )
                .catch(() => {})
            }
            onNotify={showToast}
          />
        )}

        {currentTab === 'inbox' && (
          <InboxTab
            token={token}
            permissions={user.permissions}
            items={contributions}
            onRefresh={() =>
              masterFetch('/api/master-admin/inbox', token, { action: 'list-contributions' })
                .then((r) => setContributions(r.items || []))
                .catch(() => {})
            }
            onConvertToGuide={(item) => {
              setGuidePrefill({
                id: `guide-${Date.now()}`,
                title: item.title,
                description: item.details,
                tag: item.category || 'مقترح',
                available: false,
              });
              navigateTab('library');
            }}
            onConvertToMajor={(item) => {
              setMajorPrefill({
                id: `major_${Date.now()}`,
                name: item.title,
                overview: item.details,
              });
              navigateTab('majors');
            }}
            onNotify={showToast}
          />
        )}

        {currentTab === 'broadcasts' && (
          <BroadcastsTab
            token={token}
            permissions={user.permissions}
            defaultTestEmail={user.email}
            trainingPrograms={(training.data.programs || []).map((p) => ({
              id: p.id,
              title: p.title,
            }))}
            prefill={broadcastPrefill}
            onClearPrefill={() => setBroadcastPrefill(null)}
            onNotify={showToast}
          />
        )}

        {currentTab === 'certificates' && (
          <CertificatesTab
            token={token}
            permissions={user.permissions}
            records={certificates}
            onRefresh={() =>
              masterFetch('/api/master-admin/inbox', token, { action: 'list-certificates' })
                .then((r) => setCertificates(r.items || []))
                .catch(() => {})
            }
            onNotify={showToast}
          />
        )}

        {currentTab === 'access' && (
          <AccessTab token={token} permissions={user.permissions} onNotify={showToast} />
        )}
      </main>
    </div>
  );
}
