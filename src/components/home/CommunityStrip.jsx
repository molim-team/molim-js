"use client";

import Link from 'next/link';
import {
  Send,
  CirclePlay,
  MessageCircle,
  ArrowLeft,
  Compass,
  HelpCircle,
  Mail,
} from 'lucide-react';

const CHANNELS = [
  {
    id: 'telegram',
    title: 'مُلم للمنح الدراسية',
    desc: 'تنبيهات يومية بالمنح الجديدة ومساعدة مباشرة من الفريق ولمام',
    cta: 'انضم الآن',
    icon: Send,
    href: 'https://t.me/Molim_Grants',
    tone: 'tg',
  },
  {
    id: 'youtube',
    title: 'قناة اليوتيوب',
    desc: 'شروحات مصوّرة لآلية التقديم وكتابة ملفك بأحترافية',
    cta: 'اشترك في القناة',
    icon: CirclePlay,
    href: 'https://youtube.com/@molim_team',
    tone: 'yt',
  },
  {
    id: 'whatsapp',
    title: 'قناة الواتساب',
    desc: 'ملخصات سريعة لأهم المنح المفتوحة تصلك على الجوال',
    cta: 'تابع القناة',
    icon: MessageCircle,
    href: 'https://whatsapp.com/channel/0029VbCfp9oIHphC6stwib02',
    tone: 'wa',
  },
];

const QUICK_LINKS = [
  { title: 'عن مُلم', desc: 'قصتنا ورسالتنا والأقسام الـ 12', icon: Compass, href: '/about' },
  { title: 'الأسئلة الشائعة', desc: 'إجابات لأكثر الأسئلة تكراراً', icon: HelpCircle, href: '/faq' },
  { title: 'تواصل معنا', desc: 'قنوات الدعم والبريد الرسمي', icon: Mail, href: '/contact' },
  { title: 'مجتمع مُلم', desc: 'نقاشات وتجارب الطلاب', icon: MessageCircle, href: '/community' },
];

export default function CommunityStrip() {
  return (
    <section className="community-strip" aria-label="مجتمع مُلم وقنواته">
      <div className="community-strip__head">
        <div>
          <span className="community-strip__eyebrow">مجتمع مُلم</span>
          <h2 className="community-strip__title">لا تخوض رحلتك وحدك</h2>
          <p className="community-strip__desc">
            آلاف الطلاب يتابعون المنح ويسألون ويشاركون تجاربهم — اختر القناة الأقرب لك.
          </p>
        </div>
        <Link href="/community" className="community-strip__more">
          <span>تعرّف على المجتمع كامل</span>
          <ArrowLeft size={15} />
        </Link>
      </div>

      <div className="community-strip__channels">
        {CHANNELS.map((ch) => {
          const Icon = ch.icon;
          return (
            <a
              key={ch.id}
              href={ch.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`community-channel community-channel--${ch.tone}`}
            >
              <span className="community-channel__icon">
                <Icon size={20} />
              </span>
              <span className="community-channel__body">
                <span className="community-channel__title">{ch.title}</span>
                <span className="community-channel__desc">{ch.desc}</span>
              </span>
              <span className="community-channel__cta">
                <span>{ch.cta}</span>
                <ArrowLeft size={13} />
              </span>
            </a>
          );
        })}
      </div>

      <div className="community-strip__links">
        {QUICK_LINKS.map((link) => {
          const Icon = link.icon;
          return (
            <Link key={link.title} href={link.href} className="community-link">
              <Icon size={16} className="community-link__icon" />
              <span className="community-link__text">
                <span className="community-link__title">{link.title}</span>
                <span className="community-link__desc">{link.desc}</span>
              </span>
              <ArrowLeft size={14} className="community-link__arrow" />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
