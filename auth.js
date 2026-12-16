/* =====================================================
   AUTH.JS  -  store er header e Login button / user er nam (optional)
   data.js e authApi: "https://....workers.dev" boshale kaj korbe.
   Ei file na thakle ba authApi faka thakle kichu dekhabe na.
   Nijer style nijei niye ashe, style.css bodlate hoy na.
   ===================================================== */
(function () {
  "use strict";
  var S = (window.SK && window.SK.site) || {};
  var api = (S.authApi || "").trim();
  var bar = document.querySelector(".bar");
  if (!api || !bar) return;
  if (!/^https?:\/\//i.test(api)) api = "https://" + api;
  api = api.replace(/\/+$/, "");

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  var st = document.createElement("style");
  st.textContent =
    ".acct{position:relative;margin-left:auto;flex:none}.acct+.sup{margin-left:0}" +
    ".acct>a,.acct>button{display:inline-flex;align-items:center;gap:8px;max-width:150px;height:38px;padding:0 16px;border-radius:999px;border:1px solid rgba(34,211,238,.35);background:rgba(34,211,238,.1);color:#22d3ee;font:700 14px Manrope,system-ui,sans-serif;text-decoration:none;cursor:pointer;white-space:nowrap;transition:background .2s}" +
    ".acct>a:hover,.acct>button:hover{background:rgba(34,211,238,.2)}" +
    ".acct .nm{overflow:hidden;text-overflow:ellipsis}" +
    ".acct .dot{width:8px;height:8px;border-radius:50%;background:#19e07a;box-shadow:0 0 8px #19e07a;flex:none}" +
    ".acct .mn{position:absolute;right:0;top:48px;min-width:170px;padding:8px;border-radius:16px;border:1px solid rgba(34,211,238,.2);background:#0b0c11;box-shadow:0 18px 50px rgba(0,0,0,.6);z-index:60}" +
    ".acct .mn p{padding:6px 10px;font-size:12px;color:#9fb5a2}" +
    ".acct .mn a{display:block;padding:11px 10px;border-radius:10px;color:#eef8ee;font:700 14px Manrope,system-ui,sans-serif;text-decoration:none}.acct .mn a:hover{background:rgba(34,211,238,.1)}" +
    ".acct .mn button{width:100%;padding:11px 10px;border:0;border-radius:10px;background:none;color:#ff7a8a;font:700 14px Manrope,system-ui,sans-serif;text-align:left;cursor:pointer}" +
    ".acct .mn button:hover{background:rgba(255,122,138,.1)}" +
    "@media(max-width:520px){.acct>a,.acct>button{padding:0 12px;max-width:110px;font-size:13px}}";
  document.head.appendChild(st);

  function post(path, body) {
    var h = { "Content-Type": "application/json" }, t = get("sk_token");
    if (t) h.Authorization = "Bearer " + t;
    return fetch(api + path, { method: "POST", headers: h, body: JSON.stringify(body || {}), keepalive: true });
  }
  // app.js order pathanor somoy eta dhore history te rakhe (fail korle order atkabe na)
  window.SK_AUTH = { api: api, logOrder: function (o) { if (!get("sk_token")) return; try { post("/order", o).catch(function () {}); } catch (e) {} } };
  var box = document.createElement("div");
  box.className = "acct";
  var sup = document.getElementById("sup");
  if (sup && sup.parentNode === bar) bar.insertBefore(box, sup); else bar.appendChild(box);

  function user() { return get("sk_token") ? get("sk_user") : null; }

  function render() {
    var u = user();
    window.SK_USER = u || "";
    var ba = document.getElementById("bnAcct"); if (ba) ba.setAttribute("href", u ? "profile.html" : "login.html");
    if (!u) {
      box.innerHTML = '<a href="login.html">Log in</a>';
      return;
    }
    box.innerHTML = '<button type="button" aria-haspopup="true"><i class="dot"></i><span class="nm">' + esc(u) + '</span></button>' +
      '<div class="mn" hidden><p>Logged in as <b>' + esc(u) + '</b></p><a href="profile.html">My profile</a><button type="button" data-out>Log out</button></div>';
    var b = box.querySelector("button"), m = box.querySelector(".mn");
    b.addEventListener("click", function (e) { e.stopPropagation(); m.hidden = !m.hidden; });
    box.querySelector("[data-out]").addEventListener("click", logout);
  }

  function logout() {
    var t = get("sk_token");
    del("sk_token"); del("sk_user");
    render();
    if (t) { try { fetch(api + "/logout", { method: "POST", headers: { Authorization: "Bearer " + t } }).catch(function () {}); } catch (e) {} }
  }

  document.addEventListener("click", function (e) {
    var m = box.querySelector(".mn");
    if (m && !m.hidden && !box.contains(e.target)) m.hidden = true;
  });

  render();

  // token ekhono thik ache kina chupchap dekhi (net na thakle logout korbo na)
  var t = get("sk_token");
  if (t) {
    fetch(api + "/me", { method: "POST", headers: { Authorization: "Bearer " + t } })
      .then(function (r) {
        if (r.status === 401) { del("sk_token"); del("sk_user"); render(); return null; }
        return r.status === 200 ? r.json() : null;
      })
      .then(function (d) {
        if (!d || !d.name) return;
        set("sk_user", d.name); render();
        // profile e rakha Game ID / WhatsApp order form e nijei boshbe (notun device e-o)
        if (d.wa && !get("sk_wp")) set("sk_wp", d.wa);
        if (d.uid && !get("sk_uid")) set("sk_uid", d.uid);
      })
      .catch(function () {});
  }
})();
