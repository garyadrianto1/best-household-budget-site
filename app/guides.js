// RuangUang — Panduan: patokan nasional, harga pangan, contoh keluarga, panduan singkat.
(function () {
  function renderGuides() {
    var t = window.RU.totals();
    var a = window.RU.planActuals();
    var bench = "";
    for (var i = 0; i < window.RUANG.benchmarks.length; i++) {
      var b = window.RUANG.benchmarks[i];
      bench += '<div class="bench"><div class="val">' + b.display + '</div><div class="lbl">' + window.RU.esc(b.label) +
        "<br>" + window.RU.esc(b.source) + "</div></div>";
    }
    var priceRows = "";
    for (var j = 0; j < window.RUANG.prices.length; j++) {
      var p = window.RUANG.prices[j];
      priceRows += "<tr><td>" + window.RU.esc(p.item) + "</td><td>" + window.RU.esc(p.unit) +
        '</td><td class="num">' + window.RU.fmtRp(p.price) + "</td></tr>";
    }
    return '<div class="page-head"><h1>Panduan anggaran rumah tangga</h1><p class="small">Patokan nasional, harga pangan, dan contoh nyata keluarga ini.</p></div>' +
      '<div class="card"><h2>Angka yang jadi patokan</h2><div class="bench-grid">' + bench + "</div>" +
      '<p class="small" style="margin-top:10px">Keluarga Santoso berbelanja makanan Rp5.675.000/bulan untuk tiga orang — ' +
      "di atas rata-rata nasional per kapita, wajar untuk Jakarta dan karena ada jualan kue Rina yang ikut memakai bahan dapur.</p></div>" +
      '<div class="card" style="margin-top:16px"><h2>Harga pangan rata-rata nasional</h2>' +
      '<table><thead><tr><th>Komoditas</th><th>Satuan</th><th class="num">Harga</th></tr></thead><tbody>' + priceRows + "</tbody></table>" +
      '<p class="small" style="margin-top:10px">Sumber: ' + window.RU.esc(window.RUANG.priceSource) + ".</p></div>" +
      '<div class="card" style="margin-top:16px"><h2>Contoh yang sudah jalan: Keluarga Santoso</h2>' +
      "<p>Tiga orang di Jakarta Utara. Pemasukan kotor " + window.RU.fmtRp(t.gross) + " (Budi " + window.RU.fmtRp(8200000) +
      " + Rina " + window.RU.fmtRp(3800000) + " + sampingan " + window.RU.fmtRp(700000) + "), penyisihan " +
      window.RU.fmtRp(t.penyisihan) + ", bersih " + window.RU.fmtRp(t.net) + ". Belanja " + window.RU.fmtRp(t.belanja) +
      ", sisa " + window.RU.fmtRp(t.sisa) + " (" + window.RU.fmtPct1(t.ratePct) + ").</p>" +
      "<p>Aturan 50/30/20 untuk bersih " + window.RU.fmtRp(t.net) + ": kebutuhan " + window.RU.fmtRp(6150000) +
      ", keinginan " + window.RU.fmtRp(3690000) + ", tabungan &amp; utang " + window.RU.fmtRp(2460000) +
      ". Nyatanya keluarga ini: kebutuhan " + window.RU.fmtRp(a.needs) + " (" + window.RU.fmtPct1(a.needsPct) +
      "), keinginan " + window.RU.fmtRp(a.wants) + " (" + window.RU.fmtPct1(a.wantsPct) + "), tabungan &amp; utang " +
      window.RU.fmtRp(a.saveDebt) + " (" + window.RU.fmtPct1(a.savePct) + "). Kebutuhan 17,8 poin di atas patokan — " +
      "makanan dan sewa kos yang menariknya ke atas.</p></div>" +
      '<div class="grid-3" style="margin-top:16px">' +
      '<div class="card"><h3>Amplop dulu, belanja kemudian</h3><p class="small">Bagi sisa uang ke amplop di awal bulan — tabungan wajib, dana darurat, jajan anak. ' +
      "Amplop yang kosong berarti jatahnya sudah habis, bukan berarti boleh mengambil dari amplop lain.</p></div>" +
      '<div class="card"><h3>Lunasi utang termahal dulu</h3><p class="small">Avalanche (serang bunga tertinggi) lebih murah Rp181.716 dan sebulan lebih cepat ' +
      "dari Snowball untuk utang keluarga ini. Snowball tetap berguna kalau butuh kemenangan cepat supaya semangat.</p></div>" +
      '<div class="card"><h3>Dana darurat enam bulan</h3><p class="small">Target keluarga ini Rp73.800.000 — enam kali bersih bulanan. Sekarang Rp24.600.000 (33,3%). ' +
      "Dengan sisa Rp1.250.000/bulan, kurang lebih 39 bulan lagi.</p></div></div>";
  }
  window.RUPages = window.RUPages || {};
  window.RUPages.panduan = renderGuides;
})();
