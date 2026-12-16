"use client";

import { useState, useEffect } from "react";

// زر العودة للأعلى — الوحيد في الموقع (كل الصفحات تمر عبر layout)
// مظهره ومكانه يتحكم فيهما .molim-scroll-top في src/styles/components.css
export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const toggleVisibility = () => setIsVisible(window.scrollY > 300);
    toggleVisibility();
    window.addEventListener("scroll", toggleVisibility, { passive: true });
    return () => window.removeEventListener("scroll", toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className={`molim-scroll-top${isVisible ? " is-visible" : ""}`}
      // يبقى في الـ DOM عشان حركة الظهور، لكنه ما يصلح للوحة المفاتيح وهو مخفي
      tabIndex={isVisible ? 0 : -1}
      aria-hidden={!isVisible}
      title="العودة للأعلى"
      aria-label="العودة لأعلى الصفحة"
    >
      {/* أيقونة السهم الأبيض (SVG) */}
      <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={3}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 15.75l7.5-7.5 7.5 7.5" />
      </svg>
    </button>
  );
}
