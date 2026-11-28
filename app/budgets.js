// RuangUang — Anggaran: ubah anggaran per kategori, bar terpakai vs anggaran live.
(function () {
  function renderBudgets() {
    var t = window.RU.totals();
    var rows = "";
    for (var i = 0; i < window.RUANG.categories.length; i++) {
      var c = window.RUANG.categories[i];
      var spent = c.transfer ? t.transfer : (t.sums[c.id] || 0);
      var pct = c.budget > 0 ? spent / c.budget * 100 : 0;
      var over = spent - c.budget;
      var width = Math.min(100, pct);
      rows += '<div class="bar-row"><div class="bar-head"><span><b>' + window.RU.esc(c.name) + "</b> &nbsp;" +
        window.RU.fmtRp(spent) + " / " + window.RU.fmtRp(c.budget) + "</span>" +
        (over > 0 ? '<span class="over">kelebihan ' + window.RU.fmtRp(over) + "</span>" : "<span>" + window.RU.fmtPct1(pct) + "</span>") +
        '</div><div class="bar-track"><div class="' + (over > 0 ? "bar-fill over" : "bar-fill") +
        '" style="width:' + width.toFixed(1) + '%"></div></div>' +
        '<div class="small" style="margin-top:4px"><label>Anggaran ' + window.RU.esc(c.name) +
        ' (Rp)</label><input type="number" data-budget="' + c.id + '" value="' + c.budget +
        '" min="0" step="50000"></div></div>';
    }
    return '<div class="page-head"><h1>Anggaran November 2026</h1><p class="small">Ubah angka anggaran, bar langsung ikut berubah.</p></div>' +
      '<div class="card"><div class="grid-2">' + rows + "</div>" +
      '<p class="small">Total anggaran belanja ' + window.RU.fmtRp(
        window.RUANG.categories.filter(function (c) { return !c.transfer; }).reduce(function (s, c) { return s + c.budget; }, 0)
      ) + " · Terpakai " + window.RU.fmtRp(t.belanja) + " dari bersih " + window.RU.fmtRp(t.net) + ".</p></div>";
  }
  function bindBudgets() {
    var inputs = document.querySelectorAll("[data-budget]");
    for (var i = 0; i < inputs.length; i++) {
      inputs[i].addEventListener("change", function (ev) {
        var id = ev.currentTarget.getAttribute("data-budget");
        var v = parseInt(ev.currentTarget.value, 10);
        if (isNaN(v) || v < 0) return;
        for (var j = 0; j < window.RUANG.categories.length; j++) {
          if (window.RUANG.categories[j].id === id) window.RUANG.categories[j].budget = v;
        }
        window.RURender("anggaran");
      });
    }
  }
  window.RUPages = window.RUPages || {};
  window.RUPages.anggaran = renderBudgets;
  window.RUBind = window.RUBind || {};
  window.RUBind.anggaran = bindBudgets;
})();
