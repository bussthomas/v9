// Zählt Besuche und Klicks auf Knöpfe, ohne Cookies, ohne Speicherung im Browser, ohne Personen zu erkennen.
// Quelle kommt aus dem Link: thomasbuss.badmappe.de/v9/?r=R-001 (Reel) oder ?r=EDEKA-01 (Aushang).
// Der Code wird an die WhatsApp-Nachricht angehängt, damit eine Anfrage später ihrem Reel zugeordnet werden kann.
(function () {
  var s = document.currentScript;
  var endpunkt = s && s.getAttribute("data-endpunkt");
  if (!endpunkt || navigator.globalPrivacyControl === true) return;
  var m = /[?&]r=([A-Za-z0-9-]{1,24})/.exec(location.search);
  var quelle = m && /^(R-\d{3}|[A-Z]{2,10}-\d{2})$/.test(m[1].toUpperCase()) ? m[1].toUpperCase() : "";
  var geraet = window.matchMedia && window.matchMedia("(max-width: 760px)").matches ? "handy" : "computer";
  var seite = location.pathname.toLowerCase().replace(/[^a-z0-9\-/]/g, "").slice(0, 60) || "/";

  function senden(e, z) {
    var daten = JSON.stringify({ e: e, s: seite, z: z || "", q: quelle, g: geraet });
    try {
      if (navigator.sendBeacon) navigator.sendBeacon(endpunkt, new Blob([daten], { type: "text/plain" }));
      else fetch(endpunkt, { method: "POST", body: daten, keepalive: true, mode: "cors", credentials: "omit" }).catch(function () {});
    } catch (x) { /* Zählen darf nie die Seite stören */ }
  }

  function ziel(a) {
    var fest = a.getAttribute("data-ziel");
    if (fest) return fest;
    var h = a.href || "";
    if (/wa\.me|whatsapp/.test(h)) { var t = h; try { t = decodeURIComponent(h); } catch (x) {} return /Grundriss|Skizze/i.test(t) ? "grundriss" : "whatsapp"; }
    if (/grundriss-planer/.test(h)) return "planer";
    if (/wunschliste/.test(h)) return "wunschliste";
    if (/tally\.so/.test(h)) return "tally";
    if (/calendly/.test(h)) return "calendly";
    if (/^tel:/.test(h)) return "telefon";
    if (/^mailto:/.test(h)) return "mail";
    return "";
  }

  // Code an WhatsApp-Texte und Planer-Links hängen (nur wenn einer im Link stand)
  if (quelle) {
    Array.prototype.forEach.call(document.querySelectorAll("a[href]"), function (a) {
      try {
        var u = new URL(a.href);
        if (u.hostname === "wa.me" && /[?&]text=/.test(a.href)) {
          // nur anhängen, Leerzeichen bleiben %20 (sonst zeigt WhatsApp teils "+")
          a.href = a.href.replace(/([?&]text=[^&#]*)/, "$1" + encodeURIComponent(" (Code " + quelle + ")"));
        } else if (/grundriss-planer|wunschliste/.test(u.pathname)) {
          u.searchParams.set("r", quelle);
          a.href = u.toString();
        }
      } catch (x) {}
    });
  }

  senden("besuch");
  document.addEventListener("click", function (ev) {
    var a = ev.target && ev.target.closest ? ev.target.closest("a[href]") : null;
    if (!a) return;
    var z = ziel(a);
    if (z) senden("klick", z);
  }, true);
})();
