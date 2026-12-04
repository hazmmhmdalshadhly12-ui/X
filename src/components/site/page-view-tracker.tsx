"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useLocale } from "next-intl";
import { trackPageViewAction } from "@/actions/public";

/**
 * تتبع زيارات الصفحات — يرسل حدثاً واحداً لكل مسار (بدون أي بيانات شخصية)
 */
export function PageViewTracker() {
  const pathname = usePathname();
  const locale = useLocale();
  const tracked = useRef<Set<string>>(new Set());

  useEffect(() => {
    if (tracked.current.has(pathname)) return;
    tracked.current.add(pathname);
    void trackPageViewAction(pathname, locale);
  }, [pathname, locale]);

  return null;
}
