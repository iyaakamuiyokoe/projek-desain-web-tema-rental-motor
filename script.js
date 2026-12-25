"use strict";

const el = id => document.getElementById(id);
const nilai = id => el(id).value.trim();
const rupiah = angka => "Rp" + Number(angka).toLocaleString("id-ID");
const tanggal = teks => teks.split("-").reverse().join("/");
const modal = id => bootstrap.Modal.getOrCreateInstance(el(id));

function aman(teks) {
  const span = document.createElement("span");
  span.textContent = teks ?? "";
  return span.innerHTML.replaceAll('"', "&quot;").replaceAll("'", "&#39;");
}

// Navigasi yang sama untuk sepuluh halaman
const halaman = location.pathname.split("/").pop() || "index.html";
const menu = {
  index: "Home", about: "About Us", rental: "Rental Motor", formulir: "Formulir Sewa",
  transaksi: "Transaksi", laporan: "Laporan", ketentuan: "Ketentuan Sewa",
  galeri: "Galeri", blog: "Blog", kontak: "Hubungi Kami"
};

for (const [nama, judul] of Object.entries(menu)) {
  const link = document.createElement("a");
  link.href = nama + ".html";
  link.textContent = judul;
  link.className = "nav-link";
  if (halaman === nama + ".html") {
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  }
  el("menu").append(link);
}

window.addEventListener("scroll", () => el("keAtas").classList.toggle("d-none", scrollY < 350));
function gambarCadangan(img) {
  if (!img.src.endsWith("/vendor/motorbike.svg")) img.src = "vendor/motorbike.svg";
}
document.addEventListener("error", e => {
  if (e.target instanceof HTMLImageElement) gambarCadangan(e.target);
}, true);
for (const img of document.images) {
  if (img.complete && !img.naturalWidth) gambarCadangan(img);
}

el("foto")?.addEventListener("show.bs.modal", e => {
  const img = e.relatedTarget.querySelector("img");
  el("fotoBesar").src = img.src;
  el("fotoBesar").alt = el("fotoTitle").textContent = img.alt;
});

el("contactForm")?.addEventListener("submit", e => {
  e.preventDefault();
  if (!nilai("contactMessage")) return alert("Tuliskan isi pesan.");
  el("pesan").textContent = "Data valid. Ini simulasi, pesan tidak dikirim.";
  e.target.reset();
});

// Data contoh dan penyimpanan lokal
const contoh = [
  { id: "M001", name: "Harley-Davidson Sportster 1200", category: "Cruiser", price: 1500000,
    image: "hurley.webp", status: "Tersedia", description: "Motor bergaya cruiser dengan desain klasik dan karakter berkendara yang khas." },
  { id: "M002", name: "Kawasaki Ninja ZX-25R", category: "Sport", price: 750000,
    image: "zx.webp", status: "Tersedia", description: "Motor sport dengan tampilan agresif yang cocok untuk penggemar motor sport." },
  { id: "M003", name: "Yamaha R1", category: "Superbike", price: 2500000,
    image: "r1.webp", status: "Tersedia", description: "Superbike dengan desain sporty dan karakter performa tinggi." }
];

function baca(kunci, awal) {
  try {
    const data = JSON.parse(localStorage.getItem(kunci));
    if (data === null) return awal;
    if (Array.isArray(data)) return data;
  } catch {
    console.warn("Tidak bisa membaca " + kunci);
  }
  alert("Penyimpanan tidak dapat dibaca. Periksa data browser sebelum melanjutkan.");
  throw new Error(kunci);
}

let motor = baca("sportrent_motors", contoh);
for (const m of motor) {
  m.image = (m.image || "hurley.webp").replace(/^(hurley|zx|r1|cbr)\.jpg$/i, "$1.webp");
}
let transaksi = baca("sportrent_transactions", []);
const cariMotor = id => motor.find(m => m.id === id);
const aktif = id => transaksi.some(t => t.motorId === id && t.status === "Berjalan");
const tersedia = m => m && m.status === "Tersedia" && !aktif(m.id);

function simpan() {
  const lama = localStorage.getItem("sportrent_motors");
  try {
    localStorage.setItem("sportrent_motors", JSON.stringify(motor));
    localStorage.setItem("sportrent_transactions", JSON.stringify(transaksi));
  } catch {
    if (lama === null) localStorage.removeItem("sportrent_motors");
    else localStorage.setItem("sportrent_motors", lama);
    alert("Gagal menyimpan. Periksa ruang penyimpanan browser.");
    location.reload();
    return false;
  }
  tampilkan();
  return true;
}

