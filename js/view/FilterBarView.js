import { el } from "./dom.js";
import { Project } from "../domain/Project.js";
import { ProjectQuery } from "../domain/ProjectQuery.js";

// 카테고리 버튼·검색창·정렬 선택·상태 줄을 그린다.
// 사용자의 조작을 ProjectBrowser의 요청으로 바꿔 전달하고, 거부되면 이유를 보여준다.
// 현재 조건은 이 뷰가 아니라 ProjectBrowser가 갖고 있다: 뷰는 받은 조건을 그대로 반영만 한다.
export class FilterBarView {
  #browser;
  #categoryBar;
  #searchInput;
  #sortSelect;
  #status;
  #error;

  constructor(root, browser) {
    this.#browser = browser;
    const { categories } = browser.snapshot();

    this.#categoryBar = el("div", { class: "filters", role: "group", "aria-label": "카테고리" },
      ...["all", ...categories].map((c) => el("button", {
        type: "button",
        "data-f": c,
        text: c === "all" ? "전체" : Project.CATEGORIES[c],
        onclick: () => this.#browser.selectCategory(c),
      })));

    this.#searchInput = el("input", {
      type: "search",
      placeholder: "제목·설명·기술 검색",
      "aria-label": "프로젝트 검색",
      oninput: (e) => this.#report(this.#browser.search(e.target.value)),
    });

    this.#sortSelect = el("select", {
      "aria-label": "정렬",
      onchange: (e) => this.#report(this.#browser.sortBy(e.target.value)),
    }, ...Object.entries(ProjectQuery.SORTS).map(([value, label]) => el("option", { value, text: label })));

    this.#status = el("p", { class: "status", "aria-live": "polite" });
    this.#error = el("p", { class: "error", role: "alert" });

    root.replaceChildren(
      this.#categoryBar,
      el("div", { class: "controls-row" }, this.#searchInput, this.#sortSelect),
      this.#status,
      this.#error,
    );
  }

  render({ query, results, total }) {
    for (const button of this.#categoryBar.querySelectorAll("button")) {
      button.classList.toggle("on", button.dataset.f === query.category);
    }
    // 입력 중인 글자를 덮어쓰지 않도록, 값이 실제로 다를 때만(예: 초기화) 바꾼다.
    if (this.#searchInput.value.trim() !== query.keyword) this.#searchInput.value = query.keyword;
    this.#sortSelect.value = query.sort;

    const parts = [el("span", { text: `${total}개 중 ${results.length}개` })];
    if (query.tag !== null) {
      parts.push(el("button", {
        type: "button",
        class: "chip on",
        title: "태그 필터 해제",
        text: `#${query.tag} ✕`,
        onclick: () => this.#browser.toggleTag(query.tag),
      }));
    }
    if (!query.isDefault()) {
      parts.push(el("button", {
        type: "button", class: "link", text: "조건 초기화",
        onclick: () => this.#browser.reset(),
      }));
    }
    this.#status.replaceChildren(...parts);
    this.#error.textContent = "";
  }

  #report(result) {
    // 거부된 요청: 상태와 목록은 이전 그대로, 이유만 보여준다.
    if (!result.ok) this.#error.textContent = result.error;
  }
}
