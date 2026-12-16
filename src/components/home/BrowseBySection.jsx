import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { FEATURED_COUNTRIES } from '@/components/scholarships/constants';

export default function BrowseBySection({ countryCounts = {} }) {
  return (
    <section className="my-10" aria-label="تصفح حسب الدولة">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h2 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white">
          تصفّح حسب الدولة
        </h2>
        <Link
          href="/scholarships"
          className="inline-flex items-center gap-1 text-sm font-bold text-[#ff4500] hover:underline"
        >
          <span>كل الدول</span>
          <ArrowLeft size={15} />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {FEATURED_COUNTRIES.map((c) => {
          const count = countryCounts[c.query] ?? null;
          return (
            <Link
              key={c.query}
              href={`/scholarships?country=${encodeURIComponent(c.query)}`}
              className="group flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10 hover:border-[#ff4500] transition-colors"
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={c.flag}
                  alt={c.name}
                  className="w-7 h-5 object-cover rounded shadow-sm shrink-0"
                />
                <div className="min-w-0">
                  <div className="font-bold text-sm text-slate-900 dark:text-white group-hover:text-[#ff4500] transition-colors truncate">
                    {c.name}
                  </div>
                  {count !== null && (
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {count} منحة
                    </div>
                  )}
                </div>
              </div>
              <ArrowLeft
                size={15}
                className="text-slate-400 group-hover:text-[#ff4500] group-hover:-translate-x-1 transition-all shrink-0"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
