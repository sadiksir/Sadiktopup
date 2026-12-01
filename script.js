(function () {
"use strict";

var D = window.SS_DATA || {};
var CONFIG = { whatsapp: D.whatsapp, payments: D.payments || {} };
var UPDATES = D.updates || [], BANNERS = D.banners || [];
if (!UPDATES.length) UPDATES = ["Welcome to Sadik Store"];
if (!BANNERS.length) BANNERS = [
  { title: "Topup", sub: "Diamond, Membership and Level Up Pass", action: "topup", theme: "th-g", art: "gem", cta: "Open topup" },
  { title: "Profile Like", sub: "Profile Like packs", action: "like", theme: "th-p", art: "heart", cta: "Get likes" },
  { title: "Guild Glory", sub: "Guild packs are on the way", action: "guild", theme: "th-s", art: "cup", soon: true }
];
var HAS_PAY = Object.keys(CONFIG.payments).length > 0;
var TIER_HUE = [160,170,185,195,205,215];
var P = {}, DIA = [], MEM = [], LVL = [], LIKE = [];
(D.diamonds || []).forEach(function (rows, t) { rows.forEach(function (r) {
  var it = { id: "d" + r[0], kind: "Topup", name: r[0] + " Diamond", big: String(r[0]), unit: "Diamond", price: r[1], h: TIER_HUE[t % 6] };
  DIA.push(it); P[it.id] = it;
}); });
(D.membership || []).forEach(function (m, i) {
  var it = { id: "m" + i, kind: "Topup", name: m[0], big: m[0], unit: "Membership", price: m[1], icon: "🌟", txt: true };
  MEM.push(it); P[it.id] = it;
});
(D.levels || []).forEach(function (l, i) {
  var it = { id: "v" + i, kind: "Topup", name: l[0] + " (" + l[1] + ")", big: l[0], unit: "(" + l[1] + ")", price: l[2], icon: "⭐", txt: true, single: true };
  LVL.push(it); P[it.id] = it;
});
(D.likes || []).forEach(function (l, i) {
  var it = { id: "l" + i, kind: "Profile Like", name: l[0], price: l[1], icon: i ? "💖" : "❤️", single: true };
  LIKE.push(it); P[it.id] = it;
});


/* =====================================================
   HELPERS
   ===================================================== */
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function safe(fn, label) { try { fn(); } catch (e) { if (window.console) console.error("[" + label + "]", e); } }
function vib(n) { try { if (navigator.vibrate) navigator.vibrate(n); } catch (e) {} }
var toastT;
function toast(t) { var el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove("on"); }, 1500); }
function copy(text, label) {
  function done() { toast((label || "Copied") + " ✓"); }
  try { navigator.clipboard.writeText(text).then(done, fallback); } catch (e) { fallback(); }
  function fallback() {
    var t = document.createElement("input"); t.value = text; document.body.appendChild(t); t.select();
    try { document.execCommand("copy"); } catch (e) {} t.remove(); done();
  }
}
function tween(el, to) {
  var from = parseInt(el.textContent, 10) || 0, t0 = performance.now(), d = 260;
  function f(t) { var k = Math.min(1, (t - t0) / d); el.textContent = Math.round(from + (to - from) * k) + " Tk"; if (k < 1) requestAnimationFrame(f); }
  requestAnimationFrame(f);
}

