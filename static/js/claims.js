/* DETAIL, KLAIM, CHAT */
function showDetail(id) {
  const i = S.items.find((x) => x.id === id);
  S.cur = i;
  const v = isVal(i.cat),
    own = S.user && S.user.id === i.owner;
  const cl = S.claims.find(
    (c) => c.itemId === id && S.user && c.by === S.user.id,
  );
  $("detail").innerHTML =
    `<h2>${i.title}</h2><div class="im ${v ? "blur" : ""}" style="border-radius:24px;overflow:hidden;height:220px;margin:10px 0"><img class="thumb" src="${i.img || tile(i.cat)}" alt=""></div>
 <p>${stBadge(i)} ${v ? '<span class="badge dk">Diamankan di Posko Admin</span>' : ""}</p><p>${i.desc || "Tanpa deskripsi."}</p><p class="meta">${i.type === "hilang" ? "Hilang" : "Ditemukan"} di ${i.loc} pada ${i.date}. ${v ? "Bagian ciri spesifik pada foto sengaja diburamkan." : ""}</p>${extra(i)}
 <div class="row">${
   i.status === "Dikembalikan"
     ? ""
     : own && !v
       ? `<button class="btn lime" onclick="markRet(${i.id});closeM('m-detail')">Tandai sudah dikembalikan</button>`
       : cl
         ? `<button class="btn" onclick="openChat(${cl.id})">Buka chat verifikasi</button>`
         : `<button class="btn" onclick="startClaim()">${v ? "Ajukan klaim" : "Klaim barang ini"}</button>`
 }</div>`;
  openM("m-detail");
}
function startClaim() {
  if (!S.user) {
    closeM("m-detail");
    toast("Masuk dulu untuk mengajukan klaim");
    openM("m-login");
    return;
  }
  const i = S.cur;
  $("qq").textContent =
    i.q || "Sebutkan ciri khusus barang yang tidak terlihat di foto.";
  $("qa").value = "";
  $("e-qa").textContent = "";
  closeM("m-detail");
  openM("m-quiz");
}
function submitClaim() {
  const a = $("qa").value.trim();
  if (!a) {
    $("e-qa").textContent = "Jawaban wajib diisi.";
    return;
  }
  const i = S.cur,
    c = {
      id: S.cid++,
      itemId: i.id,
      by: S.user.id,
      answer: a,
      status: "Menunggu",
      match: i.a ? a.toLowerCase() === i.a : null,
      chat: [
        {
          me: 0,
          t: "Halo, jawaban verifikasimu sudah kami terima. Mohon tunggu, kami cek buktinya.",
        },
      ],
    };
  S.claims.push(c);
  closeM("m-quiz");
  openChat(c.id);
}
function openChat(id) {
  S.chat = S.claims.find((c) => c.id === id);
  const i = S.items.find((x) => x.id === S.chat.itemId);
  $("chead").textContent =
    `Barang: ${i.title} · Status klaim: ${S.chat.status}`;
  drawChat();
  openM("m-chat");
}
function drawChat() {
  const adm = isAdmin();
  $("chatbox").innerHTML = S.chat.chat
    .map(
      (m) =>
        `<div class="m ${(adm ? m.me === 0 : m.me === 1) ? "me" : ""}">${m.t}</div>`,
    )
    .join("");
  $("chatbox").scrollTop = 9e9;
}
function sendChat() {
  const t = $("chatin").value.trim();
  if (!t) return;
  const adm = isAdmin();
  S.chat.chat.push({ me: adm ? 0 : 1, t });
  $("chatin").value = "";
  drawChat();
  if (!adm)
    setTimeout(() => {
      S.chat.chat.push({
        me: 0,
        t: "Terima kasih. Silakan bawa KTM atau kartu identitas saat mengambil di Posko Admin.",
      });
      if ($("m-chat").classList.contains("on")) drawChat();
    }, 900);
}
function markRet(id) {
  const i = S.items.find((x) => x.id === id);
  addLog(i, "Dikembalikan ke pemilik");
  i.status = "Dikembalikan";
  giveKarma(i);
  toast("Ditandai sudah dikembalikan");
  renderCards();
  renderMine();
}
const days = (d) =>
  Math.max(0, Math.round((new Date(today) - new Date(d)) / 864e5));
function logOf(i) {
  if (i.log) return i.log;
  const l = [
    {
      t: i.date,
      e: i.type === "temu" ? "Ditemukan dan dilaporkan" : "Dilaporkan hilang",
    },
  ];
  if (i.ok) {
    if (isVal(i.cat) && i.type === "temu")
      l.push({ t: i.date, e: "Diserahkan ke Posko Admin" });
    l.push({ t: i.date, e: "Diverifikasi admin dan tampil di katalog" });
  } else l.push({ t: today, e: "Menunggu verifikasi admin" });
  if (i.status === "Siap diambil")
    l.push({ t: today, e: "Klaim disetujui, tiket ambil terbit" });
  if (i.status === "Dikembalikan")
    l.push({ t: today, e: "Dikembalikan ke pemilik" });
  return l;
}
function addLog(i, e) {
  i.log = i.log || logOf(i);
  i.log.push({ t: today, e });
}
function giveKarma(i) {
  if (i.type === "temu" && i.owner !== "admin@unu-jogja.ac.id")
    S.karma[i.owner] = (S.karma[i.owner] || 0) + 10;
}
function chance(i) {
  return Math.max(
    5,
    Math.min(
      95,
      70 -
        days(i.date) * 5 +
        S.items.filter(
          (x) =>
            x.ok &&
            x.type === "temu" &&
            x.cat === i.cat &&
            x.status !== "Dikembalikan",
        ).length *
          15,
    ),
  );
}
function extra(i) {
  let h = "";
  if (i.type === "hilang" && i.status === "Dicari" && i.ok) {
    const p = chance(i);
    h += `<p><b>Peluang kembali: ${p}%</b></p><div class="meter"><i style="width:${p}%"></i></div><p class="meta">${p < 50 ? "Lapor ke Posko Admin dan lengkapi deskripsi agar auto-match bisa menemukannya." : "Ada barang serupa di katalog. Cek tiap hari."}</p>`;
  }
  if (i.type === "temu" && i.status !== "Dikembalikan")
    h += `<p class="meta">Masa simpan di posko: tersisa ${Math.max(0, 90 - days(i.date))} dari 90 hari.</p>`;
  return (
    h +
    '<b>Jejak serah-terima</b><div class="tl">' +
    logOf(i)
      .map((l) => `<div>${l.e}<br><small>${l.t}</small></div>`)
      .join("") +
    "</div>"
  );
}
