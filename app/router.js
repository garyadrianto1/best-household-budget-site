// RuangUang — router hash: #/beranda, #/catatan, dst.
(function () {
  var ROUTES = ["beranda", "catatan", "anggaran", "tagihan", "utang", "tujuan", "hitung", "panduan"];
  var TITLES = {
    beranda: "Beranda", catatan: "Catatan", anggaran: "Anggaran", tagihan: "Tagihan",
    utang: "Utang", tujuan: "Tujuan", hitung: "Hitung", panduan: "Panduan"
  };
  var pendingScroll = null;

  function currentRoute() {
    var h = window.location.hash || "#/beranda";
    var r = h.replace(/^#\/?/, "").split("?")[0];
    return ROUTES.indexOf(r) >= 0 ? r : "beranda";
  }
  function render(route) {
    var app = document.getElementById("app");
    var fn = window.RUPages[route];
    app.innerHTML = fn ? fn() : window.RUPages.beranda();
    document.title = "RuangUang — " + TITLES[route] + " | Keluarga Santoso";
    var links = document.querySelectorAll("[data-route]");
    for (var i = 0; i < links.length; i++) {
      if (links[i].getAttribute("data-route") === route) links[i].classList.add("active");
      else links[i].classList.remove("active");
    }
    var bind = window.RUBind && window.RUBind[route];
    if (bind) bind();
    if (pendingScroll) {
      var el = document.getElementById(pendingScroll);
      if (el) el.scrollIntoView();
      pendingScroll = null;
    } else {
      window.scrollTo(0, 0);
    }
  }
  window.RURender = function (route) { render(route || currentRoute()); };

  document.addEventListener("click", function (ev) {
    var a = ev.target.closest ? ev.target.closest("a[data-scroll]") : null;
    if (a) pendingScroll = a.getAttribute("data-scroll");
  });
  window.addEventListener("hashchange", function () { render(currentRoute()); });
  render(currentRoute());
})();
