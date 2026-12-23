/* =========================================================================
   SHINCHAN TEST SERIES — GATE, ADMIN & SUPABASE CONFIG
   =========================================================================
   1) SSC_SHOP_URL: Apna vplink.in short link (Destination: /unlock.html).
   2) adminPassHash: Static-mode Admin passcode ka SHA-256 hash.
      Default passcode: SHINCHAN@2026
      (Badalne ke liye SHA-256 generator se naya hash daal dein.
       Real multi-device security ke liye neeche Supabase connect karein.)
   3) STS_SUPABASE: Optional Free Backend (Supabase) —
      - Real Admin Email/Password login (JS me koi password nahi)
      - Direct Email se users ko Ad-Free VIP access dena / revoke karna
      - Live Quiz Edit sabhi students ke liye turant save karna (bina ZIP re-upload)
      - Global Default Pinned Folder, Ads ON/OFF & Announcement Banner
      Khali chhodne par site pure Static Mode me bina kisi error ke chalegi.
   ========================================================================= */

window.SSC_SHOP_URL = "https://vplink.in/RrkE";

window.SSC_GATECFG = {
  shopUrl:       window.SSC_SHOP_URL,
  libraryPage:   "index.html",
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
