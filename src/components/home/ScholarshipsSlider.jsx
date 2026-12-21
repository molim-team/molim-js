"use client";

import { useState, useMemo } from 'react';
import Link from 'next/link';
import AuthModal from '@/components/AuthModal';
import {
  Heart,
  GraduationCap,
  Calendar,
  AlertTriangle,
  ArrowLeft,
  ExternalLink,
  Share2,
  Check,
} from 'lucide-react';
import { useFavorites } from '@/lib/context/FavoritesContext';
import { getIsOpen, getDaysLeft, isFullyFunded } from '@/lib/scholarshipUtils';
import { shareScholarshipItem } from '@/lib/scholarshipShare';

function getCountdown(deadline) {
  const diff = getDaysLeft(deadline);
  if (diff === null || diff < 0) return null;
  if (diff === 0) return { text: 'آخر يوم للتقديم', urgent: true };

  let daysText;
  if (diff === 1) daysText = 'يوم واحد';
  else if (diff === 2) daysText = 'يومان';
  else if (diff >= 3 && diff <= 10) daysText = `${diff} أيام`;
  else daysText = `${diff} يوماً`;

  return { text: `باقي ${daysText}`, urgent: diff <= 7 };
}

function CompactScholarshipCard({ s, active, copied, onFavClick, onShareClick }) {
  const cd = getCountdown(s.deadline);

  return (
    <article className="flex flex-col justify-between rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 p-4 md:p-5 hover:border-slate-300 dark:hover:border-white/20 hover:shadow-md transition-all duration-200">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            {s.flag && (s.flag.startsWith('http') || s.flag.includes('/')) ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={s.flag}
                alt={s.country}
                className="w-7 h-5 object-cover rounded shadow-sm shrink-0"
              />
            ) : (
              <span className="text-lg shrink-0">{s.flag || '🌍'}</span>
            )}
            <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
              {s.country}
            </span>
          </div>

          <button
            type="button"
            onClick={onFavClick}
            aria-label={active ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
            className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <Heart
              size={18}
              color={active ? '#ff4500' : '#94a3b8'}
              fill={active ? '#ff4500' : 'transparent'}
            />
          </button>
        </div>

        <h3 className="text-base font-bold text-slate-900 dark:text-white leading-snug mb-3 line-clamp-2">
          {s.name}
        </h3>

        <div className="flex flex-wrap items-center gap-2 mb-4">
          {s.degree && (
            <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
              <GraduationCap size={13} className="text-[#ff4500] shrink-0" />
              <span className="truncate max-w-[160px]">{s.degree}</span>
            </span>
          )}

          {cd ? (
            <span
              className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg ${
                cd.urgent
                  ? 'bg-red-500/10 text-red-600 dark:text-red-400'
                  : 'bg-[#ff4500]/10 text-[#ff4500]'
              }`}
            >
              {cd.urgent ? <AlertTriangle size={12} /> : <Calendar size={12} />}
              <span>{cd.text}</span>
            </span>
          ) : (
            s.deadline && (
              <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <Calendar size={12} />
                <span>{s.deadline}</span>
              </span>
            )
          )}
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 dark:border-white/10 flex items-center gap-2">
        <Link
          href={`/scholarship/${s.id}`}
          prefetch={false}
          className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#0f1f3d] dark:bg-[#ff4500] hover:bg-[#1a3a6e] dark:hover:bg-[#e03d00] text-white text-xs font-bold transition-colors"
        >
          <span>التفاصيل</span>
          <ArrowLeft size={13} />
        </Link>
        {s.link && (
          <a
            href={s.link}
            target="_blank"
            rel="noreferrer"
            aria-label={`الموقع الرسمي لمنحة ${s.name}`}
            className="p-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-[#ff4500] hover:text-[#ff4500] transition-colors"
          >
            <ExternalLink size={15} />
          </a>
        )}
        <button
          type="button"
          onClick={onShareClick}
          aria-label={copied ? 'تم نسخ تفاصيل المنحة' : `مشاركة منحة ${s.name}`}
          title={copied ? 'تم نسخ تفاصيل المنحة!' : 'مشاركة'}
          className="p-2 rounded-xl border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300 hover:border-[#ff4500] hover:text-[#ff4500] transition-colors cursor-pointer"
        >
          {copied ? <Check size={15} className="text-emerald-600" /> : <Share2 size={15} />}
        </button>
      </div>
    </article>
  );
}

export default function ScholarshipsSlider({ scholarships }) {
  const { favorites, toggleFav: favToggle, user } = useFavorites();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [activeTab, setActiveTab] = useState('closing');
  const [copiedId, setCopiedId] = useState(null);

  const openScholarships = useMemo(
    () => scholarships.filter((s) => getIsOpen(s)),
    [scholarships]
  );

  const closingSoon = useMemo(() => {
    return openScholarships
      .map((s) => ({ s, days: getDaysLeft(s.deadline) }))
      .filter((item) => item.days !== null && item.days >= 0)
      .sort((a, b) => a.days - b.days)
      .slice(0, 6)
      .map((item) => item.s);
  }, [openScholarships]);

  const latestFunded = useMemo(() => {
    return openScholarships.filter((s) => isFullyFunded(s)).slice(0, 6);
  }, [openScholarships]);

  const displayedList = activeTab === 'closing' ? closingSoon : latestFunded;
  const viewAllHref =
    activeTab === 'closing'
      ? '/scholarships?filter=closing-soon'
      : '/scholarships?filter=full';

  const handleFav = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    const success = await favToggle(id);
    if (!success) setShowAuthModal(true);
  };

  const handleShare = async (e, scholarship) => {
    e.preventDefault();
    e.stopPropagation();
    const result = await shareScholarshipItem(scholarship);
    if (result.ok && result.method === 'copy') {
      setCopiedId(String(scholarship.id));
      setTimeout(() => {
        setCopiedId((prev) => (prev === String(scholarship.id) ? null : prev));
      }, 2500);
    }
  };

  if (openScholarships.length === 0) return null;

  return (
    <>
      <section id="available-scholarships" className="my-10">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white">
              المنح المفتوحة
            </h2>

            <div
              role="tablist"
              aria-label="تصفية المنح المفتوحة"
              className="inline-flex items-center p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-white/10"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'closing'}
                onClick={() => setActiveTab('closing')}
                className={`px-3.5 py-1.5 rounded-lg text-xs md:text-sm font-bold transition-colors cursor-pointer ${
                  activeTab === 'closing'
                    ? 'bg-white dark:bg-[#0f172a] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                تنتهي قريباً
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'funded'}
                onClick={() => setActiveTab('funded')}
                className={`px-3.5 py-1.5 rounded-lg text-xs md:text-sm font-bold transition-colors cursor-pointer ${
                  activeTab === 'funded'
                    ? 'bg-white dark:bg-[#0f172a] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                ممولة بالكامل
              </button>
            </div>
          </div>

          <Link
            href={viewAllHref}
            className="inline-flex items-center gap-1.5 text-sm font-bold text-[#ff4500] hover:underline"
          >
            <span>عرض الكل</span>
            <ArrowLeft size={16} />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {displayedList.map((s) => (
            <CompactScholarshipCard
              key={s.id}
              s={s}
              active={favorites.includes(String(s.id))}
              copied={copiedId === String(s.id)}
              onFavClick={(e) => handleFav(e, s.id)}
              onShareClick={(e) => handleShare(e, s)}
            />
          ))}
        </div>

        <div className="text-center mt-6">
          <Link
            href="/scholarships"
            className="inline-flex items-center justify-center gap-2 px-7 py-3 rounded-xl bg-[#ff4500] hover:bg-[#e03d00] text-white font-bold text-sm md:text-base transition-colors"
          >
            <span>تصفح جميع المنح</span>
            <ArrowLeft size={17} />
          </Link>
        </div>
      </section>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </>
  );
}
