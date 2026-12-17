"use client";

import { useState } from "react";
import { shareScholarshipItem } from "@/lib/scholarshipShare";

export default function ShareButton({ scholarship, id }) {
  const [copied, setCopied] = useState(false);

  const shareScholarship = async () => {
    const result = await shareScholarshipItem({ ...scholarship, id: scholarship?.id ?? id });
    if (result.ok && result.method === "copy") {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <button onClick={shareScholarship} className="btn-main">
      {copied ? "✅ تم نسخ تفاصيل المنحة!" : "📤 شارك تفاصيل المنحة"}
    </button>
  );
}