/* icons */
function gem(h) {
  function L(l) { return "hsl(" + h + ",85%," + l + "%)"; }
  return '<svg viewBox="0 0 200 190" aria-hidden="true">' +
    '<polygon points="15,95 50,55 65,95" fill="' + L(58) + '"/><polygon points="50,55 150,55 135,95 65,95" fill="' + L(76) + '"/>' +
    '<polygon points="150,55 185,95 135,95" fill="' + L(50) + '"/><polygon points="15,95 65,95 100,178" fill="' + L(42) + '"/>' +
    '<polygon points="65,95 135,95 100,178" fill="' + L(62) + '"/><polygon points="135,95 185,95 100,178" fill="' + L(34) + '"/>' +
    '<polyline points="50,55 150,55 185,95 100,178 15,95 50,55" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="3" stroke-linejoin="round"/></svg>';
}
var ART = {
  gem: function () { return gem(160); },
  heart: function () { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 10c0 5.800-8 11-8 11z" fill="#ff4d8d"/><path d="M7 8.500a2.500 2.500 0 0 1 3-1.700" stroke="#fff" stroke-opacity=".6" stroke-width="1.200" fill="none" stroke-linecap="round"/></svg>'; },
  crown: function () { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8l4.500 4L12 5l4.500 7L21 8l-2 11H5z" fill="#ffc21a"/><path d="M5 19h14" stroke="#b7860a" stroke-width="1.500"/></svg>'; },
  star: function () { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.200 6.800.8-5 4.700 1.300 6.700L12 17.500 6 20.900l1.300-6.700-5-4.700 6.800-.8z" fill="#2bd9ff"/></svg>'; },
  cup: function () { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#93a89c" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>'; }
};
var LOGOS = {};
function plogo(key) {
  var p = CONFIG.payments[key];
  return '<span class="pl' + (LOGOS[key] ? " has" : "") + '" data-k="' + key + '" style="--pc:' + p.color + '">' +
    (LOGOS[key] ? '<img src="' + LOGOS[key] + '" alt="">' : esc(p.name.charAt(0))) + "</span>";
}
function preloadLogos() {
  Object.keys(CONFIG.payments).forEach(function (key) {
    var p = CONFIG.payments[key];
    var c = [p.logo, key + ".png", "img/" + key + ".png"].filter(function (v, i, a) { return v && a.indexOf(v) === i; });
    var i = 0, im = new Image();
    im.onload = function () {
      LOGOS[key] = c[i];
      $$('.pl[data-k="' + key + '"]').forEach(function (el) { el.classList.add("has"); el.innerHTML = '<img src="' + c[i] + '" alt="">'; });
    };
    im.onerror = function () { i++; if (i < c.length) im.src = c[i]; };
    im.src = c[0];
  });
}
function siteLogo() {
  var c = ["logo.png", "logo.webp", "logo.jpg", "logo.jpeg", "logo.svg", "img/logo.png"], i = 0, im = new Image();
  im.onload = function () {
    $("#lm").innerHTML = '<img src="' + c[i] + '" alt="Sadik Store">';
    $("#lm").style.background = "transparent";
    var f = document.querySelector('link[rel="icon"]'); if (f) f.href = c[i];
  };
  im.onerror = function () { i++; if (i < c.length) im.src = c[i]; };
  im.src = c[0];
}

/* =====================================================
   ROUTER
   ===================================================== */
var VIEWS = ["home", "topup", "guild"];
function show(v) {
  $$(".view").forEach(function (e) { e.classList.toggle("on", e.id === "v-" + v); });
  document.body.dataset.view = v;
  $$(".dock button[data-go],.nav button[data-go]").forEach(function (b) { b.classList.toggle("on", b.dataset.go === v); });
  window.scrollTo(0, 0);
}
function route() { var h = (location.hash || "#home").slice(1); if (VIEWS.indexOf(h) < 0) h = "home"; show(h); }
function go(v) {
  try { if (location.hash !== "#" + v) history.pushState(null, "", "#" + v); } catch (e) { location.hash = v; }
  show(v);
}

/* =====================================================
   SHEET (menu + checkout)
   ===================================================== */
var sh = $("#sh"), shBody = $("#shBody"), shOpen = false;
function openSheet() {
  if (shOpen) return; shOpen = true;
  try { history.pushState({ sheet: 1 }, ""); } catch (e) {}
  sh.classList.add("on"); sh.setAttribute("aria-hidden", "false"); document.documentElement.classList.add("lock");
}
function hideSheet() { shOpen = false; sh.classList.remove("on"); sh.setAttribute("aria-hidden", "true"); document.documentElement.classList.remove("lock"); }
function closeSheet() {
  if (!shOpen) return;
  if (history.state && history.state.sheet) history.back(); else hideSheet();
}
function unlockIfIdle() { if (!shOpen) { document.documentElement.classList.remove("lock"); sh.classList.remove("on"); } }
window.addEventListener("popstate", function () { if (shOpen) hideSheet(); else route(); unlockIfIdle(); });
window.addEventListener("pageshow", unlockIfIdle);
window.addEventListener("error", function () { unlockIfIdle(); });
document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });

/* ---- Like menu ---- */
function openLike() {
  shBody.innerHTML =
    '<div class="mh"><h3>Profile Like</h3><button class="x" data-close aria-label="Close">✕</button></div>' +
    '<p class="p" style="margin:0">Choose a pack.</p><div class="opts">' +
    (LIKE.length ? "" : '<p class="empty">Coming soon</p>') +
    LIKE.map(function (it) {
      return '<button class="opt" data-pick="' + it.id + '"><span class="hh">' + it.icon + '</span>' +
        '<span><b>' + esc(it.name) + '</b><small>Profile Like</small></span><span class="op">' + it.price + ' Tk</span></button>';
    }).join("") + "</div>";
  shBody.scrollTop = 0; openSheet();
}

/* ---- Checkout ---- */
function openCheckout(prod, fromMenu) {
  var st = { uid: null, pay: null };
  var icon = prod.h != null ? gem(prod.h) : (prod.icon || "💎");
  var saved = ""; try { saved = localStorage.getItem("ss_uid") || ""; } catch (e) {}
  shBody.innerHTML =
    '<div class="mh">' + (fromMenu ? '<button class="x" data-back aria-label="Back">←</button>' : "") +
    '<h3>Checkout</h3><button class="x" data-close aria-label="Close">✕</button></div>' +
    '<div class="sum"><span class="gm">' + icon + '</span><div><b>' + esc(prod.name) + '</b><small>' + esc(prod.kind) + ", " + prod.price + ' Tk each</small></div>' +
    '<div class="qty" ' + (prod.single ? "hidden" : "") + '><button data-q="-1" aria-label="Less">−</button><input type="number" class="qi" value="1" min="1" max="99" inputmode="numeric" aria-label="Quantity"><button data-q="1" aria-label="More">+</button></div></div>' +
    '<div class="step"><i>1</i>Free Fire UID<em>GAME ID CODE ONLY</em></div>' +
    '<div class="uidbox"><input class="in-t uid" type="text" inputmode="numeric" maxlength="14" placeholder="Example: 123456789" value="' + esc(saved) + '" aria-label="Free Fire UID"><button class="addbtn" type="button">Add</button></div>' +
    '<p class="msg uidm"></p>' +
    '<div class="step"><i>2</i>Payment method</div>' +
    (HAS_PAY ? "" : '<p class="empty">Coming soon</p>') +
    '<div class="pays">' + Object.keys(CONFIG.payments).map(function (k) {
      return '<button class="pm" type="button" data-p="' + k + '" style="--pc:' + CONFIG.payments[k].color + '">' + plogo(k) + esc(CONFIG.payments[k].name) + "</button>";
    }).join("") + "</div>" +
    '<div class="pp" hidden><div class="pp-h"><span class="ppl"></span><div><b class="ppn"></b><small>Send Money</small></div></div>' +
    '<div class="pp-l"><span>Amount</span><b class="pam"></b><button type="button" data-copy="amt">Copy</button></div>' +
    '<div class="pp-l"><span>Number</span><b class="pnu"></b><button type="button" data-copy="num">Copy</button></div>' +
    '<img class="qr" alt="QR" hidden><ol class="pst"></ol></div>' +
    '<div class="step"><i>3</i>After you pay</div>' +
    '<input class="in-t snd" type="tel" inputmode="numeric" maxlength="11" placeholder="Number you paid from, 01XXXXXXXXX" aria-label="Sender number">' +
    '<input class="in-t trx" type="text" style="margin-top:10px" placeholder="Transaction ID (TrxID)" aria-label="TrxID" autocapitalize="characters">' +
    '<p class="err"></p>' +
    '<div class="foot"><button class="go" type="button">Confirm order, <span class="tot">' + prod.price + ' Tk</span></button></div>';

  var q = function (s) { return $(s, shBody); };
  var qi = q(".qi"), tot = q(".tot"), uidIn = q(".uid"), addBtn = q(".addbtn"), uidM = q(".uidm"), err = q(".err");
  function qty() { if (prod.single) return 1; var n = parseInt(qi.value, 10); if (isNaN(n) || n < 1) n = 1; return Math.min(99, n); }
  function total() { return prod.price * qty(); }
  function refresh() { tween(tot, total()); panel(); }
  function msg(cls, t) { uidM.className = "msg uidm " + cls; uidM.textContent = t; }

  qi.addEventListener("input", function () { if (qi.value !== "") qi.value = qty(); refresh(); });
  qi.addEventListener("blur", function () { qi.value = qty(); refresh(); });
  $$("[data-q]", shBody).forEach(function (b) { b.addEventListener("click", function () { qi.value = Math.max(1, Math.min(99, qty() + parseInt(b.dataset.q, 10))); refresh(); vib(8); }); });

  uidIn.addEventListener("input", function () { uidIn.value = uidIn.value.replace(/\D/g, ""); st.uid = null; st.name = ""; uidIn.classList.remove("verified"); msg("", ""); });
  uidIn.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); addBtn.click(); } });
  var UIDAPI = (D.uidApi || "").trim();
  if (UIDAPI) addBtn.textContent = "Check";
  function accept(v, name, extra) {
    st.uid = v; st.name = name || ""; uidIn.classList.add("verified");
    msg("ok", name ? "✓ " + name + (extra ? " • " + extra : "") : "✓ UID added: " + v);
    vib(12); try { localStorage.setItem("ss_uid", v); } catch (e) {}
  }
  function deepFind(obj, keys) {
    var stack = [obj];
    while (stack.length) {
      var cur = stack.shift();
      if (cur && typeof cur === "object") {
        for (var k in cur) {
          var val = cur[k];
          if (keys.indexOf(k.toLowerCase()) > -1 && (typeof val === "string" || typeof val === "number") && String(val).trim() !== "") return val;
          if (val && typeof val === "object") stack.push(val);
        }
      }
    }
    return null;
  }
  addBtn.addEventListener("click", function () {
    var v = uidIn.value.trim();
    st.uid = null; st.name = ""; uidIn.classList.remove("verified");
    if (!/^\d{6,14}$/.test(v)) return msg("bad", "Enter a valid UID, 6 to 14 digits.");
    if (!UIDAPI) return accept(v);
    addBtn.disabled = true; msg("load", "Checking...");
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    var url = UIDAPI.replace(/\/+$/, "") + (UIDAPI.indexOf("?") > -1 ? "&" : "/?") + "uid=" + encodeURIComponent(v) + (D.uidRegion ? "&region=" + encodeURIComponent(D.uidRegion) : "");
    fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      return r.json().then(function (d) { return { r: r, d: d }; }, function () { return { r: r, d: null }; });
    }).then(function (x) {
      if (x.r.ok && x.d) {
        var info = x.d.AccountInfo || x.d;
        var name = info.AccountName || deepFind(x.d, ["accountname", "nickname", "name"]);
        var lvl = info.AccountLevel != null ? info.AccountLevel : deepFind(x.d, ["accountlevel", "level"]);
        var reg = info.AccountRegion || "";
        if (uidIn.value.trim() !== v) return;
        if (name) accept(v, String(name), [lvl ? "Level " + lvl : "", reg].filter(Boolean).join(" • "));
        else msg("bad", "Player not found for this UID.");
      } else if ([400, 402, 404].indexOf(x.r.status) > -1) {
        msg("bad", "UID is not correct or player not found.");
      } else msg("bad", "UID check failed (" + x.r.status + ")" + (x.d && x.d.error ? ": " + String(x.d.error).slice(0, 90) : "") + ". Try again.");
    }).catch(function () { msg("bad", "UID check failed (no connection to the check server). Try again."); })
      .then(function () { clearTimeout(to); addBtn.disabled = false; });
  });

  $$(".pm", shBody).forEach(function (b) { b.addEventListener("click", function () {
    st.pay = b.dataset.p; $$(".pm", shBody).forEach(function (x) { x.classList.toggle("on", x === b); }); panel(true); vib(10);
  }); });
  function panel(scroll) {
    var box = q(".pp"); if (!st.pay) { box.hidden = true; return; }
    var p = CONFIG.payments[st.pay], amt = total() + " Tk";
    box.hidden = false; box.style.setProperty("--pc", p.color);
    q(".ppl").innerHTML = plogo(st.pay); q(".ppn").textContent = p.name; q(".pam").textContent = amt; q(".pnu").textContent = p.number;
    var qr = q(".qr"); if (p.qr) { qr.src = p.qr; qr.hidden = false; } else qr.hidden = true;
    q(".pst").innerHTML = [
      "Open the " + esc(p.name) + " app" + (p.ussd ? " (or dial <b>" + esc(p.ussd) + "</b>)" : ""),
      "Choose <b>Send Money</b>",
      "Number: <b>" + esc(p.number) + "</b>",
      "Amount: <b>" + esc(amt) + "</b>",
      "Enter your PIN and confirm",
      "Copy the Transaction ID and paste it below"
    ].map(function (s) { return "<li>" + s + "</li>"; }).join("");
    if (scroll) setTimeout(function () { box.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 60);
  }
  $$("[data-copy]", shBody).forEach(function (b) { b.addEventListener("click", function () {
    copy(b.dataset.copy === "amt" ? String(total()) : q(".pnu").textContent, b.dataset.copy === "amt" ? "Amount copied" : "Number copied");
  }); });
  q(".snd").addEventListener("input", function (e) { e.target.value = e.target.value.replace(/\D/g, ""); });

  q(".go").addEventListener("click", function () {
    var sender = q(".snd").value.trim(), trx = q(".trx").value.trim();
    function fail(t) { err.textContent = t; err.classList.remove("shake"); void err.offsetWidth; err.classList.add("shake"); vib(30); }
    err.textContent = "";
    if (!CONFIG.whatsapp || !HAS_PAY) return fail("Ordering is not available yet.");
    if (!st.uid) return fail(UIDAPI ? "Type your UID and press Check. The player name must show up." : "Type your UID and press Add.");
    if (!st.pay) return fail("Choose a payment method.");
    if (!/^01\d{9}$/.test(sender)) return fail("Enter the 11 digit number you paid from.");
    if (trx.length < 6) return fail("Enter the Transaction ID (TrxID).");
    var text =
"🛒 *NEW ORDER* (" + prod.kind + ")\n━━━━━━━━━━━━\n" +
"📦 Package: " + prod.name + "\n🔢 Quantity: " + qty() + "\n💰 Total: " + total() + " Tk\n" +
"🆔 Game ID: " + st.uid + (st.name ? "\n👤 Name: " + st.name : "") + "\n💳 Method: " + CONFIG.payments[st.pay].name + "\n📱 Sender: " + sender + "\n🧾 TrxID: " + trx;
    var url = "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(text);
    var w = null; try { w = window.open(url, "_blank"); } catch (e) {}
    if (!w) window.location.href = url;
    vib([20, 40, 20]);
    shBody.innerHTML =
      '<div class="fin"><div class="ck"><svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></div><h3>Order ready</h3>' +
      '<p>WhatsApp is open with your order written. Press <b>Send</b> there to place it.</p>' +
      '<div class="row"><a class="btn pri" href="' + url + '" target="_blank" rel="noopener">Open WhatsApp again</a>' +
      '<button class="btn line" data-close>Done</button></div></div>';
    shBody.scrollTop = 0;
  });

  shBody.scrollTop = 0; openSheet();
}

