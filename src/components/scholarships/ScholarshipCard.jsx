'use client';

import { useState } from 'react';
import Link from 'next/link';
import AuthModal from '@/components/AuthModal';
import {
  Heart,
  MapPin,
  GraduationCap,
  CheckCircle2,
  XCircle,
  Calendar,
  ArrowLeft,
  ExternalLink,
  Share2,
  Award,
  BookOpen,
  Languages,
  Hourglass,
} from 'lucide-react';
import {
  getIsOpen,
  getDaysLeft,
  isFullyFunded,
  isNoIelts,
  isClosingSoon,
  formatDaysLeft,
} from '@/lib/scholarshipUtils';

// قصّ النص بأمان حسب نقاط Unicode حتى لا ينقسم الإيموجي (surrogate pair) ويسبب خطأ Hydration
function truncateSafe(value, max) {
  const chars = Array.from(String(value ?? ''));
  return chars.length > max ? `${chars.slice(0, max).join('')}…` : String(value ?? '');
}

// شعار الدولة: صورة لو كان رابط، وإلا نعرض رمز العلم النصي
function CountryFlag({ flag, country }) {
  if (flag && (flag.startsWith('http') || flag.includes('/'))) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={flag} alt={country || ''} className="sc-card__flag" loading="lazy" />
    );
  }
  return (
    <span className="sc-card__flag-emoji" aria-hidden="true">
      {flag || '🌍'}
    </span>
  );
}

export default function ScholarshipCard({ s, user, favToggle, favorites }) {
  const isFav = favorites.includes(String(s.id));
  const [showAuthModal, setShowAuthModal] = useState(false);

  const isOpen = getIsOpen(s);
  const days = getDaysLeft(s.deadline);
  const fullyFunded = isFullyFunded(s);
  const noIelts = isNoIelts(s);
  const closingSoon = isClosingSoon(s);

  const toggleFavorite = (e) => {
    e.preventDefault();
    if (!user) {
      setShowAuthModal(true);
    } else {
      favToggle(s.id);
    }
  };

  const shareScholarship = async (e) => {
    e.preventDefault();
    const url = `${window.location.origin}/scholarship/${s.id}`;
    const text = `🎓 ${s.name}\nآخر موعد للتقديم: ${s.deadline || 'غير محدد'}\n`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `منحة ${s.name}`, text, url });
      } else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        alert('✅ تم نسخ رابط المنحة!');
      }
    } catch {
      // المستخدم أغلق نافذة المشاركة — ما نحتاج نعمل شيء
    }
  };

  // استخراج أول تخصص للعرض كوسم سريع (بدون النصوص الطويلة)
  const firstMajor = Array.isArray(s.majors) && s.majors.length > 0
    ? String(s.majors[0]).split(/[،,]/)[0].trim()
    : '';

  return (
    <article className={`sc-card ${isOpen ? '' : 'sc-card--closed'}`}>
      <button
        type="button"
        className={`sc-card__fav ${isFav ? 'is-active' : ''}`}
        aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
        aria-pressed={isFav}
        onClick={toggleFavorite}
      >
        <Heart size={18} fill={isFav ? 'currentColor' : 'none'} />
      </button>
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />

      <div className="sc-card__top">
        <CountryFlag flag={s.flag} country={s.country} />
        <div className="sc-card__place">
          <span className="sc-card__country">
            <MapPin size={13} aria-hidden="true" />
            <span>{s.country || 'دولية'}</span>
          </span>
          {s.degree && (
            <span className="sc-card__degree" title={s.degree}>
              <GraduationCap size={13} aria-hidden="true" />
              <span>{truncateSafe(s.degree, 46)}</span>
            </span>
          )}
        </div>
      </div>

      <h3 className="sc-card__title">
        <Link href={`/scholarship/${s.id}`}>{s.name}</Link>
      </h3>

      {s.description && <p className="sc-card__desc">{s.description}</p>}

      <div className="sc-card__chips">
        <span className={`sc-chip ${isOpen ? 'sc-chip--open' : 'sc-chip--closed'}`}>
          {isOpen ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
          <span>{isOpen ? 'التقديم مفتوح' : 'التقديم مغلق'}</span>
        </span>
        {fullyFunded && (
          <span className="sc-chip sc-chip--funded">
            <Award size={13} />
            <span>ممولة بالكامل</span>
          </span>
        )}
        {noIelts && (
          <span className="sc-chip sc-chip--soft">
            <Languages size={13} />
            <span>بدون آيلتس</span>
          </span>
        )}
        {firstMajor && (
          <span className="sc-chip sc-chip--soft" title={firstMajor}>
            <BookOpen size={13} />
            <span>{truncateSafe(firstMajor, 22)}</span>
          </span>
        )}
      </div>

      <div className="sc-card__meta">
        {closingSoon && days !== null ? (
          <span className={`sc-card__countdown ${days <= 7 ? 'is-urgent' : ''}`}>
            <Hourglass size={13} />
            <span>{formatDaysLeft(days)}</span>
          </span>
        ) : (
          <span className="sc-card__meta-row">
            <Calendar size={13} />
            <span>
              آخر موعد للتقديم:
              {' '}
              {s.deadline ? s.deadline : 'غير محدد'}
            </span>
          </span>
        )}
        {s.open_date && isOpen && (
          <span className="sc-card__meta-row sc-card__meta-row--muted">
            <Calendar size={13} />
            <span>يفتح التقديم: {s.open_date}</span>
          </span>
        )}
      </div>

      <div className="sc-card__actions">
        <Link href={`/scholarship/${s.id}`} className="sc-card__details">
          <span>تفاصيل المنحة</span>
          <ArrowLeft size={15} />
        </Link>
        {s.link && (
          <a
            href={s.link}
            target="_blank"
            rel="noreferrer"
            className="sc-card__icon-btn"
            aria-label={`الموقع الرسمي لمنحة ${s.name}`}
            title="الموقع الرسمي"
          >
            <ExternalLink size={16} />
          </a>
        )}
        <button
          type="button"
          className="sc-card__icon-btn"
          onClick={shareScholarship}
          aria-label={`مشاركة منحة ${s.name}`}
          title="مشاركة"
        >
          <Share2 size={16} />
        </button>
      </div>
    </article>
  );
}