window.addEventListener("pageshow", e => {
  if (e.persisted) location.reload();
});
window.addEventListener("storage", e => {
  if (e.key?.startsWith("sportrent_")) location.reload();
});

// Katalog dan kartu motor
function label(status) {
  const warna = { Tersedia: "success", Disewa: "danger", Berjalan: "warning", Selesai: "success" };
  return `<span class="badge text-bg-${warna[status] || "secondary"}">${aman(status)}</span>`;
}

function tombol(aksi, id, warna, teks) {
  return `<button type="button" class="btn btn-sm btn-${warna}" data-aksi="${aksi}" data-id="${aman(id)}">${teks}</button>`;
}

function kartu(m, populer = false) {
  const url = "formulir.html?motor=" + encodeURIComponent(m.id);
  const booking = tersedia(m)
    ? `<a class="btn btn-sportrent" href="${url}">Booking</a>`
    : '<button class="btn btn-secondary" disabled>Disewa</button>';
  const aksi = populer
    ? '<a class="btn btn-sportrent" href="rental.html">Lihat Motor →</a>'
    : tombol("detail", m.id, "outline-dark", "Detail") + booking;
  return `<div class="col-md-6 col-lg-4">
    <article class="card h-100 border-0 rounded-4 shadow-sm overflow-hidden">
      <img class="foto-motor" src="img/${encodeURIComponent(m.image)}" alt="${aman(m.name)}">
      <div class="card-body d-flex flex-column p-4">
        <div class="d-flex justify-content-between align-items-center">
          <span class="catalog-eyebrow">${aman(m.category)}</span>${label(m.status)}
        </div>
        <h3 class="h5 mt-2">${aman(m.name)}</h3>
        ${populer ? "" : `<p>${aman(m.description)}</p>`}
        <strong class="harga mt-auto">${rupiah(m.price)} / hari</strong>
        <div class="aksi d-flex flex-column flex-sm-row gap-2 mt-3">${aksi}</div>
      </div>
    </article>
  </div>`;
}

function katalog() {
  const kata = nilai("searchMotor").toLowerCase();
  const kategori = nilai("filterCategory");
  const status = nilai("filterStatus");
  const urut = nilai("sortMotor");
  const hasil = motor.filter(m =>
    (m.name + " " + m.id).toLowerCase().includes(kata) &&
    (!kategori || m.category === kategori) && (!status || m.status === status)
  );
  if (urut === "low") hasil.sort((a, b) => a.price - b.price);
  if (urut === "high") hasil.sort((a, b) => b.price - a.price);
  if (urut === "name") hasil.sort((a, b) => a.name.localeCompare(b.name));
  el("motorCount").textContent = hasil.length;
  el("motorCatalog").innerHTML = hasil.map(m => kartu(m)).join("") || "<p>Tidak ada motor yang sesuai.</p>";
}

function detailMotor(m) {
  el("detailMotorImage").src = "img/" + encodeURIComponent(m.image);
  el("detailMotorImage").alt = m.name;
  el("detailMotorName").textContent = m.name;
  el("detailMotorCategory").textContent = m.category;
  el("detailMotorDescription").textContent = m.description;
  el("detailMotorPrice").textContent = rupiah(m.price) + " / hari";
  el("detailMotorStatus").textContent = m.status;
  const link = el("detailBookingButton");
  link.classList.toggle("disabled", !tersedia(m));
  link.setAttribute("aria-disabled", String(!tersedia(m)));
  link.textContent = tersedia(m) ? "Booking Motor" : "Motor Sedang Disewa";
  if (tersedia(m)) link.href = "formulir.html?motor=" + encodeURIComponent(m.id);
  else link.removeAttribute("href");
  modal("motorDetailModal").show();
}

// Tambah, ubah dan hapus motor
function tabelMotor() {
  el("motorTableBody").innerHTML = motor.map(m => `<tr>
    <td>${aman(m.id)}</td><td>${aman(m.name)}</td><td>${aman(m.category)}</td>
    <td>${rupiah(m.price)}</td><td>${label(m.status)}</td>
    <td class="text-nowrap">${tombol("edit", m.id, "outline-dark", "Edit")}
      ${tombol("hapus", m.id, "outline-danger", "Hapus")}</td>
  </tr>`).join("") || '<tr><td colspan="6">Belum ada motor.</td></tr>';
}

