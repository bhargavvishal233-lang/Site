"use client";

import React, { useEffect, useMemo } from "react";
import { getCalApi } from "@calcom/embed-react";
import { Button, type ButtonProps } from "@/components/ui/Button";
import {
  CAL_BRAND_COLOR,
  CAL_LINK,
  CAL_MODAL_NAMESPACE,
} from "@/lib/cal";
import { attachCalBookingSync } from "@/lib/cal-embed-sync";

interface BookCallButtonProps
  extends Omit<ButtonProps, "children"> {
  label?: string;
  theme?: "light" | "dark";
}

/**
 * Reusable CTA button that opens the Cal.com booking modal.
 */
export const BookCallButton: React.FC<BookCallButtonProps> = ({
  label = "Get in Touch",
  variant = "primary",
  size = "md",
  className,
  theme = "light",
  ...buttonProps
}) => {
  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const cal = await getCalApi({ namespace: CAL_MODAL_NAMESPACE });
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

        attachCalBookingSync(cal, CAL_MODAL_NAMESPACE);
      } catch {
        // Ignore initialization failure; button remains rendered cleanly.
      }
    })();

    return () => {
      active = false;
    };
  }, [theme]);

  const calConfig = useMemo(
    () => JSON.stringify({ layout: "month_view" }),
    []
  );

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      className={className}
      data-cal-namespace={CAL_MODAL_NAMESPACE}
      data-cal-link={CAL_LINK}
      data-cal-config={calConfig}
      {...buttonProps}
    >
      {label}
    </Button>
  );
};
