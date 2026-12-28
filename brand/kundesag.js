/* Viser den samme Play-kundesag på de andre faner. Ændrer ikke beregningen. */
(function () {
  if (document.getElementById("summaryAnchor") || !window.YS_CATALOG) return;

  function read(key) {
    try { return JSON.parse(localStorage.getItem(key) || ""); }
    catch (e) { return null; }
  }

  var items = window.YS_CATALOG.prices.play.items || [];
  var byId = {};
  items.forEach(function (item) { byId[item.id] = item; });
  var selected = read("ysCalcSelected") || {};
  var extras = read("ysCalcExtras") || { streamer: 0, audio: 0 };
  var sub = window.YS_CATALOG.prices.play.subscription;
  var gear = window.YS_CATALOG.prices.play.equipment_monthly_dkk || {};

  var playSel = selected.tv2play;
  var sport = !!(playSel && String(playSel.option || "").indexOf("Sport") !== -1);
  var discount = 0;
  if (playSel) {
    items.forEach(function (item) {
      if (!selected[item.id] || !item.tv2) return;
      if (!sport && (item.id === "tv2sport" || item.id === "tv2sportx")) return;
      discount += item.points || 0;
    });
  }

  var raw = 0;
  var rows = [];
  Object.keys(selected).forEach(function (id) {
    var sel = selected[id];
    var item = byId[id];
    if (!sel) return;
    var pts = sel.points || 0;
    if (sel.addon && item && item.addon) pts += item.addon[1] || 0;
    raw += pts;
    rows.push({ name: (item && item.name) || sel.name || id, pts: pts });
  });
  rows.sort(function (a, b) { return a.name.localeCompare(b.name, "da"); });
  var points = Math.max(0, raw - discount);
  var gearPrice = (extras.streamer || 0) * (gear.streamer_or_tv_box || 0) + (extras.audio || 0) * (gear.audio || 0);
  var price = rows.length || gearPrice ? sub.minimum_monthly_dkk + Math.max(0, points - sub.minimum_points) * sub.extra_point_monthly_dkk + gearPrice : 0;

  var sportSide = document.querySelector(".sport-sidebar");
  if (sportSide) {
    var chip = document.createElement("div");
    chip.className = "kundesag-chip";
    chip.innerHTML = rows.length
      ? "<span>Play-kundesag</span><strong>" + price.toLocaleString("da-DK") + " kr.</strong><small>" + points + " point · " + rows.length + " valgt</small>"
      : "<span>Play-kundesag</span><small>Ingen valg endnu. De kan lægges i samme pakke herfra.</small>";
    sportSide.prepend(chip);
    return;
  }
  var rail = document.createElement("aside");
  rail.className = "kundesag-rail";
  rail.innerHTML = '<div class="kundesag-top"><span>Play-kundesag</span><strong>' + (rows.length ? price.toLocaleString("da-DK") + " kr." : "Ingen valg") + '</strong><small>' + points + ' point</small></div><div class="kundesag-list">' + (rows.length ? rows.map(function (r) { return "<p><span>" + r.name + "</span><b>" + r.pts + "p</b></p>"; }).join("") : "<p>Valg fra YouSee Play vises her.</p>") + '</div><a href="' + (location.pathname.indexOf("/sport/") === 0 || location.pathname.indexOf("/streaming/") === 0 || location.pathname.indexOf("/faste-pakker/") === 0 || location.pathname.indexOf("/rettigheder/") === 0 ? "../" : "") + '">Åbn i YouSee Play</a>';
  document.body.appendChild(rail);
  document.body.classList.add("has-kundesag");

  document.querySelectorAll(".fixed-price").forEach(function (el) {
    if (!rows.length) return;
    var n = parseInt(String(el.textContent).replace(/[^\d]/g, ""), 10);
    if (!n || n >= price) return;
    var card = el.closest(".fixed-card");
    if (!card || card.querySelector(".billigere")) return;
    var tag = document.createElement("p");
    tag.className = "billigere";
    tag.textContent = "Billigere end Play · " + price.toLocaleString("da-DK") + " kr.";
    card.appendChild(tag);
  });
})();
