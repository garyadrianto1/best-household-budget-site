// RuangUang — kalkulator murni + pembantu format + hitung total.
// Semua fungsi di sini murni: masukan angka, keluaran angka.
(function () {
  var MONTHS_ID = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

  function groupDigits(n) {
    var s = String(Math.round(Math.abs(n)));
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  }
  function fmtNum(n) { return groupDigits(n); }
  function fmtRp(n) { return (n < 0 ? "-Rp" : "Rp") + groupDigits(n); }
  function fmtPct1(x) { return x.toFixed(1).replace(".", ",") + "%"; }
  function fmtDate(iso) {
    var p = iso.split("-");
    return parseInt(p[2], 10) + " " + MONTHS_ID[parseInt(p[1], 10) - 1] + " " + p[0];
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  var SPEND_CATS = ["makanan", "transport", "hunian", "kesehatan", "pendidikan", "lain", "cicilan"];

  function categorySums() {
    var sums = {};
    for (var i = 0; i < window.RUANG.categories.length; i++) sums[window.RUANG.categories[i].id] = 0;
    sums.pemasukan = 0;
    var tx = window.RUANG.transactions;
    for (var j = 0; j < tx.length; j++) {
      var t = tx[j];
      if (t.cat === "pemasukan") sums.pemasukan += t.amount;
      else if (sums[t.cat] !== undefined) sums[t.cat] += -t.amount;
    }
    return sums;
  }
  function totals() {
    var sums = categorySums();
    var belanja = 0;
    for (var i = 0; i < SPEND_CATS.length; i++) belanja += sums[SPEND_CATS[i]];
    var gross = sums.pemasukan;
    var penyisihan = window.RUANG.household.penyisihan;
    var net = gross - penyisihan;
    var transfer = sums.tabungan || 0;
    return {
      sums: sums, gross: gross, penyisihan: penyisihan, net: net,
      belanja: belanja, transfer: transfer, sisa: net - belanja,
      ratePct: (net - belanja) / net * 100
    };
  }

  // 50/30/20: target dari pendapatan bersih.
  function plan503020(net) {
    return { needs: net * 0.5, wants: net * 0.3, saveDebt: net * 0.2 };
  }
  // Aktual keluarga ini, dipartisi dari total bersih 12.300.000.
  function planActuals() {
    var t = totals();
    var needs = t.sums.makanan + t.sums.transport + t.sums.hunian + t.sums.kesehatan + t.sums.pendidikan;
    var wants = t.sums.lain;
    var saveDebt = t.transfer + t.sums.cicilan;
    return {
      needs: needs, wants: wants, saveDebt: saveDebt,
      needsPct: needs / t.net * 100, wantsPct: wants / t.net * 100, savePct: saveDebt / t.net * 100
    };
  }

  // Alokator amplop: isi berurutan sampai pool habis.
  function allocateEnvelopes(pool, envelopes) {
    var left = pool;
    var out = [];
    for (var i = 0; i < envelopes.length; i++) {
      var e = envelopes[i];
      var got = Math.min(e.target, left);
      left -= got;
      var note = "";
      if (got === 0) note = "belum terisi bulan ini";
      else if (got < e.target) note = "terisi sebagian";
      out.push({ name: e.name, target: e.target, got: got, note: note });
    }
    out.push({ name: "Sisa pool", target: pool, got: left, note: left > 0 ? "belum dialokasikan" : "" });
    return out;
  }

  // Simulator utang. Model: pembayaran target P = minimum target pertama + ekstra,
  // tetap setiap bulan; utang lain bayar minimumnya selama masih hidup.
  // Bunga dibulatkan ke rupiah tiap bulan.
  function simulateOne(debts, extra, orderIdx) {
    var ds = [];
    for (var i = 0; i < debts.length; i++) {
      ds.push({ name: debts[i].name, balance: debts[i].balance, rate: debts[i].rate, min: debts[i].min });
    }
    var first = ds[orderIdx[0]];
    var targetPay = first.min + extra;
    var targetIdx = orderIdx[0];
    var totalInterest = 0;
    var rows = [];
    var month = 0;
    while (ds.some(function (d) { return d.balance > 0; }) && month < 600) {
      month++;
      var interest = 0;
      var payment = 0;
      for (var j = 0; j < ds.length; j++) {
        var d = ds[j];
        if (d.balance <= 0) continue;
        var intr = Math.round(d.balance * d.rate);
        d.balance += intr;
        interest += intr;
        totalInterest += intr;
      }
      for (var k = 0; k < ds.length; k++) {
        var dd = ds[k];
        if (dd.balance <= 0) continue;
        var pay = (k === targetIdx) ? Math.min(targetPay, dd.balance) : Math.min(dd.min, dd.balance);
        dd.balance -= pay;
        payment += pay;
      }
      if (ds[targetIdx].balance <= 0) {
        var next = -1;
        for (var m = 0; m < ds.length; m++) if (ds[m].balance > 0) { next = m; break; }
        if (next >= 0) targetIdx = next;
      }
      var remaining = 0;
      for (var n = 0; n < ds.length; n++) remaining += ds[n].balance;
      rows.push({ month: month, interest: interest, payment: payment, remaining: remaining });
    }
    return { months: month, interest: totalInterest, rows: rows };
  }
  function simulateDebts(debts, extra) {
    var byBalance = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[a].balance - debts[b].balance; });
    var byRate = debts.map(function (d, i) { return i; }).sort(function (a, b) { return debts[b].rate - debts[a].rate; });
    return {
      snowball: simulateOne(debts, extra, byBalance),
      avalanche: simulateOne(debts, extra, byRate)
    };
  }

  // Dana darurat: target = bersih x bulan; lama = kekurangan / surplus.
  function emergencyFund(net, months, current, surplus) {
    var target = net * months;
    var progress = target > 0 ? current / target * 100 : 0;
    var monthsToGo = surplus > 0 ? (target - current) / surplus : null;
    return { target: target, progress: progress, monthsToGo: monthsToGo };
  }

  window.RU = {
    fmtNum: fmtNum, fmtRp: fmtRp, fmtPct1: fmtPct1, fmtDate: fmtDate, esc: esc,
    SPEND_CATS: SPEND_CATS, categorySums: categorySums, totals: totals,
    plan503020: plan503020, planActuals: planActuals,
    allocateEnvelopes: allocateEnvelopes, simulateDebts: simulateDebts,
    emergencyFund: emergencyFund
  };
})();

