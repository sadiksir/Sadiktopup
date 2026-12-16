/* =====================================================
   APP.JS  -  SK Store engine (list/price ekhane nai)
   Lists: topup.js, like.js, glory.js   Info: data.js
   ===================================================== */
(function () {
"use strict";

var SK = window.SK = window.SK || {};
var S = SK.site || {};
var VER = "8";
var NAME = S.name || "SK Store";
var X = SK.extra || {};
var deferredInstall = null;
window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferredInstall = e; var b = document.getElementById("inst"); if (b) b.hidden = false; });
var UIDAPI = (S.uidApi || "").trim();
if (UIDAPI && !/^https?:\/\//i.test(UIDAPI)) UIDAPI = "https://" + UIDAPI;
UIDAPI = UIDAPI.replace(/\/+$/, "");
var CATS = [
  { key: "topup", title: "Diamonds",    sub: "Free Fire diamond topup", icon: "gem",   file: "topup.js" },
  { key: "member", title: "Membership",  sub: "Weekly Lite, Weekly and Monthly", icon: "crown", file: "member.js" },
  { key: "level", title: "Level Up Pass", sub: "Level 6 to All Level", icon: "star", file: "level.js" },
  { key: "like",  title: "Profile Like", sub: "Grow your profile likes", icon: "heart", file: "like.js" },
  { key: "glory", title: "Guild Glory",  sub: "Guild glory packs",       icon: "cup",   file: "glory.js" }
];

/* ---------- helpers ---------- */
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
function safe(fn, label) { try { fn(); } catch (e) { if (window.console) console.error("[" + label + "]", e); } }
function vib(n) { try { if (navigator.vibrate) navigator.vibrate(n); } catch (e) {} }
var toastT;
function toast(t) { var el = $("#toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toastT); toastT = setTimeout(function () { el.classList.remove("on"); }, 1600); }

/* ---------- icons ---------- */
var TIER_HUE = [212, 196, 176, 150, 266, 292];
function gem(h) {
  function L(l) { return "hsl(" + h + ",85%," + l + "%)"; }
  return '<svg viewBox="0 0 200 190" width="40" height="38" aria-hidden="true">' +
    '<polygon points="15,95 50,55 65,95" fill="' + L(56) + '"/><polygon points="50,55 150,55 135,95 65,95" fill="' + L(78) + '"/>' +
    '<polygon points="150,55 185,95 135,95" fill="' + L(48) + '"/><polygon points="15,95 65,95 100,178" fill="' + L(40) + '"/>' +
    '<polygon points="65,95 135,95 100,178" fill="' + L(62) + '"/><polygon points="135,95 185,95 100,178" fill="' + L(32) + '"/>' +
    '<polyline points="50,55 150,55 185,95 100,178 15,95 50,55" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="3" stroke-linejoin="round"/></svg>';
}
var ICON = {
  gem: function () { return gem(120); },
  heart: function () { return '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 10c0 5.800-8 11-8 11z" fill="#22d3ee"/><path d="M7 8.500a2.500 2.500 0 0 1 3-1.700" stroke="#fff" stroke-opacity=".6" stroke-width="1.200" fill="none" stroke-linecap="round"/></svg>'; },
  crown: function () { return '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M3 8l4.500 4L12 5l4.500 7L21 8l-2 11H5z" fill="#22d3ee"/><path d="M5 19h14" stroke="#0e8fa8" stroke-width="1.500"/></svg>'; },
  star: function () { return '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M12 2.500l2.900 6.200 6.800.8-5 4.700 1.300 6.700L12 17.500 6 20.900l1.300-6.700-5-4.700 6.800-.8z" fill="#22d3ee"/></svg>'; },
  cup: function () { return '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true" fill="none" stroke="#22d3ee" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>'; }
};

/* ---------- read lists (file na thakle null = Coming soon) ---------- */
var ITEMS = {};
function catIcon(key) { var c = CATS.filter(function (x) { return x.key === key; })[0]; return ICON[c ? c.icon : "gem"](); }
function readList(key) {
  var d = SK[key];
  if (!d || typeof d !== "object") return null;
  var groups = d.groups || (d.items ? [{ name: "", items: d.items }] : []);
  var out = [], count = 0;
  groups.forEach(function (g, gi) {
    var items = (g && g.items || []).filter(function (it) { return it && it.label != null && isFinite(Number(it.price)); });
    items.forEach(function (it, ii) { it._id = key + ":" + gi + ":" + ii; it._cat = key; it.price = Number(it.price); ITEMS[it._id] = it; });
    if (items.length) { out.push({ name: g.name || "", items: items }); count += items.length; }
  });
  return count ? { title: d.title, note: d.note || [], groups: out, count: count } : null;
}

/* ---------- build UI ---------- */
var active = null;
var CAT_COL = { topup: ["#2f7bff", "#22d3ee"], member: ["#8b5cf6", "#2f7bff"], level: ["#19e07a", "#22d3ee"], like: ["#f43f8e", "#8b5cf6"], glory: ["#f59e0b", "#f43f8e"] };
function buildCats() {
  $("#catRow").innerHTML = CATS.map(function (c) {
    var d = readList(c.key), col = CAT_COL[c.key] || CAT_COL.topup;
    return '<button class="bc' + (d ? " has" : "") + '" data-cat="' + c.key + '" style="--c1:' + col[0] + ';--c2:' + col[1] + '" aria-label="' + esc(c.title) + '">' +
      '<span class="fb"><span class="ci">' + ICON[c.icon]() + '</span><span class="tx"><b>' + esc(c.title) + '</b><small>' + esc(c.sub) + '</small></span></span>' +
      '<span class="pill">' + (d ? d.count + " packs" : "Coming soon") + "</span></button>";
  }).join("");
  $("#nv").innerHTML = CATS.map(function (c) { return '<button data-cat="' + c.key + '">' + esc(c.title) + "</button>"; }).join("");
  CATS.forEach(function (c) { catPic(c.key); });
}
/* img/topup.jpg (ba .png/.webp) upload korle oi category er banner hoye jabe */
function catPic(key) {
  var c = [];
  ["jpg", "png", "webp", "jpeg"].forEach(function (e) { c.push("img/" + key + "." + e); c.push(key + "." + e); });
  var i = 0, im = new Image();
  im.onload = function () {
    var b = $('.bc[data-cat="' + key + '"]'); if (!b) return;
    b.classList.add("pic"); if (im.naturalWidth / im.naturalHeight > 1.5) b.classList.add("wide");
    var t = document.createElement("img"); t.className = "pc"; t.alt = ""; t.src = im.src; b.insertBefore(t, b.firstChild);
  };
  im.onerror = function () { i++; if (i < c.length) im.src = c[i]; };
  im.src = c[0];
}
function tile(it, i, small) {
  var vis = it.tier != null ? gem(TIER_HUE[Math.min(5, Math.max(0, it.tier))]) : (it.icon || catIcon(it._cat));
  return '<button class="pk" style="--i:' + i + '" data-pick="' + esc(it._id) + '" aria-label="' + esc(it.label + " " + (it.unit || "")) + ", " + it.price + ' Taka">' +
    '<span class="gm">' + vis + '</span><span class="big' + (small ? " txt" : "") + '">' + esc(it.label) + '</span><span class="un">' + esc(it.unit || "") + '</span>' +
    '<span class="ft"><span class="pr">' + it.price + ' Tk</span><span class="go">+</span></span><span class="bd" hidden></span></button>';
}
function showCat(key, scroll) {
  var c = CATS.filter(function (x) { return x.key === key; })[0]; if (!c) return;
  active = key;
  var d = readList(key), n = 0, html;
  html = '<div class="tabs" role="tablist">' + CATS.map(function (x) { return '<button class="tb" role="tab" data-cat="' + x.key + '">' + esc(x.title) + "</button>"; }).join("") + "</div>" +
    '<div class="st-head"><div><h2 class="h2">' + esc((d && d.title) || c.title) + "</h2><p>" + esc(c.sub) + "</p></div>" +
    (d && d.note.length ? '<div class="notes">' + d.note.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</div>" : "") + "</div>";
  if (d) {
    var small = d.groups.some(function (g) { return g.items.some(function (it) { return String(it.label).length > 7; }); });
    d.groups.forEach(function (g) {
      html += (g.name ? '<h3 class="gname">' + esc(g.name) + "</h3>" : "") + '<div class="grid">' + g.items.map(function (it) { return tile(it, n++, small); }).join("") + "</div>";
    });
  } else {
    html += '<div class="empty"><div class="ei">' + ICON[c.icon]() + "</div><h3>Coming soon</h3><p>These packs have not been added yet.</p></div>";
  }
  $("#stage").innerHTML = html;
  $$("[data-cat]").forEach(function (b) { b.classList.toggle("on", b.dataset.cat === key); });
  syncCart();
  if (scroll) { var st = $("#stage"); window.scrollTo({ top: st.getBoundingClientRect().top + window.pageYOffset - 72, behavior: "smooth" }); }
}

/* ---------- order sheet ---------- */
var sh = $("#sh"), shBody = $("#shBody"), shOpen = false;
function openSheet() {
  if (shOpen) return; shOpen = true;
  try { history.pushState({ sheet: 1 }, ""); } catch (e) {}
  sh.classList.add("on"); sh.setAttribute("aria-hidden", "false"); document.documentElement.classList.add("lock");
}
function hideSheet() { shOpen = false; sh.classList.remove("on"); sh.setAttribute("aria-hidden", "true"); document.documentElement.classList.remove("lock"); }
function closeSheet() { if (!shOpen) return; if (history.state && history.state.sheet) history.back(); else hideSheet(); }
function unlockIfIdle() { if (!shOpen) { document.documentElement.classList.remove("lock"); sh.classList.remove("on"); } }
window.addEventListener("popstate", function () { if (shOpen) hideSheet(); unlockIfIdle(); });
window.addEventListener("pageshow", unlockIfIdle);
window.addEventListener("error", unlockIfIdle);
document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });

/* ---------- cart (multi select) ---------- */
var CART = {}, CART_ORDER = [];
function itemName(it) { return it.name || (it.label + (it.unit ? " " + it.unit : "")); }
function lineQty(id) { return CART[id] || 0; }
function cartCount() { return CART_ORDER.length; }
function cartTotal() { return CART_ORDER.reduce(function (s, id) { return s + ITEMS[id].price * CART[id]; }, 0); }
var CART_READY = false;
function syncCart() {
  var n = cartCount();
  var bar = $("#cartbar"); bar.hidden = n === 0;
  document.body.classList.toggle("hascart", n > 0);
  $("#cbN").textContent = n; $("#cbT").textContent = cartTotal() + " Tk";
  var bn = $("#bnN"); if (bn) { bn.hidden = n === 0; bn.textContent = n; }
  $$(".pk").forEach(function (b) {
    var q = lineQty(b.dataset.pick), bd = $(".bd", b);
    b.classList.toggle("sel", q > 0);
    if (bd) { bd.hidden = q === 0; bd.textContent = q > 1 ? "x" + q : "Added"; }
  });
  if (CART_READY) { try { if (cartCount()) localStorage.setItem("sk_cart", JSON.stringify({ c: CART, o: CART_ORDER })); else localStorage.removeItem("sk_cart"); } catch (e) {} }
}
function removeFromCart(id) {
  var it = ITEMS[id]; if (!it || !CART[id]) return;
  delete CART[id]; CART_ORDER.splice(CART_ORDER.indexOf(id), 1);
  toast("Removed: " + itemName(it)); syncCart();
}
function addToCart(id) {
  var it = ITEMS[id]; if (!it) return;
  if (!CART[id]) { CART[id] = 1; CART_ORDER.push(id); toast("Added: " + itemName(it)); }
  else if (it.single) { delete CART[id]; CART_ORDER.splice(CART_ORDER.indexOf(id), 1); toast("Removed: " + itemName(it)); }
  else { CART[id] = Math.min(99, CART[id] + 1); toast(itemName(it) + " x" + CART[id]); }
  syncCart();
}

/* ---------- login gate (auth.js thakle order er age login lagbe) ---------- */
function needLogin() { return !!window.SK_AUTH && !window.SK_USER; }
function saveCartForLogin() {
  try { localStorage.setItem("sk_cart", JSON.stringify({ c: CART, o: CART_ORDER })); localStorage.setItem("sk_after", "1"); } catch (e) {}
}
function loginGate() {
  saveCartForLogin();
  clearTimeout(toastT); $("#toast").classList.remove("on");
  shBody.innerHTML =
    '<div class="mh"><h3>Log in to order</h3><button class="x" data-close aria-label="Close">✕</button></div>' +
    '<p class="note" style="margin:6px 0 18px;text-align:left">Please log in or create an account first. Your selected packs will stay in your order.</p>' +
    '<a class="send" href="login.html" style="display:flex;text-decoration:none;justify-content:center">Log in / Sign up</a>' +
    '<button class="more" type="button" data-close>Keep browsing</button>';
  openSheet();
}
function restoreCart() {
  var raw = null, after = null;
  try { raw = localStorage.getItem("sk_cart"); after = localStorage.getItem("sk_after"); localStorage.removeItem("sk_after"); } catch (e) {}
  CART_READY = true;
  if (!raw) return;
  var d; try { d = JSON.parse(raw); } catch (e) { return; }
  ((d && d.o) || []).forEach(function (id) {
    var n = d.c && d.c[id];
    if (ITEMS[id] && n > 0 && !CART[id]) { CART[id] = Math.min(99, n | 0); CART_ORDER.push(id); }
  });
  syncCart();
  if (after && cartCount()) setTimeout(function () { if (!needLogin()) openCart(); else syncCart(); }, 500);
}

function openCart() {
  if (!cartCount()) { toast("Pick a pack first"); return; }
  if (needLogin()) { loginGate(); return; }
  clearTimeout(toastT); $("#toast").classList.remove("on");
  var saved = "", savedWp = ""; try { saved = localStorage.getItem("sk_uid") || ""; savedWp = localStorage.getItem("sk_wp") || ""; } catch (e) {}
  var can = !!S.whatsapp;
  var pays = ((X.payments || []).filter(function (p) { return p && p.name && /^\d{8,14}$/.test(String(p.number || "").replace(/\D/g, "")); }));
  var lastPm = -1; try { lastPm = parseInt(localStorage.getItem("sk_pm"), 10); } catch (e) {}
  shBody.innerHTML =
    '<div class="mh"><h3>Your order</h3><button class="x" data-close aria-label="Close">✕</button></div>' +
    '<div class="lines" id="lines"></div>' +
    '<button class="more" type="button" data-close>+ Add more packs</button>' +
    '<div class="lbl">Game ID<em>CODE ONLY</em></div>' +
    '<div class="uidrow"><input class="in-t uid" type="text" inputmode="numeric" maxlength="14" placeholder="Example: 123456789" value="' + esc(saved) + '" aria-label="Game ID">' +
    (UIDAPI ? '<button class="chk" type="button">Check</button>' : "") + '</div>' +
    '<p class="res" hidden></p>' +
    '<div class="lbl">WhatsApp number<em>YOUR NUMBER</em></div>' +
    '<input class="in-t wp" type="tel" inputmode="numeric" maxlength="11" placeholder="01XXXXXXXXX" value="' + esc(savedWp) + '" aria-label="Your WhatsApp number">' +
    (pays.length ? '<div class="lbl">Payment method<em>PAY FIRST</em></div><div class="pms">' + pays.map(function (p, i) {
      return '<button type="button" class="pm" data-pm="' + i + '"><img src="' + esc(p.img || (String(p.id || p.name).toLowerCase() + ".png")) + '" alt="" onerror="this.style.display=\'none\'"><span>' + esc(p.name) + "</span></button>";
    }).join("") + '</div><div class="pbox" hidden><p>Send <b class="pamt"></b> to this number</p><div class="pnum"><b class="pn"></b><button type="button" class="cp">Copy</button></div><small class="pkind"></small></div>' +
    '<div class="lbl">Transaction ID<em>FROM YOUR SMS</em></div><input class="in-t trx" type="text" maxlength="20" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="Example: 9K3X7L2M1P" aria-label="Transaction ID">' : "") +
    '<p class="err"></p>' +
    (can ? "" : '<p class="note">Ordering is not set up yet. Please come back soon.</p>') +
    '<button class="send" type="button"' + (can ? "" : " disabled") + '>Send order on WhatsApp<b class="tot">0 Tk</b></button>';

  var q = function (s) { return $(s, shBody); };
  var uid = q(".uid"), err = q(".err"), res = q(".res"), chk = q(".chk"), ver = null;
  function say(cls, t) { err.textContent = ""; res.hidden = !t; res.className = "res " + cls; res.textContent = t; }
  function deepFind(obj, keys) {
    var stack = [obj];
    while (stack.length) {
      var cur = stack.shift();
      if (cur && typeof cur === "object") for (var k in cur) {
        var val = cur[k];
        if (keys.indexOf(k.toLowerCase()) > -1 && (typeof val === "string" || typeof val === "number") && String(val).trim() !== "") return val;
        if (val && typeof val === "object") stack.push(val);
      }
    }
    return null;
  }
  function renderLines() {
    if (!cartCount()) { closeSheet(); syncCart(); return; }
    q("#lines").innerHTML = CART_ORDER.map(function (id) {
      var it = ITEMS[id], n = CART[id];
      var icon = it.tier != null ? gem(TIER_HUE[Math.min(5, Math.max(0, it.tier))]) : (it.icon || catIcon(it._cat));
      return '<div class="cline"><span class="gm">' + icon + '</span><div class="lt"><b>' + esc(itemName(it)) + '</b><small>' + it.price + ' Tk' + (it.single ? "" : " each") + '</small></div>' +
        (it.single ? "" : '<div class="qty"><button data-ql="' + esc(id) + '" data-d="-1" aria-label="Less">−</button><span class="qn">' + n + '</span><button data-ql="' + esc(id) + '" data-d="1" aria-label="More">+</button></div>') +
        '<b class="lp">' + it.price * n + ' Tk</b><button class="rm" data-rm="' + esc(id) + '" aria-label="Remove">✕</button></div>';
    }).join("");
    q(".tot").textContent = cartTotal() + " Tk";
    var pa = q(".pamt"); if (pa) pa.textContent = cartTotal() + " Tk";
    syncCart();
  }
  q("#lines").addEventListener("click", function (e) {
    var b = e.target.closest("[data-ql],[data-rm]"); if (!b) return;
    var id = b.dataset.ql || b.dataset.rm;
    if (b.hasAttribute("data-rm")) { delete CART[id]; CART_ORDER.splice(CART_ORDER.indexOf(id), 1); }
    else { var n = CART[id] + parseInt(b.dataset.d, 10); if (n < 1) { delete CART[id]; CART_ORDER.splice(CART_ORDER.indexOf(id), 1); } else CART[id] = Math.min(99, n); }
    vib(8); renderLines();
  });

  var wp = q(".wp"), trx = q(".trx"), pbox = q(".pbox"), pmSel = -1;
  function showPm(i) {
    pmSel = i; var p = pays[i]; if (!p) return;
    $$(".pm", shBody).forEach(function (b, k) { b.classList.toggle("on", k === i); });
    pbox.hidden = false; q(".pn").textContent = String(p.number).replace(/\s+/g, ""); q(".pkind").textContent = p.kind || ""; q(".pamt").textContent = cartTotal() + " Tk"; err.textContent = "";
  }
  if (pays.length) {
    shBody.addEventListener("click", function (e) {
      var b = e.target.closest(".pm"); if (b) { showPm(parseInt(b.dataset.pm, 10)); vib(8); return; }
      if (e.target.closest(".cp")) {
        var num = q(".pn").textContent;
        function ok() { toast("Number copied"); }
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(num).then(ok, function () {}); else { try { var ta = document.createElement("textarea"); ta.value = num; document.body.appendChild(ta); ta.select(); document.execCommand("copy"); ta.remove(); ok(); } catch (x) {} }
      }
    });
    trx.addEventListener("input", function () { trx.value = trx.value.replace(/[^A-Za-z0-9]/g, "").toUpperCase(); err.textContent = ""; });
    if (lastPm > -1 && pays[lastPm]) showPm(lastPm);
  }
  wp.addEventListener("input", function () { wp.value = wp.value.replace(/\D/g, ""); err.textContent = ""; });
  uid.addEventListener("input", function () { uid.value = uid.value.replace(/\D/g, ""); err.textContent = ""; ver = null; say("", ""); });
  uid.addEventListener("keydown", function (e) { if (e.key === "Enter" && chk) { e.preventDefault(); chk.click(); } });
  if (chk) chk.addEventListener("click", function () {
    var v = uid.value.trim(); ver = null;
    if (!/^\d{6,14}$/.test(v)) return say("bad", "Enter a valid Game ID, 6 to 14 digits.");
    chk.disabled = true; say("load", "Checking...");
    var ctl = window.AbortController ? new AbortController() : null, to = setTimeout(function () { if (ctl) ctl.abort(); }, 15000);
    var url = UIDAPI + (UIDAPI.indexOf("?") > -1 ? "&" : "/?") + "uid=" + encodeURIComponent(v) + (S.uidRegion ? "&region=" + encodeURIComponent(S.uidRegion) : "");
    fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      return r.json().then(function (d) { return { r: r, d: d }; }, function () { return { r: r, d: null }; });
    }).then(function (x) {
      if (uid.value.trim() !== v) return;
      if (x.r.ok && x.d) {
        var info = x.d.AccountInfo || x.d;
        var nm = info.AccountName || deepFind(x.d, ["accountname", "nickname", "name"]);
        var lv = info.AccountLevel != null ? info.AccountLevel : deepFind(x.d, ["accountlevel", "level"]);
        var rg = info.AccountRegion || "";
        if (nm) { ver = { uid: v, name: String(nm) }; say("ok", "✓ " + nm + [lv ? " • Level " + lv : "", rg ? " • " + rg : ""].join("")); vib(12); }
        else say("bad", "Player not found for this Game ID.");
      } else if ([400, 402, 404].indexOf(x.r.status) > -1) say("bad", "Game ID is not correct or player not found.");
      else say("bad", "Check failed (" + x.r.status + ")" + (x.d && x.d.error ? ": " + String(x.d.error).slice(0, 90) : "") + ". Try again.");
    }).catch(function () { say("bad", "Check failed, could not reach the check server. Try again."); })
      .then(function () { clearTimeout(to); chk.disabled = false; });
  });

  q(".send").addEventListener("click", function () {
    var v = uid.value.trim();
    if (!cartCount()) return;
    if (needLogin()) { loginGate(); return; }
    if (!/^\d{6,14}$/.test(v)) { err.textContent = "Enter a valid Game ID, 6 to 14 digits."; vib(30); return; }
    if (UIDAPI && !(ver && ver.uid === v)) { err.textContent = "Press Check first. The player name must show up."; vib(30); return; }
    var wpv = wp.value.trim();
    if (!/^01\d{9}$/.test(wpv)) { err.textContent = "Enter your 11 digit WhatsApp number (01XXXXXXXXX)."; vib(30); return; }
    var pm = null, tid = "";
    if (pays.length) {
      if (pmSel < 0) { err.textContent = "Choose how you paid (bKash, Nagad or Rocket)."; vib(30); return; }
      tid = trx.value.trim();
      if (!/^[A-Za-z0-9]{6,20}$/.test(tid)) { err.textContent = "Enter the Transaction ID from your payment SMS."; vib(30); trx.focus(); return; }
      pm = pays[pmSel];
    }
    try { localStorage.setItem("sk_uid", v); localStorage.setItem("sk_wp", wpv); if (pm) localStorage.setItem("sk_pm", String(pmSel)); } catch (e) {}
    var lines = CART_ORDER.map(function (id) { var it = ITEMS[id], n = CART[id]; return "📦 " + itemName(it) + " x" + n + " = " + it.price * n + " Tk"; });
    var text = "🛒 *NEW ORDER* (" + NAME + ")\n━━━━━━━━━━━━\n" + lines.join("\n") + "\n━━━━━━━━━━━━\n💰 Total: " + cartTotal() + " Tk\n🆔 Game ID: " + v + (ver && ver.uid === v ? "\n👤 Name: " + ver.name : "") + "\n📱 WhatsApp: " + wpv + (pm ? "\n💳 Payment: " + pm.name + (pm.kind ? " (" + pm.kind + ")" : "") + " → " + String(pm.number).replace(/\s+/g, "") + "\n🧾 TrxID: " + tid : "") + (window.SK_USER ? "\n🔑 Account: " + window.SK_USER : "");
    var url = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(text);
    var w = null; try { w = window.open(url, "_blank"); } catch (e) {}
    if (!w) window.location.href = url;
    vib([20, 40, 20]);
    try {
      if (window.SK_AUTH && window.SK_AUTH.logOrder) window.SK_AUTH.logOrder({
        items: CART_ORDER.map(function (id) { var it = ITEMS[id]; return { n: itemName(it), q: CART[id], p: it.price }; }),
        total: cartTotal(), uid: v, wa: wpv
      });
    } catch (e) {}
    CART = {}; CART_ORDER = []; syncCart();
    shBody.innerHTML =
      '<div class="fin"><div class="ck"><svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></div><h3>Order ready</h3>' +
      '<p>WhatsApp is open with your order written. Press <b>Send</b> there to place it.</p>' +
      '<div class="row"><a class="btn pri" href="' + url + '" target="_blank" rel="noopener">Open WhatsApp again</a><button class="btn line" data-close>Done</button></div></div>';
    shBody.scrollTop = 0;
  });
  renderLines(); shBody.scrollTop = 0; openSheet();
}

