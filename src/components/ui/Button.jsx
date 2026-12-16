'use client';

import React from 'react';
import Link from 'next/link';

const VARIANT_CLASSES = {
  primary:   'molim-btn-primary',
  secondary: 'molim-btn-secondary',
  outline:   'molim-btn-outline',
  ghost:     'molim-btn-ghost',
};

const SIZE_CLASSES = {
  sm: 'molim-btn-sm',
  md: 'molim-btn-md',
  lg: 'molim-btn-lg',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  href,
  external = false,
  onClick,
  className = '',
  type = 'button',
  ...props
}) {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClass = SIZE_CLASSES[size] || SIZE_CLASSES.md;
  const composedClass = `molim-btn ${variantClass} ${sizeClass} ${className}`.trim();

  if (href) {
    const isExternal = external || href.startsWith('http') || href.startsWith('mailto:');
    if (isExternal) {
      return (
        <a
          href={href}
          className={composedClass}
          target={external ? '_blank' : undefined}
          rel={external ? 'noopener noreferrer' : undefined}
          onClick={onClick}
          {...props}
        >
          {children}
        </a>
      );
    }
    return (
      <Link href={href} className={composedClass} onClick={onClick} {...props}>
        {children}
      </Link>
    );
  }

  return (
    <button type={type} className={composedClass} onClick={onClick} {...props}>
      {children}
    </button>
  );
}