if (el("motorForm")) {
  const filter = ["searchMotor", "filterCategory", "filterStatus", "sortMotor"];
  filter.forEach(id => el(id).addEventListener("input", katalog));
  el("resetMotorFilter").onclick = () => {
    filter.forEach(id => el(id).value = "");
    katalog();
  };

  el("motorModal").addEventListener("show.bs.modal", e => {
    const m = cariMotor(e.relatedTarget.dataset.id);
    el("motorModalTitle").textContent = m ? "Edit Motor" : "Tambah Motor";
    el("motorId").value = m?.id || "";
    el("motorName").value = m?.name || "";
    el("motorCategory").value = m?.category || "";
    el("motorPrice").value = m?.price || "";
    el("motorStatus").value = m?.status || "Tersedia";
    el("motorStatus").disabled = !!m && aktif(m.id);
    el("motorImage").value = m?.image || "";
    el("motorDescription").value = m?.description || "";
  });

  el("motorForm").onsubmit = e => {
    e.preventDefault();
    const id = nilai("motorId");
    const data = {
      id: id || "M" + Date.now(), name: nilai("motorName"), category: nilai("motorCategory"),
      price: Number(nilai("motorPrice")), status: aktif(id) ? "Disewa" : nilai("motorStatus"),
      image: nilai("motorImage") || "hurley.webp", description: nilai("motorDescription")
    };
    if (id) Object.assign(cariMotor(id), data);
    else motor.push(data);
    if (simpan()) modal("motorModal").hide();
  };
}

function hapusMotor(id) {
  if (aktif(id)) return alert("Selesaikan transaksi motor ini dahulu.");
  if (!confirm("Hapus motor ini?")) return;
  motor = motor.filter(m => m.id !== id);
  simpan();
}


