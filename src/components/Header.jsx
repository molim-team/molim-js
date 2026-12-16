'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu, X, LogIn, User } from 'lucide-react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase';
import navConfig from '../data/nav.json';
import BrandLogo from './ui/BrandLogo';
import Button from './ui/Button';

export default function Header() {
  const pathname = usePathname();
  const headerRef = useRef(null);
  const triggerRefs = useRef({});

  const [user, setUser] = useState(null);
  const [megaOpen, setMegaOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState(
    navConfig.sections[0]?.id || 'opportunities'
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  // هل الشريط حالياً فوق (كحلي) وقت فتح القائمة؟ بنستخدمه لتلوين الدرج بنفس لون الشريط
  const [drawerOnDark, setDrawerOnDark] = useState(false);
  const [openMobileAccordions, setOpenMobileAccordions] = useState(() => ({
    [navConfig.sections[0]?.id || 'opportunities']: true,
  }));

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const authHref = user ? '/profile' : navConfig.login.href;
  const authLabel = user
    ? user.displayName?.trim().split(/\s+/)[0] || 'حسابي'
    : navConfig.login.title;

  /* ===== Scroll state (أعلى الصفحة كحلي → بعد النزول أبيض) ===== */
  // الحالة الكحلية تظهر فقط على الصفحة الرئيسية وفي أعلى الصفحة
  const isHome = pathname === '/';
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // عند فتح الـ mega menu، الشريط الرئيسي يبقى كحلياً في حالة "فوق" وأبيض بعد النزول.
  // عند فتح قائمة الجوال على الجوال، الشريط نفسه يفضل بنفس شكله (ما يتغيرش لونه).
  const headerVariant = isHome && !isScrolled ? 'top' : 'scrolled';
  const menuVariant = headerVariant;

  const activeSection =
    navConfig.sections.find((s) => s.id === activeSectionId) ||
    navConfig.sections[0];

  /* ===== Close handlers ===== */
  const closeMegaMenu = useCallback(() => setMegaOpen(false), []);
  const closeAll = useCallback(() => {
    setMegaOpen(false);
    setDrawerOpen(false);
  }, []);

  const handleHomeClick = useCallback(
    (e) => {
      closeAll();
      if (pathname === '/') {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [pathname, closeAll]
  );

  /* ===== Close on outside click / Escape ===== */
  useEffect(() => {
    const onMouseDown = (e) => {
      if (headerRef.current && !headerRef.current.contains(e.target)) {
        setMegaOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (megaOpen) closeMegaMenu();
      if (drawerOpen) setDrawerOpen(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [megaOpen, drawerOpen, closeMegaMenu]);

  /* ===== Lock body scroll when drawer is open ===== */
  useEffect(() => {
    document.body.style.overflow = drawerOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [drawerOpen]);

  /* ===== Handlers ===== */
  // الدرج ياخذ نفس لون الشريط الأبيض (scrolled) أو الكحلي (top) لحظة الفتح
  const toggleDrawer = () => {
    if (!drawerOpen) setDrawerOnDark(headerVariant === 'top');
    setDrawerOpen((v) => !v);
  };

  const handleDesktopSectionClick = (sectionId) => {
    if (megaOpen && activeSectionId === sectionId) {
      setMegaOpen(false);
    } else {
      setActiveSectionId(sectionId);
      setMegaOpen(true);
    }
  };

  const handleSectionListKeyDown = (e, index) => {
    const sections = navConfig.sections;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = sections[(index + 1) % sections.length];
      setActiveSectionId(next.id);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prev = sections[(index - 1 + sections.length) % sections.length];
      setActiveSectionId(prev.id);
    }
  };

  const toggleMobileAccordion = (sectionId) => {
    setOpenMobileAccordions((prev) => ({
      ...prev,
      [sectionId]: !prev[sectionId],
    }));
  };

  if (
    pathname?.startsWith('/hq.molim.a9el') ||
    pathname?.startsWith('/admin.amr.a9el') ||
    pathname?.startsWith('/dashboard.a9el.amr')
  ) {
    return null;
  }

  return (
    <>
      <header
        ref={headerRef}
        className={`molim-header molim-header--${headerVariant}`}
        dir="rtl"
      >
        <div className="molim-header__inner">
          {/* Logo (يمين في RTL) */}
          <BrandLogo
            href="/"
            onClick={handleHomeClick}
            size="header"
            onDark={headerVariant === 'top'}
            priority
          />

          {/* سطح المكتب: روابط رئيسية */}
          <nav
            aria-label="التنقل الرئيسي"
            className="molim-header__nav"
          >
            <Link
              href={navConfig.home.href}
              onClick={handleHomeClick}
              className={`molim-nav-link ${
                pathname === '/' && !megaOpen ? 'molim-nav-link--active' : ''
              }`}
            >
              {navConfig.home.title}
            </Link>

            {navConfig.sections.map((section) => {
              const isSelected = megaOpen && activeSectionId === section.id;
              return (
                <button
                  key={section.id}
                  ref={(el) => {
                    triggerRefs.current[section.id] = el;
                  }}
                  type="button"
                  aria-expanded={isSelected}
                  aria-controls="molim-mega-menu"
                  onClick={() => handleDesktopSectionClick(section.id)}
                  className={`molim-nav-link ${
                    isSelected ? 'molim-nav-link--active' : ''
                  }`}
                >
                  <span>{section.title}</span>
                  <ChevronDown
                    aria-hidden="true"
                    className={`molim-nav-link__chevron ${
                      isSelected ? 'molim-nav-link__chevron--open' : ''
                    }`}
                  />
                </button>
              );
            })}
          </nav>

          {/* سطح المكتب: CTA + Login */}
          <div className="molim-header__actions">
            <Button
              href={navConfig.cta.href}
              variant="primary"
              size="md"
              onClick={closeAll}
            >
              {navConfig.cta.title}
            </Button>

            <Link
              href={authHref}
              onClick={closeAll}
              className={`molim-btn-text ${
                headerVariant === 'top' ? 'molim-btn-text--top' : ''
              }`}
            >
              {user ? (
                <User aria-hidden="true" style={{ width: 16, height: 16 }} />
              ) : (
                <LogIn aria-hidden="true" style={{ width: 16, height: 16 }} />
              )}
              <span>{authLabel}</span>
            </Link>
          </div>

          {/* الجوال: زر القائمة */}
          <button
            type="button"
            aria-label={drawerOpen ? 'إغلاق القائمة' : 'فتح القائمة'}
            aria-expanded={drawerOpen}
            aria-controls="molim-mobile-drawer"
            onClick={toggleDrawer}
            className={`molim-header__menu-btn ${
              headerVariant === 'top' ? 'molim-header__menu-btn--top' : ''
            }`}
          >
            {drawerOpen ? (
              <X aria-hidden="true" style={{ width: 28, height: 28 }} />
            ) : (
              <Menu aria-hidden="true" style={{ width: 28, height: 28 }} />
            )}
          </button>
        </div>

        {/* ===== MEGA MENU (سطح المكتب) ===== */}
        {megaOpen && activeSection && (
          <div
            id="molim-mega-menu"
            role="region"
            aria-label={`قائمة ${activeSection.title}`}
            className={`molim-mega molim-mega--${menuVariant}`}
          >
            <div className="molim-mega__inner">
              {/* قائمة الأقسام (يمين) */}
              <div
                className="molim-mega__sections"
                role="tablist"
                aria-orientation="vertical"
                aria-label="أقسام القائمة"
              >
                {navConfig.sections.map((section, idx) => {
                  const isActive = section.id === activeSection.id;
                  return (
                    <button
                      key={section.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveSectionId(section.id)}
                      onKeyDown={(e) => handleSectionListKeyDown(e, idx)}
                      className={`molim-mega__sections-btn ${
                        isActive ? 'molim-mega__sections-btn--active' : ''
                      }`}
                    >
                      <div className="molim-mega__sections-title">
                        {section.title}
                      </div>
                      {section.description && (
                        <p className="molim-mega__sections-desc">
                          {section.description}
                        </p>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* عناصر القسم المختار (يسار) */}
              <div
                className="molim-mega__items"
                role="tabpanel"
                aria-label={activeSection.title}
              >
                {activeSection.items.map((item) => {
                  if (item.soon) {
                    return (
                      <div
                        key={item.title}
                        aria-disabled="true"
                        className="molim-mega__item molim-mega__item--soon"
                      >
                        <div className="molim-mega__item-title">
                          <span>{item.title}</span>
                          <span className="molim-mega__badge">قريبًا</span>
                        </div>
                        {item.description && (
                          <p className="molim-mega__item-desc">
                            {item.description}
                          </p>
                        )}
                      </div>
                    );
                  }

                  const inner = (
                    <>
                      <div className="molim-mega__item-title">
                        <span>{item.title}</span>
                      </div>
                      {item.description && (
                        <p className="molim-mega__item-desc">
                          {item.description}
                        </p>
                      )}
                    </>
                  );

                  if (item.external) {
                    return (
                      <a
                        key={item.title}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeAll}
                        className="molim-mega__item"
                      >
                        {inner}
                      </a>
                    );
                  }

                  return (
                    <Link
                      key={item.title}
                      href={item.href}
                      onClick={closeAll}
                      className="molim-mega__item"
                    >
                      {inner}
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* ===== MOBILE DRAWER ===== */}
      {drawerOpen && (
        <>
          <div
            className="molim-drawer-backdrop"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <div
            id="molim-mobile-drawer"
            dir="rtl"
            role="dialog"
            aria-modal="true"
            aria-label="قائمة التنقل"
            className="molim-drawer"
            onClick={(e) => {
              if (e.target === e.currentTarget) setDrawerOpen(false);
            }}
          >
            <div
              className={`molim-drawer__panel ${
                drawerOnDark ? '' : 'molim-drawer__panel--light'
              }`}
            >
              {/* Drawer Header */}
              <div className="molim-drawer__header">
                <BrandLogo
                  href="/"
                  onClick={handleHomeClick}
                  size="header"
                  onDark={drawerOnDark}
                />
                <button
                  type="button"
                  aria-label="إغلاق القائمة"
                  onClick={() => setDrawerOpen(false)}
                  className="molim-drawer__close"
                >
                  <X aria-hidden="true" style={{ width: 24, height: 24 }} />
                </button>
              </div>

              {/* Drawer Body */}
              <div className="molim-drawer__body">
                <Link
                  href={navConfig.home.href}
                  onClick={handleHomeClick}
                  className="molim-drawer__home-link"
                >
                  {navConfig.home.title}
                </Link>

                {navConfig.sections.map((section) => {
                  const isExpanded = !!openMobileAccordions[section.id];
                  const panelId = `mobile-accordion-${section.id}`;
                  return (
                    <div key={section.id} className="molim-drawer__accordion">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={panelId}
                        onClick={() => toggleMobileAccordion(section.id)}
                        className={`molim-drawer__accordion-trigger ${
                          isExpanded
                            ? 'molim-drawer__accordion-trigger--open'
                            : ''
                        }`}
                      >
                        <div>
                          <div className="molim-drawer__accordion-title">
                            {section.title}
                          </div>
                          {section.description && (
                            <div className="molim-drawer__accordion-desc">
                              {section.description}
                            </div>
                          )}
                        </div>
                        <ChevronDown
                          aria-hidden="true"
                          className={`molim-drawer__accordion-chevron ${
                            isExpanded
                              ? 'molim-drawer__accordion-chevron--open'
                              : ''
                          }`}
                        />
                      </button>

                      {isExpanded && (
                        <div
                          id={panelId}
                          className="molim-drawer__accordion-body"
                        >
                          {section.items.map((item) => {
                            if (item.soon) {
                              return (
                                <div
                                  key={item.title}
                                  aria-disabled="true"
                                  className="molim-drawer__link molim-drawer__link--soon"
                                >
                                  <div>
                                    <div className="molim-drawer__link-title">
                                      {item.title}
                                    </div>
                                    {item.description && (
                                      <p className="molim-drawer__link-desc">
                                        {item.description}
                                      </p>
                                    )}
                                  </div>
                                  <span className="molim-mega__badge">
                                    قريبًا
                                  </span>
                                </div>
                              );
                            }
                            if (item.external) {
                              return (
                                <a
                                  key={item.title}
                                  href={item.href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={closeAll}
                                  className="molim-drawer__link"
                                >
                                  <div>
                                    <div className="molim-drawer__link-title">
                                      {item.title}
                                    </div>
                                    {item.description && (
                                      <p className="molim-drawer__link-desc">
                                        {item.description}
                                      </p>
                                    )}
                                  </div>
                                </a>
                              );
                            }
                            return (
                              <Link
                                key={item.title}
                                href={item.href}
                                onClick={closeAll}
                                className="molim-drawer__link"
                              >
                                <div>
                                  <div className="molim-drawer__link-title">
                                    {item.title}
                                  </div>
                                  {item.description && (
                                    <p className="molim-drawer__link-desc">
                                      {item.description}
                                    </p>
                                  )}
                                </div>
                              </Link>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Drawer Footer */}
              <div className="molim-drawer__footer">
                <Button
                  href={navConfig.cta.href}
                  variant="primary"
                  size="md"
                  onClick={closeAll}
                >
                  {navConfig.cta.title}
                </Button>
                <Link
                  href={authHref}
                  onClick={closeAll}
                  className="molim-btn-text molim-drawer__login"
                >
                  {user ? (
                    <User aria-hidden="true" style={{ width: 16, height: 16 }} />
                  ) : (
                    <LogIn aria-hidden="true" style={{ width: 16, height: 16 }} />
                  )}
                  <span>{authLabel}</span>
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
