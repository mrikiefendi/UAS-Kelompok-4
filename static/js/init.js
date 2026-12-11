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
