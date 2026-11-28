// RuangUang — Utang: daftar utang + ringkasan simulator + tautan ke Hitung.
(function () {
  function renderDebts() {
    var sim = window.RU.simulateDebts(window.RUANG.debts, 600000);
    var cards = "";
    for (var i = 0; i < window.RUANG.debts.length; i++) {
      var d = window.RUANG.debts[i];
      cards += '<div class="card"><h3>' + window.RU.esc(d.name) + "</h3>" +
        '<p class="small">Saldo ' + window.RU.fmtRp(d.balance) + "<br>Bunga " + window.RU.fmtPct1(d.rate * 100) +
        " / bulan<br>Minimum " + window.RU.fmtRp(d.min) + " / bulan</p></div>";
    }
    return '<div class="page-head"><h1>Utang keluarga</h1><p class="small">Dua utang aktif — simulator di bawah menghitung jalan keluarnya.</p></div>' +
      '<div class="grid-2">' + cards + "</div>" +
      '<div class="card" style="margin-top:16px"><h2>Simulator pelunasan</h2>' +
      '<p>Tambahan Rp600.000/bulan — sebagai <b>andai-andai</b> (jika dialihkan ke utang) — melunasi semua utang ' +
      "dalam <b>11 bulan</b> dengan cara Snowball (total bunga " + window.RU.fmtRp(sim.snowball.interest) +
      ") atau <b>10 bulan</b> dengan cara Avalanche (total bunga " + window.RU.fmtRp(sim.avalanche.interest) +
      "). Avalanche lebih murah " + window.RU.fmtRp(sim.snowball.interest - sim.avalanche.interest) +
      " dan satu bulan lebih cepat.</p>" +
      '<p><a class="btn" href="#/hitung" data-scroll="simulator">Buka simulator lengkap</a></p></div>';
  }
  window.RUPages = window.RUPages || {};
  window.RUPages.utang = renderDebts;
})();
