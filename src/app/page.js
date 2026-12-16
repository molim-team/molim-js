import HeroSection from '@/components/home/HeroSection';
import TrustStatsBar from '@/components/home/TrustStatsBar';
import ScholarshipsSlider from '@/components/home/ScholarshipsSlider';
import BrowseBySection from '@/components/home/BrowseBySection';
import HomeQuickPaths from '@/components/home/HomeQuickPaths';
import { getIsOpen, getDaysLeft, matchesCountryFilter } from '@/lib/scholarshipUtils';
import { FEATURED_COUNTRIES } from '@/components/scholarships/constants';
import { LIBRARY_STATS } from '@/app/library/libraryData';
import JsonLd from '@/components/JsonLd';
import fs from 'fs/promises';
import path from 'path';

export const revalidate = 300;

const FEATURED_COUNTRY_KEYS = FEATURED_COUNTRIES.map((c) => c.query);

async function getScholarshipsData() {
  const filePath = path.join(process.cwd(), 'public', 'scholarships.json');
  const fileContent = await fs.readFile(filePath, 'utf-8');
  const data = JSON.parse(fileContent);

  const open = data.filter((s) => getIsOpen(s));
  const countriesCount = new Set(data.map((s) => s.country).filter(Boolean)).size;

  const countryCounts = {};
  FEATURED_COUNTRY_KEYS.forEach((key) => {
    countryCounts[key] = data.filter((s) => matchesCountryFilter(s, key)).length;
  });

  // أقرب 3 منح مفتوحة تنتهي — تُعرض داخل الهيرو
  const closingSoon = open
    .map((s) => ({ s, days: getDaysLeft(s.deadline) }))
    .filter((item) => item.days !== null && item.days >= 0)
    .sort((a, b) => a.days - b.days)
    .slice(0, 3);

  return { open, totalCount: data.length, countriesCount, countryCounts, closingSoon };
}

export const metadata = {
  title: 'مُلم — منصتك العربية للمنح الدراسية',
  description:
    'منصة عربية مجانية للمنح الدراسية المفتوحة حول العالم، مع أدلة التقديم والبرامج التدريبية واختبار التخصص.',
};

export default async function HomePage() {
  const { open: scholarships, totalCount, countriesCount, countryCounts, closingSoon } =
    await getScholarshipsData();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "مُلم",
    "url": "https://molim.team",
    "description": "منصة مُلم تساعد الطلاب العرب على اكتشاف والتقدم للمنح الدراسية عبر الأدلة والبرامج التدريبية واختبار التخصص",
    "inLanguage": "ar",
    "potentialAction": {
      "@type": "SearchAction",
      "target": "https://molim.team/scholarships?q={search_term_string}",
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <>
      <JsonLd data={jsonLd} />
      <div className="main-home-container max-w-7xl mx-auto px-4 md:px-6 pb-10">
        <HeroSection closingSoon={closingSoon} />
        <TrustStatsBar
          openCount={scholarships.length}
          totalCount={totalCount}
          countriesCount={countriesCount}
          guidesCount={LIBRARY_STATS.availableCount}
        />
        <ScholarshipsSlider scholarships={scholarships} />
        <BrowseBySection countryCounts={countryCounts} />
        <HomeQuickPaths />
      </div>
    </>
  );
}
