import React, { Suspense } from 'react';
import ContributeClient from './ContributeClient';

export default function ContributePage() {
  return (
    <Suspense
      fallback={
        <div className="py-24 text-center text-slate-500 dark:text-slate-400">
          جاري تحميل الصفحة...
        </div>
      }
    >
      <ContributeClient />
    </Suspense>
  );
}