/* =====================================================
   BUILD UI
   ===================================================== */
function tile(it) {
  var vis = it.h != null ? '<span class="gm">' + gem(it.h) + "</span>" : '<span class="gm">' + it.icon + "</span>";
  return '<button class="pk" data-pick="' + it.id + '" aria-label="' + esc(it.name) + ", " + it.price + ' Taka">' +
    vis + '<span class="big' + (it.txt ? " txt" : "") + '">' + esc(it.big) + '</span><span class="un">' + esc(it.unit) + '</span><span class="pr">' + it.price + " Tk</span></button>";
}
function buildTopup() {
  function fill(sel, list) { $(sel).innerHTML = list.length ? list.map(tile).join("") : '<p class="empty">Coming soon</p>'; }
  fill("#gDia", DIA); fill("#gMem", MEM); fill("#gLvl", LVL);
}
function buildBanners() {
  $("#bns").innerHTML = BANNERS.map(function (b, i) {
    var art = ART[b.art] ? '<span class="art">' + ART[b.art]() + "</span>" : "";
    var img = b.img ? " img\" style=\"background-image:url('" + esc(b.img) + "')" : "";
    return '<button class="bn ' + esc(b.theme || "th-g") + (b.soon ? " dim" : "") + img + '" data-act="' + esc(b.action) + '">' + (b.img ? "" : art) +
      "<h3>" + esc(b.title) + "</h3><p>" + esc(b.sub || "") + '</p><span class="go-chip' + (b.soon ? "" : " on") + '">' + (b.soon ? "Coming soon" : esc(b.cta || "Open")) + "</span></button>";
  }).join("");
}
function buildMarquee() {
  var g = '<div class="mq-g">' + UPDATES.map(function (u) { return "<span>" + esc(u) + "</span>"; }).join("") + "</div>";
  var el = $("#mq"); el.innerHTML = g + g;
  el.style.setProperty("--mqd", Math.max(24, UPDATES.join("").length * 0.45) + "s");
}
function buildHome() {
  buildMarquee(); buildBanners();
  $("#payStrip").innerHTML = !HAS_PAY ? '<p class="empty">Coming soon</p>' : Object.keys(CONFIG.payments).map(function (k) { return '<span class="pchip">' + plogo(k) + esc(CONFIG.payments[k].name) + "</span>"; }).join("");
  if (CONFIG.whatsapp) $("#waTop").href = "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent("Hello Sadik Store, I need help.");
  else $("#waTop").hidden = true;
}
function act(a) {
  if (a === "like") return openLike();
  if (a === "guild") return go("guild");
  if (a === "topup") go("topup");
}

