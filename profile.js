/* =====================================================
   PROFILE.JS  -  profile.html er kaj
   Login na thakle login.html e pathay. data.js e authApi lagbe.
   ===================================================== */
(function () {
  "use strict";
  var root = document.getElementById("root");
  var S = (window.SK && window.SK.site) || {};
  var api = (S.authApi || "").trim();
  if (api && !/^https?:\/\//i.test(api)) api = "https://" + api;
  api = api.replace(/\/+$/, "");

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function $(s) { return document.querySelector(s); }
  function date(ts, withTime) {
    try {
      var d = new Date(ts);
      return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) + (withTime ? ", " + d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "");
    } catch (e) { return ""; }
  }
  function money(n) { return Number(n || 0).toLocaleString("en-US") + " Tk"; }

  // upore logo + nam, nicher cart sonkha (index er sathe mil rekhe)
  (function () {
    var c = ["logo.png", "logo.webp", "logo.jpg", "logo.jpeg", "logo.svg", "img/logo.png"], i = 0, im = new Image();
    im.onload = function () { var l = $("#lg"); if (l) { l.classList.add("has"); l.innerHTML = '<img src="' + c[i] + '" alt="">'; } };
    im.onerror = function () { i++; if (i < c.length) im.src = c[i]; };
    im.src = c[0];
    try {
      var d = JSON.parse(localStorage.getItem("sk_cart") || "null"), n = 0;
      if (d && d.c) for (var k in d.c) n += 1;
      if (n) { var b = $("#bn"); b.textContent = n; b.hidden = false; }
    } catch (e) {}
  })();

  var token = get("sk_token");
  if (!api) { root.innerHTML = '<p class="load">Login is not set up yet.</p>'; return; }
  if (!token) { location.replace("login.html?next=profile.html"); return; }

  function call(path, body) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 15000);
    return fetch(api + path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + token }, body: JSON.stringify(body || {}), signal: ctl.signal })
      .then(function (r) { clearTimeout(t); return r.json().catch(function () { return {}; }).then(function (d) { return { s: r.status, d: d }; }); });
  }
  function leave() { del("sk_token"); del("sk_user"); location.replace("login.html?next=profile.html"); }

  // tier: koyta order koreche tar upor
  var TIERS = [{ n: "Starter", at: 0 }, { n: "Silver", at: 3 }, { n: "Gold", at: 10 }, { n: "Diamond", at: 25 }];
  function tierOf(n) { var t = 0; TIERS.forEach(function (x, i) { if (n >= x.at) t = i; }); return t; }

  Promise.all([call("/me"), call("/orders")]).then(function (r) {
    if (r[0].s === 401) return leave();
    if (r[0].s !== 200) { root.innerHTML = '<p class="load">Could not load your profile. ' + esc(r[0].d.error || "") + '</p>'; return; }
    draw(r[0].d, (r[1].d && r[1].d.orders) || []);
  }).catch(function () { root.innerHTML = '<p class="load">Could not reach the server. Check your internet and reload.</p>'; });

  function draw(u, orders) {
    set("sk_user", u.name);
    var me = $("#me"); if (me) { $("#meN").textContent = u.name; me.hidden = false; }
    var ti = tierOf(u.orders), cur = TIERS[ti], nxt = TIERS[ti + 1];
    var pct = nxt ? Math.round(((u.orders - cur.at) / (nxt.at - cur.at)) * 100) : 100;
    var tierTxt = nxt ? (nxt.at - u.orders) + " more order" + (nxt.at - u.orders > 1 ? "s" : "") + " to " + nxt.n : "Top tier reached";

    var list = orders.length ? orders.map(function (o) {
      return '<div class="od"><div class="t"><span>' + (o.items || []).length + ' pack' + ((o.items || []).length > 1 ? "s" : "") + '</span><b>' + money(o.total) + '</b></div>' +
        '<ul>' + (o.items || []).map(function (i) { return '<li>' + esc(i.n) + (i.q > 1 ? " x" + i.q : "") + '</li>'; }).join("") + '</ul>' +
        '<small>' + date(o.ts, true) + (o.uid ? " &bull; Game ID " + esc(o.uid) : "") + '</small></div>';
    }).join("") : '<div class="empty">No orders yet.<br><a href="index.html">Pick a pack</a></div>';

    root.innerHTML =
      '<section class="card"><div class="hd"><div class="av">' + esc(u.name.charAt(0).toUpperCase()) + '</div><div><h1>' + esc(u.name) + '</h1><p>Member since ' + date(u.created) + '</p></div></div>' +
      '<div class="tier"><div class="row"><b>' + cur.n + '</b><span>' + tierTxt + '</span></div><div class="bar"><i id="tb"></i></div></div></section>' +

      '<div class="st"><div><b>' + u.orders + '</b><span>Orders</span></div><div><b>' + Number(u.spent || 0).toLocaleString("en-US") + '</b><span>Tk spent</span></div><div><b>' + (u.last ? date(u.last).replace(/ \d{4}$/, "") : "-") + '</b><span>Last order</span></div></div>' +

      '<section class="card"><h2>Saved details</h2>' +
      '<div class="f"><label for="pu">Game ID</label><input id="pu" inputmode="numeric" maxlength="14" placeholder="123456789" value="' + esc(u.uid || "") + '"></div>' +
      '<div class="f"><label for="pw">WhatsApp number</label><input id="pw" type="tel" inputmode="numeric" maxlength="11" placeholder="01XXXXXXXXX" value="' + esc(u.wa || "") + '"></div>' +
      '<p class="msg" id="m1" role="status"></p><button class="btn" id="sv" type="button">Save</button>' +
      '<p class="note">These are filled in for you when you order.</p></section>' +

      '<section class="card"><h2>Recent orders</h2>' + list +
      (orders.length ? '<p class="note">Orders are completed on WhatsApp. This list shows what you sent.</p>' : "") + '</section>' +

      '<section class="card"><details><summary>Change password</summary><div class="in">' +
      '<div class="f"><label for="op">Current password</label><input id="op" type="password" autocomplete="current-password" maxlength="64"></div>' +
      '<div class="f"><label for="np">New password</label><input id="np" type="password" autocomplete="new-password" maxlength="64" placeholder="At least 6 characters"></div>' +
      '<p class="msg" id="m2" role="status"></p><button class="btn ln" id="cp" type="button">Update password</button></div></details></section>' +

      '<div class="gap"><button class="btn out" id="lo" type="button">Log out</button></div>';

    setTimeout(function () { var b = $("#tb"); if (b) b.style.width = pct + "%"; }, 80);

    var pu = $("#pu"), pw = $("#pw");
    [pu, pw].forEach(function (i) { i.addEventListener("input", function () { i.value = i.value.replace(/\D/g, ""); }); });

    function msg(id, cls, t) { var m = $(id); m.className = "msg " + cls; m.textContent = t; }

    $("#sv").addEventListener("click", function () {
      var b = this, g = pu.value.trim(), w = pw.value.trim();
      if (g && !/^\d{6,14}$/.test(g)) return msg("#m1", "bad", "Game ID must be 6 to 14 digits.");
      if (w && !/^01\d{9}$/.test(w)) return msg("#m1", "bad", "WhatsApp number must be 11 digits (01XXXXXXXXX).");
      b.disabled = true; msg("#m1", "", "");
      call("/save", { uid: g, wa: w }).then(function (x) {
        if (x.s === 401) return leave();
        if (x.s === 200) { set("sk_uid", g); set("sk_wp", w); msg("#m1", "ok", "Saved."); } else msg("#m1", "bad", x.d.error || "Could not save.");
      }).catch(function () { msg("#m1", "bad", "Could not reach the server."); }).then(function () { b.disabled = false; });
    });

    $("#cp").addEventListener("click", function () {
      var b = this, o = $("#op").value, n = $("#np").value;
      if (!o) return msg("#m2", "bad", "Enter your current password.");
      if (n.length < 6) return msg("#m2", "bad", "New password must be at least 6 characters.");
      b.disabled = true; msg("#m2", "", "");
      call("/password", { old: o, password: n }).then(function (x) {
        if (x.s === 200) { $("#op").value = ""; $("#np").value = ""; msg("#m2", "ok", "Password updated."); } else msg("#m2", "bad", x.d.error || "Could not update.");
      }).catch(function () { msg("#m2", "bad", "Could not reach the server."); }).then(function () { b.disabled = false; });
    });

    $("#lo").addEventListener("click", function () {
      call("/logout").catch(function () {}).then(function () { del("sk_token"); del("sk_user"); location.replace("index.html"); });
    });
  }
})();
