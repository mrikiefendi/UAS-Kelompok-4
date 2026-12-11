/* MASKOT CALLOUT */
const DEMO = [
  () =>
    `<b>Lapor real-time.</b> Pilih foto, lokasi, dan tanggal. Tanggal besok tidak bisa dipilih. <br><button class="btn lime sm" style="margin-top:8px" onclick="go('lapor')">Coba buat laporan</button>`,
  () =>
    `<b>Smart auto-match.</b> Ketik "Tumbler" di form lapor, dan laporan temuan yang mirip langsung muncul.<br>Cocok sekarang: ${S.items
      .filter((i) => i.cat === "Tumbler")
      .map((i) => i.title)
      .join(", ")}.`,
  () =>
    `<b>Blind-verification.</b> Foto barang berharga diburamkan. Untuk klaim, kamu menjawab pertanyaan rahasia, misalnya "Apa warna tali gantungan kunci?", lalu chat dengan admin terbuka.`,
  () =>
    `<b>Posko aman admin.</b> ${S.items.filter((i) => isVal(i.cat) && i.ok).length} barang berharga sedang diamankan. Pengguna biasa hanya bisa mengajukan klaim, hanya petugas yang bisa mengubah datanya.`,
];
document.querySelectorAll(".co").forEach((b) => {
  const f = () => {
    document.querySelectorAll(".co").forEach((x) => x.classList.remove("on"));
    b.classList.add("on");
    $("demo").innerHTML = DEMO[b.dataset.k]();
    const o = $("owl");
    o.classList.remove("happy", "alert");
    o.classList.add(b.dataset.k % 2 ? "alert" : "happy");
  };
  b.onclick = f;
  b.onmouseenter = f;
});
document.querySelectorAll(".co").forEach((b) => {
  const f = () => {
    document.querySelectorAll(".co").forEach((x) => x.classList.remove("on"));
    b.classList.add("on");
    $("demo").innerHTML = DEMO[b.dataset.k]();
    const o = $("owl");
    o.classList.remove("happy", "alert");
    o.classList.add(b.dataset.k % 2 ? "alert" : "happy");
  };
  b.onclick = f;
  b.onmouseenter = f;
});
