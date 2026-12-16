/* KATALOG */
function renderZones() {
  const live = S.items.filter((i) => i.ok);
  $("zones").innerHTML =
    `<button class="z ${S.zone ? "" : "on"}" onclick="S.zone='';renderCards()"><b>${live.length}</b>Semua zona</button>` +
    LOCS.map((l) => {
      const n = live.filter((i) => i.loc === l).length;
      return `<button class="z ${S.zone === l ? "on" : ""}" onclick="S.zone='${l}';renderCards()"><b>${n}</b>${l}<span style="width:${Math.min(100, n * 35)}%"></span></button>`;
    }).join("");
}
const stBadge = (i) =>
  !i.ok
    ? '<span class="badge wait">Menunggu verifikasi</span>'
    : i.status === "Dikembalikan"
      ? '<span class="badge ret">Dikembalikan</span>'
      : `<span class="badge">${i.status}</span>`;
function cardHTML(i, mine) {
  const v = isVal(i.cat);
  return `<article class="card"><div class="im ${v && i.status !== "Dikembalikan" ? "blur" : ""}"><img src="${i.img || tile(i.cat)}" alt="${i.title}">${i.cat === "Kartu Identitas" ? '<div class="ov">Data disensor otomatis</div>' : ""}</div><div class="bd">
 <div>${stBadge(i)} ${v ? '<span class="badge dk">Diamankan di Posko Admin</span>' : ""}</div><h3>${i.title}</h3>
 <div class="meta">${i.cat} · ${i.loc} · ${i.date}</div><div class="row" style="margin-top:auto">${mine ? mineBtns(i) : `<button class="btn sm" onclick="showDetail(${i.id})">Lihat detail</button>`}</div></div></article>`;
}
function renderStats() {
  const stats = $("hstats");
  if (!stats) return;

  const l = S.items.filter((i) => i.ok),
    r = l.filter((i) => i.status === "Dikembalikan").length,
    z = {};
  l.forEach((i) => (z[i.loc] = (z[i.loc] || 0) + 1));
  const top = Object.entries(z).sort((a, b) => b[1] - a[1])[0];
  stats.innerHTML = [
    [l.length, "Laporan tercatat"],
    [r, "Barang kembali"],
    [
      l.length ? Math.round((r / l.length) * 100) + "%" : "0%",
      "Tingkat kembali",
    ],
    [top ? top[0] : "-", "Zona paling rawan"],
  ]
    .map(
      (s) =>
        `<div class="st"><b style="${String(s[0]).length > 6 ? "font-size:30px" : ""}">${s[0]}</b>${s[1]}</div>`,
    )
    .join("");
}
function renderRoute(go) {
  $("chips").innerHTML = LOCS.map((l) => {
    const k = S.route.indexOf(l);
    return `<button class="chip ${k > -1 ? "on" : ""}" onclick="toggleRoute('${l}')">${k > -1 ? k + 1 + ". " : ""}${l}</button>`;
  }).join("");
  if (!go) {
    $("routeout").innerHTML = "";
    return;
  }
  if (!S.route.length) {
    $("routeout").innerHTML = "<p>Pilih minimal satu zona dulu.</p>";
    return;
  }
  const r = S.items
    .filter(
      (i) =>
        i.ok &&
        i.type === "temu" &&
        S.route.includes(i.loc) &&
        i.status !== "Dikembalikan",
    )
    .sort((a, b) => S.route.indexOf(a.loc) - S.route.indexOf(b.loc));
  $("routeout").innerHTML =
    `<p><b>Rute:</b> ${S.route.join(" → ")}</p>` +
    (r.length
      ? `<div class="grid">${r.map((i) => cardHTML(i)).join("")}</div>`
      : "<p>Belum ada barang temuan di sepanjang rute ini. Buat laporan agar kamu dikabari saat ada yang cocok.</p>");
}
function toggleRoute(l) {
  const k = S.route.indexOf(l);
  k > -1 ? S.route.splice(k, 1) : S.route.push(l);
  renderRoute();
}
function fillAlarmCats() {
  $("al-c").innerHTML =
    '<option value="">Semua kategori (opsional)</option>' +
    CATS.map((c) => `<option>${c}</option>`).join("");
}
function addAlarm() {
  if (!S.user) {
    toast("Masuk dulu untuk memasang alarm");
    openM("m-login");
    return;
  }
  const k = $("al-k").value.trim().toLowerCase(),
    c = $("al-c").value;
  if (!k && !c) {
    toast("Isi kata kunci atau pilih kategori");
    return;
  }
  S.alarms.push({ u: S.user.id, k, c, m: [] });
  $("al-k").value = "";
  renderAlarms();
  toast("Alarm dipasang");
}
function renderAlarms() {
  const l = S.user ? S.alarms.filter((a) => a.u === S.user.id) : [];
  $("al-list").innerHTML = l.length
    ? l
        .map(
          (a) =>
            `<div class="chip" style="display:block;margin-bottom:8px;color:var(--forest)"><b>${a.k || "(semua kata)"}</b> · ${a.c || "semua kategori"} · ${a.m.length} cocok${a.m.length ? ": " + a.m.join(", ") : ""} <button class="btn sm" style="margin-left:8px" onclick="delAlarm(${S.alarms.indexOf(a)})">Hapus</button></div>`,
        )
        .join("")
    : "<p>Belum ada alarm. Masuk lalu pasang alarm pertamamu.</p>";
}
function delAlarm(n) {
  S.alarms.splice(n, 1);
  renderAlarms();
}
function fireAlarms(i) {
  S.alarms.forEach((a) => {
    if (
      i.type === "temu" &&
      (!a.c || a.c === i.cat) &&
      (!a.k || (i.title + " " + i.desc).toLowerCase().includes(a.k))
    ) {
      a.m.push(i.title);
      if (S.user && S.user.id === a.u)
        toast("Alarm: ada temuan baru yang cocok, " + i.title);
    }
  });
  renderAlarms();
}
function testAlarm() {
  if (!S.user) {
    toast("Masuk dulu, lalu pasang alarm untuk diuji");
    return;
  }
  fireAlarms({
    type: "temu",
    cat: "Tumbler",
    title: "Tumbler hijau (uji)",
    desc: "tumbler",
  });
}
function renderCards() {
  renderZones();
  renderStats();
  const q = $("q").value.toLowerCase(),
    t = $("ft").value,
    s = $("fs").value;
  const l = S.items.filter(
    (i) =>
      i.ok &&
      (!S.zone || i.loc === S.zone) &&
      (!t || i.type === t) &&
      (!s || i.status === s) &&
      (i.title + i.cat + i.desc).toLowerCase().includes(q),
  );
  $("cards").innerHTML =
    l.map((i) => cardHTML(i)).join("") ||
    "<p>Tidak ada barang yang cocok. Coba ubah filter atau buat laporan baru.</p>";
}
