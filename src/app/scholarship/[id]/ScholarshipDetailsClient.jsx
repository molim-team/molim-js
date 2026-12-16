'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowLeft,
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Gift,
  Globe,
  GraduationCap,
  Heart,
  Hourglass,
  Info,
  Languages,
  MapPin,
  MessageCircle,
  Send,
  Share2,
  Sparkles,
  Users,
  XCircle,
} from 'lucide-react';
import { useFavorites } from '@/lib/context/FavoritesContext.js';
import AuthModal from '@/components/AuthModal';
import ScholarshipCard from '@/components/scholarships/ScholarshipCard';
import {
  getIsOpen,
  getDaysLeft,
  isFullyFunded,
  isNoIelts,
  isClosingSoon,
  formatDaysLeft,
} from '@/lib/scholarshipUtils';

function CountryFlag({ flag, country }) {
  if (flag && (flag.startsWith('http') || flag.includes('/'))) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={flag} alt={country || ''} className="scd-hero__flag" />
    );
  }
  return (
    <span className="scd-hero__flag-emoji" aria-hidden="true">
      {flag || '🌍'}
    </span>
  );
}

export default function ScholarshipDetailsClient({ scholarship: s, related = [] }) {
  const { user, favorites, toggleFavorite } = useFavorites();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [copied, setCopied] = useState(false);

  const isFav = favorites.includes(String(s.id));
  const isOpen = getIsOpen(s);
  const days = getDaysLeft(s.deadline);
  const fullyFunded = isFullyFunded(s);
  const noIelts = isNoIelts(s);
  const closingSoon = isClosingSoon(s);

  const handleFavorite = () => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }
    toggleFavorite(s.id);
  };

  const handleShare = async () => {
    const cleanUrl = `${window.location.origin}/scholarship/${s.id}`;
    const text = `🎓 ${s.name}\n🌍 الدولة: ${s.country || 'دولية'}\n⏰ آخر موعد: ${s.deadline || 'غير محدد'}\n\n🔗 ${cleanUrl}\nعبر منصة مُلم`;

    try {
      if (navigator.share) {
        await navigator.share({
          title: `مُلم | ${s.name}`,
          text,
          url: cleanUrl,
        });
      } else {
        await navigator.clipboard.writeText(cleanUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // المستخدم ألغى المشاركة
    }
  };

  const hasDocuments =
    s.documents &&
    ((Array.isArray(s.documents.required) && s.documents.required.length > 0) ||
      (Array.isArray(s.documents.optional) && s.documents.optional.length > 0));

  return (
    <div className="sch-page" dir="rtl">
      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />

      <div className="scd-wrap">
        {/* شريط المسار والرجوع */}
        <div className="scd-topbar">
          <nav className="scd-breadcrumb" aria-label="مسار التنقل">
            <Link href="/">الرئيسية</Link>
            <span aria-hidden="true">/</span>
            <Link href="/scholarships">المنح الدراسية</Link>
            <span aria-hidden="true">/</span>
            <span className="scd-breadcrumb__current">{s.name}</span>
          </nav>

          <Link href="/scholarships" className="scd-back">
            <ArrowRight size={15} />
            <span>العودة لجميع المنح</span>
          </Link>
        </div>

        {/* بطاقة الهيرو */}
        <section className="scd-hero">
          <div className="sch-hero__glow sch-hero__glow--start" aria-hidden="true" />
          <div className="sch-hero__glow sch-hero__glow--end" aria-hidden="true" />

          <div className="scd-hero__content">
            <div className="scd-hero__top">
              <div className="scd-hero__country-badge">
                <CountryFlag flag={s.flag} country={s.country} />
                <span>{s.country || 'منحة دولية'}</span>
              </div>

              <div className="scd-hero__chips">
                <span className={`sc-chip ${isOpen ? 'sc-chip--open' : 'sc-chip--closed'}`}>
                  {isOpen ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                  <span>{isOpen ? 'التقديم مفتوح' : 'التقديم مغلق'}</span>
                </span>

                {closingSoon && days !== null && (
                  <span className={`sc-card__countdown ${days <= 7 ? 'is-urgent' : ''}`}>
                    <Hourglass size={13} />
                    <span>{formatDaysLeft(days)}</span>
                  </span>
                )}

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
              </div>
            </div>

            <h1 className="scd-hero__title">{s.name}</h1>
            {s.name_en && <p className="scd-hero__title-en">{s.name_en}</p>}
            {s.description && <p className="scd-hero__desc">{s.description}</p>}

            <div className="scd-hero__actions">
              {s.link && (
                <a
                  href={s.link}
                  target="_blank"
                  rel="noreferrer"
                  className="scd-btn-primary"
                >
                  <Globe size={17} />
                  <span>التقديم عبر الموقع الرسمي</span>
                  <ExternalLink size={15} />
                </a>
              )}

              <button
                type="button"
                onClick={handleFavorite}
                className={`scd-btn-secondary ${isFav ? 'is-active' : ''}`}
                aria-pressed={isFav}
              >
                <Heart size={16} fill={isFav ? 'currentColor' : 'none'} />
                <span>{isFav ? 'في المفضلة' : 'حفظ في المفضلة'}</span>
              </button>

              <button type="button" onClick={handleShare} className="scd-btn-secondary">
                {copied ? <Check size={16} /> : <Share2 size={16} />}
                <span>{copied ? 'تم نسخ الرابط!' : 'مشاركة المنحة'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* المحتوى الرئيسي + الشريط الجانبي */}
        <div className="scd-layout">
          <div className="scd-main">
            {/* المميزات */}
            {Array.isArray(s.benefits) && s.benefits.length > 0 && (
              <section className="scd-card">
                <div className="scd-card__header">
                  <span className="scd-card__icon">
                    <Gift size={18} />
                  </span>
                  <h2 className="scd-card__title">المميزات والتمويل</h2>
                </div>
                <ul className="scd-list">
                  {s.benefits.map((item, i) => (
                    <li key={i} className="scd-list__item">
                      <CheckCircle2 size={16} className="scd-list__bullet scd-list__bullet--success" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* الشروط والمتطلبات */}
            {Array.isArray(s.requirements) && s.requirements.length > 0 && (
              <section className="scd-card">
                <div className="scd-card__header">
                  <span className="scd-card__icon scd-card__icon--navy">
                    <ClipboardCheck size={18} />
                  </span>
                  <h2 className="scd-card__title">الشروط والمتطلبات</h2>
                </div>
                <ul className="scd-list">
                  {s.requirements.map((req, i) => (
                    <li key={i} className="scd-list__item">
                      <CheckCircle2 size={16} className="scd-list__bullet" />
                      <span>{req}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* التخصصات المتاحة */}
            {Array.isArray(s.majors) && s.majors.length > 0 && (
              <section className="scd-card">
                <div className="scd-card__header">
                  <span className="scd-card__icon">
                    <BookOpen size={18} />
                  </span>
                  <h2 className="scd-card__title">التخصصات المتاحة</h2>
                </div>
                {s.majors.length > 1 ? (
                  <div className="scd-tags">
                    {s.majors.map((major, i) => (
                      <span key={i} className="scd-tag">
                        {major}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="scd-notes">{s.majors[0]}</p>
                )}
              </section>
            )}

            {/* الملفات المطلوبة */}
            {hasDocuments && (
              <section className="scd-card">
                <div className="scd-card__header">
                  <span className="scd-card__icon scd-card__icon--navy">
                    <FileText size={18} />
                  </span>
                  <h2 className="scd-card__title">الملفات والمستندات المطلوبة</h2>
                </div>

                {Array.isArray(s.documents.required) && s.documents.required.length > 0 && (
                  <div className="scd-docs-group">
                    <span className="scd-docs-badge scd-docs-badge--required">
                      مستندات إجبارية
                    </span>
                    <ul className="scd-list">
                      {s.documents.required.map((doc, i) => (
                        <li key={i} className="scd-list__item">
                          <CheckCircle2 size={16} className="scd-list__bullet" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {Array.isArray(s.documents.optional) && s.documents.optional.length > 0 && (
                  <div className="scd-docs-group">
                    <span className="scd-docs-badge scd-docs-badge--optional">
                      مستندات اختيارية / إضافية
                    </span>
                    <ul className="scd-list">
                      {s.documents.optional.map((doc, i) => (
                        <li key={i} className="scd-list__item">
                          <CheckCircle2 size={16} className="scd-list__bullet scd-list__bullet--success" />
                          <span>{doc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>
            )}

            {/* ملاحظات وتفاصيل إضافية */}
            {s.notes && (
              <section className="scd-card">
                <div className="scd-card__header">
                  <span className="scd-card__icon">
                    <Info size={18} />
                  </span>
                  <h2 className="scd-card__title">ملاحظات وتفاصيل إضافية</h2>
                </div>
                <p className="scd-notes">{s.notes}</p>
              </section>
            )}

            {/* أقسام إضافية إن وجدت */}
            {Array.isArray(s.extraSections) &&
              s.extraSections.map((sec, idx) => (
                <section key={idx} className="scd-card">
                  <div className="scd-card__header">
                    <span className="scd-card__icon scd-card__icon--navy">
                      <Info size={18} />
                    </span>
                    <h2 className="scd-card__title">{sec.title}</h2>
                  </div>
                  {sec.type === 'list' && Array.isArray(sec.items) && sec.items.length > 0 ? (
                    <ul className="scd-list">
                      {sec.items.map((item, i) => (
                        <li key={i} className="scd-list__item">
                          <CheckCircle2 size={16} className="scd-list__bullet" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="scd-notes">
                      {sec.content || (Array.isArray(sec.items) ? sec.items.join('\n') : '')}
                    </p>
                  )}
                </section>
              ))}
          </div>

          {/* الشريط الجانبي */}
          <aside className="scd-sidebar">
            {/* بطاقة المعلومات العامة */}
            <section className="scd-card">
              <div className="scd-card__header">
                <span className="scd-card__icon scd-card__icon--navy">
                  <Info size={18} />
                </span>
                <h2 className="scd-card__title">ملخص المنحة</h2>
              </div>

              <ul className="scd-info-list">
                {s.country && (
                  <li className="scd-info-item">
                    <span className="scd-info-item__icon">
                      <MapPin size={15} />
                    </span>
                    <div className="scd-info-item__body">
                      <span className="scd-info-item__label">الدولة</span>
                      <span className="scd-info-item__value">{s.country}</span>
                    </div>
                  </li>
                )}

                {s.degree && (
                  <li className="scd-info-item">
                    <span className="scd-info-item__icon">
                      <GraduationCap size={15} />
                    </span>
                    <div className="scd-info-item__body">
                      <span className="scd-info-item__label">المراحل الدراسية</span>
                      <span className="scd-info-item__value">{s.degree}</span>
                    </div>
                  </li>
                )}

                {s.language && (
                  <li className="scd-info-item">
                    <span className="scd-info-item__icon">
                      <Languages size={15} />
                    </span>
                    <div className="scd-info-item__body">
                      <span className="scd-info-item__label">لغة الدراسة</span>
                      <span className="scd-info-item__value">{s.language}</span>
                    </div>
                  </li>
                )}

                {s.open_date && (
                  <li className="scd-info-item">
                    <span className="scd-info-item__icon">
                      <Calendar size={15} />
                    </span>
                    <div className="scd-info-item__body">
                      <span className="scd-info-item__label">موعد فتح التقديم</span>
                      <span className="scd-info-item__value">{s.open_date}</span>
                    </div>
                  </li>
                )}

                <li className="scd-info-item">
                  <span className="scd-info-item__icon">
                    <Hourglass size={15} />
                  </span>
                  <div className="scd-info-item__body">
                    <span className="scd-info-item__label">آخر موعد للتقديم</span>
                    <span className="scd-info-item__value">{s.deadline || 'غير محدد'}</span>
                  </div>
                </li>
              </ul>
            </section>

            {/* روابط المجتمع والقنوات */}
            {(s.groupLink || s.discussionLink) && (
              <section className="scd-card">
                <div className="scd-card__header">
                  <span className="scd-card__icon">
                    <Users size={18} />
                  </span>
                  <h2 className="scd-card__title">مجتمع المنحة</h2>
                </div>

                <div className="scd-community-links">
                  {s.groupLink && (
                    <a
                      href={s.groupLink}
                      target="_blank"
                      rel="noreferrer"
                      className="scd-community-link"
                    >
                      <span className="scd-community-link__left">
                        <Send size={15} />
                        <span>قناة المنحة</span>
                      </span>
                      <ExternalLink size={14} />
                    </a>
                  )}

                  {s.discussionLink && (
                    <a
                      href={s.discussionLink}
                      target="_blank"
                      rel="noreferrer"
                      className="scd-community-link"
                    >
                      <span className="scd-community-link__left">
                        <MessageCircle size={15} />
                        <span>مجموعة المناقشة</span>
                      </span>
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </section>
            )}

            {/* مساعدة في التقديم */}
            <section className="scd-card scd-card--accent">
              <div className="scd-card__header">
                <span className="scd-card__icon">
                  <Sparkles size={18} />
                </span>
                <h2 className="scd-card__title">تحتاج مساعدة بالتقديم؟</h2>
              </div>
              <p className="scd-notes" style={{ marginBottom: '1rem' }}>
                فريق مُلم يقدر يساعدك في تجهيز ملفك، مراجعة خطاب النية، أو التقديم الاحترافي على المنحة.
              </p>
              <Link href="/services" className="scd-btn-primary" style={{ width: '100%' }}>
                <span>استكشف خدمات التقديم</span>
                <ArrowLeft size={15} />
              </Link>
            </section>
          </aside>
        </div>

        {/* منح ذات صلة */}
        {related.length > 0 && (
          <section className="scd-related">
            <div className="scd-related__head">
              <h2 className="scd-related__title">منح أخرى قد تهمك</h2>
              <Link href="/scholarships" className="scd-related__all">
                <span>تصفح جميع المنح</span>
                <ArrowLeft size={14} />
              </Link>
            </div>
            <div className="sch-grid">
              {related.map((item) => (
                <ScholarshipCard
                  key={item.id}
                  s={item}
                  user={user}
                  favToggle={toggleFavorite}
                  favorites={favorites}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
