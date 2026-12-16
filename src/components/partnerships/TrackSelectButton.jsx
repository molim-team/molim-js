'use client';

import React from 'react';
import { ArrowLeft } from 'lucide-react';

export default function TrackSelectButton({ trackTitle }) {
  const handleClick = () => {
    window.dispatchEvent(new CustomEvent('molim:select-track', { detail: trackTitle }));
    const formSection = document.getElementById('partnership-form');
    if (formSection) {
      formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff4500] hover:text-[#e63e00] transition-colors cursor-pointer pt-1"
    >
      <span>قدّم طلبًا في هذا المسار</span>
      <ArrowLeft size={14} />
    </button>
  );
}
