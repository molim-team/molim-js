'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import BrandLogo from './ui/BrandLogo';
import { ArrowUpRight } from 'lucide-react';
import { OFFICIAL_EMAILS } from '../data/officialEmails';
import { SOCIAL_LINKS, SocialIcon } from '../data/socialLinks';

const LEARNING_LINKS = [
  { label: 'خطوتك الأولى', href: '/first-steps' },
  { label: 'المنح المفتوحة', href: '/scholarships' },
  { label: 'البرامج التدريبية', href: '/training' },
  { label: 'مكتبة مُلم', href: '/library' },
  { label: 'اكتشف تخصصك', href: '/quiz' },
  { label: 'دليل التخصصات', href: '/majors' },
  { label: 'قصص المقبولين', href: '/stories' },
];

const COMMUNITY_LINKS = [
  { label: 'عن مُلم', href: '/about' },
  { label: 'فريق مُلم التطوعي', href: '/team' },
  { label: 'سفراء مُلم', href: '/ambassadors' },
  { label: 'تطوّع معنا', href: '/molim-apply' },
  { label: 'الشراكات والتعاون', href: '/partnerships' },
  { label: 'مجتمع مُلم', href: '/community' },
  { label: 'شارك وساهم معنا', href: '/contribute' },
];

export default function Footer() {
  const pathname = usePathname() || '';
  const router = useRouter();
  const hqClickCountRef = useRef(0);
  const hqClickTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (hqClickTimerRef.current) {
        clearTimeout(hqClickTimerRef.current);
      }
    };
  }, []);

  const handleCopyrightClick = () => {
    hqClickCountRef.current += 1;
    if (hqClickTimerRef.current) {
      clearTimeout(hqClickTimerRef.current);
    }
    if (hqClickCountRef.current >= 4) {
      hqClickCountRef.current = 0;
      router.push('/hq.molim.a9el');
      return;
    }
    hqClickTimerRef.current = setTimeout(() => {
      hqClickCountRef.current = 0;
    }, 1500);
  };

  if (
    pathname.startsWith('/hq.molim.a9el') ||
    pathname.startsWith('/admin.amr.a9el') ||
    pathname.startsWith('/dashboard.a9el.amr')
  ) {
    return null;
  }

  return (
    <footer className="molim-footer">
      <div className="molim-footer__grid">
        {/* Column 1: عن مُلم */}
        <div className="molim-footer__col">
          <BrandLogo
            href="/"
            size="footer"
            onDark
            onClick={(e) => {
              if (pathname === '/') {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
          />
          <p className="molim-footer__desc">
            منصتك العربية الأولى لاكتشاف المنح الدراسية حول العالم بمعلومات دقيقة وموثوقة في مكان واحد.
          </p>
          <div
            className="flex flex-wrap items-center gap-2 mt-2"
            aria-label="حسابات مُلم على منصات التواصل"
          >
            {SOCIAL_LINKS.map((platform) => (
              <a
                key={platform.id}
                href={platform.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={platform.name}
                title={platform.name}
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-white text-[#0f1f3d] hover:bg-[var(--color-primary)] hover:text-white transition-colors duration-150 no-underline"
              >
                <SocialIcon platform={platform.id} size={15} />
              </a>
            ))}
          </div>
        </div>

        {/* Column 2: الفرص والتعلّم */}
        <div className="molim-footer__col">
          <h4 className="molim-footer__heading">الفرص والتعلّم</h4>
          {LEARNING_LINKS.map((item) => (
            <Link key={item.href} href={item.href} className="molim-footer__link">
              <span>{item.label}</span>
            </Link>
          ))}
        </div>

        {/* Column 3: المبادرة والمجتمع */}
        <div className="molim-footer__col">
          <h4 className="molim-footer__heading">المبادرة والمجتمع</h4>
          {COMMUNITY_LINKS.map((item) => (
            <Link key={item.href} href={item.href} className="molim-footer__link">
              <span>{item.label}</span>
            </Link>
          ))}
        </div>

        {/* Column 4: التواصل والدعم */}
        <div className="molim-footer__col">
          <h4 className="molim-footer__heading">التواصل والدعم</h4>

          <div className="flex flex-col gap-2 pb-3 mb-1 border-b border-white/10">
            {OFFICIAL_EMAILS.map((item) => (
              <a
                key={item.id}
                href={`mailto:${item.email}`}
                className="flex items-center justify-between gap-3 text-xs text-white/90 hover:text-[var(--color-primary)] transition-colors duration-150 no-underline"
              >
                <span className="text-white/60 shrink-0">{item.badge}</span>
                <span className="font-medium truncate" dir="ltr">
                  {item.email}
                </span>
              </a>
            ))}
          </div>

          <a
            href="https://t.me/molim_ContactBot"
            target="_blank"
            rel="noopener noreferrer"
            className="molim-footer__link"
          >
            <span>الدعم الفني — تليجرام</span>
            <ArrowUpRight size={14} aria-hidden="true" className="shrink-0 opacity-70" />
          </a>

          <a
            href="https://t.me/molim_team"
            target="_blank"
            rel="noopener noreferrer"
            className="molim-footer__link"
          >
            <span>قناة مُلِم للمنح الدراسية — تليجرام</span>
            <ArrowUpRight size={14} aria-hidden="true" className="shrink-0 opacity-70" />
          </a>

          <a
            href="https://t.me/molim_grants"
            target="_blank"
            rel="noopener noreferrer"
            className="molim-footer__link"
          >
            <span>جروب مُلِم للمنح الدراسية — تليجرام</span>
            <ArrowUpRight size={14} aria-hidden="true" className="shrink-0 opacity-70" />
          </a>

          <Link href="/contact" className="molim-footer__link">
            <span>جميع قنوات التواصل</span>
          </Link>
        </div>
      </div>

      <div className="molim-footer__bottom">
        <p
          className="molim-footer__bottom-text select-none"
          onClick={handleCopyrightClick}
        >
          مُلم © 2026 | جميع الحقوق محفوظة
        </p>
        <span className="hidden sm:inline text-white/20" aria-hidden="true">
          •
        </span>
        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link href="/faq" className="molim-footer__bottom-link">
            الأسئلة الشائعة
          </Link>
          <span className="text-white/20" aria-hidden="true">
            •
          </span>
          <Link href="/privacy" className="molim-footer__bottom-link">
            سياسة الخصوصية
          </Link>
          <span className="text-white/20" aria-hidden="true">
            •
          </span>
          <Link href="/verify" className="molim-footer__bottom-link">
            التحقق من الشهادة
          </Link>
        </div>
      </div>
    </footer>
  );
}
