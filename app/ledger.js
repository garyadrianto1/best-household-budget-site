// RuangUang — Catatan: tabel transaksi, filter, tambah, hapus, total live.
// Penyisihan (iuran kesehatan dan pensiun) tampil sebagai baris sintetis
// tanggal 1 November, supaya saldo berjalan berujung di Rp0: semua rupiah
// sudah ada tempatnya — belanja, tabungan, atau penyisihan.
(function () {
  var filterCat = "semua";
  var filterType = "semua";

  function displayRows() {
    var rows = window.RUANG.transactions.map(function (t, i) {
      return { date: t.date, desc: t.desc, cat: t.cat, amount: t.amount, idx: i, synthetic: false };
    });
    rows.push({
      date: "2026-11-01", desc: window.RUANG.household.penyisihanLabel + " (penyisihan)",
      cat: "penyisihan", amount: -window.RUANG.household.penyisihan, idx: -1, synthetic: true
    });
    rows.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      return a.idx - b.idx;
    });
    return rows;
  }

  function catName(id) {
    if (id === "pemasukan") return "Pemasukan";
    if (id === "penyisihan") return "Penyisihan";
    var cats = window.RUANG.categories;
    for (var i = 0; i < cats.length; i++) if (cats[i].id === id) return cats[i].name;
    return id;
  }

  function renderLedger() {
    var rows = displayRows();
    var shown = rows.filter(function (r) {
      if (filterCat !== "semua" && r.cat !== filterCat) return false;
      if (filterType === "masuk" && r.amount <= 0) return false;
      if (filterType === "keluar" && r.amount > 0) return false;
      return true;
    });
    var balance = 0;
    var htmlRows = "";
    for (var i = 0; i < shown.length; i++) {
      var r = shown[i];
      balance += r.amount;
      htmlRows += "<tr><td>" + window.RU.fmtDate(r.date) + "</td><td>" + window.RU.esc(r.desc) + "</td><td>" +
        window.RU.esc(catName(r.cat)) + '</td><td class="num ' + (r.amount < 0 ? "neg" : "pos") + '">' +
        window.RU.fmtRp(r.amount) + '</td><td class="num">' + window.RU.fmtRp(balance) + "</td><td>" +
        (r.synthetic ? "" : '<button class="btn small secondary" data-del="' + r.idx + '">Hapus</button>') + "</td></tr>";
    }
    var t = window.RU.totals();
    var catOpts = '<option value="semua">Semua kategori</option><option value="pemasukan">Pemasukan</option><option value="penyisihan">Penyisihan</option>';
    for (var j = 0; j < window.RUANG.categories.length; j++) {
      var c = window.RUANG.categories[j];
      catOpts += '<option value="' + c.id + '"' + (filterCat === c.id ? " selected" : "") + ">" + window.RU.esc(c.name) + "</option>";
    }
    return '<div class="page-head"><h1>Catatan November 2026</h1><p class="small">' + window.RUANG.transactions.length +
      " transaksi terdata · perubahan tersimpan di sesi ini</p></div>" +
      '<div class="card"><div class="toolbar">' +
      '<div class="field"><label>Kategori</label><select id="f-cat">' + catOpts + "</select></div>" +
      '<div class="field"><label>Jenis</label><select id="f-type">' +
      '<option value="semua"' + (filterType === "semua" ? " selected" : "") + ">Semua</option>" +
      '<option value="masuk"' + (filterType === "masuk" ? " selected" : "") + ">Masuk</option>" +
      '<option value="keluar"' + (filterType === "keluar" ? " selected" : "") + ">Keluar</option>" +
      "</select></div></div>" +
      '<table><thead><tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class="num">Jumlah</th><th class="num">Saldo berjalan</th><th></th></tr></thead>' +
      "<tbody>" + htmlRows + "</tbody></table>" +
      '<p class="small" style="margin-top:12px">Masuk ' + window.RU.fmtRp(t.gross) + " · Penyisihan " + window.RU.fmtRp(t.penyisihan) +
      " · Belanja " + window.RU.fmtRp(t.belanja) + " · Transfer tabungan " + window.RU.fmtRp(t.transfer) +
      " · Saldo akhir Rp0 — semua rupiah sudah ada tempatnya.</p></div>" +
      '<div class="card" style="margin-top:16px"><h2>Tambah transaksi</h2><div class="form-grid">' +
      '<div><label>Tanggal</label><input type="date" id="add-date" value="2026-11-28"></div>' +
      '<div><label>Keterangan</label><input type="text" id="add-desc" placeholder="cth. Beras 5 kg"></div>' +
      '<div><label>Kategori</label><select id="add-cat">' +
      window.RUANG.categories.filter(function (c) { return !c.transfer; }).map(function (c) {
        return '<option value="' + c.id + '">' + window.RU.esc(c.name) + "</option>";
      }).join("") + '<option value="pemasukan">Pemasukan</option></select></div>' +
      '<div><label>Jumlah (Rp)</label><input type="number" id="add-amount" min="0" step="1000" placeholder="50000"></div>' +
      '</div><p style="margin-top:12px"><button class="btn" id="add-btn">Tambah ke catatan</button> ' +
      '<span class="small">Pemasukan dicatat positif, belanja dicatat negatif.</span></p></div>';
  }

  function bindLedger() {
    var fc = document.getElementById("f-cat");
    if (fc) fc.addEventListener("change", function () { filterCat = fc.value; window.RURender("catatan"); });
    var ft = document.getElementById("f-type");
    if (ft) ft.addEventListener("change", function () { filterType = ft.value; window.RURender("catatan"); });
    var delBtns = document.querySelectorAll("[data-del]");
    for (var i = 0; i < delBtns.length; i++) {
      delBtns[i].addEventListener("click", function (ev) {
        var idx = parseInt(ev.currentTarget.getAttribute("data-del"), 10);
        window.RUANG.transactions.splice(idx, 1);
        window.RURender("catatan");
      });
    }
    var addBtn = document.getElementById("add-btn");
    if (addBtn) addBtn.addEventListener("click", function () {
      var date = document.getElementById("add-date").value || "2026-11-28";
      var desc = document.getElementById("add-desc").value.trim();
      var cat = document.getElementById("add-cat").value;
      var amount = parseInt(document.getElementById("add-amount").value, 10);
      if (!desc || isNaN(amount) || amount <= 0) return;
      window.RUANG.transactions.push({ date: date, desc: desc, cat: cat, amount: cat === "pemasukan" ? amount : -amount });
      window.RUANG.transactions.sort(function (a, b) { return a.date < b.date ? -1 : (a.date > b.date ? 1 : 0); });
      window.RURender("catatan");
    });
  }

  window.RUPages = window.RUPages || {};
  window.RUPages.catatan = renderLedger;
  window.RUBind = window.RUBind || {};
  window.RUBind.catatan = bindLedger;
})();
