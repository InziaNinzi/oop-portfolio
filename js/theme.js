// 1차 과제의 테마 전환·스크롤 등장 코드를 그대로 옮겨 함수로만 감쌌다 (동작 변경 없음).
export function initTheme(button) {
  const root = document.documentElement;
  try {
    const saved = localStorage.getItem("theme");
    if (saved) root.dataset.theme = saved;
  } catch (e) {}

  button.addEventListener("click", () => {
    const dark = root.dataset.theme
      ? root.dataset.theme === "dark"
      : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch (e) {}
  });
}

// 카드는 필터링 때마다 다시 그려지므로 섹션에만 적용한다.
export function initReveal(elements) {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
    });
  }, { threshold: 0.1 });
  elements.forEach((el) => {
    el.classList.add("reveal");
    io.observe(el);
  });
}
