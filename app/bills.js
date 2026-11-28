// RuangUang — Tagihan: tagihan rutin, jatuh tempo, tandai lunas.
(function () {
  function renderBills() {
    var bills = window.RUANG.bills;
    var rows = "";
    var total = 0, paid = 0;
    for (var i = 0; i < bills.length; i++) {
      var b = bills[i];
      total += b.amount;
      if (b.paid) paid += b.amount;
      var status = b.paid
        ? '<span class="tag">Lunas ' + window.RU.fmtDate(b.paid) + "</span>"
        : '<span class="tag red">Belum lunas</span>';
      var daysLeft = b.due - 28;
      var dueNote = b.paid ? "" : (daysLeft > 0 ? " · jatuh tempo " + daysLeft + " hari lagi" : daysLeft === 0 ? " · jatuh tempo hari ini" : " · lewat " + (-daysLeft) + " hari");
      rows += "<tr><td>" + window.RU.esc(b.name) + "</td><td>Jatuh tempo tiap tanggal " + b.due +
        "</td><td class=\"num\">" + window.RU.fmtRp(b.amount) + "</td><td>" + status + dueNote + "</td><td>" +
        (b.paid
          ? '<button class="btn small secondary" data-unpaid="' + i + '">Batalkan lunas</button>'
          : '<button class="btn small" data-paid="' + i + '">Tandai lunas</button>') +
        "</td></tr>";
    }
    return '<div class="page-head"><h1>Tagihan November 2026</h1><p class="small">Tagihan rutin keluarga, jatuh tempo tiap bulan.</p></div>' +
      '<div class="card"><table><thead><tr><th>Tagihan</th><th>Jatuh tempo</th><th class="num">Jumlah</th><th>Status</th><th></th></tr></thead>' +
      "<tbody>" + rows + "</tbody></table>" +
      '<p class="small" style="margin-top:12px">Total tagihan bulan ini ' + window.RU.fmtRp(total) +
      " · Sudah dibayar " + window.RU.fmtRp(paid) + " · Sisa " + window.RU.fmtRp(total - paid) + ".</p></div>";
  }
  function bindBills() {
    var paidBtns = document.querySelectorAll("[data-paid]");
    for (var i = 0; i < paidBtns.length; i++) {
      paidBtns[i].addEventListener("click", function (ev) {
        window.RUANG.bills[parseInt(ev.currentTarget.getAttribute("data-paid"), 10)].paid = "2026-11-28";
        window.RURender("tagihan");
      });
    }
    var unpaidBtns = document.querySelectorAll("[data-unpaid]");
    for (var j = 0; j < unpaidBtns.length; j++) {
      unpaidBtns[j].addEventListener("click", function (ev) {
        window.RUANG.bills[parseInt(ev.currentTarget.getAttribute("data-unpaid"), 10)].paid = null;
        window.RURender("tagihan");
      });
    }
  }
  window.RUPages = window.RUPages || {};
  window.RUPages.tagihan = renderBills;
  window.RUBind = window.RUBind || {};
  window.RUBind.tagihan = bindBills;
})();
