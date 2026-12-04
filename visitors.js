/* =====================================================
   VISITORS.JS  -  Live visitor counter (optional)
   data.js e visitorApi: "https://....workers.dev" boshale footer e
   "N online now" ar "M visitors" dekhabe.
   Ei file na thakle ba visitorApi faka thakle kichu dekhabe na.
   ===================================================== */
(function () {
  "use strict";
  var S = (window.SK && window.SK.site) || {};
  var api = (S.visitorApi || "").trim();
  var el = document.getElementById("vw");
  if (!api || !el) return;
  if (!/^https?:\/\//i.test(api)) api = "https://" + api;
  api = api.replace(/\/+$/, "");

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  var id = get("sk_vid");
  if (!id) {
    id = ""; var abc = "abcdefghijklmnopqrstuvwxyz0123456789";
    for (var i = 0; i < 20; i++) id += abc.charAt(Math.floor(Math.random() * abc.length));
    set("sk_vid", id);
  }
  function fmt(n) { return Number(n).toLocaleString("en-US"); }

  function ping() {
    var isNew = !get("sk_seen");
    fetch(api + "/?id=" + id + (isNew ? "&new=1" : "")).then(function (r) { return r.json(); }).then(function (d) {
      if (!d || typeof d.online !== "number") throw 0;
      set("sk_seen", "1");
      el.innerHTML = "<i></i>" + fmt(Math.max(1, d.online)) + " online now" + (d.total ? " <span>&bull; " + fmt(d.total) + " visitors</span>" : "");
      el.hidden = false;
    }).catch(function () { el.hidden = true; });
  }
  ping();
  setInterval(function () { if (document.visibilityState !== "hidden") ping(); }, 30000);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") ping(); });
})();
