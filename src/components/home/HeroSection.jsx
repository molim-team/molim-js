"use client";

import { useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Search, ArrowLeft, Clock, Pause, Play } from 'lucide-react';
import { formatDaysLeft } from '@/lib/scholarshipUtils';

const QUICK_FILTERS = [
  { label: 'ممولة بالكامل', href: '/scholarships?filter=full' },
  { label: 'بدون آيلتس', href: '/scholarships?filter=no-ielts' },
  { label: 'بكالوريوس', href: '/scholarships?degree=bachelor' },
  { label: 'ماجستير', href: '/scholarships?degree=master' },
];

export default function HeroSection({ closingSoon = [] }) {
  const [query, setQuery] = useState('');
  const [isPaused, setIsPaused] = useState(false);
  const videoRef = useRef(null);
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/scholarships?q=${encodeURIComponent(trimmed)}` : '/scholarships');
  };

  const toggleVideo = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      video.play().catch(() => {});
      setIsPaused(false);
    } else {
      video.pause();
      setIsPaused(true);
    }
  };

  return (
    <section
      className="hero-panel hero-panel--video"
      aria-label="بوابة البحث عن المنح الدراسية"
    >
      {/* فيديو الخلفية بهوية مُلم الكحلية */}
      <div className="hero-panel__media" aria-hidden="true">
        <video
          ref={videoRef}
          src="/videos/hero-video.mp4"
          poster="/images/hero-bg.jpg"
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
        />
      </div>
      <div className="hero-panel__glow hero-panel__glow--start" aria-hidden="true" />
      <div className="hero-panel__glow hero-panel__glow--end" aria-hidden="true" />

      <div className="hero-panel__inner">
        <div className="hero-panel__content">
          <h1 className="hero-panel__title">
            <span className="hero-title__line">منحك القادمة تبدأ</span>
            <span className="hero-title__line">
              من <span className="hero-title__accent">هنا</span>
            </span>
          </h1>

          <p className="hero-panel__subtitle">
            منح دراسية موثّقة حول العالم، وأدلة مجانية تجهّزك للقبول.
          </p>

          {/* شريط البحث */}
          <form onSubmit={handleSubmit} className="hero-search" role="search" aria-label="ابحث عن منحة دراسية">
            <Search size={19} className="hero-search__icon" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث باسم المنحة، الدولة، أو التخصص..."
              className="hero-search__input"
              aria-label="كلمة البحث"
            />
            <button type="submit" className="hero-search__btn">
              <span>ابحث</span>
              <ArrowLeft size={16} />
            </button>
          </form>

          <div className="hero-panel__filters">
            {QUICK_FILTERS.map((item) => (
              <Link key={item.href} href={item.href} className="hero-chip">
                {item.label}
              </Link>
            ))}
          </div>
        </div>

        {/* بطاقة "تنتهي قريباً" الحيّة */}
        {closingSoon.length > 0 && (
          <aside className="hero-soon" aria-label="منح تنتهي قريباً">
            <div className="hero-soon__head">
              <span className="hero-soon__badge">
                <Clock size={14} />
                <span>تنتهي قريباً</span>
              </span>
              <Link href="/scholarships?filter=closing-soon" className="hero-soon__all">
                <span>عرض الكل</span>
                <ArrowLeft size={13} />
              </Link>
            </div>

            <ul className="hero-soon__list">
              {closingSoon.map(({ s, days }) => (
                <li key={s.id}>
                  <Link href={`/scholarship/${s.id}`} className="hero-soon__item">
                    <span className="hero-soon__flag" aria-hidden="true">
                      {s.flag && (s.flag.startsWith('http') || s.flag.includes('/')) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={s.flag} alt="" className="hero-soon__flag-img" />
                      ) : (
                        <span>{s.flag || '🌍'}</span>
                      )}
                    </span>
                    <span className="hero-soon__body">
                      <span className="hero-soon__name">{s.name}</span>
                      <span className="hero-soon__meta">
                        {s.country}
                        {s.degree ? ` · ${String(s.degree).split(/[،,]/)[0].trim()}` : ''}
                      </span>
                    </span>
                    <span
                      className={`hero-soon__days ${days <= 7 ? 'hero-soon__days--urgent' : ''}`}
                    >
                      {formatDaysLeft(days)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>

      <button
        type="button"
        onClick={toggleVideo}
        aria-label={isPaused ? 'تشغيل فيديو الخلفية' : 'إيقاف فيديو الخلفية'}
        title={isPaused ? 'تشغيل الفيديو' : 'إيقاف الفيديو'}
        className="hero-panel__video-toggle"
      >
        {isPaused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </section>
  );
}