// RuangUang — halaman Hitung: keempat alat, masing-masing menghitung live.
(function () {
  function numVal(id, fallback) {
    var el = document.getElementById(id);
    if (!el) return fallback;
    var v = parseInt(el.value, 10);
    return isNaN(v) ? fallback : v;
  }
  function simTable(sim) {
    var rows = "";
    for (var i = 0; i < sim.rows.length; i++) {
      var r = sim.rows[i];
      rows += "<tr><td>" + r.month + '</td><td class="num">' + window.RU.fmtRp(r.interest) +
        '</td><td class="num">' + window.RU.fmtRp(r.payment) + '</td><td class="num">' + window.RU.fmtRp(r.remaining) + "</td></tr>";
    }
    return '<table><thead><tr><th>Bulan</th><th class="num">Bunga</th><th class="num">Bayar</th><th class="num">Sisa utang</th></tr></thead><tbody>' + rows + "</tbody></table>";
  }

  function renderHitung() {
    var t = window.RU.totals();
    var a = window.RU.planActuals();
    var target = window.RU.plan503020(t.net);
    var env = window.RU.allocateEnvelopes(t.sisa, [
      { name: "Tabungan wajib", target: 1000000 },
      { name: "Dana darurat", target: 250000 },
      { name: "Jajan anak", target: 0 }
    ]);
    var sim = window.RU.simulateDebts(window.RUANG.debts, 600000);
    var ef = window.RU.emergencyFund(t.net, 6, 24600000, t.sisa);
    var envRows = "";
    for (var i = 0; i < env.length; i++) {
      var e = env[i];
      envRows += "<tr><td>" + window.RU.esc(e.name) + '</td><td class="num">' + window.RU.fmtRp(e.target) +
        '</td><td class="num">' + window.RU.fmtRp(e.got) + "</td><td>" + window.RU.esc(e.note) + "</td></tr>";
    }
    return '<div class="page-head"><h1>Hitung</h1><p class="small">Empat alat — semuanya menghitung langsung di halaman ini.</p></div>' +
      '<div class="card tool"><h2>Perencana 50/30/20</h2>' +
      '<div class="toolbar"><div class="field"><label>Pendapatan bersih / bulan (Rp)</label>' +
      '<input type="number" id="pl-net" value="' + t.net + '" min="0" step="50000"></div></div>' +
      '<div class="result" id="pl-out"><p>Patokan untuk bersih ' + window.RU.fmtRp(t.net) + ": kebutuhan " +
      window.RU.fmtRp(target.needs) + " (50%), keinginan " + window.RU.fmtRp(target.wants) +
      " (30%), tabungan &amp; utang " + window.RU.fmtRp(target.saveDebt) + " (20%).</p>" +
      "<p>Nyatanya keluarga ini: kebutuhan " + window.RU.fmtRp(a.needs) + " (" + window.RU.fmtPct1(a.needsPct) +
      "), keinginan " + window.RU.fmtRp(a.wants) + " (" + window.RU.fmtPct1(a.wantsPct) +
      "), tabungan &amp; utang " + window.RU.fmtRp(a.saveDebt) + " (" + window.RU.fmtPct1(a.savePct) +
      "). Kebutuhan 17,8 poin di atas patokan — makanan dan sewa kos yang menariknya ke atas.</p></div></div>" +
      '<div class="card tool" id="simulator"><h2>Simulator lunas utang</h2>' +
      '<p class="small">Tambahan Rp600.000/bulan di bawah ini adalah <b>andai-andai</b> — jika dialihkan ke utang — bukan uang yang sama dengan alokasi amplop.</p>' +
      '<div class="toolbar"><div class="field"><label>Tambahan / bulan (Rp)</label>' +
      '<input type="number" id="sim-extra" value="600000" min="0" step="50000"></div>' +
      '<div><button class="btn" id="sim-btn">Hitung ulang</button></div></div>' +
      '<div class="result" id="sim-out"><p><b>Snowball</b> (serang saldo terkecil dulu): bebas utang bulan ke-' +
      sim.snowball.months + ", total bunga " + window.RU.fmtRp(sim.snowball.interest) +
      ".<br><b>Avalanche</b> (serang bunga tertinggi dulu): bebas utang bulan ke-" + sim.avalanche.months +
      ", total bunga " + window.RU.fmtRp(sim.avalanche.interest) + ".<br>Rekomendasi: <b>Avalanche</b> lebih murah " +
      window.RU.fmtRp(sim.snowball.interest - sim.avalanche.interest) + " dan satu bulan lebih cepat.</p></div>" +
      '<div class="sim-grid" style="margin-top:12px"><div class="sim-panel"><h3>Snowball — per bulan</h3>' + simTable(sim.snowball) +
      '</div><div class="sim-panel"><h3>Avalanche — per bulan</h3>' + simTable(sim.avalanche) + "</div></div></div>" +
      '<div class="card tool"><h2>Alokator amplop</h2>' +
      '<div class="toolbar"><div class="field"><label>Sisa uang / bulan (Rp)</label>' +
      '<input type="number" id="env-pool" value="' + t.sisa + '" min="0" step="50000"></div></div>' +
      '<div class="result" id="env-out"><table><thead><tr><th>Amplop</th><th class="num">Target</th><th class="num">Dapat</th><th>Catatan</th></tr></thead><tbody>' +
      envRows + "</tbody></table></div></div>" +
      '<div class="card tool"><h2>Kalkulator dana darurat</h2>' +
      '<div class="toolbar"><div class="field"><label>Bersih / bulan (Rp)</label><input type="number" id="ef-net" value="' + t.net + '" min="0" step="50000"></div>' +
      '<div class="field"><label>Target (bulan)</label><input type="number" id="ef-months" value="6" min="1" max="12"></div>' +
      '<div class="field"><label>Sudah ada (Rp)</label><input type="number" id="ef-cur" value="24600000" min="0" step="100000"></div>' +
      '<div class="field"><label>Sisa / bulan (Rp)</label><input type="number" id="ef-sur" value="' + t.sisa + '" min="0" step="50000"></div></div>' +
      '<div class="result" id="ef-out"><p>Target dana darurat: <b>' + window.RU.fmtRp(ef.target) +
      "</b> (6 bulan bersih). Sudah ada " + window.RU.fmtRp(24600000) + " — " + window.RU.fmtPct1(ef.progress) +
      ". Kurang lebih <b>" + ef.monthsToGo.toFixed(1).replace(".", ",") + " bulan lagi</b> dengan sisa " +
      window.RU.fmtRp(t.sisa) + "/bulan.</p></div></div>";
  }

  function bindHitung() {
    var plNet = document.getElementById("pl-net");
    if (plNet) plNet.addEventListener("input", function () {
      var net = numVal("pl-net", 12300000);
      var target = window.RU.plan503020(net);
      var out = document.getElementById("pl-out");
      if (out) out.innerHTML = "<p>Patokan untuk bersih " + window.RU.fmtRp(net) + ": kebutuhan " +
        window.RU.fmtRp(target.needs) + " (50%), keinginan " + window.RU.fmtRp(target.wants) +
        " (30%), tabungan &amp; utang " + window.RU.fmtRp(target.saveDebt) + " (20%).</p>";
    });
    var envPool = document.getElementById("env-pool");
    if (envPool) envPool.addEventListener("input", function () {
      var pool = numVal("env-pool", 1250000);
      var env = window.RU.allocateEnvelopes(pool, [
        { name: "Tabungan wajib", target: 1000000 },
        { name: "Dana darurat", target: 250000 },
        { name: "Jajan anak", target: 0 }
      ]);
      var rows = "";
      for (var i = 0; i < env.length; i++) {
        rows += "<tr><td>" + window.RU.esc(env[i].name) + '</td><td class="num">' + window.RU.fmtRp(env[i].target) +
          '</td><td class="num">' + window.RU.fmtRp(env[i].got) + "</td><td>" + window.RU.esc(env[i].note) + "</td></tr>";
      }
      var out = document.getElementById("env-out");
      if (out) out.innerHTML = "<table><thead><tr><th>Amplop</th><th class=\"num\">Target</th><th class=\"num\">Dapat</th><th>Catatan</th></tr></thead><tbody>" + rows + "</tbody></table>";
    });
    var simBtn = document.getElementById("sim-btn");
    if (simBtn) simBtn.addEventListener("click", function () {
      var extra = numVal("sim-extra", 600000);
      var sim = window.RU.simulateDebts(window.RUANG.debts, extra);
      var out = document.getElementById("sim-out");
      if (out) out.innerHTML = "<p><b>Snowball</b>: bebas utang bulan ke-" + sim.snowball.months +
        ", total bunga " + window.RU.fmtRp(sim.snowball.interest) + ".<br><b>Avalanche</b>: bebas utang bulan ke-" +
        sim.avalanche.months + ", total bunga " + window.RU.fmtRp(sim.avalanche.interest) +
        ".<br>Rekomendasi: <b>Avalanche</b> lebih murah " + window.RU.fmtRp(sim.snowball.interest - sim.avalanche.interest) +
        " dan satu bulan lebih cepat.</p>";
    });
    var efIds = ["ef-net", "ef-months", "ef-cur", "ef-sur"];
    for (var i = 0; i < efIds.length; i++) {
      var el = document.getElementById(efIds[i]);
      if (el) el.addEventListener("input", function () {
        var ef = window.RU.emergencyFund(numVal("ef-net", 12300000), numVal("ef-months", 6), numVal("ef-cur", 24600000), numVal("ef-sur", 1250000));
        var out = document.getElementById("ef-out");
        if (out) out.innerHTML = "<p>Target dana darurat: <b>" + window.RU.fmtRp(ef.target) + "</b>. Sudah ada " +
          window.RU.fmtRp(numVal("ef-cur", 24600000)) + " — " + window.RU.fmtPct1(ef.progress) +
          ". Kurang lebih <b>" + (ef.monthsToGo === null ? "—" : ef.monthsToGo.toFixed(1).replace(".", ",")) + " bulan lagi</b>.</p>";
      });
    }
  }

  window.RUPages = window.RUPages || {};
  window.RUPages.hitung = renderHitung;
  window.RUBind = window.RUBind || {};
  window.RUBind.hitung = bindHitung;
})();
