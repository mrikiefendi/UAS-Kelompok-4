/* AUTH */
function devName() {
  const u = navigator.userAgent;
  const b = /Edg/.test(u)
    ? "Edge"
    : /Chrome/.test(u)
      ? "Chrome"
      : /Firefox/.test(u)
        ? "Firefox"
        : /Safari/.test(u)
          ? "Safari"
          : "Browser";
  const o = /Android/.test(u)
    ? "Android"
    : /iPhone|iPad/.test(u)
      ? "iOS"
      : /Mac/.test(u)
        ? "macOS"
        : /Win/.test(u)
          ? "Windows"
          : /Linux/.test(u)
            ? "Linux"
            : "OS";
  return b + " / " + o + " / " + screen.width + "x" + screen.height;
}
function hash(s) {
  let h = 7;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}
let pend = null;
function authClick() {
  S.user ? logout() : openM("m-login");
}
function loginStep1() {
  const v = $("l-id").value.trim();
  const ok =
    /^[\w.+-]+@unu-jogja\.ac\.id$/i.test(v) || /^(\+62|08)\d{8,12}$/.test(v);
  $("e-l").textContent = ok
    ? ""
    : "Gunakan email @unu-jogja.ac.id atau nomor HP (08... / +62...).";
  if (!ok) return;
  const d = devName(),
    code = String((hash(v + d) % 900000) + 100000);
  pend = { v: v.toLowerCase(), d, code };
  $("dev").textContent = d;
  $("dcode").textContent = code;
  $("l1").style.display = "none";
  $("l2").style.display = "block";
}
function loginStep2() {
  if ($("l-code").value !== pend.code) {
    $("e-c").textContent = "Kode tidak cocok dengan kode perangkat ini.";
    return;
  }
  S.user = {
    id: pend.v,
    admin: pend.v === "admin@unu-jogja.ac.id",
    dev: pend.d,
  };
  closeM("m-login");
  $("l1").style.display = "block";
  $("l2").style.display = "none";
  $("l-code").value = "";
  syncAuth();
  toast("Berhasil masuk" + (S.user.admin ? " sebagai admin" : ""));
  if (S.user.admin) go("admin");
}
function logout() {
  S.user = null;
  syncAuth();
  go("home");
  toast("Kamu sudah keluar");
}
function syncAuth() {
  $("authBtn").textContent = S.user ? "Keluar" : "Masuk";
  $("who").textContent = S.user ? S.user.id : "";
  $("navAdmin").style.display = isAdmin() ? "" : "none";
  $("tbAdmin").style.display = isAdmin() ? "flex" : "none";
  renderAlarms();
  renderCards();
}
