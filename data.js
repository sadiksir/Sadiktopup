/* =====================================================
   DATA.JS  -  apnar sob info ekhane (price, number, banner, update)
   Price bodlate shudhu ei file edit korun.
   ===================================================== */
window.SS_DATA = {
  version: "8.3",

  /* WhatsApp number (country code shoho, + chhara) */
  whatsapp: "8801636376697",

  /* Payment: number, logo file (bkash.png / nagad.png / rocket.png), color */
  payments: {
    bkash:  { name: "bKash",  number: "01761645666", logo: "bkash.png",  color: "#e2136e", ussd: "*247#" },
    nagad:  { name: "Nagad",  number: "01761645666", logo: "nagad.png",  color: "#f6921e", ussd: "*167#" },
    rocket: { name: "Rocket", number: "01761645666", logo: "rocket.png", color: "#8c3494", ussd: "*322#" }
  },

  /* UID Check API (apnar Cloudflare Worker URL). Faka rakhle shudhu "Add" button thakbe, check hobe na.
     Kaj korle UID check kore player er nam dekhabe ar WhatsApp order e nam pathabe. */
  uidApi: "https://uidcheck.sadiksir36.workers.dev",
  uidRegion: "",   /* chaile "BD" likhte paren, faka rakhle shob region try kore */

  /* Chalte thaka update (right theke left e jabe) */
  updates: [
    "Welcome to Sadik Store",
    "Fast and trusted Free Fire topup",
    "Diamond price is fixed, no extra charge",
    "Profile Like available: 100 Like 10 Tk, 200 Like 20 Tk",
    "Pay by bKash, Nagad or Rocket"
  ],

  /* Boro banner. action: "topup" | "like" | "guild"
     img: "banner1.jpg" dile oi chhobi banner er background hobe (optional) */
  banners: [
    { title: "Topup", sub: "Diamond, Membership and Level Up Pass", action: "topup", theme: "th-g", art: "gem", cta: "Open topup" },
    { title: "Profile Like", sub: "100 Like 10 Tk, 200 Like 20 Tk", action: "like", theme: "th-p", art: "heart", cta: "Get likes" },
    { title: "Guild Glory", sub: "Guild packs are on the way", action: "guild", theme: "th-s", art: "cup", soon: true }
  ],

  /* Diamond: [diamond, taka]  (ek ek line = ek ek group) */
  diamonds: [
    [[25,20],[50,35],[100,70]],
    [[115,80],[240,158],[355,237],[480,316]],
    [[505,336],[610,400],[725,480],[850,560],[965,639]],
    [[1090,718],[1240,800],[1505,980],[1850,1200]],
    [[2530,1610],[3140,2010],[3770,2410]],
    [[5060,3220],[7590,4830],[10120,6440]]
  ],

  /* Membership: [name, taka] */
  membership: [["Weekly Lite",40],["Weekly",158],["Monthly",790]],

  /* Level Up Pass: [level, diamond, taka]  (ekbar-i kena jabe) */
  levels: [["Level 6","120",40],["Level 10","200",65],["Level 15","200",65],["Level 20","200",65],["Level 25","200",65],["Level 30","350",90],["All Level","1270",385]],

  /* Profile Like: [name, taka] */
  likes: [["100 Like",10],["200 Like",20]]
};
