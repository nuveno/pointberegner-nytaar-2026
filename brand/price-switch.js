/* Skifter til 2027-priser og Fuldpakke-indhold 1. januar 2027, dansk tid.
   ?priser=2027 viser dem allerede. ?priser=2026 beholder de nuværende. */
(function () {
  var q = new URLSearchParams(location.search).get("priser");
  var day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Copenhagen",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
  window.YS_PRICE_2027 = q === "2027" ? true : q === "2026" ? false : day >= "2027-01-01";
  if (window.YS_PRICE_2027 && window.YS_CATALOG_2027) window.YS_CATALOG = window.YS_CATALOG_2027;

  function cell(on) {
    var span = document.createElement("span");
    span.className = on ? "in-package" : "not-in-package";
    span.setAttribute("aria-label", on ? "Inkluderet" : "Ikke inkluderet");
    span.textContent = on ? "✓" : "—";
    var td = document.createElement("td");
    td.appendChild(span);
    return td;
  }

  window.YS_apply2027Dom = function () {
    if (!window.YS_PRICE_2027 || !window.YS_CATALOG) return;
    var ft = window.YS_CATALOG.prices && window.YS_CATALOG.prices.fixed_tv;
    var cards = document.querySelector(".fixed-cards");
    if (cards && ft && ft.cards) {
      cards.innerHTML = ft.cards.map(function (c) { return c.source_html; }).join("");
    }
    var tbody = document.querySelector("tbody");
    if (tbody && ft && ft.channel_lineup && (tbody.innerHTML.indexOf("CATALOG_CHANNELS_START") !== -1 || tbody.querySelector(".channel-cell"))) {
      tbody.textContent = "";
      ft.channel_lineup.channels.forEach(function (c) {
        var tr = document.createElement("tr");
        tr.setAttribute("data-name", String(c.name).toLowerCase());
        ["mini", "base", "mid", "full"].forEach(function (k) {
          tr.setAttribute("data-" + k, c[k] ? "1" : "0");
        });
        var th = document.createElement("th");
        th.scope = "row";
        var wrap = document.createElement("div");
        wrap.className = "channel-cell";
        var img = document.createElement("img");
        img.src = c.img || "";
        img.alt = "";
        img.loading = "lazy";
        img.onerror = function () { img.hidden = true; };
        var span = document.createElement("span");
        span.appendChild(document.createTextNode(c.name));
        var small = document.createElement("small");
        small.textContent = "Kanalplads " + c.number;
        span.appendChild(small);
        wrap.appendChild(img);
        wrap.appendChild(span);
        th.appendChild(wrap);
        tr.appendChild(th);
        ["mini", "base", "mid", "full"].forEach(function (k) { tr.appendChild(cell(!!c[k])); });
        tbody.appendChild(tr);
      });
    }
    var flow = document.getElementById("flowFullPrice");
    if (flow && ft && ft.standard_monthly_dkk) {
      flow.placeholder = String(ft.standard_monthly_dkk.full);
      var hint = flow.closest(".advanced-flow");
      var span = hint && hint.querySelector(".advanced-flow-text span");
      if (span) span.textContent = "Standardpris " + ft.standard_monthly_dkk.full + " kr./md. Indtast kundens egen pris, hvis den er anderledes.";
    }
  };
})();
