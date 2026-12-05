/* =====================================================
   DATA.JS  -  SK Store er main info
   ===================================================== */
window.SK = window.SK || {};
SK.site = {
  name: "SK Store",

  /* WhatsApp number (country code shoho, + chhara). Example: 8801XXXXXXXXX
     Faka thakle order button kaj korbe na ar Support button dekhabe na. */
  whatsapp: "8801636376697",

  /* UID Check API (apnar Cloudflare Worker URL). Faka rakhle Check button thakbe na.
     Kaj korle UID check kore player er nam dekhabe, ar WhatsApp order e nam jabe. */
  uidApi: "https://web4.sadiksir36.workers.dev",
  uidRegion: "",   /* chaile "BD" likhte paren, faka rakhle shob region try kore */

  /* Live visitor counter (optional). Cloudflare Worker URL boshan.
     Faka rakhle ba visitors.js file na thakle kichu dekhabe na. */
  visitorApi: "sk-visitors.sadiksir36.workers.dev",

  /* Login / Sign up (optional). Cloudflare Worker URL boshan (auth-worker.js).
     Faka rakhle Log in button dekhabe na. */
  authApi: "https://sk-auth.sadiksir36.workers.dev",

  /* Hero er niche ekta ekta kore ghure ashbe */
  updates: [
    "Free Fire diamond topup",
    "Profile Like packs available",
    "Guild Glory coming soon",
    "Prices are fixed, no extra charge"
  ]
};
