"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, Suspense } from "react";

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

function RouteChangeTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const previousPath = useRef<string | null>(null);

  useEffect(() => {
    if (!GA_ID || typeof window.gtag !== "function") return;
    const url = pathname + (searchParams.toString() ? `?${searchParams.toString()}` : "");
    const referrer =
      document.referrer ||
      (previousPath.current
        ? `${window.location.origin}${previousPath.current}`
        : "");
    window.gtag("config", GA_ID, {
      page_path: url,
      page_referrer: referrer || undefined,
      send_page_view: true,
    });
    previousPath.current = pathname;
  }, [pathname, searchParams]);

  return null;
}

export default function GoogleAnalytics() {
  if (process.env.NODE_ENV !== "production" || !GA_ID) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${GA_ID}', {
            send_page_view: true,
            page_path: window.location.pathname,
          });
        `}
      </Script>
      <Suspense fallback={null}>
        <RouteChangeTracker />
      </Suspense>
    </>
  );
}