/* ---------- events (delegated, wrapped so nothing can freeze the page) ---------- */
document.addEventListener("click", function (e) { try {
  var t = e.target.closest("[data-cat],[data-pick],[data-close],[data-cart],[data-go]");
  if (!t) return;
  if (t.hasAttribute("data-go")) return goTo(t.dataset.go);
  if (t.hasAttribute("data-close")) return closeSheet();
  if (t.hasAttribute("data-cart")) return openCart();
  if (t.hasAttribute("data-pick")) {
    var pid = t.dataset.pick;
    if (e.target.closest(".go") && lineQty(pid)) { removeFromCart(pid); vib(10); return; }
    addToCart(pid); vib(10); return;
  }
  if (t.hasAttribute("data-cat")) { showCat(t.dataset.cat, true); vib(8); }
} catch (err) { if (window.console) console.error(err); unlockIfIdle(); } });

/* 3D tilt + glow on pack cards (mouse only) */
document.addEventListener("pointermove", function (e) {
  if (e.pointerType !== "mouse") return;
  var c = e.target.closest ? e.target.closest(".pk") : null; if (!c) return;
  var r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
  c.style.setProperty("--rx", ((.5 - y) * 9).toFixed(1) + "deg"); c.style.setProperty("--ry", ((x - .5) * 11).toFixed(1) + "deg");
  c.style.setProperty("--mx", (x * 100).toFixed(0) + "%"); c.style.setProperty("--my", (y * 100).toFixed(0) + "%");
}, { passive: true });
document.addEventListener("pointerout", function (e) {
  var c = e.target.closest ? e.target.closest(".pk") : null;
  if (c && !c.contains(e.relatedTarget)) { c.style.setProperty("--rx", "0deg"); c.style.setProperty("--ry", "0deg"); }
}, { passive: true });

