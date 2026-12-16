import { X } from 'lucide-react';
import Button from './ui/Button';

export default function AuthModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-[1000] p-4">
      <div className="relative bg-white dark:bg-slate-900 p-7 rounded-2xl text-center w-full max-w-[340px] shadow-2xl border border-slate-200 dark:border-slate-700 text-[#1a3e6a] dark:text-slate-100">
        <button
          onClick={onClose}
          aria-label="إغلاق"
          className="absolute top-3 left-3 p-1.5 rounded-xl text-slate-500 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
        >
          <X size={20} />
        </button>

        <h3 className="text-[#ff4500] text-xl font-bold mb-3">المنح المفضلة</h3>
        <p className="text-slate-600 dark:text-slate-300 mb-6 text-sm leading-relaxed">
          الرجاء تسجيل الدخول للاستفادة من ميزة المنح المفضلة.
        </p>

        <div className="flex flex-col gap-3">
          <Button href="/login" variant="primary" size="md" className="w-full">
            تسجيل الدخول
          </Button>

          <Button onClick={onClose} variant="outline" size="md" className="w-full">
            إلغاء
          </Button>
        </div>
      </div>
    </div>
  );
}