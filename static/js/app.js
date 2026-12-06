(function () {
  "use strict";

  /* ===== Konstanta (harus sama dengan validasi di app.py) ===== */
  var BATAS = {
    luas_tanah: [20, 2000],
    luas_bangunan: [20, 1500],
    kamar_tidur: [1, 10],
    kamar_mandi: [1, 10]
  };
  var LABEL = {
    luas_tanah: "Luas tanah",
    luas_bangunan: "Luas bangunan",
    kamar_tidur: "Kamar tidur",
    kamar_mandi: "Kamar mandi"
  };

  /* ===== Helper ===== */
  var formatter = new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", maximumFractionDigits: 0
  });

  function rupiah(n) {
    return formatter.format(n).replace(/\u00a0/g, " ");
  }

  function ringkas(n) {
    var opsi = { maximumFractionDigits: 2 };
    if (n >= 1e12) return "Rp " + (n / 1e12).toLocaleString("id-ID", opsi) + " T";
    if (n >= 1e9) return "Rp " + (n / 1e9).toLocaleString("id-ID", opsi) + " M";
    return "Rp " + (n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + " jt";
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function angka(n) {
    return Number(n).toLocaleString("id-ID", { maximumFractionDigits: 1 });
  }

  function desimal(n, d) {
    return Number(n).toLocaleString("id-ID", { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function ringkasSumbu(v) {
    if (v >= 1e9) return (v / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " M";
    return (v / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + " jt";
  }

  function stilChart() {
    if (typeof Chart === "undefined") return false;
    Chart.defaults.font.family = '"Inter", system-ui, sans-serif';
    Chart.defaults.font.size = 12;
    Chart.defaults.color = "#6B6B6B";
    return true;
  }

  function waktu(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return iso;
    return d.toLocaleString("id-ID", {
      day: "numeric", month: "short", year: "numeric",
      hour: "2-digit", minute: "2-digit"
    });
  }

  function $(sel, root) { return (root || document).querySelector(sel); }

  /* ===== Toast ===== */
  function toast(pesan, opsi) {
    opsi = opsi || {};
    var root = $("#toast-root");
    var el = document.createElement("div");
    el.className = "toast" + (opsi.error ? " error" : "");
    el.innerHTML =
      '<span class="msg"><span class="dot"></span><span>' + esc(pesan) + "</span></span>" +
      (opsi.linkText ? '<a href="' + esc(opsi.href) + '">' + esc(opsi.linkText) + "</a>" : "");
    root.appendChild(el);
    setTimeout(function () { el.remove(); }, opsi.durasi || 4000);
  }

  /* ===== Modal konfirmasi ===== */
  function konfirmasi(judul, teks, labelOk) {
    return new Promise(function (resolve) {
      var ov = document.createElement("div");
      ov.className = "overlay";
      ov.innerHTML =
        '<div class="modal" role="dialog" aria-modal="true">' +
        "<h3>" + esc(judul) + "</h3>" +
        '<p class="muted">' + esc(teks) + "</p>" +
        '<div class="modal-actions">' +
        '<button type="button" class="btn btn-outline btn-sm" data-act="batal">Batal</button>' +
        '<button type="button" class="btn btn-danger btn-sm" data-act="ok">' + esc(labelOk) + "</button>" +
        "</div></div>";
      document.body.appendChild(ov);

      function tutup(hasil) { ov.remove(); document.removeEventListener("keydown", onKey); resolve(hasil); }
      function onKey(e) { if (e.key === "Escape") tutup(false); }
      document.addEventListener("keydown", onKey);
      ov.addEventListener("click", function (e) {
        if (e.target === ov) return tutup(false);
        var act = e.target.getAttribute("data-act");
        if (act === "ok") tutup(true);
        if (act === "batal") tutup(false);
      });
    });
  }

  async function panggil(url, opsi) {
    var res = await fetch(url, opsi);
    var data = null;
    try { data = await res.json(); } catch (e) { /* abaikan */ }
    return { ok: res.ok, status: res.status, data: data };
  }

  /* =====================================================
     HALAMAN: PREDIKSI
     ===================================================== */
  function initPrediksi() {
    var form = $("#form-prediksi");
    var btn = $("#btn-prediksi");
    var hasil = $("#hasil");

    // isi dropdown lokasi + info model dari API
    panggil("/api/model-info").then(function (r) {
      var select = $("#lokasi");
      if (!r.ok) {
        select.innerHTML = '<option value="">Gagal memuat lokasi</option>';
        return;
      }
      var info = r.data;
      select.innerHTML = '<option value="">Pilih lokasi</option>' +
        info.daftar_lokasi.map(function (l) {
          return '<option value="' + esc(l) + '">' + esc(l) + "</option>";
        }).join("");

      $("#model-hint-nama").textContent = "Model: " + info.model_terbaik;
      $("#model-hint-akurasi").textContent = "R² " + info.metrik.r2.toFixed(2).replace(".", ",");
      $("#model-hint").hidden = false;
    }).catch(function () {
      $("#lokasi").innerHTML = '<option value="">Gagal memuat lokasi</option>';
    });

    // stepper kamar
    form.addEventListener("click", function (e) {
      var b = e.target.closest(".step-btn");
      if (!b) return;
      var target = b.getAttribute("data-target");
      var input = document.getElementById(target);
      var batas = BATAS[target];
      var nilai = parseInt(input.value, 10) + parseInt(b.getAttribute("data-delta"), 10);
      input.value = Math.min(batas[1], Math.max(batas[0], nilai));
    });

    function bersihkanError() {
      form.querySelectorAll(".input-wrap").forEach(function (w) { w.classList.remove("error"); });
      form.querySelectorAll(".error-msg").forEach(function (m) { m.textContent = ""; });
    }

    function tampilError(errors) {
      Object.keys(errors).forEach(function (k) {
        var wrap = form.querySelector('[data-field="' + k + '"]');
        var msg = form.querySelector('[data-error="' + k + '"]');
        if (wrap) wrap.classList.add("error");
        if (msg) msg.textContent = errors[k];
      });
      var pertama = form.querySelector(".input-wrap.error input, .input-wrap.error select");
      if (pertama) pertama.focus();
    }

    function validasi(data) {
      var errors = {};
      Object.keys(BATAS).forEach(function (k) {
        var v = data[k];
        if (v === "" || isNaN(Number(v))) {
          errors[k] = LABEL[k] + " wajib diisi dengan angka";
        } else if (Number(v) < BATAS[k][0] || Number(v) > BATAS[k][1]) {
          errors[k] = LABEL[k] + " harus antara " + BATAS[k][0] + " dan " + BATAS[k][1];
        }
      });
      if (!data.lokasi) errors.lokasi = "Pilih lokasi properti";
      return errors;
    }

    function renderHasil(data, input) {
      var errPersen = Math.round(((data.rentang_atas - data.harga_prediksi) / data.harga_prediksi) * 100);
      hasil.innerHTML =
        '<div class="card fade-in">' +
          '<div class="badges">' +
            '<span class="badge badge-soft">Hasil Prediksi</span>' +
            '<span class="badge badge-neutral">Model: ' + esc(data.model) + "</span>" +
          "</div>" +
          '<p class="result-label">Estimasi Harga Wajar</p>' +
          '<p class="price">' + rupiah(data.harga_prediksi) + "</p>" +
          '<p class="price-short">≈ ' + ringkas(data.harga_prediksi) + " · " + esc(input.lokasi) + "</p>" +
          '<div class="range">' +
            "<span>Rentang: <strong>" + ringkas(data.rentang_bawah) + " – " + ringkas(data.rentang_atas) + "</strong></span>" +
            '<span class="badge badge-success">Error median ±' + errPersen + "%</span>" +
          "</div>" +
          '<div class="stats">' +
            '<div class="stat"><b>' + esc(input.kamar_tidur) + "</b><span>K. Tidur</span></div>" +
            '<div class="stat"><b>' + esc(input.kamar_mandi) + "</b><span>K. Mandi</span></div>" +
            '<div class="stat"><b>' + angka(input.luas_tanah) + " m²</b><span>Luas Tanah</span></div>" +
            '<div class="stat"><b>' + angka(input.luas_bangunan) + " m²</b><span>Luas Bangunan</span></div>" +
          "</div>" +
          '<a class="result-link" href="/riwayat">Lihat riwayat prediksi</a>' +
        "</div>";
    }

    form.addEventListener("submit", async function (e) {
      e.preventDefault();
      bersihkanError();

      var input = {
        luas_tanah: form.luas_tanah.value.trim(),
        luas_bangunan: form.luas_bangunan.value.trim(),
        kamar_tidur: form.kamar_tidur.value,
        kamar_mandi: form.kamar_mandi.value,
        lokasi: form.lokasi.value
      };

      var errors = validasi(input);
      if (Object.keys(errors).length) {
        tampilError(errors);
        return;
      }

      btn.classList.add("loading");
      btn.disabled = true;
      try {
        var r = await panggil("/api/predict", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input)
        });
        if (r.ok) {
          renderHasil(r.data, input);
          toast("Estimasi berhasil disimpan ke riwayat", { linkText: "Lihat", href: "/riwayat" });
          if (window.innerWidth < 900) hasil.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (r.status === 400 && r.data && r.data.detail) {
          tampilError(r.data.detail);
        } else {
          toast("Terjadi kesalahan di server", { error: true });
        }
      } catch (err) {
        toast("Tidak dapat terhubung ke server", { error: true });
      } finally {
        btn.classList.remove("loading");
        btn.disabled = false;
      }
    });
  }

  /* =====================================================
     HALAMAN: RIWAYAT
     ===================================================== */
  function initRiwayat() {
    var list = $("#riwayat-list");
    var kosong = $("#riwayat-empty");
    var count = $("#riwayat-count");
    var btnSemua = $("#btn-hapus-semua");
    var btnCsv = $("#btn-csv");
    var chartCard = $("#chart-card");
    var chartLokasi = null;

    function gambarChart(data) {
      if (!stilChart()) { chartCard.hidden = true; return; }
      var grup = {};
      data.forEach(function (r) {
        grup[r.lokasi] = grup[r.lokasi] || [];
        grup[r.lokasi].push(r.harga_prediksi);
      });
      var baris = Object.keys(grup).map(function (k) {
        var arr = grup[k];
        return { lokasi: k, rata: arr.reduce(function (a, b) { return a + b; }, 0) / arr.length, n: arr.length };
      }).sort(function (a, b) { return b.rata - a.rata; });

      chartCard.hidden = false;
      if (chartLokasi) chartLokasi.destroy();
      chartLokasi = new Chart($("#chart-lokasi"), {
        type: "bar",
        data: {
          labels: baris.map(function (b) { return b.lokasi; }),
          datasets: [{
            data: baris.map(function (b) { return b.rata; }),
            backgroundColor: baris.map(function (b, i) { return i === 0 ? "#9A6B3F" : "rgba(154,107,63,0.45)"; }),
            borderRadius: 8,
            maxBarThickness: 48
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              callbacks: {
                label: function (c) { return rupiah(c.parsed.y); },
                afterLabel: function (c) { return baris[c.dataIndex].n + " prediksi"; }
              }
            }
          },
          scales: {
            y: { beginAtZero: true, grid: { color: "#E6E1DA" }, border: { display: false },
                 ticks: { callback: function (v) { return ringkasSumbu(v); } } },
            x: { grid: { display: false }, border: { display: false } }
          }
        }
      });
    }

    function render(data) {
      if (!data.length) {
        list.hidden = true;
        kosong.hidden = false;
        btnSemua.hidden = true;
        btnCsv.hidden = true;
        chartCard.hidden = true;
        count.textContent = "Belum ada prediksi";
        return;
      }
      kosong.hidden = true;
      list.hidden = false;
      btnSemua.hidden = false;
      btnCsv.hidden = false;
      gambarChart(data);
      count.textContent = data.length + " prediksi tersimpan";

      list.innerHTML = data.map(function (r) {
        return (
          '<div class="item" data-id="' + r.id + '">' +
            '<div class="item-main">' +
              '<p class="item-title">' + esc(r.lokasi) + "</p>" +
              '<p class="item-sub">LT ' + angka(r.luas_tanah) + " m² · LB " + angka(r.luas_bangunan) +
                " m² · " + r.kamar_tidur + " KT · " + r.kamar_mandi + " KM</p>" +
            "</div>" +
            '<div class="item-side">' +
              "<div>" +
                '<p class="item-price">' + ringkas(r.harga_prediksi) + "</p>" +
                '<p class="item-time">' + esc(waktu(r.created_at)) + "</p>" +
              "</div>" +
              '<button type="button" class="icon-btn" data-hapus="' + r.id + '" aria-label="Hapus">' +
                '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"></path><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"></path><path d="m19 6-1 14a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1L5 6"></path></svg>' +
              "</button>" +
            "</div>" +
          "</div>"
        );
      }).join("");
    }

    async function muat() {
      try {
        var r = await panggil("/api/riwayat");
        if (!r.ok) throw new Error();
        render(r.data);
      } catch (e) {
        list.innerHTML = "";
        count.textContent = "Gagal memuat riwayat";
        toast("Gagal memuat riwayat", { error: true });
      }
    }

    list.addEventListener("click", async function (e) {
      var b = e.target.closest("[data-hapus]");
      if (!b) return;
      var ok = await konfirmasi("Hapus prediksi ini?", "Data yang dihapus tidak dapat dikembalikan.", "Hapus");
      if (!ok) return;
      var r = await panggil("/api/riwayat/" + b.getAttribute("data-hapus"), { method: "DELETE" });
      if (r.ok) { toast("Riwayat dihapus"); muat(); }
      else toast("Gagal menghapus", { error: true });
    });

    btnSemua.addEventListener("click", async function () {
      var ok = await konfirmasi("Hapus semua riwayat?", "Seluruh riwayat prediksi akan dihapus permanen.", "Hapus Semua");
      if (!ok) return;
      var r = await panggil("/api/riwayat", { method: "DELETE" });
      if (r.ok) { toast("Semua riwayat dihapus"); muat(); }
      else toast("Gagal menghapus", { error: true });
    });

    muat();
  }

  /* =====================================================
     HALAMAN: INFO MODEL
     ===================================================== */
  function initInfoModel() {
    panggil("/api/model-info").then(function (r) {
      if (!r.ok) throw new Error();
      var info = r.data;
      var m = info.metrik;

      $("#info-nama").textContent = info.model_terbaik;
      $("#info-jumlah").textContent = info.jumlah_data.toLocaleString("id-ID") + " data";
      $("#m-r2").textContent = desimal(m.r2, 3);
      $("#m-mae").textContent = ringkas(m.mae);
      $("#m-rmse").textContent = ringkas(m.rmse);
      $("#m-err").textContent = "±" + desimal(m.error_persen_median * 100, 1) + "%";
      $("#info-fitur").textContent = info.fitur.map(function (f) { return f.replace(/_/g, " "); }).join(", ");

      var nama = Object.keys(info.perbandingan);
      $("#info-tabel").innerHTML = nama.map(function (n) {
        var h = info.perbandingan[n];
        var terbaik = n === info.model_terbaik;
        return '<tr class="' + (terbaik ? "best" : "") + '">' +
          "<td>" + esc(n) + (terbaik ? '<span class="tag">Terpilih</span>' : "") + "</td>" +
          "<td>" + desimal(h.r2, 3) + "</td>" +
          "<td>" + ringkas(h.mae) + "</td>" +
          "<td>" + ringkas(h.rmse) + "</td>" +
          "<td>" + desimal(h.error_persen_median * 100, 1) + "%</td></tr>";
      }).join("");

      $("#info-loading").hidden = true;
      $("#info-content").hidden = false;

      if (stilChart()) {
        new Chart($("#chart-r2"), {
          type: "bar",
          data: {
            labels: nama,
            datasets: [{
              data: nama.map(function (n) { return info.perbandingan[n].r2; }),
              backgroundColor: nama.map(function (n) { return n === info.model_terbaik ? "#9A6B3F" : "rgba(154,107,63,0.4)"; }),
              borderRadius: 8,
              maxBarThickness: 56
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
              legend: { display: false },
              tooltip: { callbacks: { label: function (c) { return "R² " + desimal(c.parsed.y, 3); } } }
            },
            scales: {
              y: { suggestedMin: 0, suggestedMax: 1, grid: { color: "#E6E1DA" }, border: { display: false } },
              x: { grid: { display: false }, border: { display: false } }
            }
          }
        });
      }
    }).catch(function () {
      $("#info-loading").innerHTML = '<p class="muted">Gagal memuat info model.</p>';
    });
  }

  /* ===== Router sederhana ===== */
  var halaman = document.body.getAttribute("data-page");
  if (halaman === "prediksi") initPrediksi();
  if (halaman === "riwayat") initRiwayat();
  if (halaman === "info") initInfoModel();
})();