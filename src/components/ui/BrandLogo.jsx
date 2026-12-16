import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

/**
 * شعار مُلم.
 * - الأصل public/images/logo-mark.png (مقصوص بدون هوامش شفافة).
 * - logo-mark-white.png نسخة بيضاء بالكامل للاستخدام فوق الخلفية الكحلية.
 * - onDark: استخدمها عندما يكون الشعار فوق شريط كحلي (حالة أعلى الصفحة).
 */
export default function BrandLogo({
  href = '/',
  onClick,
  priority = false,
  size = 'header',
  onDark = false,
  className = '',
}) {
  const sizeClass =
    size === 'footer' ? 'molim-brand-logo--footer' : 'molim-brand-logo--header';

  const logoImage = (
    <Image
      src={onDark ? '/images/logo-mark-white.png' : '/images/logo-mark.png'}
      alt="مُلم"
      width={242}
      height={162}
      priority={priority}
      className={`molim-brand-logo ${sizeClass} ${className}`.trim()}
    />
  );

  if (!href) {
    return (
      <span className="molim-brand-logo-wrap" translate="no">
        {logoImage}
      </span>
    );
  }

  return (
    <Link
      href={href}
      onClick={onClick}
      className="molim-brand-logo-wrap"
      aria-label="مُلم - الصفحة الرئيسية"
      translate="no"
    >
      {logoImage}
    </Link>
  );
}
