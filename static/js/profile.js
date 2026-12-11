function mineBtns(i) {
  const v = isVal(i.cat);
  if (v) return `<span class="meta">Dikelola admin posko</span>`;
  return `<button class="btn sm" onclick="editItem(${i.id})">Edit</button><button class="btn sm red" onclick="delItem(${i.id})">Hapus</button>${i.status !== "Dikembalikan" && i.ok ? `<button class="btn sm lime" onclick="markRet(${i.id})">Tandai dikembalikan</button>` : ""}`;
}
function renderMine() {
  if (!S.user) return;
  const k = S.karma[S.user.id] || 0;
  $("pinfo").innerHTML =
    `${S.user.id} · Perangkat: ${S.user.dev}<br><span class="kp">Karma penemu: ${k} poin · ${k >= 30 ? "Pahlawan Kampus" : k >= 10 ? "Detektif" : "Pemula"}</span>`;
  const tk = S.claims.filter((c) => c.by === S.user.id && c.ticket);
  $("tix").innerHTML =
    tk
      .map((c) => {
        const i = S.items.find((x) => x.id === c.itemId);
        return `<div class="tk">${qrSVG("tiket:" + c.ticket, 110)}<div><b>${i.title}</b><br>Kode: <span class="sf" style="font-size:36px">${c.ticket}</span><br>${c.used ? "Sudah dipakai" : "Berlaku 24 jam, sekali pakai"}</div></div>`;
      })
      .join("") ||
    "<p>Belum ada tiket. Tiket terbit setelah admin menyetujui klaimmu.</p>";
  $("mine").innerHTML =
    S.items
      .filter((i) => i.owner === S.user.id)
      .map((i) => cardHTML(i, 1))
      .join("") ||
    "<p>Belum ada laporan. Buat laporan pertamamu dari menu Lapor.</p>";
  renderQRItems();
}
function renderQRItems() {
  const select = $("qr-item");
  const items = S.items.filter((item) => item.owner === S.user.id && item.img);
  select.replaceChildren(new Option("Pilih barang dari laporanmu", ""));
  items.forEach((item) =>
    select.add(new Option(`${item.title} · ${item.date}`, String(item.id))),
  );
  select.disabled = items.length === 0;
}
function editItem(id) {
  const i = S.items.find((x) => x.id === id),
    t = prompt("Ubah judul barang:", i.title);
  if (t && t.trim()) {
    i.title = t.trim();
    renderMine();
    renderCards();
    toast("Laporan diperbarui");
  }
}
function delItem(id) {
  if (confirm("Hapus laporan ini?")) {
    S.items = S.items.filter((x) => x.id !== id);
    renderMine();
    renderCards();
    toast("Laporan dihapus");
  }
}
function qrSVG(txt, sz = 200) {
  const query = new URLSearchParams({ data: String(txt) });
  return `<img src="/qr.svg?${query}" width="${sz}" height="${sz}" alt="Kode QR">`;
}
async function makeQR() {
  const item = S.items.find((entry) => entry.id === Number($("qr-item").value));
  if (!item || !item.img) {
    toast("Pilih barang yang sudah memiliki foto laporan.");
    return;
  }

  try {
    const response = await fetch("/api/qr-items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: item.title, image: item.img }),
    });
    if (!response.ok) throw new Error("Gagal menyimpan data stiker.");
    const { url } = await response.json();
    const h = `<div style="border:3px dashed #0F3D2E;border-radius:24px;padding:18px;width:280px;text-align:center;background:#fff;color:#0F3D2E"><div style="font:400 28px Georgia">LacakU</div>${qrSVG(url)}<b style="display:block">${item.title}</b><small>Pindai untuk melihat foto barang ini.</small></div>`;
    $("qrout").innerHTML =
      h +
      `<div class="row"><button class="btn" onclick="printHTML(document.getElementById('qrout').firstChild.outerHTML)">Cetak stiker</button></div>`;
  } catch (error) {
    toast(error.message || "Stiker QR tidak dapat dibuat.");
  }
}
function printHTML(h) {
  $("printarea").innerHTML = h;
  print();
}