/* =====================================================
   EVENTS (delegated)
   ===================================================== */
document.addEventListener("click", function (e) { try {
  var t = e.target.closest("[data-go],[data-like],[data-close],[data-pick],[data-back],[data-jump],[data-act]");
  if (!t) return;
  if (t.hasAttribute("data-close")) { closeSheet(); return; }
  if (t.hasAttribute("data-back")) { openLike(); return; }
  if (t.hasAttribute("data-pick")) { var it = P[t.dataset.pick]; if (it) openCheckout(it, it.kind === "Profile Like"); vib(10); return; }
  if (t.hasAttribute("data-jump")) {
    var el = document.getElementById(t.dataset.jump);
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.pageYOffset - 150, behavior: "smooth" });
    return;
  }
  if (t.hasAttribute("data-act")) { act(t.dataset.act); return; }
  if (t.hasAttribute("data-like")) { openLike(); return; }
  if (t.hasAttribute("data-go")) { go(t.dataset.go); }
} catch (err) { if (window.console) console.error(err); unlockIfIdle(); } });

safe(buildHome, "home");
safe(buildTopup, "topup");
safe(preloadLogos, "logos");
safe(siteLogo, "logo");
safe(route, "route");
window.SS_READY = true;
safe(function () {
  var miss = (window.SS_MISS || []).slice();
  var cssOk = true; try { cssOk = getComputedStyle(document.documentElement).getPropertyValue("--ss-css").trim() === "1"; } catch (e) {}
  if (!cssOk && miss.indexOf("style.css") < 0) miss.push("style.css");
  if (!window.SS_DATA && miss.indexOf("data.js") < 0) miss.push("data.js");
  var txt = "v8.4" + (D.version && D.version !== "8.4" ? " (data v" + D.version + ")" : "") + (miss.length ? "  |  Missing: " + miss.join(", ") : "");
  $$(".fs").forEach(function (el) { el.textContent = txt; if (miss.length) el.classList.add("bad"); });
}, "status");
})();