// Booking menghitung tanggal mulai dan selesai sebagai hari sewa
function hariIni() {
  const waktu = new Date();
  return new Date(waktu - waktu.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function pilihanMotor() {
  const pilih = el("rentalMotor");
  pilih.replaceChildren(new Option("Pilih motor", ""));
  for (const m of motor.filter(tersedia)) {
    pilih.add(new Option(m.name + " – " + rupiah(m.price) + " / hari", m.id));
  }
  const id = new URLSearchParams(location.search).get("motor");
  if (tersedia(cariMotor(id))) pilih.value = id;
  estimasi();
}

function estimasi() {
  const m = cariMotor(nilai("rentalMotor"));
  const awal = nilai("startDate");
  const akhir = nilai("endDate");
  el("endDate").min = awal || hariIni();
  const hari = m && awal && akhir >= awal ? (Date.parse(akhir) - Date.parse(awal)) / 86400000 + 1 : 0;
  const total = hari ? hari * m.price : 0;
  el("estimateMotor").textContent = m?.name || "Belum dipilih";
  el("estimateDays").textContent = hari + " hari";
  el("estimateTotal").textContent = rupiah(total);
  return { m, awal, akhir, hari, total };
}

if (el("rentalForm")) {
  el("startDate").min = hariIni();
  el("rentalForm").oninput = estimasi;
  el("rentalForm").onsubmit = e => {
    e.preventDefault();
    const { m, awal, akhir, hari, total } = estimasi();
    if (!tersedia(m)) return alert("Motor tidak tersedia.");
    if (!hari || awal < hariIni() || !Number.isSafeInteger(total) || total <= 0) {
      return alert("Periksa tanggal dan biaya sewa.");
    }
    const t = {
      id: "TR" + Date.now(), customer: nilai("rentalName"), phone: nilai("rentalPhone"),
      email: nilai("rentalEmail"), license: nilai("rentalLicense"), notes: nilai("rentalNotes"),
      motorId: m.id, motorName: m.name, startDate: awal, endDate: akhir,
      days: hari, total, status: "Berjalan"
    };
    transaksi.push(t);
    m.status = "Disewa";
    if (!simpan()) return;
    el("successTransactionId").textContent = t.id;
    el("successCustomer").textContent = t.customer;
    el("successMotor").textContent = m.name;
    el("successDate").textContent = tanggal(awal) + " – " + tanggal(akhir);
    el("successDays").textContent = hari + " hari";
    el("successTotal").textContent = rupiah(total);
    e.target.reset();
    estimasi();
    modal("bookingSuccessModal").show();
  };
}

// Transaksi dan laporan menggunakan data yang sama
function tabelTransaksi(laporan) {
  const tabel = el(laporan ? "reportTableBody" : "transactionTableBody");
  tabel.innerHTML = transaksi.map(t => {
    const awal = aman(tanggal(t.startDate));
    const akhir = aman(tanggal(t.endDate));
    const tanggalSewa = laporan ? `<td>${awal}</td><td>${akhir}</td>` : `<td>${awal} – ${akhir}</td>`;
    const selesai = t.status === "Berjalan" ? tombol("selesai", t.id, "success", "Selesai") : "";
    const aksi = `<td class="text-nowrap">
      ${tombol("lihat", t.id, "outline-dark", "Detail")} ${selesai}
      ${tombol("hapusTransaksi", t.id, "outline-danger", "Hapus")}</td>`;
    return `<tr><td>${aman(t.id)}</td><td>${aman(t.customer)}</td><td>${aman(t.motorName)}</td>
      ${tanggalSewa}<td>${rupiah(t.total)}</td><td>${label(t.status)}</td>${laporan ? "" : aksi}</tr>`;
  }).join("") || '<tr><td colspan="7" class="text-center">Belum ada transaksi.</td></tr>';
}

function laporanSewa() {
  const selesai = transaksi.filter(t => t.status === "Selesai");
  const pendapatan = selesai.reduce((jumlah, t) => jumlah + Number(t.total), 0);
  el("totalTransactions").textContent = transaksi.length;
  el("activeTransactions").textContent = transaksi.filter(t => t.status === "Berjalan").length;
  el("totalRevenue").textContent = rupiah(pendapatan);
  tabelTransaksi(true);
}

function detailTransaksi(t) {
  const isi = {
    "ID Transaksi": t.id, Penyewa: t.customer, Email: t.email, Telepon: t.phone, SIM: t.license,
    Motor: t.motorName, Mulai: tanggal(t.startDate), Selesai: tanggal(t.endDate),
    Durasi: t.days + " hari", Total: rupiah(t.total), Status: t.status, Catatan: t.notes
  };
  el("isiTransaksi").innerHTML = Object.entries(isi).map(([nama, data]) =>
    `<dt class="col-sm-4">${nama}</dt><dd class="col-sm-8">${aman(data || "-")}</dd>`
  ).join("");
  modal("detailTransaksi").show();
}

function ubahTransaksi(t, hapus) {
  if (!confirm(hapus ? "Hapus transaksi ini?" : "Selesaikan transaksi ini?")) return;
  const berjalan = t.status === "Berjalan";
  if (hapus) transaksi = transaksi.filter(item => item.id !== t.id);
  else t.status = "Selesai";
  const m = cariMotor(t.motorId);
  if (berjalan && m && !aktif(m.id)) m.status = "Tersedia";
  simpan();
}

// Tombol pada kartu dan tabel yang dibuat melalui JavaScript
document.addEventListener("click", e => {
  const btn = e.target.closest("button[data-aksi]");
  if (!btn) return;
  const { aksi, id } = btn.dataset;
  if (aksi === "detail") detailMotor(cariMotor(id));
  if (aksi === "edit") modal("motorModal").show(btn);
  if (aksi === "hapus") hapusMotor(id);
  const t = transaksi.find(item => item.id === id);
  if (!t) return;
  if (aksi === "lihat") detailTransaksi(t);
  if (aksi === "selesai") ubahTransaksi(t, false);
  if (aksi === "hapusTransaksi") ubahTransaksi(t, true);
});

function tampilkan() {
  if (el("homePopularMotors")) {
    el("homePopularMotors").innerHTML = motor.slice(0, 3).map(m => kartu(m, true)).join("") || "<p>Belum ada motor.</p>";
  }
  if (el("motorCatalog")) {
    katalog();
    tabelMotor();
  }
  if (el("rentalForm")) pilihanMotor();
  if (el("transactionTableBody")) tabelTransaksi(false);
  if (el("reportTableBody")) laporanSewa();
}

tampilkan();
