/* =====================================================
   LOGIN.JS  -  login.html er kaj (Log in / Sign up)
   data.js e authApi: "https://....workers.dev" thakte hobe.
   ===================================================== */
(function () {
  "use strict";
  var $ = function (s) { return document.querySelector(s); };
  var S = (window.SK && window.SK.site) || {};
  var api = (S.authApi || "").trim();
  if (api && !/^https?:\/\//i.test(api)) api = "https://" + api;
  api = api.replace(/\/+$/, "");

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }

  // logo thakle ekhaneo dekhabe
  (function () {
    var c = ["logo.png", "logo.webp", "logo.jpg", "logo.jpeg", "logo.svg", "img/logo.png"], i = 0, im = new Image();
    im.onload = function () { var l = $("#lg"); l.classList.add("has"); l.innerHTML = '<img src="' + c[i] + '" alt="">'; };
    im.onerror = function () { i++; if (i < c.length) im.src = c[i]; };
    im.src = c[0];
  })();

  if (!api) { $("#form").hidden = true; $("#off").hidden = false; return; }

  var mode = "login", busy = false;
  var nm = $("#nm"), pw = $("#pw"), err = $("#err"), go = $("#go");

  function next() {
    var n = "index.html";
    try {
      var q = new URLSearchParams(location.search).get("next");
      if (q && /^[a-z0-9_\-]+\.html$/i.test(q)) n = q;     // shudhu nijer site er page
    } catch (e) {}
    location.replace(n);
  }

  function setMode(m) {
    mode = m; err.textContent = "";
    var su = m === "signup";
    document.querySelectorAll(".tabs button").forEach(function (b) { b.classList.toggle("on", b.dataset.m === m); });
    $("#ttl").textContent = su ? "Create account" : "Welcome back";
    $("#sub").textContent = su ? "Pick a name and a password" : "Log in to your SK Store account";
    go.textContent = su ? "Create account" : "Log in";
    $("#nh").hidden = !su; $("#ph").hidden = !su;
    pw.setAttribute("autocomplete", su ? "new-password" : "current-password");
  }

  document.querySelectorAll(".tabs button").forEach(function (b) {
    b.addEventListener("click", function () { setMode(b.dataset.m); });
  });
  $("#eye").addEventListener("click", function () {
    var show = pw.type === "password";
    pw.type = show ? "text" : "password";
    this.textContent = show ? "Hide" : "Show";
  });

  function post(path, body) {
    var ctl = new AbortController(), t = setTimeout(function () { ctl.abort(); }, 15000);
    return fetch(api + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: ctl.signal })
      .then(function (r) { clearTimeout(t); return r.json().catch(function () { return {}; }).then(function (d) { return { s: r.status, d: d }; }); });
  }

  $("#fm").addEventListener("submit", function (e) {
    e.preventDefault();
    if (busy) return;
    var n = nm.value.trim(), p = pw.value;
    err.textContent = "";
    if (!n) { err.textContent = "Enter your name."; nm.focus(); return; }
    if (!p) { err.textContent = "Enter your password."; pw.focus(); return; }
    if (mode === "signup") {
      if (!/^[A-Za-z0-9_.]{3,20}$/.test(n)) { err.textContent = "Name: 3-20 characters, letters, numbers, _ or . only."; nm.focus(); return; }
      if (p.length < 6) { err.textContent = "Password must be at least 6 characters."; pw.focus(); return; }
    }
    busy = true; go.disabled = true; var old = go.textContent; go.textContent = "Please wait...";
    post(mode === "signup" ? "/signup" : "/login", { name: n, password: p }).then(function (x) {
      if (x.s === 200 && x.d.token) {
        set("sk_token", x.d.token); set("sk_user", x.d.name);
        go.textContent = "Done";
        next();
        return;
      }
      err.textContent = x.d.error || ("Something went wrong (" + x.s + ").");
      busy = false; go.disabled = false; go.textContent = old;
    }).catch(function (ex) {
      err.textContent = ex && ex.name === "AbortError" ? "The server took too long. Try again." : "Could not reach the server. Check your internet and try again.";
      busy = false; go.disabled = false; go.textContent = old;
    });
  });

  // age theke login thakle sorasori store e pathai
  var tk = get("sk_token");
  if (tk) {
    fetch(api + "/me", { method: "POST", headers: { Authorization: "Bearer " + tk } })
      .then(function (r) { if (r.status === 200) next(); else if (r.status === 401) { del("sk_token"); del("sk_user"); } })
      .catch(function () {});
  }
  nm.focus();
})();
