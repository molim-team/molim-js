import Link from 'next/link';

export default function TrustStatsBar({
  openCount = 0,
  totalCount = 0,
  countriesCount = 0,
  guidesCount = 0,
}) {
  const stats = [
    { label: 'منحة موثقة', value: totalCount, href: '/scholarships' },
    { label: 'مفتوحة الآن', value: openCount, href: '/scholarships?status=open', highlight: true },
    { label: 'دولة', value: countriesCount, href: '/scholarships' },
    { label: 'دليل مجاني', value: guidesCount, href: '/library' },
  ];

  return (
    <section className="my-5" aria-label="أرقام مُلم">
      <div className="grid grid-cols-2 sm:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x sm:divide-x-reverse divide-slate-200 dark:divide-white/10 rounded-2xl bg-white dark:bg-[#0f172a] border border-slate-200 dark:border-white/10">
        {stats.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="group flex items-baseline justify-center gap-2 py-3.5 px-4 hover:bg-slate-50 dark:hover:bg-white/[0.03] transition-colors first:rounded-tr-2xl last:rounded-bl-2xl"
          >
            <span
              dir="ltr"
              className={`text-xl md:text-2xl font-black tabular-nums ${
                item.highlight
                  ? 'text-[#ff4500]'
                  : 'text-slate-900 dark:text-white group-hover:text-[#ff4500] transition-colors'
              }`}
            >
              {Number(item.value).toLocaleString('en-US')}
            </span>
            <span className="text-xs md:text-sm font-medium text-slate-600 dark:text-slate-300">
              {item.label}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
