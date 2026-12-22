"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { isTrackingExcluded, trackEvent } from "@/lib/analytics";

/**
 * Mounted once (inside GoogleAnalytics) when a GA ID is configured.
 *
 * 1. Keeps GA4's official opt-out flag (`window['ga-disable-<ID>']`) in sync
 *    with the route, so nothing — not even page views — is collected on the
 *    admin area or the sign-in page.
 * 2. Installs ONE delegated click listener that reports contact-link clicks:
 *      tel:…                → contact_phone
 *      https://wa.me/<num>… → contact_whatsapp
 *    Event delegation means no per-component wiring and no double counting on
 *    re-renders. The blog "share on WhatsApp" button is not an anchor to a
 *    number (and uses window.open), so it is not counted as a contact.
 *
 * No link text, URL, phone number or page content is ever sent.
 */
export function AnalyticsEvents({ gaId }: { gaId: string }) {
  const pathname = usePathname();

  useEffect(() => {
    (window as unknown as Record<string, unknown>)[`ga-disable-${gaId}`] =
      isTrackingExcluded(pathname);
  }, [pathname, gaId]);

  useEffect(() => {
    function onClick(event: MouseEvent) {
      // Left click, or middle click (open in new tab)
      if (event.type === "auxclick" && event.button !== 1) return;

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!anchor) return;

      const href = (anchor.getAttribute("href") ?? "").trim().toLowerCase();

      if (href.startsWith("tel:")) {
        trackEvent("contact_phone", {}, { beacon: true });
      } else if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\/\d/.test(href)) {
        trackEvent("contact_whatsapp", {}, { beacon: true });
      }
    }

    document.addEventListener("click", onClick);
    document.addEventListener("auxclick", onClick);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("auxclick", onClick);
    };
  }, []);

  return null;
}