/* ---------- top notice, banners, info cards ---------- */
function goTo(id) {
  var el = id === "top" ? null : document.getElementById(id);
  window.scrollTo({ top: el ? el.getBoundingClientRect().top + window.pageYOffset - 70 : 0, behavior: "smooth" });
  $$("#bnv [data-go]").forEach(function (b) { b.classList.toggle("on", b.dataset.go === id); });
}
function fixUrl(u) { u = String(u || "").trim(); if (!u) return ""; return /^(https?:|mailto:|tel:)/i.test(u) ? u : "https://" + u; }
function initNotice() {
  var t = (X.notice || "").trim(), el = $("#notice"); if (!t) return;
  var one = "<span>" + esc(t) + "</span>";
  $("#noticeT").innerHTML = one + one + one + one; el.hidden = false;
}
function initBanners() {
  var list = (SK.banners || []).filter(function (b) { return b && b.img; });
  var ok = [], left = list.length;
  function fin() { if (--left === 0) render(); }
  if (!left) return render();
  list.forEach(function (b, i) { var im = new Image(); im.onload = function () { ok[i] = b; fin(); }; im.onerror = fin; im.src = b.img; });

  function render() {
    var slides = ok.filter(Boolean);
    if (!slides.length) slides = [
      { title: "Free Fire Diamonds", sub: "Fixed price. Order in a minute.", cat: "topup", c: ["#2f7bff", "#22d3ee"] },
      { title: "Weekly & Monthly", sub: "Membership packs at fixed prices.", cat: "member", c: ["#8b5cf6", "#2f7bff"] },
      { title: "Level Up Pass", sub: "Level 6 to All Level.", cat: "level", c: ["#19e07a", "#22d3ee"] }
    ];
    var trk = $("#trk"), dots = $("#dots"), n = slides.length;
    trk.innerHTML = slides.map(function (b) {
      var st = b.img ? "" : ' style="--c1:' + b.c[0] + ";--c2:" + b.c[1] + '"';
      var inner = b.img ? '<img src="' + esc(b.img) + '" alt="' + esc(b.alt || "") + '" draggable="false">' : '<span class="dt"><b>' + esc(b.title) + "</b><small>" + esc(b.sub) + "</small></span>";
      var cls = "sl" + (b.img ? "" : " df");
      if (b.cat) return '<button class="' + cls + '" data-cat="' + esc(b.cat) + '"' + st + ' aria-label="' + esc(b.alt || b.title || "Banner") + '">' + inner + "</button>";
      if (b.link && /^(https?:\/\/|[\w\-\/.]+$)/i.test(b.link)) return '<a class="' + cls + '" href="' + esc(b.link) + '" target="_blank" rel="noopener"' + st + ">" + inner + "</a>";
      return '<div class="' + cls + '"' + st + ">" + inner + "</div>";
    }).join("");
    dots.innerHTML = n > 1 ? slides.map(function () { return "<i></i>"; }).join("") : "";
    if (n < 2) { $("#arL").hidden = true; $("#arR").hidden = true; }
    var idx = 0, timer = 0, rs = 0, raf = 0;
    function mark() { idx = Math.round(trk.scrollLeft / Math.max(1, trk.clientWidth)); $$("i", dots).forEach(function (d, i) { d.classList.toggle("on", i === idx); }); }
    function show(i) { trk.scrollTo({ left: ((i % n) + n) % n * trk.clientWidth, behavior: "smooth" }); }
    function play() { clearInterval(timer); if (n < 2 || (window.matchMedia && matchMedia("(prefers-reduced-motion:reduce)").matches)) return; timer = setInterval(function () { show(idx + 1); }, 4500); }
    function pause() { clearInterval(timer); clearTimeout(rs); rs = setTimeout(play, 9000); }
    trk.addEventListener("scroll", function () { cancelAnimationFrame(raf); raf = requestAnimationFrame(mark); }, { passive: true });
    ["pointerdown", "touchstart", "wheel"].forEach(function (ev) { trk.addEventListener(ev, pause, { passive: true }); });
    $("#arL").addEventListener("click", function () { pause(); show(idx - 1); });
    $("#arR").addEventListener("click", function () { pause(); show(idx + 1); });
    mark(); play();
  }
}
function initInfo() {
  var rules = X.rules || [], guide = X.uidGuide || [], C = X.contact || {}, h = "";
  if (rules.length) h += '<section class="card rules"><h3>Rules &amp; conditions</h3><ul>' + rules.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ul></section>";
  if (guide.length) h += '<details class="card guide"><summary>How to find your Game ID</summary><ol>' + guide.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + "</ol></details>";
  var cl = [];
  if (S.whatsapp) cl.push('<a class="wa" href="https://wa.me/' + esc(S.whatsapp) + '" target="_blank" rel="noopener">WhatsApp</a>');
  if (C.telegram) cl.push('<a href="' + esc(fixUrl(C.telegram)) + '" target="_blank" rel="noopener">Telegram</a>');
  if (C.facebook) cl.push('<a href="' + esc(fixUrl(C.facebook)) + '" target="_blank" rel="noopener">Facebook</a>');
  if (C.email) cl.push('<a href="mailto:' + esc(C.email) + '">Email</a>');
  if (C.phone) cl.push('<a href="tel:' + esc(C.phone) + '">Call us</a>');
  if (cl.length) h += '<section class="card contact"><h3>Contact us</h3><div class="cl">' + cl.join("") + "</div>" + (X.hours ? "<small>" + esc(X.hours) + "</small>" : "") + "</section>";
  var apk = (X.apk || "").trim();
  h += '<section class="card app"><span class="ph"><svg viewBox="0 0 24 24" fill="none" stroke="#031018" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/></svg></span><div><h3>Our mobile app</h3><p>Order faster from your home screen.</p><div class="ab">' +
    (apk ? '<a class="abtn" id="apk" href="' + esc(apk) + '" download>Download app</a>' : '<span class="abtn off">App coming soon</span>') +
    '<button class="abtn alt" id="inst" type="button"' + (deferredInstall ? "" : " hidden") + '>Add to home screen</button></div>' +
    (apk ? "<small>Android only. If your phone asks, allow installs from this browser.</small>" : "") + "</div></section>";
  $("#info").innerHTML = h;
  if (apk && window.fetch) fetch(apk, { method: "HEAD" }).then(function (r) { if (r.status === 404) { var a = $("#apk"); if (a) { a.outerHTML = '<span class="abtn off">App coming soon</span>'; } } }).catch(function () {});
  $("#flinks").innerHTML = [["About us", "about"], ["Delivery", "delivery"], ["Refund", "refund"], ["Privacy", "privacy"], ["Terms", "terms"]].map(function (l) { return '<a href="info.html#' + l[1] + '">' + l[0] + "</a>"; }).join("");
  var ib = $("#inst"); if (ib) ib.addEventListener("click", function () { if (!deferredInstall) return; deferredInstall.prompt(); deferredInstall = null; ib.hidden = true; });
}

