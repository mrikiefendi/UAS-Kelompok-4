/* LAPOR */
$("r-cat").innerHTML =
  '<option value="">(Pilih kategori)</option>' +
  CATS.map((c) => `<option>${c}</option>`).join("");
$("r-loc").innerHTML =
  '<option value="">(Pilih lokasi)</option>' +
  LOCS.map((c) => `<option>${c}</option>`).join("");
$("r-date").max = today;
$("r-date").value = today;
function valNote() {
  const v = isVal($("r-cat").value);
  $("valnote").style.display = v ? "block" : "none";
  $("quizset").style.display =
    v && $("r-type").value === "temu" ? "block" : "none";
}
$("r-type").onchange = valNote;
function matchCheck() {
  const t = $("r-title").value.toLowerCase().trim(),
    c = $("r-cat").value;
  if (t.length < 3 && !c) {
    $("match").style.display = "none";
    return;
  }
  const m = S.items.filter(
    (i) =>
      i.ok &&
      i.status !== "Dikembalikan" &&
      ((t.length > 2 &&
        (i.title.toLowerCase().includes(t) ||
          t.includes(i.cat.toLowerCase()))) ||
        (c && i.cat === c)),
  );
  $("match").style.display = m.length ? "block" : "none";
  $("match").innerHTML = m.length
    ? `<b>Smart auto-match:</b> ada ${m.length} laporan yang mirip.<br>` +
      m
        .slice(0, 3)
        .map((i) => `• ${i.title} (${i.loc}, ${i.status})`)
        .join("<br>")
    : "";
}
let imgData = null;
function prevImg() {
  const f = $("r-img").files[0];
  imgData = null;
  $("prev").style.display = "none";
  if (!f) {
    return;
  }
  if (
    !/\.(jpe?g|png|webp)$/i.test(f.name) ||
    !/^image\/(jpeg|png|webp)$/.test(f.type)
  ) {
    $("e-img").textContent =
      "Format tidak didukung. Pakai .jpg, .jpeg, .png, atau .webp.";
    $("r-img").value = "";
    return;
  }
  $("e-img").textContent = "";
  const r = new FileReader();
  r.onload = () => {
    imgData = r.result;
    $("prev").src = r.result;
    $("prev").style.display = "block";
  };
  r.readAsDataURL(f);
}
function submitReport() {
  let ok = true;
  const t = $("r-title").value.trim(),
    d = $("r-date").value;
  $("e-title").textContent = t ? "" : "Judul barang wajib diisi.";
  $("r-title").classList.toggle("bad", !t);
  const dv = d && d <= today;
  $("e-date").textContent = dv
    ? ""
    : "Tanggal wajib diisi dan tidak boleh melewati hari ini.";
  $("e-img").textContent = imgData ? "" : "Foto barang wajib diunggah.";
  if (!t || !dv || !imgData) return;
  if (!$("r-loc").value) {
    toast("Pilih lokasi kampus dulu");
    return;
  }
  const c = $("r-cat").value || "Buku",
    ty = $("r-type").value;
  S.items.push({
    id: S.nid++,
    title: t,
    type: ty,
    cat: c,
    loc: $("r-loc").value,
    date: d,
    desc: $("r-desc").value,
    status: ty === "hilang" ? "Dicari" : "Ditemukan",
    owner: S.user.id,
    ok: 0,
    img: imgData,
    q: $("r-q").value || undefined,
    a: ($("r-a").value || "").toLowerCase() || undefined,
  });
  ["r-title", "r-desc", "r-q", "r-a"].forEach((x) => ($(x).value = ""));
  $("r-img").value = "";
  $("prev").style.display = "none";
  imgData = null;
  toast("Laporan terkirim, menunggu verifikasi admin");
  go("profil");
}
