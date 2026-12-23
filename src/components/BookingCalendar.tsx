"use client";

import React, { useEffect, useState } from "react";
import Cal, { getCalApi } from "@calcom/embed-react";
import { ArrowUpRight } from "lucide-react";
import {
  CAL_BRAND_COLOR,
  CAL_FALLBACK_URL,
  CAL_INLINE_NAMESPACE,
  CAL_LINK,
} from "@/lib/cal";
import { attachCalBookingSync } from "@/lib/cal-embed-sync";

interface BookingCalendarProps {
  theme?: "light" | "dark";
  className?: string;
}

/**
 * Responsive inline Cal.com booking widget with loading skeleton and fallback link.
 */
export const BookingCalendar: React.FC<BookingCalendarProps> = ({
  theme = "light",
  className = "",
}) => {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const fallbackTimer = window.setTimeout(() => {
      if (active) setIsLoading(false);
    }, 8000);

    (async () => {
      try {
        const cal = await getCalApi({ namespace: CAL_INLINE_NAMESPACE });
        if (!active) return;

        cal("ui", {
          theme,
          layout: "month_view",
          hideEventTypeDetails: false,
          styles: {
            branding: {
              brandColor: CAL_BRAND_COLOR,
            },
          },
        });

        const handleReady = () => {
          if (active) setIsLoading(false);
        };

        cal("on", { action: "__iframeReady", callback: handleReady });
        cal("on", { action: "linkReady", callback: handleReady });
        cal("on", { action: "linkFailed", callback: handleReady });
        attachCalBookingSync(cal, CAL_INLINE_NAMESPACE);
      } catch {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
      window.clearTimeout(fallbackTimer);
    };
  }, [theme]);

  return (
    <div className={`w-full max-w-5xl mx-auto ${className}`}>
      <div className="relative w-full rounded-3xl bg-white border border-black/5 shadow-card overflow-hidden">
        {isLoading && (
          <div
            aria-hidden="true"
            className="absolute inset-0 z-10 bg-white p-6 sm:p-10 flex flex-col gap-6 animate-pulse"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 flex-1">
              <div className="space-y-4">
                <div className="h-5 w-28 rounded-full bg-black/10" />
                <div className="h-8 w-3/4 rounded-xl bg-black/10" />
                <div className="h-4 w-full rounded-lg bg-black/5" />
                <div className="h-4 w-2/3 rounded-lg bg-black/5" />
                <div className="pt-4 space-y-2">
                  <div className="h-4 w-1/2 rounded-lg bg-black/5" />
                  <div className="h-4 w-2/5 rounded-lg bg-black/5" />
                </div>
              </div>
              <div className="md:col-span-2 grid grid-cols-7 gap-2 content-start pt-2">
                {Array.from({ length: 28 }).map((_, idx) => (
                  <div key={idx} className="h-10 rounded-xl bg-black/5" />
                ))}
              </div>
            </div>
          </div>
        )}

        <div className="w-full min-h-[580px] sm:min-h-[640px] overflow-x-hidden overflow-y-auto">
          <Cal
            namespace={CAL_INLINE_NAMESPACE}
            calLink={CAL_LINK}
            style={{ width: "100%", height: "100%", overflow: "scroll" }}
            config={{ layout: "month_view", theme }}
          />
        </div>
      </div>

      <p className="mt-4 text-center text-xs sm:text-sm text-charcoal-muted">
        Trouble viewing the calendar?{" "}
        <a
          href={CAL_FALLBACK_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-semibold text-crimson hover:underline"
        >
          Open directly on Cal.com
          <ArrowUpRight className="w-3.5 h-3.5" />
        </a>
      </p>
    </div>
  );
};
