/* =====================================================
   EXTRA.JS  -  site er onno shob lekha ar link (optional)
   Ei file na thakleo site cholbe. data.js e kichu bodlate hobe na.
   Faka ("") rakhle oi jinish dekhabe na.
   ===================================================== */
window.SK = window.SK || {};
SK.extra = {

  /* Upore ghure ghure asha lekha. Faka rakhle bar-ta thakbe na. */
  notice: "Prices are fixed. Always check your Game ID before you send the order.",

  /* Order er niyom (Rules). Ekta ekta kore lekhun. */
  rules: [
    "Use a Game ID from the Bangladesh server only.",
    "Check your Game ID carefully. We cannot fix an order sent to a wrong ID.",
    "Delivery can take longer during events or when the game server is busy.",
    "If something goes wrong, message us on WhatsApp with your order details."
  ],

  /* "Game ID kothay pabo" er dhap */
  uidGuide: [
    "Open Free Fire.",
    "Tap your profile picture at the top left.",
    "Your Game ID number is shown under your name. Tap it to copy.",
    "Paste it in the Game ID box when you order."
  ],

  /* Jogajoger link. Shudhu jegulo dite chan segulo likhun. */
  contact: {
    telegram: "t.me/Sadik_baiya",    /* jemon: "t.me/yourname" */
    facebook: "",    /* jemon: "facebook.com/yourpage" */
    email: "boomg3156@gmail.com",       /* jemon: "support@yoursite.com" */
    phone: "01341682317"        /* jemon: "01XXXXXXXXX" */
  },
  hours: "11AM-8PM",         /* jemon: "Support 8AM - 10PM" */

  /* Payment. Number likhle oi method order e dekhabe. Number faka thakle dekhabe na.
     Customer ei number e taka pathabe, tarpor Transaction ID dibe, ta WhatsApp e apnar kache jabe.
     kind: "Send Money" ba "Payment" ba "Cash Out" - jeta apnar number er jonno.
     Logo: bkash.png, nagad.png, rocket.png (index.html er pashe thakle nijei boshbe). */
  payments: [
    { id: "bkash",  name: "bKash",  number: "01761645666", kind: "Send Money" },
    { id: "nagad",  name: "Nagad",  number: "01761645666", kind: "Send Money" },
    { id: "rocket", name: "Rocket", number: "01761645666", kind: "Send Money" }
  ],

  /* App download. APK file ta index.html er pashe upload kore nam likhun.
     Jemon: apk: "sk-store.apk"   Faka thakle "App coming soon" dekhabe. */
  apk: "sk-store.apk"
};
