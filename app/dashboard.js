// RuangUang — Beranda: kartu stat, donat belanja, bar anggaran,
// strip patokan nasional, contoh keluarga, tautan cepat.
(function () {
  function donutSVG(sums, total) {
    var cats = window.RUANG.categories.filter(function (c) { return !c.transfer; });
    var r = 76, cx = 130, cy = 110, sizeW = 260, sizeH = 220;
    var C = 2 * Math.PI * r;
    var offset = 0;
    var slices = "";
    var labels = [];
    for (var i = 0; i < cats.length; i++) {
      var c = cats[i];
      var v = sums[c.id] || 0;
      var frac = total > 0 ? v / total : 0;
      var len = frac * C;
      var gap = frac > 0 ? 2 : 0;
      slices += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + c.color +
        '" stroke-width="17" stroke-dasharray="' + Math.max(0, len - gap).toFixed(2) + " " + (C - Math.max(0, len - gap)).toFixed(2) +
        '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 ' + cx + " " + cy + ')"/>';
      var midAngle = (offset / C) * 2 * Math.PI - Math.PI / 2 + (len / C) * Math.PI;
      var lx = cx + Math.cos(midAngle) * (r + 22);
      var ly = cy + Math.sin(midAngle) * (r + 22);
      var px = cx + Math.cos(midAngle) * (r + 10);
      var py = cy + Math.sin(midAngle) * (r + 10);
      var anchor = lx < cx - 10 ? "end" : (lx > cx + 10 ? "start" : "middle");
      labels.push({ x: lx, y: ly, px: px, py: py, anchor: anchor, text: window.RU.fmtPct1(frac * 100) });
      offset += len;
    }
    // Hindari label bertumpuk: geser label yang terlalu dekat secara vertikal.
    labels.sort(function (a, b) { return a.y - b.y; });
    for (var j = 1; j < labels.length; j++) {
      if (labels[j].y - labels[j - 1].y < 16) labels[j].y = Math.min(labels[j - 1].y + 16, sizeH - 12);
    }
    // Jaga label tetap di dalam viewBox: perkirakan lebar teks 7,2px/karakter.
    var labelSvg = "";
    for (var k = 0; k < labels.length; k++) {
      var L = labels[k];
      var w = L.text.length * 7.2;
      if (L.anchor === "end") L.x = Math.max(L.x, w + 4);
      else if (L.anchor === "start") L.x = Math.min(L.x, sizeW - w - 4);
      else L.x = Math.max(w / 2 + 4, Math.min(sizeW - w / 2 - 4, L.x));
      L.y = Math.max(12, Math.min(sizeH - 12, L.y));
      labelSvg += '<line x1="' + L.px.toFixed(1) + '" y1="' + L.py.toFixed(1) + '" x2="' + L.x.toFixed(1) + '" y2="' + L.y.toFixed(1) +
        '" stroke="#5A544E" stroke-width="1"/><circle cx="' + L.px.toFixed(1) + '" cy="' + L.py.toFixed(1) +
        '" r="2.5" fill="#5A544E"/><text x="' + L.x.toFixed(1) + '" y="' + (L.y + 4).toFixed(1) +
        '" font-size="12" fill="#282624" text-anchor="' + L.anchor + '">' + L.text + "</text>";
    }
    return '<svg width="260" height="220" viewBox="0 0 260 220" role="img" aria-label="Donat belanja per kategori">' +
      slices + labelSvg +
      '<text x="130" y="106" font-size="12" fill="#5A544E" text-anchor="middle">Belanja</text>' +
      '<text x="130" y="126" font-size="15" font-weight="700" fill="#1C422E" text-anchor="middle">' + window.RU.fmtRp(total) + "</text>" +
      "</svg>";
  }

  function barRow(cat, spent) {
    var pct = cat.budget > 0 ? spent / cat.budget * 100 : 0;
    var over = spent - cat.budget;
    var fillCls = over > 0 ? "bar-fill over" : "bar-fill";
    var width = Math.min(100, pct);
    var head = '<span><b>' + window.RU.esc(cat.name) + "</b> &nbsp;" + window.RU.fmtRp(spent) + " / " + window.RU.fmtRp(cat.budget) + "</span>";
    if (over > 0) head += '<span class="over">kelebihan ' + window.RU.fmtRp(over) + "</span>";
    else head += "<span>" + window.RU.fmtPct1(pct) + "</span>";
    return '<div class="bar-row"><div class="bar-head">' + head + '</div>' +
      '<div class="bar-track"><div class="' + fillCls + '" style="width:' + width.toFixed(1) + '%"></div></div></div>';
  }

  function renderDashboard() {
    var t = window.RU.totals();
    var cats = window.RUANG.categories;
    var spendCats = cats.filter(function (c) { return !c.transfer; });
    var cards =
      '<div class="stat-card"><div class="label">Pemasukan bulan ini</div><div class="figure">' + window.RU.fmtRp(t.net) +
      '</div><div class="sub">pendapatan bersih keluarga</div></div>' +
      '<div class="stat-card"><div class="label">Pengeluaran bulan ini</div><div class="figure">' + window.RU.fmtRp(t.belanja) +
      '</div><div class="sub">total belanja terdata</div></div>' +
      '<div class="stat-card"><div class="label">Sisa bulan ini</div><div class="figure pos">' + window.RU.fmtRp(t.sisa) +
      '</div><div class="sub">bisa masuk tabungan atau utang</div></div>' +
      '<div class="stat-card"><div class="label">Tingkat tabungan</div><div class="figure pos">' + window.RU.fmtPct1(t.ratePct) +
      '</div><div class="sub">sisa dibagi pendapatan bersih</div></div>';
    var legend = "";
    for (var i = 0; i < spendCats.length; i++) {
      var c = spendCats[i];
      var v = t.sums[c.id] || 0;
      legend += '<li><span class="dot" style="background:' + c.color + '"></span>' + window.RU.esc(c.name) +
        '<span class="pct">' + window.RU.fmtPct1(t.belanja > 0 ? v / t.belanja * 100 : 0) + '</span>' +
        '<span class="amt">' + window.RU.fmtRp(v) + "</span></li>";
    }
    var bars = "";
    for (var j = 0; j < cats.length; j++) {
      var cat = cats[j];
      var spent = cat.transfer ? t.transfer : (t.sums[cat.id] || 0);
      bars += barRow(cat, spent);
    }
    var bench = "";
    for (var k = 0; k < window.RUANG.benchmarks.length; k++) {
      var b = window.RUANG.benchmarks[k];
      bench += '<div class="bench"><div class="val">' + b.display + '</div><div class="lbl">' + window.RU.esc(b.label) +
        "<br>" + window.RU.esc(b.source) + "</div></div>";
    }
    var links = "";
    var pages = [["beranda", "Beranda"], ["catatan", "Catatan"], ["anggaran", "Anggaran"], ["tagihan", "Tagihan"], ["utang", "Utang"], ["tujuan", "Tujuan"], ["hitung", "Hitung"], ["panduan", "Panduan"]];
    for (var m = 0; m < pages.length; m++) links += '<a href="#/' + pages[m][0] + '">' + pages[m][1] + "</a>";
    var overList = [];
    for (var n = 0; n < cats.length; n++) {
      var oc = cats[n];
      var os = oc.transfer ? t.transfer : (t.sums[oc.id] || 0);
      if (os > oc.budget) overList.push(window.RU.esc(oc.name) + " " + window.RU.fmtRp(os - oc.budget));
    }
    var overNote = overList.length > 0
      ? "<p class=\"small\">" + overList.length + " kategori melewati anggaran: " + overList.join(", ") + ".</p>"
      : "<p class=\"small\">Semua kategori masih dalam anggaran bulan ini.</p>";
    return '<div class="greet"><h1>Selamat malam, Keluarga Santoso.</h1>' +
      '<div class="chips"><span class="chip"><b>Keluarga Santoso</b></span><span class="chip">November 2026</span>' +
      '<span class="chip">Bersih <b>' + window.RU.fmtRp(t.net) + "</b></span></div></div>" +
      '<div class="dash-top"><div class="stat-grid">' + cards + "</div>" +
      '<div class="donut-panel"><h3>Ke mana uang pergi</h3><div class="donut-wrap">' + donutSVG(t.sums, t.belanja) +
      '<ul class="legend">' + legend + "</ul></div></div></div>" +
      '<div class="dash-bottom"><div class="card"><h2>Anggaran bulan ini</h2>' + bars + overNote + "</div>" +
      '<div><div class="card"><h2>Angka yang jadi patokan</h2><div class="bench-grid">' + bench + "</div>" +
      '<div class="example-line">Keluarga Santoso (3 orang): bersih ' + window.RU.fmtRp(t.net) +
      ", belanja " + window.RU.fmtRp(t.belanja) + ", tabungan " + window.RU.fmtPct1(t.ratePct) +
      ", dompet darurat Rp24.600.000 dari Rp73.800.000.</div>" +
      '<div class="quick-links">' + links + "</div></div></div></div>";
  }

  window.RUPages = window.RUPages || {};
  window.RUPages.beranda = renderDashboard;
})();
