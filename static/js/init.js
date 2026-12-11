$("gt").textContent = "";
renderCards();
renderRoute();
fillAlarmCats();
renderAlarms();
addEventListener(
  "scroll",
  () => $("pill").classList.toggle("sm", scrollY > 40),
  { passive: true },
);

async function restoreAdminSession() {
  try {
    const response = await fetch("/api/admin/session");
    const result = await response.json();
    if (!result.authenticated) return;
    S.user = { id: result.id, admin: true, dev: "Petugas posko" };
    syncAuth();
    go("admin");
  } catch {
    // Keep the public prototype usable when the session endpoint is unavailable.
  }
}

restoreAdminSession();
