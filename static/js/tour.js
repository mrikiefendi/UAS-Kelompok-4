/* TUR */
const TOUR = [
  ["#q", "Ketik nama barang di sini. Hasilnya langsung tersaring."],
  ["#zones", "Pilih zona kampus untuk melihat jumlah barang di tiap titik."],
  [".nav-lapor", "Tekan Lapor untuk membuat laporan kehilangan atau penemuan."],
  [
    "#cards",
    "Buka kartu barang, lalu tekan Klaim dan jawab kuis rahasia untuk mengambilnya.",
  ],
];
let ti = -1;
function startTour() {
  go("home");
  ti = -1;
  $("gb").classList.add("on");
  tourNext();
}
function tourNext() {
  document.querySelectorAll(".hl").forEach((e) => e.classList.remove("hl"));
  ti++;
  if (ti >= TOUR.length) {
    endTour();
    toast("Tur selesai");
    return;
  }
  const s = TOUR[ti];
  const el =
    s[0] === ".nav-lapor"
      ? [...document.querySelectorAll("[data-v=lapor]")].find(
          (e) => e.offsetParent,
        )
      : document.querySelector(s[0]);
  el.scrollIntoView({ block: "center", behavior: "smooth" });
  el.classList.add("hl");
  $("gt").innerHTML =
    `<b>Langkah ${ti + 1} dari ${TOUR.length}.</b><br>${s[1]}`;
  $("gn").textContent = ti === TOUR.length - 1 ? "Selesai" : "Lanjut";
}
function endTour() {
  document.querySelectorAll(".hl").forEach((e) => e.classList.remove("hl"));
  $("gb").classList.remove("on");
}
