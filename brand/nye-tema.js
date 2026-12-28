/* Nytårsfarver, hilsen og raketter gælder til og med 4. januar 2027. */
(function () {
  var force = new URLSearchParams(location.search).get("nytaar");
  var day = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Copenhagen",
    year: "numeric",
    month: "2-digit",
    day: "2-digit"
  }).format(new Date());
  window.YS_NYTAAAR = force === "ja" ? true : force === "nej" ? false : day < "2027-01-05";
  if (window.YS_NYTAAAR) document.documentElement.classList.add("nye-aktiv");
})();
