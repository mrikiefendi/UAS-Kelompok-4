const VAL = [
    "Dompet",
    "HP/Laptop",
    "Jam Tangan",
    "Kunci Motor/Mobil",
    "Kartu Identitas",
  ],
  GEN = ["Tumbler", "Jaket", "Buku", "Payung", "Helm"],
  CATS = [...GEN, ...VAL];
const LOCS = [
  "Kantin",
  "Masjid",
  "Gedung Utama Lt.1",
  "Gedung Utama Lt.2",
  "Gedung Utama Lt.3",
  "Gedung Utama Lt.4",
  "Perpustakaan",
  "Parkiran",
  "KM/Toilet",
];
const today = new Date().toISOString().slice(0, 10);
const ago = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const COL = {
  Tumbler: "#9CC66B",
  Jaket: "#28594B",
  Buku: "#B5D982",
  Payung: "#144B39",
  Helm: "#9CC66B",
  Dompet: "#0F3D2E",
  "HP/Laptop": "#28594B",
  "Jam Tangan": "#0F3D2E",
  "Kunci Motor/Mobil": "#144B39",
  "Kartu Identitas": "#28594B",
};
const tile = (c) =>
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 300 150'><rect width='300' height='150' fill='${COL[c]}'/><circle cx='150' cy='75' r='42' fill='#F6F4EB' opacity='.9'/><text x='150' y='86' font-size='34' text-anchor='middle' font-family='Georgia' fill='#0F3D2E'>${c[0]}</text></svg>`,
  );
let S = {
  user: null,
  items: [
    {
      id: 1,
      title: "Tumbler hijau lumut",
      type: "temu",
      cat: "Tumbler",
      loc: "Kantin",
      date: ago(1),
      desc: "Tumbler stainless dengan stiker kucing.",
      status: "Ditemukan",
      owner: "budi@unu-jogja.ac.id",
      ok: 1,
    },
    {
      id: 2,
      title: "Jaket almamater UNU",
      type: "hilang",
      cat: "Jaket",
      loc: "Masjid",
      date: ago(2),
      desc: "Ukuran L, nama di label dalam.",
      status: "Dicari",
      owner: "sari@unu-jogja.ac.id",
      ok: 1,
    },
    {
      id: 3,
      title: "Dompet kulit cokelat",
      type: "temu",
      cat: "Dompet",
      loc: "Perpustakaan",
      date: ago(1),
      desc: "Berisi kartu dan uang tunai.",
      status: "Ditemukan",
      owner: "admin@unu-jogja.ac.id",
      ok: 1,
      q: "Apa warna kartu paling depan?",
      a: "biru",
    },
    {
      id: 4,
      title: "Kunci motor Beat",
      type: "temu",
      cat: "Kunci Motor/Mobil",
      loc: "Parkiran",
      date: ago(3),
      desc: "Gantungan karakter kecil.",
      status: "Ditemukan",
      owner: "admin@unu-jogja.ac.id",
      ok: 1,
      q: "Apa warna tali gantungan kunci?",
      a: "merah",
    },
    {
      id: 5,
      title: "Payung lipat hitam",
      type: "hilang",
      cat: "Payung",
      loc: "Gedung Utama Lt.1",
      date: ago(4),
      desc: "Gagang ada pita kuning.",
      status: "Dikembalikan",
      owner: "budi@unu-jogja.ac.id",
      ok: 1,
    },
    {
      id: 6,
      title: "HP Samsung layar retak",
      type: "temu",
      cat: "HP/Laptop",
      loc: "KM/Toilet",
      date: ago(0),
      desc: "Ditemukan di wastafel.",
      status: "Ditemukan",
      owner: "admin@unu-jogja.ac.id",
      ok: 1,
      q: "Apa wallpaper layar kunci?",
      a: "pantai",
    },
    {
      id: 7,
      title: "Buku Algoritma Cormen",
      type: "hilang",
      cat: "Buku",
      loc: "Gedung Utama Lt.3",
      date: ago(2),
      desc: "Ada coretan nama di sampul.",
      status: "Dicari",
      owner: "sari@unu-jogja.ac.id",
      ok: 1,
    },
    {
      id: 8,
      title: "Helm half-face putih",
      type: "temu",
      cat: "Helm",
      loc: "Parkiran",
      date: ago(1),
      desc: "Visor sedikit baret.",
      status: "Ditemukan",
      owner: "x@unu-jogja.ac.id",
      ok: 0,
    },
    {
      id: 9,
      title: "KTM mahasiswa Teknik Informatika",
      type: "temu",
      cat: "Kartu Identitas",
      loc: "Gedung Utama Lt.2",
      date: ago(1),
      desc: "Ditemukan di depan ruang kelas.",
      status: "Ditemukan",
      owner: "rina@unu-jogja.ac.id",
      ok: 1,
      q: "Apa semester yang tertera di KTM?",
      a: "5",
    },
  ],
  claims: [],
  nid: 10,
  cid: 1,
  zone: "",
  cur: null,
  chat: null,
  route: [],
  alarms: [],
  karma: { "budi@unu-jogja.ac.id": 20 },
};
const $ = (id) => document.getElementById(id);
const isVal = (c) => VAL.includes(c),
  isAdmin = () => S.user && S.user.admin;
function toast(t) {
  const e = $("toast");
  e.textContent = t;
  e.style.display = "block";
  clearTimeout(toast.t);
  toast.t = setTimeout(() => (e.style.display = "none"), 2600);
}
function openM(i) {
  $(i).classList.add("on");
}
function closeM(i) {
  $(i).classList.remove("on");
}
function go(v) {
  if ((v === "profil" || v === "lapor") && !S.user) {
    toast("Masuk dulu untuk melanjutkan");
    openM("m-login");
    return;
  }
  if (v === "admin" && !isAdmin()) {
    toast("Khusus petugas posko");
    return;
  }
  document
    .querySelectorAll(".view")
    .forEach((e) => e.classList.toggle("on", e.id === "v-" + v));
  document
    .querySelectorAll("#pill [data-v],#tabbar [data-v]")
    .forEach((a) => a.classList.toggle("on", a.dataset.v === v));
  if (window.matchMedia("(max-width: 820px)").matches)
    window.scrollTo({ top: 0, behavior: "smooth" });
  else scrollTo(0, 0);
  ({ home: renderCards, profil: renderMine, admin: renderAdmin })[v]?.();
}
