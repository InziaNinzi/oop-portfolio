// 테마 전환: 사용자가 고른 값을 기억 (저장 실패해도 동작)
const root = document.documentElement;
try {
  const saved = localStorage.getItem("theme");
  if (saved) root.dataset.theme = saved;
} catch (e) {}

document.getElementById("theme").addEventListener("click", () => {
  const dark = root.dataset.theme
    ? root.dataset.theme === "dark"
    : matchMedia("(prefers-color-scheme: dark)").matches;
  root.dataset.theme = dark ? "light" : "dark";
  try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
});

// 프로젝트 필터
const buttons = document.querySelectorAll(".filters button");
const cards = document.querySelectorAll(".card");
buttons.forEach((btn) => {
  btn.addEventListener("click", () => {
    buttons.forEach((b) => b.classList.toggle("on", b === btn));
    const f = btn.dataset.f;
    cards.forEach((c) => c.classList.toggle("hide", f !== "all" && c.dataset.cat !== f));
  });
});

// 스크롤 등장 애니메이션
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  });
}, { threshold: 0.1 });
document.querySelectorAll("section, .card").forEach((el) => {
  el.classList.add("reveal");
  io.observe(el);
});
