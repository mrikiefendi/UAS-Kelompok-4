/* ADMIN */
function renderAdmin() {
  const it = S.items,
    pend = it.filter((i) => !i.ok),
    cl = S.claims;
  $("stats").innerHTML = [
    [it.filter((i) => i.ok && i.status === "Dicari").length, "Barang dicari"],
    [
      it.filter((i) => i.ok && i.status === "Ditemukan").length,
      "Barang ditemukan",
    ],
    [cl.filter((c) => c.status === "Menunggu").length, "Klaim menunggu"],
    [
      it.filter((i) => i.status === "Dikembalikan").length,
      "Sudah dikembalikan",
    ],
  ]
    .map((s) => `<div class="st"><b>${s[0]}</b>${s[1]}</div>`)
    .join("");
  $("queue").innerHTML = pend.length
    ? `<table><tr><th>Barang</th><th>Tipe</th><th>Lokasi</th><th>Aksi</th></tr>${pend.map((i) => `<tr><td>${i.title}</td><td>${i.type}</td><td>${i.loc}</td><td><div class="row"><button class="btn sm" onclick="showDetail(${i.id})">Periksa</button><button class="btn sm lime" onclick="appr(${i.id},1)">Setujui</button><button class="btn sm red" onclick="appr(${i.id},0)">Tolak</button></div></td></tr>`).join("")}</table>`
    : '<p style="padding:14px">Tidak ada laporan yang menunggu.</p>';
  $("claims").innerHTML = cl.length
    ? `<table><tr><th>Barang</th><th>Pengklaim</th><th>Jawaban</th><th>Status</th><th>Aksi</th></tr>${cl
        .map((c) => {
          const i = S.items.find((x) => x.id === c.itemId);
          return `<tr><td>${i.title}</td><td>${c.by}</td><td>${c.answer} ${c.match === true ? '<span class="badge">cocok</span>' : c.match === false ? '<span class="badge wait">tidak cocok</span>' : ""}</td><td>${c.status}</td><td><div class="row">${c.status === "Menunggu" ? `<button class="btn sm lime" onclick="claimAct(${c.id},1)">Setujui</button><button class="btn sm red" onclick="claimAct(${c.id},0)">Tolak</button>` : ""}${c.status === "Disetujui" ? `<button class="btn sm" onclick="handover(${c.id})">Cetak bukti serah terima</button>` : ""}</div></td></tr>`;
        })
        .join("")}</table>`
    : '<p style="padding:14px">Belum ada klaim. Ajukan klaim dari akun mahasiswa untuk mencobanya.</p>';
  const vl = it.filter((i) => isVal(i.cat));
  $("valtbl").innerHTML =
    `<table><tr><th>Barang</th><th>Kategori</th><th>Lokasi</th><th>Status</th><th>Aksi</th></tr>${vl.map((i) => `<tr><td>${i.title}</td><td>${i.cat}</td><td>${i.loc}</td><td>${i.status}</td><td><div class="row"><button class="btn sm" onclick="admEdit(${i.id})">Edit</button><button class="btn sm lime" onclick="markRet(${i.id});renderAdmin()">Kembalikan</button><button class="btn sm red" onclick="admDel(${i.id})">Hapus</button></div></td></tr>`).join("")}</table>`;
  $("inbox").innerHTML = cl.length
    ? cl
        .map(
          (c) =>
            `<button class="btn ghost sm" style="margin:0 8px 8px 0" onclick="openChat(${c.id})">Chat: ${c.by} (${c.chat.length} pesan)</button>`,
        )
        .join("")
    : "<p>Belum ada chat.</p>";
}
function appr(id, ok) {
  const i = S.items.find((x) => x.id === id);
  if (ok) {
    addLog(i, "Laporan disetujui admin");
    i.ok = 1;
    toast("Laporan disetujui dan tampil di katalog");
    fireAlarms(i);
  } else {
    S.items = S.items.filter((x) => x.id !== id);
    toast("Laporan ditolak, notifikasi terkirim ke pelapor");
  }
  renderAdmin();
  renderCards();
}
function claimAct(id, ok) {
  const c = S.claims.find((x) => x.id === id),
    i = S.items.find((x) => x.id === c.itemId);
  c.status = ok ? "Disetujui" : "Ditolak";
  if (ok) {
    c.ticket = String((hash("tk" + id + c.by) % 900000) + 100000);
    addLog(i, "Klaim disetujui, tiket ambil terbit");
    i.status = "Siap diambil";
  }
  c.chat.push({
    me: 0,
    t: ok
      ? "Klaim disetujui. Tiket ambil sekali pakai: " +
        c.ticket +
        " (berlaku 24 jam). Tunjukkan di Posko Admin."
      : "Klaim ditolak karena bukti belum sesuai.",
  });
  toast(
    ok
      ? "Klaim disetujui, tiket ambil terbit"
      : "Klaim ditolak, notifikasi terkirim",
  );
  renderAdmin();
  renderCards();
}
function verTicket() {
  const v = $("tkin").value.trim(),
    c = S.claims.find((x) => x.ticket === v && !x.used);
  if (!c) {
    $("tkres").textContent = "Tiket tidak valid atau sudah dipakai.";
    return;
  }
  c.used = 1;
  const i = S.items.find((x) => x.id === c.itemId);
  addLog(i, "Tiket diverifikasi, barang diserahkan");
  i.status = "Dikembalikan";
  giveKarma(i);
  $("tkres").textContent = "";
  $("tkin").value = "";
  toast("Tiket valid. Barang diserahkan.");
  renderAdmin();
  renderCards();
}
function handover(id) {
  const c = S.claims.find((x) => x.id === id),
    i = S.items.find((x) => x.id === c.itemId);
  printHTML(
    `<h1 style="font:400 36px Georgia">Bukti Serah Terima Barang</h1><p>LacakU · Posko Admin UNU Yogyakarta</p><hr><p>Barang: <b>${i.title}</b> (${i.cat})<br>Diserahkan kepada: <b>${c.by}</b><br>Tanggal: ${today}</p><br><br><p>Petugas: ____________ &nbsp;&nbsp;&nbsp; Penerima: ____________</p>`,
  );
}
function admEdit(id) {
  const i = S.items.find((x) => x.id === id),
    t = prompt("Ubah judul:", i.title);
  if (t && t.trim()) {
    i.title = t.trim();
    renderAdmin();
    renderCards();
  }
}
function admDel(id) {
  if (confirm("Hapus data barang berharga ini?")) {
    S.items = S.items.filter((x) => x.id !== id);
    renderAdmin();
    renderCards();
  }
}
function adminAdd() {
  const t = prompt("Nama barang berharga:");
  if (!t) return;
  S.items.push({
    id: S.nid++,
    title: t,
    type: "temu",
    cat: "Dompet",
    loc: "Posko",
    date: today,
    desc: "Diinput petugas posko.",
    status: "Ditemukan",
    owner: "admin@unu-jogja.ac.id",
    ok: 1,
    q: "Sebutkan ciri khusus barang.",
    a: "x",
  });
  renderAdmin();
  renderCards();
}
