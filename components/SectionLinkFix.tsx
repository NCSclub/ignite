/*
 * COMPONENT: SectionLinkFix
 * PURPOSE: Makes links to a section of the page ("View Schedule", navbar "Schedule", "FAQ"…) scroll there
 *          EVERY time they're clicked. Before, the second click did nothing: the address already ended in
 *          "#schedule", so Next.js saw no change, and its own same-page navigation cut our scroll short.
 *          So for that repeat click, this takes over: it tells Next.js's <Link> to skip the click
 *          (preventDefault, which <Link> respects) and scrolls to the section itself.
 *          Links to another page (e.g. "/#schedule" from /register) are left to Next.js as before.
 *          Renders nothing; it only listens to clicks.
 */
"use client";

import { useEffect } from "react";

export default function SectionLinkFix() {
  useEffect(() => {
    function onClick(e: MouseEvent) {
      // only plain left clicks (ctrl/cmd-click still opens a new tab)
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element | null)?.closest?.("a[href*='#']");
      if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== "_self")) return;
      const url = new URL(link.href, location.href);
      // Only the broken case: same page AND the address already has this "#section".
      // (A new "#section" is handled fine by Next.js; changing the address ourselves would make it cut the scroll short.)
      if (url.origin !== location.origin || url.pathname !== location.pathname || !url.hash || url.hash !== location.hash) return;
      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;

      e.preventDefault(); // Next.js's <Link> then skips it; the link's own onClick (closing the phone menu) still runs
      // a moment's wait so the phone menu can close and give the page its scrolling back
      window.setTimeout(() => target.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
    }
    // capture phase: runs before React / Next.js see the click
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
