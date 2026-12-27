/* =========================================================================
   SHINCHAN TEST SERIES — GATE, ADMIN & SUPABASE CONFIG (Cloudflare Pages)
   =========================================================================
   1) SSC_SHOP_URL: vplink.in short link (Destination: https://shinchan.testseries45.pages.dev/unlock.html).
   2) adminPassHash: Static-mode Admin passcode ka SHA-256 hash.
      Default passcode: SHINCHAN@2026
   3) STS_SUPABASE: Optional Free Backend (Supabase) — khali chhodne par
      site pure Static Mode me bina kisi error ke chalegi.
   ========================================================================= */

window.SSC_SHOP_URL = "https://vplink.in/9jJG";

window.SSC_GATECFG = {
  shopUrl:       window.SSC_SHOP_URL,
  libraryPage:   "./",
  unlockPage:    "unlock.html",
  tutorialUrl:   "https://t.me/+8P762DLylWM3N2Y1",
  minSeconds:    120,
  hours:         24,
  secret:        "ssc-with-shinchan-2026-GOLD",
  adminPassHash: "b7a7003a6db8a9f4359644221400bba4e4086a88a4f4948ee7f6f83ad36e6998"
};

window.STS_SUPABASE = {
  url:     "",  // Example: "https://xxxxxxxx.supabase.co"
  anonKey: ""   // Public anon key ONLY (never service_role key!)
};
// v17-pages
