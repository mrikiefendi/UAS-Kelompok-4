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
function showAdminLogin() {
  $("l1").style.display = "none";
  $("l2").style.display = "none";
  $("admin-login").style.display = "block";
}
function showMemberLogin() {
  $("admin-login").style.display = "none";
  $("l1").style.display = "block";
}
async function loginStep1() {
  const v = $("l-id").value.trim();
  $("e-l").textContent = "";
  if (!v) {
    $("e-l").textContent = "Masukkan email kampus atau nomor HP.";
    return;
  }

  // Check whether this is the configured admin account before applying the
  // member-only email/phone format rules.
  try {
    const response = await fetch("/api/auth/account-type", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: v }),
    });
    if (!response.ok) throw new Error("Gagal memeriksa akun.");
    const account = await response.json();
    if (account.admin) {
      $("admin-email").value = v;
      showAdminLogin();
      $("admin-password").focus();
      return;
    }
  } catch {
    $("e-l").textContent = "Tidak dapat terhubung ke server. Coba lagi.";
    return;
  }

  const ok =
    /^[\w.+-]+@unu-jogja\.ac\.id$/i.test(v) || /^(\+62|08)\d{8,12}$/.test(v);
  if (!ok) {
    $("e-l").textContent =
      "Gunakan email @unu-jogja.ac.id atau nomor HP (08... / +62...).";
    return;
  }

  const d = devName(),
    code = String((hash(v + d) % 900000) + 100000);
  pend = { v: v.toLowerCase(), d, code };
  $("dcode").textContent = code;
  $("l1").style.display = "none";
  $("l2").style.display = "block";
}
function loginStep2() {
  if (!pend || $("l-code").value !== pend.code) {
    $("e-c").textContent = "Kode tidak cocok. Periksa kembali kode yang ditampilkan.";
    return;
  }
  S.user = {
    id: pend.v,
    admin: false,
    dev: pend.d,
  };
  closeM("m-login");
  $("l1").style.display = "block";
  $("l2").style.display = "none";
  $("l-code").value = "";
  syncAuth();
  toast("Berhasil masuk");
}
async function adminLogin() {
  const email = $("admin-email").value.trim();
  const password = $("admin-password").value;
  $("e-admin").textContent = "";
  try {
    const response = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Login petugas gagal.");

    S.user = { id: result.id, admin: true, dev: devName() };
    $("admin-password").value = "";
    closeM("m-login");
    window.location.reload();
  } catch (error) {
    $("e-admin").textContent = error.message;
  }
}
async function logout() {
  if (S.user?.admin) {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.reload();
    return;
  }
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
