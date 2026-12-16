'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import { COUNTRIES } from './countries';

// تطبيع بسيط للنص العربي حتى يسهل البحث بأي شكل من أشكال الهمزات
function normalize(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/[\u064B-\u0652]/g, '')
    .trim();
}

export default function PhoneCountrySelect({ value, onChange, invalid = false }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef(null);
  const searchRef = useRef(null);

  const selected = useMemo(
    () => COUNTRIES.find((country) => country.code === value),
    [value]
  );

  const filtered = useMemo(() => {
    const q = normalize(query).replace(/\+/g, '');
    if (!q) return COUNTRIES;

    return COUNTRIES.filter((country) => {
      const ar = normalize(country.ar);
      const en = normalize(country.en);
      const dial = country.dial.replace(/\+/g, '');
      const code = country.code.toLowerCase();
      return (
        ar.includes(q) ||
        en.includes(q) ||
        dial.includes(q) ||
        code.includes(q)
      );
    });
  }, [query]);

  useEffect(() => {
    if (!open) return undefined;

    const handlePointerDown = (event) => {
      if (rootRef.current && !rootRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    const focusTimer = window.setTimeout(() => searchRef.current?.focus(), 40);

    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [open]);

  const chooseCountry = (code) => {
    onChange(code);
    setOpen(false);
    setQuery('');
  };

  return (
    <div className={`vo-dial-select ${invalid ? 'is-invalid' : ''}`} ref={rootRef}>
      <button
        type="button"
        className="vo-dial-trigger"
        onClick={() => setOpen((isOpen) => !isOpen)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label="اختيار رمز الدولة"
      >
        {selected ? (
          <>
            <span className="vo-dial-flag" aria-hidden="true">{selected.flag}</span>
            <span className="vo-dial-value" dir="ltr">{selected.dial}</span>
            <span className="vo-dial-country" title={selected.ar}>{selected.ar}</span>
          </>
        ) : (
          <span className="vo-dial-placeholder">رمز الدولة</span>
        )}
        <ChevronDown size={15} className={`vo-dial-chevron ${open ? 'is-open' : ''}`} />
      </button>

      {open && (
        <div className="vo-dial-menu">
          <div className="vo-dial-search">
            <Search size={16} aria-hidden="true" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="ابحث باسم الدولة أو بالرمز..."
              aria-label="البحث عن الدولة أو رمز الاتصال"
              autoComplete="off"
            />
          </div>

          <div className="vo-dial-list" role="listbox" aria-label="رموز الدول">
            {filtered.length > 0 ? (
              filtered.map((country) => {
                const isSelected = country.code === value;
                return (
                  <button
                    type="button"
                    key={country.code}
                    role="option"
                    aria-selected={isSelected}
                    className={`vo-dial-option ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => chooseCountry(country.code)}
                  >
                    <span className="vo-dial-flag" aria-hidden="true">{country.flag}</span>
                    <span className="vo-dial-name" dir="rtl">
                      <span>{country.ar}</span>
                      <small dir="ltr">{country.en}</small>
                    </span>
                    <span className="vo-dial-code" dir="ltr">{country.dial}</span>
                    {isSelected && <Check size={15} className="vo-dial-check" />}
                  </button>
                );
              })
            ) : (
              <p className="vo-dial-empty">لا توجد نتائج مطابقة</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
