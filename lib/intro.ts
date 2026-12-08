/*
 * LIB: intro.ts
 * OWNER: Fadi
 * PURPOSE: Settings for the first-visit "burning paper" intro (components/IntroBurn.tsx).
 *          INTRO_BOOT_SCRIPT runs in <head> BEFORE the page is painted, so the site never flashes
 *          before the paper covers it. It writes data-intro on <html>:
 *            "playing"  → the paper is shown (first visit of the home page this session)
 *            "skip"     → no intro (already seen, other page, or "reduce motion" is on)
 */
export const INTRO_KEY = "ignite-intro-seen";

export const INTRO_BOOT_SCRIPT = `(function(){var d=document.documentElement;try{
if(location.pathname!=="/"||sessionStorage.getItem("${INTRO_KEY}")||matchMedia("(prefers-reduced-motion: reduce)").matches){d.dataset.intro="skip";}
else{d.dataset.intro="playing";}}catch(e){d.dataset.intro="skip";}})();`;
