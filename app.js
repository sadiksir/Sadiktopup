/* =====================================================
   APP.JS  -  SK Store engine (list/price ekhane nai)
   Lists: topup.js, like.js, glory.js   Info: data.js
   ===================================================== */
(function () {
"use strict";

var SK = window.SK = window.SK || {};
var S = SK.site || {};
var NAME = S.name || "SK Store";
var UIDAPI = (S.uidApi || "").trim();
if (UIDAPI && !/^https?:\/\//i.test(UIDAPI)) UIDAPI = "https://" + UIDAPI;
UIDAPI = UIDAPI.replace(/\/+$/, "");
var CATS = [
  { key: "topup", title: "Diamonds",    sub: "Free Fire diamond topup", icon: "gem",   file: "topup.js" },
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
var TIER_HUE = [88, 105, 125, 145, 162, 178];
function gem(h) {
  function L(l) { return "hsl(" + h + ",85%," + l + "%)"; }
  return '<svg viewBox="0 0 200 190" aria-hidden="true">' +
    '<polygon points="15,95 50,55 65,95" fill="' + L(56) + '"/><polygon points="50,55 150,55 135,95 65,95" fill="' + L(78) + '"/>' +
    '<polygon points="150,55 185,95 135,95" fill="' + L(48) + '"/><polygon points="15,95 65,95 100,178" fill="' + L(40) + '"/>' +
    '<polygon points="65,95 135,95 100,178" fill="' + L(62) + '"/><polygon points="135,95 185,95 100,178" fill="' + L(32) + '"/>' +
    '<polyline points="50,55 150,55 185,95 100,178 15,95 50,55" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="3" stroke-linejoin="round"/></svg>';
}
var ICON = {
  gem: function () { return gem(120); },
  heart: function () { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 10c0 5.800-8 11-8 11z" fill="#b9ff4a"/><path d="M7 8.500a2.500 2.500 0 0 1 3-1.700" stroke="#fff" stroke-opacity=".6" stroke-width="1.200" fill="none" stroke-linecap="round"/></svg>'; },
  cup: function () { return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#b9ff4a" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>'; }
};

/* ---------- read lists (file na thakle null = Coming soon) ---------- */
var ITEMS = {};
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
function buildCats() {
  $("#catRow").innerHTML = CATS.map(function (c) {
    var d = readList(c.key);
    return '<button class="cp' + (d ? " has" : "") + '" data-cat="' + c.key + '"><span class="ci">' + ICON[c.icon]() + '</span>' +
      '<span class="tx"><b>' + esc(c.title) + '</b><small>' + esc(c.sub) + '</small></span>' +
      '<span class="pill">' + (d ? d.count + " packs" : "Coming soon") + "</span></button>";
  }).join("");
  $("#nv").innerHTML = CATS.map(function (c) { return '<button data-cat="' + c.key + '">' + esc(c.title) + "</button>"; }).join("");
}
function tile(it, i) {
  var vis = it.tier != null ? gem(TIER_HUE[Math.min(5, Math.max(0, it.tier))]) : (it.icon || ICON[it._cat === "like" ? "heart" : "gem"]());
  return '<button class="pk" style="--i:' + i + '" data-pick="' + esc(it._id) + '" aria-label="' + esc(it.label + " " + (it.unit || "")) + ", " + it.price + ' Taka">' +
    '<span class="gm">' + vis + '</span><span class="big">' + esc(it.label) + '</span><span class="un">' + esc(it.unit || "") + '</span>' +
    '<span class="ft"><span class="pr">' + it.price + ' Tk</span><span class="go">+</span></span></button>';
}
function showCat(key, scroll) {
  var c = CATS.filter(function (x) { return x.key === key; })[0]; if (!c) return;
  active = key;
  var d = readList(key), n = 0, html;
  html = '<div class="st-head"><div><h2 class="h2">' + esc((d && d.title) || c.title) + "</h2><p>" + esc(c.sub) + "</p></div>" +
    (d && d.note.length ? '<div class="notes">' + d.note.map(function (t) { return "<span>" + esc(t) + "</span>"; }).join("") + "</div>" : "") + "</div>";
  if (d) {
    d.groups.forEach(function (g) {
      html += (g.name ? '<h3 class="gname">' + esc(g.name) + "</h3>" : "") + '<div class="grid">' + g.items.map(function (it) { return tile(it, n++); }).join("") + "</div>";
    });
  } else {
    html += '<div class="empty"><div class="ei">' + ICON[c.icon]() + "</div><h3>Coming soon</h3><p>These packs have not been added yet.</p></div>";
  }
  $("#stage").innerHTML = html;
  $$("[data-cat]").forEach(function (b) { b.classList.toggle("on", b.dataset.cat === key); });
  if (scroll) { var st = $("#stage"); window.scrollTo({ top: st.getBoundingClientRect().top + window.pageYOffset - 70, behavior: "smooth" }); }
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

function openOrder(it) {
  var icon = it.tier != null ? gem(TIER_HUE[Math.min(5, Math.max(0, it.tier))]) : (it.icon || ICON[it._cat === "like" ? "heart" : "gem"]());
  var saved = ""; try { saved = localStorage.getItem("sk_uid") || ""; } catch (e) {}
  var name = it.name || (it.label + (it.unit ? " " + it.unit : ""));
  var can = !!S.whatsapp;
  shBody.innerHTML =
    '<div class="mh"><h3>Order</h3><button class="x" data-close aria-label="Close">✕</button></div>' +
    '<div class="sum"><span class="gm">' + icon + '</span><div><b>' + esc(name) + "</b><small>" + it.price + ' Tk each</small></div>' +
    '<div class="qty" ' + (it.single ? "hidden" : "") + '><button data-q="-1" aria-label="Less">−</button><input class="qi" type="number" value="1" min="1" max="99" inputmode="numeric" aria-label="Quantity"><button data-q="1" aria-label="More">+</button></div></div>' +
    '<div class="lbl">Game ID<em>CODE ONLY</em></div>' +
    '<div class="uidrow"><input class="in-t uid" type="text" inputmode="numeric" maxlength="14" placeholder="Example: 123456789" value="' + esc(saved) + '" aria-label="Game ID">' +
    (UIDAPI ? '<button class="chk" type="button">Check</button>' : "") + '</div>' +
    '<p class="res" hidden></p>' +
    '<p class="err"></p>' +
    (can ? "" : '<p class="note">Ordering is not set up yet. Please come back soon.</p>') +
    '<button class="send" type="button"' + (can ? "" : " disabled") + '>Send order on WhatsApp<b class="tot">' + it.price + " Tk</b></button>";

  var q = function (s) { return $(s, shBody); };
  var qi = q(".qi"), tot = q(".tot"), uid = q(".uid"), err = q(".err"), res = q(".res"), chk = q(".chk"), ver = null;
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
  function qty() { if (it.single) return 1; var n = parseInt(qi.value, 10); if (isNaN(n) || n < 1) n = 1; return Math.min(99, n); }
  function total() { return it.price * qty(); }
  function refresh() { tot.textContent = total() + " Tk"; }
  qi.addEventListener("input", function () { if (qi.value !== "") qi.value = qty(); refresh(); });
  qi.addEventListener("blur", function () { qi.value = qty(); refresh(); });
  $$("[data-q]", shBody).forEach(function (b) { b.addEventListener("click", function () { qi.value = Math.max(1, Math.min(99, qty() + parseInt(b.dataset.q, 10))); refresh(); vib(8); }); });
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
    if (!/^\d{6,14}$/.test(v)) { err.textContent = "Enter a valid Game ID, 6 to 14 digits."; vib(30); return; }
    if (UIDAPI && !(ver && ver.uid === v)) { err.textContent = "Press Check first. The player name must show up."; vib(30); return; }
    try { localStorage.setItem("sk_uid", v); } catch (e) {}
    var text = "🛒 *NEW ORDER* (" + NAME + ")\n━━━━━━━━━━━━\n📦 Package: " + name + "\n🔢 Quantity: " + qty() + "\n💰 Total: " + total() + " Tk\n🆔 Game ID: " + v + (ver && ver.uid === v ? "\n👤 Name: " + ver.name : "");
    var url = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent(text);
    var w = null; try { w = window.open(url, "_blank"); } catch (e) {}
    if (!w) window.location.href = url;
    vib([20, 40, 20]);
    shBody.innerHTML =
      '<div class="fin"><div class="ck"><svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></div><h3>Order ready</h3>' +
      '<p>WhatsApp is open with your order written. Press <b>Send</b> there to place it.</p>' +
      '<div class="row"><a class="btn pri" href="' + url + '" target="_blank" rel="noopener">Open WhatsApp again</a><button class="btn line" data-close>Done</button></div></div>';
    shBody.scrollTop = 0;
  });
  shBody.scrollTop = 0; openSheet();
}

/* ---------- events (delegated, wrapped so nothing can freeze the page) ---------- */
document.addEventListener("click", function (e) { try {
  var t = e.target.closest("[data-cat],[data-pick],[data-close]");
  if (!t) return;
  if (t.hasAttribute("data-close")) return closeSheet();
  if (t.hasAttribute("data-pick")) { var it = ITEMS[t.dataset.pick]; if (it) openOrder(it); vib(10); return; }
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

/* ---------- init ---------- */
safe(function () {
  buildCats();
  var first = CATS.filter(function (c) { return readList(c.key); })[0];
  showCat(first ? first.key : "topup", false);
}, "build");

safe(function () {
  $("#heroGem").innerHTML = gem(110);
  if (S.whatsapp) { var a = $("#sup"); a.href = "https://wa.me/" + S.whatsapp + "?text=" + encodeURIComponent("Hello " + NAME + ", I need help."); a.hidden = false; }
  var up = S.updates || [];
  if (up.length) {
    var i = 0, tk = $("#tick");
    var next = function () { tk.innerHTML = "<span>" + esc(up[i % up.length]) + "</span>"; i++; };
    next(); if (up.length > 1) setInterval(next, 3200);
  }
}, "hero");

safe(function () {
  var sent = $("#sent");
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { document.body.classList.toggle("scrolled", !en[0].isIntersecting); }).observe(sent);
  } else window.addEventListener("scroll", function () { document.body.classList.toggle("scrolled", window.scrollY > 40); }, { passive: true });
}, "bar");

/* cursor glow (desktop) */
safe(function () {
  if (!window.matchMedia || !matchMedia("(hover:hover)").matches) return;
  var g = $("#glow"), px = 0, py = 0, tick = false;
  window.addEventListener("pointermove", function (e) {
    px = e.clientX; py = e.clientY;
    if (!tick) { tick = true; requestAnimationFrame(function () { g.style.transform = "translate3d(" + px + "px," + py + "px,0)"; tick = false; }); }
  }, { passive: true });
}, "glow");

/* footer status: which files are missing */
safe(function () {
  var miss = (window.__miss || []).slice();
  var cssOk = true; try { cssOk = getComputedStyle(document.documentElement).getPropertyValue("--ss-css").trim() === "1"; } catch (e) {}
  if (!cssOk && miss.indexOf("style.css") < 0) miss.push("style.css");
  var el = $("#fs");
  el.innerHTML = esc(NAME) + " &copy; 2026" + (miss.length ? ' &nbsp;|&nbsp; <span class="bad">Not found: ' + esc(miss.join(", ")) + "</span>" : "");
}, "status");

window.SK_READY = true;
})();
