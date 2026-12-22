import Script from "next/script";
import { AnalyticsEvents } from "./AnalyticsEvents";

/**
 * The ONLY GA4 installation on the site (rendered once from app/layout.tsx).
 * Event helpers live in lib/analytics.ts and reuse this gtag.
 *
 * GA4's official opt-out flag (`window['ga-disable-<ID>']`) is kept in sync with
 * the URL for the admin area and sign-in page:
 *  - on first load, BEFORE `config` so no page view is sent;
 *  - on every history.pushState / replaceState / popstate, updated from the
 *    destination URL BEFORE the URL changes, so it is already correct when GA4's
 *    history-change page view is evaluated.
 * <AnalyticsEvents> re-applies it from the router pathname as a backstop.
 */
export function GoogleAnalytics() {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;
  if (!gaId || !/^G-[A-Z0-9]+$/.test(gaId)) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
      />
      <Script id="ga-init" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}(function(){var f='ga-disable-${gaId}',re=/^\\/(admin|login)(\\/|$)/;function sync(u){try{window[f]=re.test(new URL(u==null?location.href:String(u),location.href).pathname);}catch(e){}}sync();['pushState','replaceState'].forEach(function(m){var o=history[m];history[m]=function(s,t,u){sync(u);return o.apply(this,arguments);};});window.addEventListener('popstate',function(){sync();},true);})();gtag('js',new Date());gtag('config','${gaId}');`}
      </Script>
      <AnalyticsEvents gaId={gaId} />
    </>
  );
}
