// RuangUang — Tujuan: target tabungan, progres, hitung mundur.
(function () {
  function renderGoals() {
    var t = window.RU.totals();
    var cards = "";
    for (var i = 0; i < window.RUANG.goals.length; i++) {
      var g = window.RUANG.goals[i];
      var pct = g.target > 0 ? g.current / g.target * 100 : 0;
      var remaining = g.target - g.current;
      var months = t.sisa > 0 ? remaining / t.sisa : null;
      cards += '<div class="card"><h3>' + window.RU.esc(g.name) + "</h3>" +
        '<p class="small">' + window.RU.esc(g.note) + "</p>" +
        '<p><b>' + window.RU.fmtRp(g.current) + "</b> dari " + window.RU.fmtRp(g.target) +
        " · " + window.RU.fmtPct1(pct) + "</p>" +
        '<div class="bar-track"><div class="bar-fill" style="width:' + Math.min(100, pct).toFixed(1) + '%"></div></div>' +
        "<p class=\"small\" style=\"margin-top:8px\">Kurang " + window.RU.fmtRp(remaining) + " lagi · target " +
        window.RU.esc(g.targetDate) + (months !== null ? " · sekitar " + months.toFixed(1).replace(".", ",") + " bulan lagi dengan sisa " + window.RU.fmtRp(t.sisa) + "/bulan" : "") +
        "</p></div>";
    }
    return '<div class="page-head"><h1>Tujuan tabungan</h1><p class="small">Dua target yang sedang dikejar keluarga.</p></div>' +
      '<div class="grid-2">' + cards + "</div>" +
      '<div class="card" style="margin-top:16px"><h2>Catatan jujur</h2><p>Tabungan Natal &amp; sekolah butuh Rp3.800.000 lagi, ' +
      "sementara sisa bulanan Rp1.250.000 — dengan laju ini tercapai sekitar Februari 2027, melewati target 31 Desember 2026. " +
      "Pilihannya: tambah pemasukan, potong Lain-lain yang bulan ini jebol Rp45.000, atau geser targetnya.</p></div>";
  }
  window.RUPages = window.RUPages || {};
  window.RUPages.tujuan = renderGoals;
})();