/* ---------- init ---------- */
safe(function () {
  buildCats();
  var first = CATS.filter(function (c) { return readList(c.key); })[0];
  showCat(first ? first.key : "topup", false);
  restoreCart();
  if (location.hash === "#order") { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} setTimeout(function () { if (cartCount()) openCart(); else toast("Pick a pack first"); }, 500); }
}, "build");

safe(function () {
  if (S.whatsapp) { var a = $("#sup"); a.href = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent("Hello " + NAME + ", I need help."); a.hidden = false; }
}, "help");
safe(initNotice, "notice");
safe(initBanners, "banners");
safe(initInfo, "info");

safe(function () {
  var sent = $("#sent");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { document.body.classList.toggle("scrolled", !en[0].isIntersecting); }).observe(sent);
  } else window.addEventListener("scroll", function () { document.body.classList.toggle("scrolled", window.scrollY > 40); }, { passive: true });
}, "bar");

/* logo: logo.png (ba logo.jpg/webp/svg) upload korlei header e boshe jabe */
safe(function () {
  var c = ["logo.png", "logo.webp", "logo.jpg", "logo.jpeg", "logo.svg", "img/logo.png"], i = 0, im = new Image();
  im.onload = function () {
    var lg = $(".logo .lg"); if (!lg) return;
    lg.classList.add("has"); lg.innerHTML = '<img src="' + c[i] + '" alt="' + esc(NAME) + '">';
    var f = document.querySelector('link[rel="icon"]'); if (f) f.href = c[i];
  };
  im.onerror = function () { i++; if (i < c.length) im.src = c[i]; };
  im.src = c[0];
}, "logo");

/* footer status: which files are missing */
safe(function () {
  var miss = (window.__miss || []).slice();
  var cssOk = true; try { cssOk = getComputedStyle(document.documentElement).getPropertyValue("--ss-css").trim() === "1"; } catch (e) {}
  if (!cssOk && miss.indexOf("style.css") < 0) miss.push("style.css");
  var cv = ""; try { cv = getComputedStyle(document.documentElement).getPropertyValue("--ss-ver").trim(); } catch (e) {}
  if (cssOk && cv !== VER) miss.push("style.css (old version, upload the new one)");
  var el = $("#fs");
  el.innerHTML = esc(NAME) + " &copy; 2026" + (miss.length ? ' &nbsp;|&nbsp; <span class="bad">Not found: ' + esc(miss.join(", ")) + "</span>" : "");
}, "status");

window.SK_READY = true;
})();
